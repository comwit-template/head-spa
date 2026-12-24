'use client'

import type { Spa } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, Picture } from '@/services/app/_components'

/** 찻잔 하나와 스파의 말. 넓은 화면에서는 사진 옆의 빈 돌벽에 글을 얹는다. */
export function NoteBanner({ spa }: { spa: Spa }) {
  const { title, text, image, mobileImage } = spa.note
  return (
    <section className="dark relative mt-24 bg-background text-foreground md:mt-40">
      <Picture image={image} mobileImage={mobileImage} alt="" className="aspect-[4/5] w-full md:aspect-[2/1]" />
      <div className="md:absolute md:inset-0 md:flex md:items-end">
        <div className={cn(container, 'pt-8 pb-16 md:pb-16')}>
          <h2 className="text-[1.75rem] leading-[1.35] font-light tracking-[-0.045em] whitespace-pre-line md:text-[2.75rem]">{title}</h2>
          {text ? <p className="mt-5 max-w-xs text-body text-pretty text-soft-foreground md:text-foreground/90">{text}</p> : null}
        </div>
      </div>
    </section>
  )
}
