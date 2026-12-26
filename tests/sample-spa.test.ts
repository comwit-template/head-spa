import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/spa'
import { addDays, dayOf, momentOf } from '@/lib/booking'
import { byLength, canDo, courseMinutes, courseName, DAY_NOTE, openings, questionSchema, roomClash, spaSchema, therapistSchema, visitDays, visitTimes, type VisitPick } from '@/lib/spa'
import { sampleBooking, sampleCalendar, sampleSpaApi, sampleData } from '@/lib/sample-spa'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { spa, therapists, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openDays = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(spaSchema.safeParse(spa).error).toBeUndefined()
    for (const { slug, ...therapist } of therapists) expect(therapistSchema.safeParse(therapist).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('코스마다 맡는 관리사가 있고, 관리사는 있는 코스만 맡는다. 방은 겹치지 않는다', () => {
    const ids = spa.courses.map(({ id }) => id)
    for (const course of spa.courses) expect(therapists.some((therapist) => canDo(therapist, course)), course.id).toBe(true)
    for (const { slug, courseIds } of therapists) expect(courseIds.filter((id) => !ids.includes(id)), slug).toEqual([])
    expect(roomClash(spa, therapists)).toBeNull()
  })
  it('짧은 코스부터 길이가 점점 길어진다', () => {
    const lengths = byLength(spa.courses).map(courseMinutes)
    expect(lengths).toEqual([...new Set(lengths)].sort((x, y) => x - y))
  })
  it('상처나 수술 뒤에는 먼저 물어보라고 적는다', () => {
    expect(JSON.stringify(spa.guides)).toMatch(/상처.*수술.*전화로 먼저/)
  })
  it('효과를 약속하거나 지어낸 이력을 적지 않는다', () => {
    const words = JSON.stringify([spa, therapists])
    expect(words.match(/치료|탈모|발모|혈액|순환|효과|개선|완화|재생|후기|할인|이벤트|무료|최고|최초|유일|1위|수상|경력|\d+년 ?차/g)).toBeNull()
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날이 함께 있다', async () => {
    const { therapists: views } = await sampleSpaApi.find()
    for (const now of openDays) {
      const states = visitDays(spa, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.therapists))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.therapists[id].find(({ day }) => day === sheet.day))
  })
})

describe('첫 화면과 예약 달력은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 휴무는 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { therapists: views } = await sampleSpaApi.find()
    const picks: VisitPick[] = [null, ...spa.courses].flatMap((course) => [null, ...views].map((therapist) => ({ course, therapist })))
    for (const now of openDays.slice(0, 4)) {
      const calendar = sampleCalendar(now)
      const home = visitDays(spa, views, calendar)
      for (const pick of picks) {
        const page = visitDays(spa, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          expect(visitTimes(spa, views, calendar, pick, day).length > 0, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('코스마다 맡는 관리사의 가장 가까운 시각이 두 주 안에 있고, 그 길이가 통째로 비어 있다', async () => {
    const { therapists: views } = await sampleSpaApi.find()
    for (const now of openDays.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      for (const course of spa.courses) {
        const minutes = courseMinutes(course)
        const found = openings(spa, views, calendar, course)
        expect(found.length, course.id).toBeGreaterThan(0)
        expect(found.some(({ day }) => day <= addDays(calendar.now.day, 14)), `${course.id} ${calendar.now.day}`).toBe(true)
        for (const { therapist, day, starts } of found) {
          expect(canDo(therapist, course)).toBe(true)
          const { windows, busy } = calendar.therapists[therapist.id].find((sheet) => sheet.day === day)!
          for (const start of starts) {
            expect(windows.some(([from, to]) => from <= start && start + minutes <= to)).toBe(true)
            expect(busy.every(([from, to]) => to <= start || start + minutes <= from)).toBe(true)
          }
        }
      }
    }
  })
  it('화면은 하루의 상태를 직접 계산하지 않는다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    expect(read('_components/course-booking.tsx')).toContain('openings(spa, therapists, calendar, course)')
    expect(read('page/reserve/use-draft.ts')).toContain('visitDays(spa, therapists, calendar')
    for (const file of ['page/home/time-finder.tsx', 'page/reserve/use-draft.ts', '_components/visit-calendar.tsx', '_components/course-booking.tsx', 'page/reserve/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'|'휴무'/)
  })
})

describe('견본 예약', () => {
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 시각이 찬다', async () => {
    const { spa: info, therapists: views, questions: asked } = await sampleSpaApi.find()
    const course = info.courses[0]
    const minutes = courseMinutes(course)
    const times = async () => {
      const calendar = await sampleBooking.calendar()
      const { day } = visitDays(info, views, calendar, { course, therapist: null }).slice(1).find(({ state }) => state === 'open')!
      return { day, times: visitTimes(info, views, calendar, { course, therapist: null }, day) }
    }
    const before = await times()
    const [{ start, therapist }] = before.times
    const input = {
      therapistId: therapist.id, courseId: course.id, day: before.day, start, minutes, price: course.price, name: '김결', phone: '01000000000', memo: '',
      answers: Object.fromEntries(asked.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true as const,
    }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ therapistName: therapist.name, course: courseName(course), status: 'requested', phone: '010-0000-0000', minutes, price: course.price })
    await expect(sampleBooking.create(input)).rejects.toThrow('방금 찬')
    // 관리와 정리 시간이 끝나는 시각까지 그 관리사의 칸이 찬다.
    const sheet = (await sampleBooking.calendar()).therapists[therapist.id].find(({ day }) => day === before.day)!
    const until = start + minutes + info.booking.buffer
    expect(dayOf(momentOf(before.day, until))).toBe(before.day)
    expect(sheet.busy.some(([from, to]) => from <= start && until <= to)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('맡지 않는 코스, 바뀐 시간과 값, 동의하지 않은 신청을 받지 않는다', async () => {
    const input = (therapistId: string, courseId: string) => {
      const course = spa.courses.find(({ id }) => id === courseId)!
      return { therapistId, courseId, day: addDays('2026-12-24', 3), start: 660, minutes: courseMinutes(course), price: course.price, name: '김결', phone: '01000000000', memo: '', answers: {}, agreed: true as const }
    }
    const picky = therapists.find(({ courseIds }) => courseIds.length < spa.courses.length)
    if (picky) await expect(sampleBooking.create(input(picky.slug, spa.courses.find((course) => !canDo(picky, course))!.id))).rejects.toThrow('받지 않는 코스')
    const mine = input(therapists[0].slug, therapists[0].courseIds[0])
    await expect(sampleBooking.create({ ...mine, minutes: 10 })).rejects.toThrow('코스 소요 시간이나 가격이 변경됐습니다')
    await expect(sampleBooking.create({ ...mine, price: 0 })).rejects.toThrow('코스 소요 시간이나 가격이 변경됐습니다')
    await expect(sampleBooking.create({ ...mine, agreed: false as true })).rejects.toThrow('개인정보')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleSpaApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
