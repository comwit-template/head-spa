'use client'

import Link from 'next/link'
import { clockLabel, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { won, type Booking, type Therapist, type Spa } from '@/lib/spa'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, Guides, pageTitle, Photo } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '신청이 들어갔어요', text: '스파에서 확인하고 있어요. 확정하면 적어 주신 번호로 알려 드려요.' },
  confirmed: { title: '예약이 확정됐어요', text: '머리는 그대로 오시면 돼요. 렌즈와 귀걸이는 빼고 시작해요.' },
  cancelled: { title: '취소한 예약이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '잘 쉬다 가셨어요', text: '두고 가신 것이 있으면 전화로 알려 주세요.' },
}

export function BookingCard({ booking: item, spa, therapist }: { booking: Booking; spa: Spa; therapist?: Therapist }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['예약번호', item.code],
    ['코스', item.course],
    ['하는 일', item.steps.map(({ name }) => name).join(', ')],
    ['관리사', item.therapistName],
    ...(item.room ? [['방', item.room]] : []),
    ['가격', won(item.price)],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['미리 한 말', item.memo]] : []),
    ['오시는 곳', spa.location.address],
  ]
  return (
    <div className={cn(container, 'grid gap-10 pt-8 pb-24 md:pt-16 md:pb-36 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-2 text-body text-soft-foreground">{head.text}</p>
        <p className={cn('mt-8 text-[1.5rem] leading-snug font-medium tracking-[-0.035em] tabular-nums md:text-[2.5rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{dayLabel(item.day)}<br />{clockLabel(item.start)}</p>
        {sampleSite ? <p className="mt-6 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">견본이라 실제로는 접수되지 않았어요. 이 브라우저에만 남아 있어요.</p> : null}
        <dl className="mt-7 border-t border-border-strong">
          {rows.map(([name, value]) => (
            <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
              <dt className="text-label text-muted-foreground">{name}</dt>
              <dd className={cn('text-body whitespace-pre-line', name === '예약번호' && 'font-medium tracking-wider')}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
        {live && spa.booking.cancel ? <p className="mt-5 max-w-xl text-label text-pretty text-soft-foreground">{spa.booking.cancel}</p> : null}
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시각을 바꾸거나 취소하려면 <a href={`tel:${spa.contact.phone}`} className="tabular-nums underline underline-offset-4">{spa.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      <aside className="self-start">
        {therapist ? <Photo image={therapist.photo} alt={`${therapist.name}의 손`} sizes="(min-width: 1024px) 384px, 100vw" className="aspect-[4/5] w-full" /> : null}
        <h2 className="mt-7 text-title-md font-medium">오시기 전에</h2>
        <Guides rows={spa.guides} className="mt-3" />
      </aside>
    </div>
  )
}
