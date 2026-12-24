'use client'

import Link from 'next/link'
import type { Spa } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, Guides, HoursTable, pageTitle, Photo, textLink } from '@/services/app/_components'

export function VisitGuide({ spa }: { spa: Spa }) {
  const { location } = spa
  return (
    <section className="pt-24 pb-20 md:pt-40 md:pb-36">
      <div className={cn(container, 'grid gap-12 md:grid-cols-2 md:gap-20')}>
        <div>
          <h2 className={pageTitle}>오시기 전에</h2>
          <Guides rows={spa.guides} className="mt-7 md:mt-10" />
        </div>
        <div>
          <Photo image={location.image} alt={`${spa.koreanName} 입구`} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[3/2] w-full" />
          <p className="mt-5 text-body">{location.address}</p>
          <HoursTable hours={spa.hours} className="mt-5" />
          <Link href="/location" className={cn(textLink, 'mt-2')}>오시는 길</Link>
        </div>
      </div>
    </section>
  )
}
