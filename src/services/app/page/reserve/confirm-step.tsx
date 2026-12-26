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
    ['가격', won(course.price)],
    ['관리 순서', course.steps.map(({ name, minutes }) => `${name} ${minutes}분`).join(', ')],
    ['관리사', `${therapist.name} ${therapist.role}`],
    ...spa.space.filter(({ id }) => id === therapist.roomId).map(({ name }) => ['관리실', name]),
    ['방문 일시', `${dayLabel(day)} ${clockLabel(start)}`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['요청사항', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>{sampleSite ? '예약 체험 내역 확인' : '예약 신청 내용 확인'}</h1>
      {sampleSite ? <p className="mt-4 bg-primary-surface px-4 py-3 text-body text-pretty text-primary-surface-foreground">이 브라우저에만 저장합니다. 매장에 예약을 신청하거나 결제하지 않습니다.</p> : null}
      <dl className="mt-7 border-t border-border-strong">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {sampleSite ? null : <p className="mt-6 max-w-xl text-body text-pretty text-soft-foreground">예약 확정 여부는 전화나 문자로 안내합니다. 결제는 관리 후 매장에서 받습니다.</p>}
      {spa.booking.cancel ? <p className="mt-4 max-w-xl text-body text-pretty text-soft-foreground">매장 취소 안내 · {spa.booking.cancel}</p> : null}
    </>
  )
}
