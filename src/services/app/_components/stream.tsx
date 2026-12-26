import { courseMinutes, timedSteps, type Course, type Spa } from '@/lib/spa'
import { Photo } from './photo'

/** 고른 시간 안에 하는 일을 위에서 아래로 한 줄기에 잇는다. 줄 사이의 길이가 걸리는 시간이다. */
export function Stream({ spa, course }: { spa: Spa; course: Course }) {
  return (
    <div key={course.id} className="relative">
      <span aria-hidden="true" className="flow absolute top-2 bottom-2 left-12 w-px bg-linear-to-b from-foreground via-border-strong to-foreground md:left-18" />
      <ol aria-label={`${courseMinutes(course)}분 코스 관리 순서`}>
        {timedSteps(spa, course).map((step, index) => (
          <li
            key={`${step.name}${step.from}`}
            style={{ '--at': index, minHeight: `${Math.max(step.minutes * 0.34, 5)}rem` } as React.CSSProperties}
            className="pour grid grid-cols-[3rem_1fr_auto] items-start gap-x-0 md:grid-cols-[4.5rem_1fr_auto]"
          >
            <span className="font-latin text-[1.125rem] leading-6 font-light text-muted-foreground tabular-nums md:text-[1.375rem]">{step.from}<span className="font-sans text-caption">분</span></span>
            <span className="relative pr-4 pl-5 md:pl-9">
              <span aria-hidden="true" className="absolute top-3 left-0 h-px w-3 bg-foreground md:w-5" />
              <span className="flex flex-wrap items-baseline gap-x-2.5">
                <span className="text-title-md font-normal tracking-[-0.03em]">{step.name}</span>
                <span className="text-label text-muted-foreground tabular-nums">{step.minutes}분</span>
              </span>
              {step.text ? <span className="mt-0.5 block max-w-md text-label text-pretty text-soft-foreground md:text-body-sm">{step.text}</span> : null}
            </span>
            {step.tool ? <Photo image={step.tool.image} alt={step.tool.name} sizes="72px" className="size-14 md:size-18" /> : null}
          </li>
        ))}
      </ol>
      <p className="pour relative grid grid-cols-[3rem_1fr] items-center md:grid-cols-[4.5rem_1fr]" style={{ '--at': course.steps.length } as React.CSSProperties}>
        <span className="font-latin text-[1.125rem] leading-6 font-light md:text-[1.375rem]">{courseMinutes(course)}<span className="font-sans text-caption">분</span></span>
        <span className="relative pl-5 text-label text-muted-foreground md:pl-9"><span aria-hidden="true" className="absolute top-1/2 -left-3 h-px w-6 bg-foreground" />관리 종료</span>
      </p>
    </div>
  )
}
