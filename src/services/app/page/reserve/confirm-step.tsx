'use client'

import { clockLabel, dayLabel, type Day } from '@/lib/booking'
import { courseName, won, type Course, type Question, type Spa, type Therapist } from '@/lib/spa'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle } from '@/services/app/_components'
import type { Person } from './person-step'

export function ConfirmStep({ spa, visit, person, questions }: { spa: Spa; visit: { course: Course; therapist: Therapist; day: Day; start: number }; person: Person; questions: Question[] }) {
  const { course, therapist, day, start } = visit
  const rows = [
    ['코스', courseName(course)],
    ['하는 일', course.steps.map(({ name, minutes }) => `${name} ${minutes}분`).join(', ')],
    ['관리사', `${therapist.name} ${therapist.role}`],
    ...spa.space.filter(({ id }) => id === therapist.roomId).map(({ name }) => ['방', name]),
    ['시각', `${dayLabel(day)} ${clockLabel(start)}`],
    ['가격', won(course.price)],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['미리 하고 싶은 말', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      <dl className="mt-7 border-t border-border-strong">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 max-w-xl text-body text-pretty text-soft-foreground">저희가 확인하고 전화나 문자로 확정을 알려 드려요. 돈은 끝난 뒤 스파에서 내세요.{spa.booking.cancel ? ` ${spa.booking.cancel}` : ''}</p>
      {sampleSite ? <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">지금은 견본이라 신청해도 스파에 접수되지 않고 이 브라우저에만 남아요.</p> : null}
    </>
  )
}
