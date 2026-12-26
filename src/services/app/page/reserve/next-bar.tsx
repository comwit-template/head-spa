'use client'

import { sampleSite } from '@/lib/site-mode'
import { clockLabel, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { courseName } from '@/lib/spa'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; onNext(): void }

const NEXT: Record<Step, string> = { course: '방문 일시 선택', time: '예약자 정보 입력', person: sampleSite ? '체험 내역 확인' : '신청 내용 확인', confirm: sampleSite ? '체험 내역 저장' : '예약 신청' }

export function NextButton({ step, ready, busy, onNext }: BarProps) {
  return (
    <Button type="button" className="h-13 w-full px-2 text-body font-medium" disabled={!ready || busy} onClick={onNext}>
      {busy ? '처리 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 다음 단추를 늘 둔다. 쉴 시간을 누르면 바로 넘어가므로 그 단계에는 띠가 없다. */
export function NextBar(props: BarProps) {
  const { course, day, time } = props.draft
  if (!course || props.step === 'course') return null
  const when = day ? `${shortDay(day)} ${WEEKDAYS[weekday(day)]}${time ? ` ${clockLabel(time.start)}` : ''}` : '방문 날짜 선택'
  const [first, second] = [when, day && !time ? '방문 시간 선택' : [courseName(course), time?.therapist.name].filter(Boolean).join(', ')]
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-border-strong bg-background px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug tabular-nums">
        <span className="block truncate text-label font-medium">{first}</span>
        <span className="block truncate text-label text-muted-foreground">{second}</span>
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
