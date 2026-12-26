'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import type { Spa, Therapist } from '@/lib/spa'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo } from '@/services/app/_components'
import { useSpa } from '@/services/app/state/spa'

export default function Space() {
  const view = useSpa((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  const { spa, therapists } = view
  return (
    <div className="pt-8 pb-24 md:pt-16 md:pb-40">
      <h1 className={cn(container, pageTitle)}>1인 관리실과 대기 공간</h1>
      <div className="mt-8 space-y-16 md:mt-14 md:space-y-32">
        {spa.space.map((place, index) => <PlacePart key={place.id} spa={spa} therapists={therapists} place={place} first={index === 0} right={index % 2 === 0} />)}
      </div>
    </div>
  )
}

/** 첫 공간은 화면 끝까지, 다음부터는 좌우로 번갈아 붙인다. */
function PlacePart({ spa, therapists, place, first, right }: { spa: Spa; therapists: Therapist[]; place: Spa['space'][number]; first: boolean; right: boolean }) {
  const who = place.room ? therapists.filter(({ roomId }) => roomId === place.id) : []
  const words = (
    <>
      <h2 className="text-[1.5rem] leading-tight font-light tracking-[-0.04em] md:text-[2.25rem]">{place.name}</h2>
      {place.text ? <p className="mt-3 max-w-sm text-body text-pretty text-soft-foreground">{place.text}</p> : null}
      {who.length ? <p className="mt-3 text-label text-muted-foreground">담당 관리사 · {who.map(({ name }) => name).join(', ')}</p> : null}
    </>
  )
  if (first)
    return (
      <section>
        <Photo image={place.image} alt={`${spa.koreanName} ${place.name}`} eager sizes="100vw" className="aspect-[3/2] w-full md:aspect-[2/1]" />
        <div className={cn(container, 'pt-6 md:pt-10')}>{words}</div>
      </section>
    )
  return (
    <section className={cn('grid items-end gap-6 md:gap-0', right ? 'md:grid-cols-[1fr_2fr]' : 'md:grid-cols-[2fr_1fr]')}>
      <Photo image={place.image} alt={`${spa.koreanName} ${place.name}`} sizes="(min-width: 768px) 67vw, 100vw" className={cn('aspect-[3/2] w-full', right && 'md:order-2')} />
      <div className="px-5 md:px-10">
        {words}
        {place.room ? <Button asChild variant="outline" className="mt-6 h-12 px-6 text-body"><Link href="/reserve">코스 선택</Link></Button> : null}
      </div>
    </section>
  )
}
