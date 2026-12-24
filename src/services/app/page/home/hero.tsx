'use client'

import { Button } from '@/lib/components/ui/button'
import { byLength, courseMinutes, type Spa } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, Picture } from '@/services/app/_components'

/** 사진의 아래 끝에서 물이 닿는 자리까지. 사진 높이에 대한 비율이고, 사진을 바꾸면 함께 고친다. */
const LANDS = { '--wide': 0.204, '--tall': 0.183 } as React.CSSProperties

/**
 * 화면 위 끝에서 떨어지는 물줄기 하나. 그 오른쪽에 쉴 시간이 작은 숫자로 선다.
 * 사진은 가운데와 아래를 맞춰 채우므로 물줄기가 늘 화면 한가운데에 온다.
 */
export function Hero({ spa, onPick }: { spa: Spa; onPick(id: string): void }) {
  const { text, image, mobileImage } = spa.hero
  function pick(id: string) {
    onPick(id)
    document.getElementById('time')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  return (
    <section className="dark relative -mt-16 h-[calc(100svh-3.5rem)] min-h-[28rem] overflow-hidden bg-background text-foreground md:-mt-20 md:h-svh md:min-h-[34rem]" style={LANDS}>
      <Picture image={image} mobileImage={mobileImage} alt="" eager wide="(min-width: 768px) and (orientation: landscape)" className="absolute inset-0 size-full bg-transparent object-bottom" />
      <Water />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-background/50 to-transparent" />
      <div aria-hidden="true" className="absolute inset-0 bg-background/20" />
      <div className="appear absolute top-[21%] bottom-[34%] left-1/2 flex flex-col justify-between pl-8 md:top-[20%] md:bottom-[30%] md:pl-12" role="group" aria-label="쉴 시간 고르기">
        {byLength(spa.courses).map((course) => (
          <Button key={course.id} type="button" variant="plain" size="none" onClick={() => pick(course.id)} aria-label={`${courseMinutes(course)}분, ${course.line}`} className="group relative flex h-11 items-center justify-start gap-1.5 rounded-none text-left font-normal">
            <span aria-hidden="true" className="absolute right-full mr-2 h-px w-4 origin-right bg-foreground/45 transition-all duration-slow group-hover:w-6 group-hover:bg-foreground group-focus-visible:bg-foreground md:mr-3 md:w-6 md:group-hover:w-9" />
            <span className="font-latin text-[1.625rem] leading-none font-light tracking-[-0.01em] md:text-[2rem]">{courseMinutes(course)}</span>
            <span className="self-end pb-2.5 text-caption text-foreground/90 md:pb-2">분</span>
            <span className="absolute left-full ml-6 text-label whitespace-nowrap text-foreground/85 opacity-0 transition-opacity duration-slow group-hover:opacity-100 group-focus-visible:opacity-100 max-md:hidden">{course.line}</span>
          </Button>
        ))}
      </div>
      <div className={cn(container, 'absolute inset-x-0 bottom-0 pb-4 md:pb-9')}>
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
