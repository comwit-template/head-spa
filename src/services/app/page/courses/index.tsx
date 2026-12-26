'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { byLength, courseMinutes, courseName, findCourse, timedSteps, won, type Course, type Spa } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, CourseTabs, latin, pageTitle, Photo, sectionTitle, Stream } from '@/services/app/_components'
import { useSpa } from '@/services/app/state/spa'

/** 1분을 몇 rem 으로 그릴지. 네 줄이 같은 자로 서야 길이를 견줄 수 있다. */
const MINUTE = 0.42

export default function Courses() {
  const view = useSpa((state) => ({ view: state.view.suspend() })).view.data
  const [picked, setPicked] = useState<string | null>(null)
  if (!view) return null
  const { spa } = view
  const courses = byLength(spa.courses)
  const course = findCourse(spa, picked) ?? courses[1] ?? courses[0]
  return (
    <div className="dark -mt-16 bg-background pt-16 text-foreground md:-mt-20 md:pt-20">
      <div className={cn(container, 'pt-8 pb-20 md:pt-16 md:pb-32')}>
        <h1 className={pageTitle}>코스별 관리 시간과 가격</h1>
        <div className="mt-6 lg:hidden">
          <CourseTabs spa={spa} value={course.id} onChange={setPicked} />
          <div key={course.id} className="mt-8 animate-in fade-in-0 duration-700">
            <Photo image={course.image} alt="" sizes="100vw" eager className="aspect-[3/2] w-full" />
            <p className="mt-6 text-body text-pretty">{course.line}</p>
            <p className="mt-1 text-body text-soft-foreground tabular-nums">{won(course.price)}</p>
            <div className="mt-10"><Stream spa={spa} course={course} /></div>
            <Button asChild className="mt-10 h-13 w-full text-body font-medium"><Link href={`/reserve?course=${course.id}`}>{courseName(course)} 예약 가능 시간</Link></Button>
          </div>
        </div>
        <ul className="mt-16 grid gap-8 max-lg:hidden xl:gap-14" style={{ gridTemplateColumns: `repeat(${courses.length}, minmax(0, 1fr))` }}>
          {courses.map((item) => <li key={item.id}><Column spa={spa} course={item} /></li>)}
        </ul>
        {spa.priceNote ? <p className="mt-12 max-w-xl text-label text-pretty text-muted-foreground md:mt-16">{spa.priceNote}</p> : null}
      </div>
      {spa.tools.length ? (
        <section className={cn(container, 'pb-24 md:pb-40')}>
          <h2 className={sectionTitle}>관리 도구</h2>
          <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 md:mt-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-6">
            {spa.tools.map((tool) => (
              <li key={tool.id}>
                <Photo image={tool.image} alt={tool.name} sizes="(min-width: 1024px) 16vw, 50vw" className="aspect-square w-full" />
                <h3 className="mt-3.5 text-body font-medium">{tool.name}</h3>
                <p className="mt-0.5 text-label text-pretty text-soft-foreground">{tool.text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

/** 넓은 화면의 한 줄기. 네 줄기가 같은 높이에서 시작해 걸리는 시간만큼 내려온다. */
function Column({ spa, course }: { spa: Spa; course: Course }) {
  return (
    <>
      <h2 className="flex items-baseline gap-2"><span className={cn(latin, '-ml-[0.04em] text-[clamp(5rem,8.4vw,9rem)]')}>{courseMinutes(course)}</span><span className="text-body font-light">분</span></h2>
      <p className="mt-4 text-title-md font-light tabular-nums">{won(course.price)}</p>
      <p className="mt-3 min-h-12 text-body text-pretty text-soft-foreground">{course.line}</p>
      <div className="relative mt-8 pl-6">
        <span aria-hidden="true" className="flow absolute inset-y-0 left-0 w-px bg-linear-to-b from-foreground via-border-strong to-foreground" />
        <ol>
          {timedSteps(spa, course).map((step, index) => (
            <li key={`${step.name}${step.from}`} style={{ '--at': index, height: `${step.minutes * MINUTE}rem` } as React.CSSProperties} className="pour relative flex items-start justify-between gap-3">
              <span aria-hidden="true" className="absolute top-3 -left-6 h-px w-3 bg-foreground" />
              <span className="text-body whitespace-nowrap">{step.name}</span>
              <span className="font-latin text-[1.0625rem] leading-6 font-light text-muted-foreground tabular-nums">{step.minutes}분</span>
            </li>
          ))}
        </ol>
        <span aria-hidden="true" className="absolute bottom-0 -left-3 h-px w-6 bg-foreground" />
      </div>
      <Button asChild variant="outline" className="mt-6 h-12 px-3 text-body hover:bg-foreground hover:text-background"><Link href={`/reserve?course=${course.id}`}>{courseName(course)} 예약 가능 시간</Link></Button>
    </>
  )
}
