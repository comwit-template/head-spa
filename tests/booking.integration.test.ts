import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { bookings, resourceSlots } from '@/server/db/schema'
import { spaFixture } from './spa-fixture'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({
  db: null as Database | null,
  session: null as { user: { id: string; role: string; banned: boolean } } | null,
}))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({ getAdminServerSession: async () => context.session }))

import { sampleFiles, seedSpa } from '../scripts/seed/spa'
import { addDays, kstToday, minuteOf, momentOf, startsOn, weekday } from '@/lib/booking'
import { courseMinutes, findCourse, visitDays, type BookingInput, type Therapist } from '@/lib/spa'
import { bookingRepository } from '@/server/repository'
import { adminBooking } from '@/services/admin/api/booking'
import { adminCalendar } from '@/services/admin/api/calendar'
import { adminSpa } from '@/services/admin/api/spa'
import { adminTherapist } from '@/services/admin/api/therapist'
import { adminMedia } from '@/services/admin/api/media'
import { booking } from '@/services/app/api/booking'
import { spa } from '@/services/app/api/spa'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
const today = kstToday()
const day = (offset: number) => addDays(today, offset)
const all = { page: 1, limit: 20 }
const LONG = 'long'

let close: () => void
let therapists: Record<string, Therapist>
let phone = 0

/** 화면에서 보내는 것과 같은 신청. 사흘 뒤가 기본이다. */
async function request(slug: string, start: string, change: Partial<BookingInput> = {}): Promise<BookingInput> {
  const { questions, spa: info } = await spa.find()
  const course = findCourse(info, change.courseId ?? 'quick')
  return {
    courseId: course?.id ?? 'quick',
    therapistId: therapists[slug].id,
    day: day(3),
    start: minuteOf(start),
    minutes: course ? courseMinutes(course) : 0,
    price: course?.price ?? 0,
    name: '김결',
    // 한 번호로 보낼 수 있는 횟수에 걸리지 않게 번호를 바꾼다.
    phone: `010-0000-${String(++phone).padStart(4, '0')}`,
    memo: '',
    answers: Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])),
    agreed: true,
    ...change,
  }
}
const book = async (...args: Parameters<typeof request>) => booking.create(await request(...args))
const takenSlots = async () => (await context.db!.select().from(resourceSlots)).map(({ slot }) => slot.slice(11)).sort()
const sheetOn = async (slug: string, offset = 3) => (await booking.calendar()).therapists[therapists[slug].id][offset]
const freeOn = async (slug: string, minutes: number, offset = 3) => {
  const { now } = await booking.calendar()
  return startsOn(await sheetOn(slug, offset), minutes, spaFixture.spa.booking, now).map((start) => momentOf(today, start).slice(11))
}
/** 관리자가 스파 정보를 고친다. */
async function editSpa(change: (info: typeof spaFixture.spa) => Partial<typeof spaFixture.spa>) {
  const content = await adminSpa.find()
  await adminSpa.save({ ...content, spa: { ...content.spa, ...change(content.spa) } })
}

beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  context.session = { user: { id: 'admin', role: 'admin', banned: false } }
  close = temporary.close
  vi.stubEnv('COMWIT_STORAGE_PUBLIC_BASE_URL', BASE)
  await seedSpa(uploads, spaFixture)
  therapists = Object.fromEntries((await spa.find()).therapists.map((therapist) => [therapist.slug, therapist]))
})
afterEach(() => {
  close()
  vi.unstubAllEnvs()
})

describe('같은 관리사를 같은 시각에 두 번 예약할 수 없다', () => {
  it('같은 시각을 원하는 요청 여덟 개가 동시에 와도 하나만 저장한다', async () => {
    const inputs = await Promise.all(Array.from({ length: 8 }, () => request('ga', '10:00', { courseId: LONG })))
    const results = await Promise.allSettled(inputs.map((input) => booking.create(input)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    for (const result of results)
      if (result.status === 'rejected') expect(String(result.reason)).toMatch(/방금 다른 분|방금 찬/)
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    // 60분 관리와 정리 시간 10분, 10분 칸 일곱 개
    expect(await takenSlots()).toHaveLength(7)
  })
  it('화면 검사를 모두 지나친 뒤에도 DB 가 일부만 겹친 시각을 막는다', async () => {
    const row = (code: string, from: string, to: string) => ({
      code, resourceId: therapists.ga.id, startsAt: `${day(3)}T${from}`, endsAt: `${day(3)}T${to}`, people: 1,
      name: '김결', phone: '010-0000-0000', memo: '', answers: '[]', lines: '[]', total: 0,
    })
    const made = await Promise.all([
      bookingRepository.create('time', row('AAAA-AAAA', '10:00', '10:40')),
      bookingRepository.create('time', row('BBBB-BBBB', '10:30', '11:10')),
    ])
    expect(made.filter(Boolean)).toHaveLength(1)
    // 거절한 예약은 예약 줄도, 겹치지 않은 나머지 칸도 남기지 않는다.
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    expect(await takenSlots()).toHaveLength(4)
  })
  it('길이가 다른 코스끼리도 겹치면 막고, 정리 시간이 지난 시각은 바로 받는다', async () => {
    await book('ga', '10:00', { courseId: LONG })
    // 10:00 부터 60분, 정리 10분이라 11:10 까지 찬다.
    for (const start of ['10:00', '10:30', '11:00']) await expect(book('ga', start), start).rejects.toThrow('방금 찬')
    // 앞쪽에서 들어와 겹치는 긴 관리도 막는다.
    await expect(book('ga', '09:30', { courseId: LONG })).rejects.toThrow('방금 찬')
    await expect(book('ga', '11:30')).resolves.toMatchObject({ status: 'requested', minutes: 20 })
    // 09:30 의 20분 관리는 09:50 에 끝나고 정리하면 10:00 이라 붙여서 받는다.
    await expect(book('ga', '09:30')).resolves.toBeTruthy()
  })
  it('맞닿은 두 시각의 요청이 동시에 와도 둘 다 받는다', async () => {
    const inputs = [await request('ga', '09:30'), await request('ga', '10:00')]
    await expect(Promise.all(inputs.map((input) => booking.create(input)))).resolves.toHaveLength(2)
  })
  it('다른 관리사는 같은 시각에 받는다', async () => {
    await book('ga', '15:00')
    await expect(book('na', '15:00')).resolves.toMatchObject({ therapistName: '나선생' })
  })
})

describe('코스 길이와 관리사마다의 시간표를 서버가 지킨다', () => {
  it('점심시간에 걸치거나 마감을 넘기는 시각을 거절한다', async () => {
    expect(await freeOn('ga', 60)).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'])
    await expect(book('ga', '13:00')).rejects.toThrow('코스 길이에 맞지 않는')
    await expect(book('ga', '12:30', { courseId: LONG })).rejects.toThrow('코스 길이에 맞지 않는')
    await expect(book('ga', '17:30', { courseId: LONG })).rejects.toThrow('코스 길이에 맞지 않는')
    // 관리가 점심 전에 끝나면 정리 시간은 점심에 걸쳐도 된다.
    await expect(book('ga', '12:00', { courseId: LONG })).resolves.toBeTruthy()
    await expect(book('ga', '14:00')).resolves.toBeTruthy()
  })
  it('관리사마다 다른 시간표를 따르고, 맡지 않는 코스를 받지 않는다', async () => {
    expect((await sheetOn('na')).windows).toEqual([[840, 1080]])
    await expect(book('na', '10:00')).rejects.toThrow('코스 길이에 맞지 않는')
    await expect(book('na', '15:00', { courseId: LONG })).rejects.toThrow('받지 않는 코스')
    await expect(book('na', '14:00')).resolves.toBeTruthy()
  })
  it('스파가 쉬는 날에는 어떤 관리사도 받지 않는다', async () => {
    await editSpa(({ hours }) => ({ hours: { ...hours, closures: [{ day: day(3), name: '학회' }, { day: day(4).slice(5), name: '개원 기념일' }] } }))
    for (const slug of ['ga', 'na']) {
      await expect(book(slug, '15:00')).rejects.toThrow('받지 않는 날')
      await expect(book(slug, '15:00', { day: day(4) })).rejects.toThrow('받지 않는 날')
      await expect(book(slug, '15:00', { day: day(5) })).resolves.toBeTruthy()
    }
    const { spa: info, therapists: views } = await spa.find()
    expect(visitDays(info, views, await booking.calendar()).slice(3, 6).map(({ state }) => state)).toEqual(['closed', 'closed', 'open'])
  })
  it('쉬는 요일을 바꾸면 달력과 신청에 바로 쓴다', async () => {
    const { id: _id, ...input } = (await adminTherapist.findAll())[0]
    const off = weekday(day(3))
    await adminTherapist.save(therapists.ga.id, { ...input, week: input.week.map((hour, index) => (index === off ? { ...hour, open: false } : { ...hour, opensAt: 600 })) })
    expect((await sheetOn('ga')).windows).toEqual([])
    await expect(book('ga', '15:00')).rejects.toThrow('받지 않는 날')
    // 여는 시각을 바꿔도 옛 시간이 남지 않는다.
    expect((await sheetOn('ga', 4)).windows).toEqual([[600, 780], [840, 1080]])
  })
  it('지난 날, 너무 먼 날, 간격에 맞지 않는 시각을 거절한다', async () => {
    await expect(book('ga', '10:00', { day: day(-1) })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book('ga', '10:00', { day: day(90) })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book('ga', '10:10')).rejects.toThrow('시각을 다시')
    await expect(book('ga', '10:00', { start: 605 })).rejects.toThrow('10분 단위')
    await expect(book('ga', '10:00', { day: '2026-02-30' })).rejects.toThrow('날짜를 골라')
    expect(await context.db!.select().from(bookings)).toHaveLength(0)
  })
  it('화면이 보낸 시간과 값을 믿지 않고, 값과 동의, 필수 질문을 확인한다', async () => {
    await expect(book('ga', '10:00', { minutes: 10 })).rejects.toThrow('코스 소요 시간이나 가격이 변경됐습니다')
    await expect(book('ga', '10:00', { agreed: false as true })).rejects.toThrow('개인정보')
    await expect(book('ga', '10:00', { price: 1 })).rejects.toThrow('코스 소요 시간이나 가격이 변경됐습니다')
    await expect(book('ga', '10:00', { courseId: '없는코스' })).rejects.toThrow('받지 않는 코스')
    await expect(book('ga', '10:00', { answers: {} })).rejects.toThrow('답해 주세요')
    await expect(book('ga', '10:00', { phone: '1234' })).rejects.toThrow('전화번호')
  })
  it('한 번호로 한 시간에 다섯 번까지만 받는다', async () => {
    for (const start of ['09:00', '09:30', '10:00', '10:30', '11:00']) await book('ga', start, { phone: '010-1111-1111' })
    await expect(book('ga', '14:00', { phone: '010-1111-1111' })).rejects.toThrow('전화로 문의')
  })
  it('공개 달력에는 누가 무엇을 예약했는지 나오지 않는다', async () => {
    await book('ga', '10:00', { name: '비밀손님' })
    await adminCalendar.block({ therapistId: therapists.ga.id, days: [day(3)], from: 900, to: 960, reason: '비밀사정' })
    const calendar = await booking.calendar()
    expect(JSON.stringify(calendar)).not.toMatch(/비밀|quick/)
    expect((await sheetOn('ga')).busy).toEqual([[600, 630], [900, 960]])
    expect(Object.keys(await sheetOn('ga'))).toEqual(['day', 'windows', 'busy'])
  })
})

describe('고른 길이를 통째로 비운다', () => {
  it('순서의 시간을 모두 더한 만큼 비우고, 예약에 순서와 방을 남긴다', async () => {
    // 20 + 60 + 20분, 정리 10분까지 11칸.
    const made = await book('ga', '10:00', { courseId: 'ripple' })
    expect(made).toMatchObject({ course: '100분', room: 'east 방', minutes: 100, price: 120_000 })
    expect(made.steps).toEqual([{ name: 'ripple 1', minutes: 20 }, { name: 'ripple 2', minutes: 60 }, { name: 'ripple 3', minutes: 20 }])
    expect(await takenSlots()).toHaveLength(11)
    for (const start of ['10:30', '11:00', '11:30']) await expect(book('ga', start), start).rejects.toThrow('방금 찬')
    await expect(book('ga', '12:00')).resolves.toBeTruthy()
  })
  it('코스를 나중에 바꿔도 이미 받은 예약은 그때의 순서와 값을 보여 준다', async () => {
    const mine = await book('ga', '10:00', { courseId: 'ripple' })
    await editSpa(({ courses }) => ({ courses: courses.map((course) => (course.id === 'ripple' ? { ...course, price: 1, steps: course.steps.slice(0, 1) } : course)).filter(({ id }) => id !== 'quick') }))
    expect(await booking.find(mine.code, mine.phone)).toMatchObject({ course: '100분', minutes: 100, price: 120_000 })
  })
  it('이어서 비지 않는 시각에는 긴 코스를 받지 않는다', async () => {
    await book('ga', '11:00')
    await expect(book('ga', '10:00', { courseId: 'ripple' })).rejects.toThrow('방금 찬')
    await expect(book('ga', '11:30', { courseId: 'ripple' })).rejects.toThrow('코스 길이에 맞지 않는')
    await expect(book('ga', '14:00', { courseId: 'ripple' })).resolves.toBeTruthy()
  })
  it('그 길이를 맡지 않는 관리사에게는 예약되지 않는다', async () => {
    await expect(book('na', '14:00', { courseId: 'ripple' })).rejects.toThrow('받지 않는 코스')
    await expect(book('na', '14:00')).resolves.toMatchObject({ course: '20분', minutes: 20, price: 10_000 })
  })
})

describe('방의 수보다 많은 손님을 받지 않는다', () => {
  it('방 하나를 두 사람이 같은 시간에 쓰게 저장할 수 없고, 시간이 나뉘면 된다', async () => {
    const { id, ...na } = (await adminTherapist.findAll()).find(({ name }) => name === '나선생')!
    await expect(adminTherapist.save(id, { ...na, roomId: 'east' })).rejects.toThrow('같은 시간에 써요')
    await expect(adminTherapist.save(null, { ...na, name: '다선생' })).rejects.toThrow('같은 시간에 써요')
    await expect(adminTherapist.save(id, { ...na, roomId: 'hall' })).rejects.toThrow('방을 골라')
    const week = na.week.map((hour) => ({ ...hour, opensAt: 540, closesAt: 840 }))
    await expect(adminTherapist.save(null, { ...na, name: '다선생', week })).resolves.toBeUndefined()
  })
  it('쓰고 있는 방을 지우거나 예약을 받지 않는 공간으로 바꿀 수 없다', async () => {
    await expect(editSpa(({ space }) => ({ space: space.filter(({ id }) => id !== 'west') }))).rejects.toThrow('쓰는 방이 없어요')
    await expect(editSpa(({ space }) => ({ space: space.map((item) => (item.id === 'west' ? { ...item, room: false } : item)) }))).rejects.toThrow('쓰는 방이 없어요')
  })
})

describe('예약의 상태', () => {
  it('신청한 분은 예약번호와 전화번호가 모두 맞아야 보고, 확정 전까지만 취소한다', async () => {
    const mine = await book('ga', '10:00')
    expect(await booking.find(mine.code.toLowerCase(), mine.phone.replaceAll('-', ''))).toMatchObject({ id: mine.id })
    expect(await booking.find(mine.code, '010-9999-9999')).toBeNull()
    await adminBooking.setStatus(mine.id, 'requested', 'confirmed')
    await expect(booking.cancel(mine.code, mine.phone)).rejects.toThrow('전화로 취소')
    const other = await book('na', '15:00')
    expect(await booking.cancel(other.code, other.phone)).toMatchObject({ status: 'cancelled' })
    await expect(book('na', '15:00')).resolves.toBeTruthy()
  })
  it('취소하면 시각이 다시 열리고, 그 사이 찼으면 되살릴 수 없다', async () => {
    const first = await book('ga', '10:00')
    await adminBooking.setStatus(first.id, 'requested', 'cancelled')
    expect(await takenSlots()).toHaveLength(0)
    const second = await book('ga', '10:00', { courseId: LONG })
    await expect(adminBooking.setStatus(first.id, 'cancelled', 'requested')).rejects.toThrow('다른 예약이 들어온')
    await adminBooking.setStatus(second.id, 'requested', 'cancelled')
    await adminBooking.setStatus(first.id, 'cancelled', 'requested')
    expect(await takenSlots()).toEqual(['10:00', '10:10', '10:20'])
  })
  it('화면에서 보던 상태가 아니면 바꾸지 않는다', async () => {
    const mine = await book('ga', '10:00')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await expect(adminBooking.setStatus(mine.id, 'requested', 'confirmed')).rejects.toThrow('그 사이 상태가')
    await expect(adminBooking.setStatus(mine.id, 'cancelled', 'done')).rejects.toThrow('이 상태로는')
  })
  it('신청한 분의 취소와 스파의 확정이 동시에 와도 하나만 이긴다', async () => {
    const mine = await book('ga', '10:00')
    await Promise.allSettled([booking.cancel(mine.code, mine.phone), adminBooking.setStatus(mine.id, 'requested', 'confirmed')])
    const { status } = (await adminBooking.find(mine.id))!
    expect(await takenSlots()).toHaveLength(status === 'cancelled' ? 0 : 3)
  })
  it('목록에서 상태와 이름으로 찾고, 마친 예약만 완전히 지운다', async () => {
    const mine = await book('ga', '10:00', { name: '김보름' })
    await book('na', '15:00')
    expect(await adminBooking.counts()).toEqual({ requested: 2, confirmed: 0, cancelled: 0, done: 0 })
    expect((await adminBooking.findAll({ status: null, search: '보름' }, all)).items).toMatchObject([{ id: mine.id, therapistName: '가선생' }])
    expect((await adminBooking.findAll({ status: 'done', search: '' }, all)).total).toBe(0)
    await adminBooking.setNote(mine.id, '세게')
    await expect(adminBooking.remove(mine.id)).rejects.toThrow('마친 예약만')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminBooking.remove(mine.id)
    expect(await adminBooking.find(mine.id)).toBeNull()
  })
})

describe('관리자', () => {
  it('로그인하지 않으면 아무것도 읽거나 쓰지 못한다', async () => {
    const mine = await book('ga', '10:00')
    const content = await adminSpa.find()
    const [therapist] = await adminTherapist.findAll()
    for (const session of [null, { user: { id: 'x', role: 'user', banned: false } }, { user: { id: 'x', role: 'admin', banned: true } }]) {
      context.session = session
      for (const work of [
        () => adminBooking.findAll({ status: null, search: '' }, all),
        () => adminBooking.find(mine.id),
        () => adminBooking.counts(),
        () => adminBooking.setStatus(mine.id, 'requested', 'confirmed'),
        () => adminBooking.setNote(mine.id, ''),
        () => adminBooking.remove(mine.id),
        () => adminCalendar.find(day(0), day(7)),
        () => adminCalendar.block({ therapistId: therapist.id, days: [day(3)], from: 600, to: 660, reason: '' }),
        () => adminCalendar.unblock([therapist.id]),
        () => adminTherapist.findAll(),
        () => adminTherapist.save(therapist.id, therapist),
        () => adminTherapist.reorder([therapist.id]),
        () => adminSpa.find(),
        () => adminSpa.save(content),
        () => adminMedia.prepare('image/webp'),
      ])
        await expect(work()).rejects.toThrow('관리자 로그인이 필요해요.')
    }
  })
  it('막은 시간은 예약되지 않고, 예약이 하나라도 섞이면 아무 날도 막지 않는다', async () => {
    const therapistId = therapists.ga.id
    await adminCalendar.block({ therapistId, days: [day(3), day(4)], from: 600, to: 720, reason: '학회' })
    await expect(book('ga', '10:30')).rejects.toThrow('방금 찬')
    await expect(book('ga', '09:30', { courseId: LONG })).rejects.toThrow('방금 찬')
    await expect(book('ga', '09:30')).resolves.toBeTruthy()
    await expect(book('na', '14:00')).resolves.toBeTruthy()
    await book('ga', '15:00', { day: day(5) })
    await expect(adminCalendar.block({ therapistId, days: [day(6), day(5)], from: 540, to: 1080, reason: '휴가' })).rejects.toThrow('예약이 있거나')
    const [sheets] = (await adminCalendar.find(day(3), day(7))).therapists.filter(({ id }) => id === therapistId)
    expect(sheets.days.map(({ blocks, visits }) => [blocks.map(({ from, to, reason }) => [from, to, reason]), visits.map(({ from, name }) => [from, name])])).toEqual([
      [[[600, 720, '학회']], [[570, '김결']]], [[[600, 720, '학회']], []], [[], [[900, '김결']]], [[], []],
    ])
    await adminCalendar.unblock([sheets.days[0].blocks[0].id])
    await expect(book('ga', '10:30')).resolves.toBeTruthy()
    await expect(book('ga', '10:30', { day: day(4) })).rejects.toThrow('방금 찬')
  })
  it('한 달을 하루 종일 막아도 저장하고, 첫 화면에는 그 관리사 없이 센 상태가 나온다', async () => {
    const days = Array.from({ length: 31 }, (_, index) => day(index + 1))
    for (const slug of ['ga', 'na']) await adminCalendar.block({ therapistId: therapists[slug].id, days, from: 540, to: 1080, reason: '공사' })
    const { spa: info, therapists: views } = await spa.find()
    expect(new Set(visitDays(info, views, await booking.calendar()).slice(1, 32).map(({ state }) => state))).toEqual(new Set(['full']))
  })
  it('예약과 막기가 동시에 와도 한쪽만 된다', async () => {
    const input = await request('ga', '10:00')
    const results = await Promise.allSettled([booking.create(input), adminCalendar.block({ therapistId: therapists.ga.id, days: [day(3)], from: 540, to: 1080, reason: '' })])
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
  })
  it('예약이 남은 날은 쉬는 날로 바꿀 수 없다', async () => {
    const mine = await book('ga', '10:00')
    const close = () => editSpa(({ hours }) => ({ hours: { ...hours, closures: [{ day: day(3), name: '휴무' }] } }))
    await expect(close()).rejects.toThrow('예약이 있어요')
    const { id, ...input } = (await adminTherapist.findAll())[0]
    const rest = { ...input, week: input.week.map((hour, index) => (index === weekday(day(3)) ? { ...hour, open: false } : hour)) }
    await expect(adminTherapist.save(id, rest)).rejects.toThrow('예약이 있어요')
    await expect(adminTherapist.save(id, { ...input, active: false })).rejects.toThrow('남은 예약')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminTherapist.save(id, rest)
    await expect(close()).resolves.toBeUndefined()
  })
  it('관리사를 더하고 차례를 바꾸고 숨긴다. 올린 사진만 쓴다', async () => {
    const list = await adminTherapist.findAll()
    const { id, ...na } = list.find(({ name }) => name === '나선생')!
    await adminTherapist.reorder([id, ...list.filter((item) => item.id !== id).map((item) => item.id)])
    expect((await spa.find()).therapists[0].name).toBe('나선생')
    await adminTherapist.save(null, { ...na, name: '다선생', week: na.week.map((hour) => ({ ...hour, opensAt: 540, closesAt: 840 })) })
    expect((await spa.find()).therapists.at(-1)!.name).toBe('다선생')
    await adminTherapist.save(id, { ...na, active: false })
    expect((await spa.find()).therapists.map(({ name }) => name)).toEqual(['가선생', '다선생'])
    await expect(book('na', '14:00')).rejects.toThrow('받지 않는 코스')
    await expect(adminTherapist.save(id, { ...na, photo: { ...na.photo, url: 'https://other.invalid/a.webp' } })).rejects.toThrow('올린 사진만')
  })
  it('스파 정보와 예약 질문을 고치면 화면과 신청에 바로 쓴다', async () => {
    const content = await adminSpa.find()
    await adminSpa.save({
      spa: { ...content.spa, koreanName: '새 이름', booking: { ...content.spa.booking, months: 1, step: 60 } },
      questions: [{ ...content.questions[0], label: '처음 오세요?' }, { id: null, label: '보호자 이름', kind: 'text', options: [], required: false }],
    })
    const saved = await spa.find()
    expect(saved.spa.koreanName).toBe('새 이름')
    expect((await booking.calendar()).therapists[therapists.ga.id].length).toBeLessThan(33)
    await expect(book('ga', '10:30')).rejects.toThrow('시각을 다시')
    const made = await book('ga', '10:00', { answers: { [saved.questions[0].id]: '네', [saved.questions[1].id]: '김보호' } })
    expect(made.answers).toEqual([{ label: '처음 오세요?', value: '네' }, { label: '보호자 이름', value: '김보호' }])
  })
})
