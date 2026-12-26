import {
  bookableUntil, daysFrom, formatPhone, joinSlots, kstNow, momentOf, slotsOf, startProblem, timeOf, workSpans, type DaySheet, type Rate,
} from '@/lib/booking'
import {
  bookingCode, bookingSchema, canDo, courseMinutes, courseName, findCourse, readAnswers, readCode, weekRates, type Booking, type Therapist, type VisitCalendar,
} from '@/lib/spa'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { SpaAPI } from '@/services/app/api/spa'
import { spa, therapists as items, questions } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleVisits } from './occupancy'

const therapists: Therapist[] = items.filter(({ active }) => active).map(({ active: _active, ...therapist }) => ({ ...therapist, id: therapist.slug }))

/** 테스트, 스토리, `pnpm seed:spa` 이 함께 쓰는 견본 내용 */
export const sampleData = { spa, therapists: items, questions }

export const sampleSpaApi: SpaAPI = {
  find: async () => structuredClone({ spa, therapists, questions }),
}

/** 예약이 차지하는 시간. 관리 뒤에 정리하는 시간까지 넣는다. */
const spanOf = (start: number, minutes: number) =>
  slotsOf('time', momentOf('2000-01-01', start), momentOf('2000-01-01', start + minutes + spa.booking.buffer)).map(timeOf)

export function sampleCalendar(at = new Date()): VisitCalendar {
  const now = kstNow(at)
  const days = daysFrom(now.day, bookableUntil(now.day, spa.booking.months))
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const sheets = (therapist: Therapist, index: number, rates: Rate[]): DaySheet[] =>
    days.map((day) => {
      const windows = workSpans(spa.hours, rates, day)
      const slots = [...sampleVisits(spa.hours, index, day, windows), ...mine.filter((booking) => booking.therapistId === therapist.id && booking.day === day)]
        .flatMap(({ start, minutes }) => spanOf(start, minutes))
      return { day, windows, busy: joinSlots([...new Set(slots)]) }
    })
  return { now, therapists: Object.fromEntries(therapists.map((therapist, index) => [therapist.id, sheets(therapist, index, weekRates(therapist.week))])) }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { therapistId, courseId, day, start, minutes, price, answers, agreed: _agreed, ...person } = parsed.data
    const therapist = therapists.find(({ id }) => id === therapistId)
    const course = findCourse(spa, courseId)
    if (!therapist || !course || !canDo(therapist, course)) throw new Error('현재 예약을 받지 않는 코스입니다. 다른 코스를 선택해 주세요.')
    if (courseMinutes(course) !== minutes || course.price !== price) throw new Error('코스 소요 시간이나 가격이 변경됐습니다. 방문 시간을 다시 선택해 주세요.')
    const calendar = sampleCalendar()
    const problem = startProblem(calendar.therapists[therapistId].find((sheet) => sheet.day === day), start, minutes, spa.booking, calendar.now)
    if (problem) throw new Error(problem)
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person, id: code, code, therapistId, therapistName: therapist.name, day, start, minutes, price,
      course: courseName(course), steps: course.steps.map(({ name, minutes }) => ({ name, minutes })), room: spa.space.find(({ id }) => id === therapist.roomId)?.name ?? '',
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('예약을 찾지 못했어요.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleVisits } from './occupancy'
