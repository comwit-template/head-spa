'use client'

import Link from 'next/link'
import { clock, WEEKDAYS, weekday, workSpans, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { byLength, courseMinutes, courseName, weekRates, type Spa, type Therapist } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, sectionTitle } from '@/services/app/_components'
import { useSpa } from '@/services/app/state/spa'

export default function Therapists() {
  const view = useSpa((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  const { spa, therapists } = view
  return (
    <div className="pt-8 pb-24 md:pt-16 md:pb-40">
      <h1 className={cn(container, pageTitle)}>관리사 소개</h1>
      <div className="mt-8 space-y-16 md:mt-14 md:space-y-28">
        {therapists.map((therapist, index) => <TherapistPart key={therapist.id} spa={spa} therapist={therapist} index={index} />)}
      </div>
      <Timetable spa={spa} therapists={therapists} />
    </div>
  )
}

/** 일하는 손과 소개. 맡는 길이를 누르면 그 관리사로 시각을 고른다. */
function TherapistPart({ spa, therapist, index }: { spa: Spa; therapist: Therapist; index: number }) {
  const room = spa.space.find(({ id }) => id === therapist.roomId)
  const courses = byLength(spa.courses).filter(({ id }) => therapist.courseIds.includes(id))
  return (
    <section id={therapist.slug} className={cn(container, 'grid scroll-mt-20 gap-5 md:grid-cols-12 md:items-end md:gap-10')}>
      <Photo image={therapist.photo} alt="" eager={index === 0} sizes="(min-width: 768px) 42vw, 100vw" className={cn('aspect-[4/5] w-[min(20svh,50%)] md:col-span-5 md:w-full', index % 2 && 'md:order-2 md:col-start-8')} />
      <div className={cn('min-w-0 md:col-span-6', index % 2 ? 'md:col-start-1' : 'md:col-start-7')}>
        <h2 className="flex items-baseline gap-3 text-[2rem] leading-tight font-light tracking-[-0.045em] md:text-[3rem]">{therapist.name}<span className="text-body font-normal tracking-normal text-muted-foreground">{therapist.role}</span></h2>
        <p className="mt-4 text-title-md font-light">{therapist.line}</p>
        <p className="mt-4 max-w-md text-body text-pretty text-soft-foreground">{therapist.intro}</p>
        {room ? <p className="mt-4 text-label text-muted-foreground">담당 관리실 · {room.name}</p> : null}
        <ul className="mt-5 flex border-t md:mt-8 border-border-strong" aria-label={`${therapist.name} 담당 코스`}>
          {courses.map((course) => (
            <li key={course.id} className="flex-1">
              <Link href={`/reserve?course=${course.id}&therapist=${therapist.slug}`} aria-label={`${therapist.name} ${courseName(course)} 예약`} className={cn('flex h-16 items-center md:h-20 font-latin text-[1.75rem] font-light tracking-[-0.02em] underline decoration-transparent decoration-1 underline-offset-8 transition-colors hover:decoration-current md:text-[2.125rem]', focusRing)}>{courseMinutes(course)}<span className="ml-1 font-sans text-label">분</span></Link>
            </li>
          ))}
        </ul>
        <Button asChild className="mt-2 h-13 px-8 text-body font-medium"><Link href={`/reserve?therapist=${therapist.slug}`}>{therapist.name} 담당 코스 보기</Link></Button>
      </div>
    </section>
  )
}

/** 관리사마다의 한 주. 스파가 쉬는 요일은 이미 뺀 시간이다. */
function Timetable({ spa, therapists }: { spa: Spa; therapists: Therapist[] }) {
  // 2028-01-03 은 월요일이다. 공휴일을 빼고 요일의 시간만 보려고 정해 둔 한 주를 쓴다.
  const week: Day[] = Array.from({ length: 7 }, (_, index) => `2028-01-0${index + 3}`)
  const hours = { ...spa.hours, closures: [] }
  return (
    <section className={cn(container, 'pt-20 md:pt-36')}>
      <h2 className={sectionTitle}>요일별 근무 시간</h2>
      <div className="-mx-5 mt-5 overflow-x-auto px-5 md:mx-0 md:mt-7 md:px-0">
        <table className="w-full min-w-[50rem] table-fixed border-t border-border-strong text-body tabular-nums">
          <thead>
            <tr className="border-b border-border text-label text-muted-foreground">
              <th scope="col" className="sticky left-0 z-raised w-20 bg-background bg-clip-padding py-3 text-left font-normal">관리사</th>
              {week.map((day) => <th key={day} scope="col" className="py-3 text-left font-normal">{WEEKDAYS[weekday(day)]}</th>)}
            </tr>
          </thead>
          <tbody>
            {therapists.map((therapist) => (
              <tr key={therapist.id} className="border-b border-border align-top">
                <th scope="row" className="sticky left-0 z-raised bg-background bg-clip-padding py-4 text-left font-medium">{therapist.name}</th>
                {week.map((day) => {
                  const spans = workSpans(hours, weekRates(therapist.week), day)
                  return (
                    <td key={day} className="py-4 text-label leading-6 text-soft-foreground">
                      {spans.length ? spans.map(([from, to]) => <span key={from} className="block whitespace-nowrap">{clock(from)}–{clock(to)}</span>) : <span className="text-muted-foreground">휴무</span>}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
