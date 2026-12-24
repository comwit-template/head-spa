'use client'

import Link from 'next/link'
import { addDays, clock, dayLabel, type Day } from '@/lib/booking'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { focusRing } from '@/lib/interaction'
import { courseName, openings, therapistsFor, type Course, type Spa, type Therapist } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { useVisits } from './use-visits'

const dayWord = (day: Day, today: Day) => (day === today ? '오늘' : day === addDays(today, 1) ? `내일, ${dayLabel(day)}` : dayLabel(day))
const cell = cn('flex h-12 items-center justify-center border border-border-strong text-body tabular-nums transition-colors hover:border-foreground hover:bg-foreground hover:text-background', focusRing)

/** 고른 길이가 통째로 비는 가장 가까운 시각을 관리사마다 보여 준다. 누르면 예약자를 적는 단계로 바로 간다. */
export function CourseBooking({ spa, therapists, course }: { spa: Spa; therapists: Therapist[]; course: Course }) {
  const { calendar, failed } = useVisits()
  const able = therapistsFor(therapists, { course, therapist: null })
  const open = calendar ? openings(spa, therapists, calendar, course) : null
  return (
    <section aria-label={`${courseName(course)}이 비는 시각`}>
      <h3 className="text-body text-soft-foreground"><span className="text-foreground">{courseName(course)}</span>이 이어서 비는 가장 가까운 시각</h3>
      <ul className="mt-5 grid gap-x-10 gap-y-7 md:grid-cols-3">
        {able.map((therapist) => {
          const found = open?.find((item) => item.therapist.id === therapist.id)
          const start = `/reserve?course=${course.id}&therapist=${therapist.slug}`
          return (
            <li key={therapist.id} className="border-t border-border-strong pt-3.5">
              <p className="flex items-baseline justify-between gap-3">
                <span className="text-body font-medium">{therapist.name}</span>
                <span className="text-label text-muted-foreground">{found && calendar ? dayWord(found.day, calendar.now.day) : ''}</span>
              </p>
              {open === null && !failed ? <Skeleton className="mt-3 h-12 w-full" /> : null}
              {found ? (
                <>
                  <ul className="mt-3 grid grid-cols-3 gap-1.5" aria-label={`${therapist.name}, 가장 가까운 시각`}>
                    {found.starts.slice(0, 3).map((time) => (
                      <li key={time}><Link href={`${start}&day=${found.day}&at=${clock(time)}&step=person`} className={cell}>{clock(time)}</Link></li>
                    ))}
                  </ul>
                  <Link href={`${start}&day=${found.day}&step=time`} aria-label={`${therapist.name}의 다른 날과 시각`} className={cn('mt-1 inline-flex h-11 items-center text-label text-soft-foreground underline decoration-border-strong underline-offset-[6px] hover:decoration-current', focusRing)}>다른 시각</Link>
                </>
              ) : open ? <p className="mt-3 text-label text-muted-foreground">두 달 안에는 비는 시각이 없어요.</p> : null}
            </li>
          )
        })}
      </ul>
      {failed ? <p role="alert" className="mt-4 text-label text-destructive">{failed}</p> : null}
      {able.length ? null : <p className="py-4 text-label text-muted-foreground">지금 이 길이를 맡는 관리사가 없어요. 전화로 물어봐 주세요.</p>}
    </section>
  )
}
