import { addDays, daysFrom, joinSlots, kstNow, weekday, workSpans, type Day, type Minute } from '../../../src/lib/booking'
import { byLength, canDo, courseMinutes, courseName, weekRates, type BookingStatus } from '../../../src/lib/spa'
import { sampleData, sampleVisits } from '../../../src/lib/sample-spa'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminSheet } from '../../../src/services/admin/api/calendar'
import type { AdminSpaAPI } from '../../../src/services/admin/api/spa'
import type { AdminTherapist } from '../../../src/services/admin/api/therapist'

type SpaContent = Awaited<ReturnType<AdminSpaAPI['find']>>
type Block = { id: string; therapistId: string; day: Day; from: Minute; to: Minute; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
const MEMOS = ['차를 가져가요. 한 자리 비워 주세요.', '', '', '목 왼쪽은 약하게 눌러 주세요.', '', '']

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 시각은 손님 화면과 같다. */
function make() {
  const now = kstNow()
  const therapists: AdminTherapist[] = sampleData.therapists.map(({ slug, ...therapist }) => ({ ...structuredClone(therapist), id: slug }))
  const { spa: info } = sampleData
  const courses = byLength(info.courses).reverse()
  const bookings: AdminBooking[] = []
  therapists.forEach((therapist, index) => {
    for (const day of daysFrom(addDays(now.day, -10), addDays(now.day, 45)))
      for (const { start, minutes } of sampleVisits(info.hours, index, day, workSpans(info.hours, weekRates(therapist.week), day))) {
        const count = bookings.length
        // 견본에서 잡아 둔 길이 안에 끝나는 가장 긴 코스를 붙인다.
        const course = courses.find((item) => canDo(therapist, item) && courseMinutes(item) <= minutes) ?? courses.at(-1)!
        const passed = day < now.day || (day === now.day && start + minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        bookings.push({
          id: `b${count}`, code: `A${String(count % 90 + 10)}K-STN${2 + (count % 8)}`, therapistId: therapist.id, therapistName: therapist.name, course: courseName(course), steps: course.steps.map((step) => ({ name: step.name, minutes: step.minutes })), room: info.space.find(({ id }) => id === therapist.roomId)!.name,
          day, start, minutes: courseMinutes(course), price: course.price, name: NAMES[count % NAMES.length], phone: '010-0000-0000', memo: MEMOS[count % MEMOS.length],
          answers: [{ label: '저희 스파는 처음이세요?', value: count % 3 ? '다녀간 적 있어요' : '처음이에요' }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  })
  const spa: SpaContent = structuredClone({ spa: sampleData.spa, questions: sampleData.questions })
  return { now, therapists, blocks: [] as Block[], bookings, spa }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function sheetOf(therapist: AdminTherapist, day: Day): AdminSheet {
  const { hours, booking } = data.spa.spa
  const visits = data.bookings
    .filter((item) => item.therapistId === therapist.id && item.day === day && item.status !== 'cancelled')
    .map((item) => ({ id: item.id, from: item.start, to: item.start + item.minutes + booking.buffer, name: item.name, status: item.status, course: item.course }))
  const blocks = data.blocks.filter((item) => item.therapistId === therapist.id && item.day === day).map(({ id, from, to, reason }) => ({ id, from, to, reason }))
  const slots = [...visits, ...blocks].flatMap(({ from, to }) => Array.from({ length: (to - from) / 10 }, (_, index) => from + index * 10))
  return { day, windows: workSpans(hours, weekRates(therapist.week), day), busy: joinSlots(slots), visits, blocks }
}
