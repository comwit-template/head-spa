'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { byLength, courseMinutes, won, type Course, type Spa } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, Picture } from '@/services/app/_components'

/** 사진의 아래 끝에서 물이 닿는 자리까지. 사진 높이에 대한 비율이고, 사진을 바꾸면 함께 고친다. */
const LANDS = { '--wide': 0.204, '--tall': 0.183 } as React.CSSProperties

/** 물줄기를 기준으로 코스별 시간과 가격을 비교하고, 선택한 코스로 바로 예약 시간을 조회한다. */
export function Hero({ spa, selected, onPick }: { spa: Spa; selected: Course; onPick(id: string): void }) {
  const { text, image, mobileImage } = spa.hero
  return (
    <section className="dark relative -mt-16 flex min-h-[calc(100svh-3.5rem)] flex-col justify-center overflow-hidden bg-background pt-20 pb-28 text-foreground md:-mt-20 md:min-h-svh md:pt-28 md:pb-36" style={LANDS}>
      <Picture image={image} mobileImage={mobileImage} alt="" eager wide="(min-width: 768px) and (orientation: landscape)" className="absolute inset-0 size-full bg-transparent object-bottom" />
      <Water />
      <div aria-hidden="true" className="absolute inset-0 bg-background/60 md:bg-linear-to-r md:from-background/20 md:via-background/40 md:to-background/70" />
      <div className="appear relative mx-auto w-full max-w-sm px-6 md:mr-auto md:ml-[50%] md:w-1/2 md:max-w-xl md:px-10 xl:px-14">
        <div role="group" aria-label="코스 소요 시간과 가격">
          {byLength(spa.courses).map((course) => {
            const on = course.id === selected.id
            return (
              <Button key={course.id} type="button" variant="plain" size="none" onClick={() => onPick(course.id)} aria-pressed={on}
                className={cn('group relative grid min-h-16 w-full grid-cols-2 items-center gap-x-14 gap-y-1 rounded-none border-b py-3 font-normal whitespace-normal md:grid-cols-[5rem_1fr_auto] md:gap-x-3 md:py-5 md:text-left', on ? 'border-foreground' : 'border-foreground/25 text-foreground/95 hover:text-foreground')}>
                <span aria-hidden="true" className={cn('absolute right-full mr-3 hidden h-px bg-foreground transition-all md:block', on ? 'w-6 xl:w-10' : 'w-2 group-hover:w-5')} />
                <span className="text-right md:text-left"><span className="font-latin text-[2rem] leading-none font-light">{courseMinutes(course)}</span><span className="ml-1 text-label">분</span></span>
                <span className="text-label leading-relaxed text-pretty break-keep max-md:hidden">{course.line}</span>
                <span className="text-left text-body tabular-nums md:text-right">{won(course.price)}</span>
              </Button>
            )
          })}
        </div>
        <p aria-live="polite" className="mt-5 min-h-12 text-center text-body text-pretty break-keep md:hidden">{selected.line}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 md:mt-8 md:justify-start">
          <Button asChild className="h-12 px-4 text-body font-medium"><Link href={`/reserve?course=${selected.id}`}>{courseMinutes(selected)}분 예약 가능 시간 보기</Link></Button>
          <Button type="button" variant="plain" size="none" className="h-11 text-label underline underline-offset-4" onClick={() => document.getElementById('time')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })}>관리 순서 보기</Button>
        </div>
      </div>
      <div className={cn(container, 'md:absolute md:inset-x-0 md:bottom-0 md:pb-9', text ? 'relative mt-10 md:mt-0' : 'absolute inset-x-0 bottom-0 pb-4')}>
        <h1>
          <span className="block font-latin text-[1.5rem] leading-none font-light tracking-[-0.01em] md:text-[2.25rem]">{spa.name}</span>
          <span className="mt-1.5 block text-caption font-normal text-foreground/75 md:mt-2.5 md:text-label">{spa.koreanName} 헤드스파</span>
        </h1>
        {text ? <p className="mt-3 max-w-sm text-body text-pretty">{text}</p> : null}
      </div>
    </section>
  )
}

/** 물줄기를 따라 내려가는 빛과, 닿은 자리에서 번지는 물결 */
function Water() {
  const lands = 'bottom-[calc(max(100%,177.7vw)*var(--tall))] md:landscape:bottom-[calc(max(100%,56.28vw)*var(--wide))]'
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <span className={cn('thread absolute top-0 left-1/2 w-[3px] -translate-x-1/2 opacity-60 mix-blend-screen', lands)} />
      <span className={cn('absolute left-1/2 h-0 w-0', lands)}>
        <span className="ring absolute -top-3 -left-32 h-6 w-64 rounded-[50%] border border-white/60 md:-top-4 md:-left-48 md:h-8 md:w-96" />
        <span className="ring absolute -top-3 -left-32 h-6 w-64 rounded-[50%] border border-white/60 md:-top-4 md:-left-48 md:h-8 md:w-96" />
      </span>
    </div>
  )
}
