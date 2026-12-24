'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { courseMinutes, courseName, won, type Course, type Spa, type Therapist } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, CourseBooking, CourseTabs, latin, Photo, Stream, textLink } from '@/services/app/_components'

/** 쉴 시간을 고르면 그 안에 하는 일이 분 단위로 펼쳐지고, 그 길이가 통째로 비는 시각이 바로 아래에 나온다. */
export function TimeFinder({ spa, therapists, course, onPick }: { spa: Spa; therapists: Therapist[]; course: Course; onPick(id: string): void }) {
  return (
    <section id="time" className="dark bg-background pt-24 pb-20 text-foreground md:pt-36 md:pb-36">
      <div className={cn(container, 'grid gap-12 lg:grid-cols-[5fr_6fr] lg:gap-24')}>
        <div className="self-start lg:sticky lg:top-28">
          <h2 className="text-body text-soft-foreground">얼마나 쉬다 가실래요?</h2>
          <CourseTabs spa={spa} value={course.id} onChange={onPick} className="mt-4" />
          <div key={course.id} aria-live="polite" className="mt-9 animate-in fade-in-0 duration-700 md:mt-12">
            <p className="flex items-baseline gap-3">
              <span className={cn(latin, '-ml-[0.05em] text-[clamp(8.5rem,19vw,17rem)]')}>{courseMinutes(course)}</span>
              <span className="text-title-md font-light">분</span>
            </p>
            <p className="mt-7 text-body text-pretty md:text-title-md md:font-light">{course.line}</p>
            <p className="mt-1.5 text-body text-soft-foreground tabular-nums">{won(course.price)}</p>
            <Button asChild className="mt-6 h-13 px-8 text-body font-medium"><Link href={`/reserve?course=${course.id}`}>{courseName(course)} 예약</Link></Button>
          </div>
        </div>
        <div>
          <Photo key={course.id} image={course.image} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="mb-12 aspect-[3/2] w-full animate-in fade-in-0 duration-700 md:mb-16" />
          <Stream spa={spa} course={course} />
        </div>
      </div>
      <div className={cn(container, 'mt-16 md:mt-28')}>
        <CourseBooking spa={spa} therapists={therapists} course={course} />
        <Link href="/courses" className={cn(textLink, 'mt-6')}>네 가지 시간 견주어 보기</Link>
      </div>
    </section>
  )
}
