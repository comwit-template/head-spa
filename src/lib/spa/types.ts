import type { z } from 'zod'
import type { DaySheet, Now, Minute, Day } from '@/lib/booking'
import type * as schema from './schema'

export type Spa = z.infer<typeof schema.spaSchema>
export type Course = z.infer<typeof schema.courseSchema>
export type Step = z.infer<typeof schema.stepSchema>
export type Tool = z.infer<typeof schema.toolSchema>
export type Place = z.infer<typeof schema.placeSchema>
export type TherapistInput = z.infer<typeof schema.therapistSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 관리사 */
export type Therapist = Omit<TherapistInput, 'active'> & { id: string; slug: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 관리사 수가 적어 한 번에 읽는다. */
export type SpaView = { spa: Spa; therapists: Therapist[]; questions: Question[] }

/** 예약을 받는 날까지 관리사마다의 하루. 누가 예약했는지는 담지 않는다. */
export type VisitCalendar = { now: Now; therapists: Record<string, DaySheet[]> }

export type Booking = {
  id: string
  code: string
  therapistId: string
  therapistName: string
  /** 90분처럼 적는 코스의 길이. 예약한 때의 것을 남긴다. */
  course: string
  /** 예약한 때의 순서 */
  steps: { name: string; minutes: number }[]
  room: string
  day: Day
  start: Minute
  /** 코스에 걸리는 시간. 정리 시간은 넣지 않는다. */
  minutes: number
  price: number
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
