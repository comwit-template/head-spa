import { dayState, startsOn, WEEKDAYS, type Day, type DaySheet, type DayState, type Minute, type Rate } from '@/lib/booking'
import type { Course, Therapist, TherapistInput, Spa, VisitCalendar } from './types'
import { canDo, courseMinutes } from './course'

/** 고른 것. 관리사를 고르지 않았으면 null 이고 누구든 괜찮다는 뜻이다. */
export type VisitPick = { course: Course | null; therapist: Therapist | null }
/** 달력 한 칸. away 는 스파는 열지만 고른 코스나 관리사로는 받을 시각이 없는 날이다. */
export type VisitDay = { day: Day; state: DayState | 'away' }

export const DAY_NOTE: Record<VisitDay['state'], string> = { open: '가능', full: '마감', closed: '휴무', away: '자리 없음' }

export const therapistsFor = (therapists: Therapist[], { course, therapist }: VisitPick): Therapist[] =>
  (therapist ? [therapist] : therapists).filter((item) => !course || canDo(item, course))

const shortest = ({ courses }: Spa) => Math.min(...courses.map(courseMinutes))
const sheetOf = (calendar: VisitCalendar, therapist: Therapist, day: Day): DaySheet | undefined =>
  calendar.therapists[therapist.id]?.find((sheet) => sheet.day === day)
const daysOf = (therapists: Therapist[], calendar: VisitCalendar): Day[] => (calendar.therapists[therapists[0]?.id] ?? []).map(({ day }) => day)

/**
 * 첫 화면과 예약 달력이 함께 쓰는 하루하루의 상태.
 * 마감과 휴무는 스파 전체로만 정하므로 무엇을 골랐든, 어느 화면에서 보든 같은 날은 같은 말이 나온다.
 * 고른 코스나 관리사 때문에 받을 수 없는 날은 마감이 아니라 '자리 없음'이다.
 */
export function visitDays(spa: Spa, therapists: Therapist[], calendar: VisitCalendar, pick: VisitPick = { course: null, therapist: null }): VisitDay[] {
  return daysOf(therapists, calendar).map((day) => {
    const sheets = therapists.flatMap((therapist) => sheetOf(calendar, therapist, day) ?? [])
    const state = dayState(sheets, shortest(spa), spa.booking, calendar.now)
    const picked = pick.course || pick.therapist
    return { day, state: state === 'open' && picked && !visitTimes(spa, therapists, calendar, pick, day).length ? 'away' : state }
  })
}

export type VisitTime = { start: Minute; therapist: Therapist }
/** 그날 고를 수 있는 시각. 걸리는 시간이 통째로 비어 있는 시각만 준다. 누구든 괜찮으면 그 시각에 비어 있는 첫 관리사를 붙인다. */
export function visitTimes(spa: Spa, therapists: Therapist[], calendar: VisitCalendar, pick: VisitPick, day: Day): VisitTime[] {
  const minutes = pick.course ? courseMinutes(pick.course) : shortest(spa)
  const times = new Map<Minute, Therapist>()
  for (const therapist of therapistsFor(therapists, pick)) {
    const sheet = sheetOf(calendar, therapist, day)
    if (sheet) for (const start of startsOn(sheet, minutes, spa.booking, calendar.now)) if (!times.has(start)) times.set(start, therapist)
  }
  return [...times].map(([start, therapist]) => ({ start, therapist })).sort((a, b) => a.start - b.start)
}

export type Opening = { therapist: Therapist; day: Day; starts: Minute[] }
/** 이 코스를 맡는 관리사마다 가장 가까운 날과 그날의 시각. 두 달 안에 자리가 없는 분은 뺀다. */
export function openings(spa: Spa, therapists: Therapist[], calendar: VisitCalendar, course: Course): Opening[] {
  return therapistsFor(therapists, { course, therapist: null }).flatMap((therapist) => {
    for (const day of daysOf(therapists, calendar)) {
      const starts = visitTimes(spa, therapists, calendar, { course, therapist }, day).map(({ start }) => start)
      if (starts.length) return [{ therapist, day, starts }]
    }
    return []
  })
}

/** 화 · 수 · 금 처럼 일하는 요일. 스파가 쉬는 요일은 뺀다. */
export const workDays = (spa: Spa, week: TherapistInput['week']): string =>
  [1, 2, 3, 4, 5, 6, 0].filter((day) => week[day].open && spa.hours.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')

/** 요일마다 일하는 시간을 표에 넣는 줄로 바꾼다. 값은 코스마다 정하므로 0 으로 둔다. */
export const weekRates = (week: TherapistInput['week']): Rate[] => week.map((hour, day) => ({ ...hour, day: String(day), price: 0 }))

/** 스파가 한 주 가운데 가장 일찍 여는 시각과 가장 늦게 닫는 시각 */
export function openRange({ hours }: Spa): { from: Minute; to: Minute } {
  const open = hours.week.filter((hour) => hour.open)
  if (!open.length) return { from: 600, to: 1200 }
  return { from: Math.min(...open.map(({ opensAt }) => opensAt)), to: Math.max(...open.map(({ closesAt }) => closesAt)) }
}
