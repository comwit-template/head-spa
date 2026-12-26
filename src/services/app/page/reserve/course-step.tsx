'use client'

import { ChevronRightIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { byLength, canDo, courseMinutes, courseName, won, type Spa } from '@/lib/spa'
import { latin, pageTitle, Photo } from '@/services/app/_components'
import { cn } from '@/lib/utils'
import type { Draft } from './use-draft'

/** 쉴 시간을 누르면 바로 시각으로 간다. */
export function CourseStep({ spa, draft }: { spa: Spa; draft: Draft }) {
  const { asked, course: picked, go } = draft
  const courses = byLength(spa.courses).filter((course) => !asked || canDo(asked, course))
  return (
    <>
      <h1 className={pageTitle}>코스 선택</h1>
      {asked ? (
        <p className="mt-2 text-body text-soft-foreground">
          {asked.name} 관리사가 담당하는 코스입니다.{' '}
          <Button type="button" variant="plain" size="none" onClick={() => go({ therapist: null })} className="inline text-body underline decoration-border-strong underline-offset-4 hover:decoration-current">모두 보기</Button>
        </p>
      ) : null}
      <ul className="mt-7 border-t border-border-strong md:mt-10">
        {courses.map((course) => (
          <li key={course.id} className="border-b border-border">
            <Button
              type="button"
              variant="plain"
              size="none"
              aria-label={`${courseName(course)}, ${won(course.price)}`}
              aria-pressed={picked?.id === course.id}
              onClick={() => go({ course: course.id, at: null, step: 'time' }, 'push')}
              className="group grid w-full grid-cols-[5.5rem_1fr_auto] items-center gap-2 rounded-none py-4 text-left font-normal whitespace-normal md:grid-cols-[10rem_1fr_12rem_auto] md:gap-8 md:py-5"
            >
              <span className={cn(latin, 'self-center text-[2.5rem] md:text-[5rem]')}>{courseMinutes(course)}<span className="ml-1 font-sans text-label">분</span></span>
              <span className="min-w-0">
                <span className="block text-body text-pretty md:text-title-md md:font-light">{course.line}</span>
                <span className="mt-1.5 block text-label text-pretty text-muted-foreground">{course.steps.map(({ name }) => name).join(', ')}</span>
                <span className="mt-1.5 block text-body tabular-nums">{won(course.price)}</span>
              </span>
              <Photo image={course.image} alt="" sizes="192px" className="aspect-[3/2] w-full max-md:hidden" />
              <ChevronRightIcon className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </Button>
          </li>
        ))}
      </ul>
      {spa.priceNote ? <p className="mt-5 text-label text-pretty text-muted-foreground">{spa.priceNote}</p> : null}
    </>
  )
}
