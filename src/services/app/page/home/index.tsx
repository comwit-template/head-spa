'use client'

import { useState } from 'react'
import { byLength } from '@/lib/spa'
import { useSpa } from '@/services/app/state/spa'
import { Hero } from './hero'
import { NoteBanner } from './note-banner'
import { SpaceRow } from './space-row'
import { TherapistRow } from './therapist-row'
import { TimeFinder } from './time-finder'
import { VisitGuide } from './visit-guide'

export default function Home() {
  const view = useSpa((state) => ({ view: state.view.suspend() })).view.data
  // 처음 온 분이 가장 많이 고를 두 번째 길이를 펼쳐 둔다.
  const [picked, setPicked] = useState<string | null>(null)
  if (!view) return null
  const { spa, therapists } = view
  const courses = byLength(spa.courses)
  const course = courses.find(({ id }) => id === picked) ?? courses[1] ?? courses[0]
  return (
    <>
      <Hero spa={spa} selected={course} onPick={setPicked} />
      <TimeFinder spa={spa} therapists={therapists} course={course} onPick={setPicked} />
      <SpaceRow spa={spa} />
      <NoteBanner spa={spa} />
      <TherapistRow spa={spa} therapists={therapists} />
      <VisitGuide spa={spa} />
    </>
  )
}
