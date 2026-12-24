'use client'

import Link from 'next/link'
import type { Spa } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, textLink } from '@/services/app/_components'

/** 첫 방은 화면 끝까지 크게, 나머지는 그 아래에 어긋나게 둔다. */
export function SpaceRow({ spa }: { spa: Spa }) {
  const [first, ...rest] = spa.space
  return (
    <section className="md:pb-8">
      <Photo image={first.image} alt={first.name} sizes="100vw" className="aspect-[3/2] w-full md:aspect-[2/1]" />
      <div className={cn(container, 'grid gap-14 pt-8 md:grid-cols-12 md:gap-10 md:pt-14')}>
        <div className="md:col-span-5">
          <h2 className={pageTitle}>{first.name}</h2>
          <p className="mt-3 max-w-sm text-body text-pretty text-soft-foreground">{first.text}</p>
          <Link href="/space" className={cn(textLink, 'mt-4')}>공간 보기</Link>
        </div>
        {rest.slice(0, 2).map((place, index) => (
          <figure key={place.id} className={cn(index ? 'md:col-span-5 md:col-start-2' : 'md:col-span-7 md:pt-24')}>
            <Photo image={place.image} alt={place.name} sizes="(min-width: 768px) 55vw, 100vw" className="aspect-[3/2] w-full" />
            <figcaption className="mt-4 text-body"><span className="font-medium">{place.name}</span><span className="mt-0.5 block text-pretty text-soft-foreground">{place.text}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
