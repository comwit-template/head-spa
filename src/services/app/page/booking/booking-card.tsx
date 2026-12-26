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
  requested: { title: '예약 신청 접수', text: '아직 예약 확정 전입니다. 매장에서 확인 후 전화나 문자로 확정 여부를 안내합니다.' },
  confirmed: { title: '예약 확정', text: '결제는 관리 후 매장에서 받습니다.' },
  cancelled: { title: '예약 취소', text: '다른 날짜와 시간으로 다시 신청할 수 있습니다.' },
  done: { title: '관리 완료', text: '분실물은 매장으로 전화 문의해 주세요.' },
}

export function BookingCard({ booking: item, spa, therapist }: { booking: Booking; spa: Spa; therapist?: Therapist }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = sampleSite
    ? { title: item.status === 'cancelled' ? '체험 예약 취소' : '예약 체험 내역', text: '이 브라우저에만 저장했습니다. 매장에 신청 내역을 보내지 않았습니다. 실제 예약이나 결제는 없습니다.' }
    : HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['예약번호', item.code],
    ['코스', item.course],
    ['가격', won(item.price)],
    ['관리 순서', item.steps.map(({ name, minutes }) => `${name} ${minutes}분`).join(', ')],
    ['관리사', item.therapistName],
    ...(item.room ? [['관리실', item.room]] : []),
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['요청사항', item.memo]] : []),
    ['오시는 곳', spa.location.address],
  ]
  return (
    <div className={cn(container, 'grid gap-10 pt-8 pb-24 md:pt-16 md:pb-36 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-2 text-body text-soft-foreground">{head.text}</p>
        <p className={cn('mt-8 text-[1.5rem] leading-snug font-medium tracking-[-0.035em] tabular-nums md:text-[2.5rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{dayLabel(item.day)}<br />{clockLabel(item.start)}</p>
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
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>{sampleSite ? '체험 예약 취소' : '신청 취소'}</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">{sampleSite ? '다시 체험하기' : '다시 예약하기'}</Link></Button>}
        </div>
        {!sampleSite && live && spa.booking.cancel ? <p className="mt-5 max-w-xl text-label text-pretty text-soft-foreground">{spa.booking.cancel}</p> : null}
        {!sampleSite && item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">방문 일시를 바꾸거나 취소하려면 <a href={`tel:${spa.contact.phone}`} className="tabular-nums underline underline-offset-4">{spa.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      <aside className="self-start">
        {therapist ? <Photo image={therapist.photo} alt="" sizes="(min-width: 1024px) 384px, 100vw" className="aspect-[4/5] w-full" /> : null}
        <h2 className="mt-7 text-title-md font-medium">오시기 전에</h2>
        <Guides rows={spa.guides} className="mt-3" />
      </aside>
    </div>
  )
}
