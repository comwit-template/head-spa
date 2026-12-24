'use client'

import { clockLabel, dayLabel } from '@/lib/booking'
import { courseMinutes, won } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { latin, Photo } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 고른 시간과 그 안에 하는 일, 관리사, 시각을 차례로 채운다. */
export function Summary(props: BarProps) {
  const { course, therapist, day, time } = props.draft
  if (!course || props.step === 'course') return null
  const who = time?.therapist ?? therapist
  return (
    <aside aria-label="고른 예약" className="hidden self-start lg:sticky lg:top-24 lg:block">
      <Photo image={course.image} alt="" sizes="352px" className="aspect-[3/2] w-full" />
      <p className="mt-6 flex items-baseline gap-2"><span className={cn(latin, 'text-[5rem]')}>{courseMinutes(course)}</span><span className="text-body">분</span></p>
      <p className="mt-4 text-label text-pretty text-soft-foreground">{course.steps.map(({ name, minutes }) => `${name} ${minutes}`).join(', ')}</p>
      <dl className="mt-5 border-t border-border-strong text-body">
        {[
          ['관리사', who ? who.name : '누구든 좋아요'],
          ['시각', day ? `${dayLabel(day)}${time ? ` ${clockLabel(time.start)}` : ''}` : '–'],
          ['가격', won(course.price)],
        ].map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 border-b border-border py-3"><dt className="shrink-0 text-muted-foreground">{name}</dt><dd className="text-right tabular-nums">{value}</dd></div>
        ))}
      </dl>
      <div className="mt-6"><NextButton {...props} /></div>
    </aside>
  )
}
