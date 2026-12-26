'use client'

import { Button } from '@/lib/components/ui/button'
import { byLength, courseMinutes, type Course, type Spa } from '@/lib/spa'
import { cn } from '@/lib/utils'

/** 코스 이름 대신 쉴 시간으로 고른다. 좌우 화살표로도 옮긴다. */
export function CourseTabs({ spa, value, onChange, className }: { spa: Spa; value: string; onChange(id: string): void; className?: string }) {
  const courses = byLength(spa.courses)
  function move(event: React.KeyboardEvent<HTMLElement>, course: Course) {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key]
    const next = step && courses[courses.indexOf(course) + step]
    if (!next) return
    event.preventDefault()
    onChange(next.id)
    const box = event.currentTarget.parentElement
    requestAnimationFrame(() => box?.querySelector<HTMLElement>(`[data-course="${next.id}"]`)?.focus())
  }
  return (
    <div role="radiogroup" aria-label="코스 소요 시간" className={cn('flex flex-wrap justify-between gap-2 md:justify-start md:gap-x-7', className)}>
      {courses.map((course) => {
        const on = course.id === value
        return (
          <Button
            key={course.id}
            type="button"
            variant="plain"
            size="none"
            role="radio"
            data-course={course.id}
            aria-checked={on}
            aria-label={`${courseMinutes(course)}분`}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(course.id)}
            onKeyDown={(event) => move(event, course)}
            className={cn('h-14 gap-1 justify-start rounded-none border-b font-latin text-[2rem] leading-none font-light tracking-[-0.02em] transition-colors duration-slow', on ? 'border-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
          >
            {courseMinutes(course)}<span className="font-sans text-caption">분</span>
          </Button>
        )
      })}
    </div>
  )
}
