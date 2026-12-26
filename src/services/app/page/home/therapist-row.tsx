'use client'

import Link from 'next/link'
import { workDays, type Spa, type Therapist } from '@/lib/spa'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo } from '@/services/app/_components'

/** 얼굴 대신 일하는 손으로 소개한다. */
export function TherapistRow({ spa, therapists }: { spa: Spa; therapists: Therapist[] }) {
  if (!therapists.length) return null
  return (
    <section className={cn(container, 'pt-24 md:pt-40')}>
      <h2 className={pageTitle}>관리사 소개</h2>
      <ul className="mt-8 grid gap-x-5 gap-y-12 md:mt-14 md:grid-cols-3 md:gap-x-8">
        {therapists.map((therapist) => (
          <li key={therapist.id}>
            <Link href={`/therapists#${therapist.slug}`} className={cn('group block max-md:flow-root', focusRing)}>
              <span className="block w-24 overflow-hidden max-md:float-left max-md:mr-5 md:w-full"><Photo image={therapist.photo} alt="" sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[4/5] w-full transition-transform duration-[1.6s] ease-out group-hover:scale-[1.02]" /></span>
              <span className="flex items-baseline md:mt-4 gap-2.5"><span className="text-title-md font-medium">{therapist.name}</span><span className="text-label text-muted-foreground">{therapist.role}</span></span>
              <span className="mt-1 block text-body text-pretty text-soft-foreground">{therapist.line}</span>
              <span className="mt-1 block text-label text-muted-foreground">{workDays(spa, therapist.week)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
