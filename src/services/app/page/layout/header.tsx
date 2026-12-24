'use client'

import { useSyncExternalStore } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Spa } from '@/lib/spa'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const onScroll = (update: () => void) => {
  addEventListener('scroll', update, { passive: true })
  return () => removeEventListener('scroll', update)
}
const link = cn('flex min-h-11 items-center text-label whitespace-nowrap underline-offset-8 hover:underline', focusRing)

/** 젖은 돌에서 시작하는 화면. 위의 막대도 먹색 바탕에 은빛 글자로 둔다. */
const WET = ['/', '/courses']

/** 홈에서는 물줄기 사진 위에 얹히고, 사진이 지나가면 바탕과 작은 이름이 나타난다. */
export function Header({ spa }: { spa: Spa }) {
  const pathname = usePathname()
  const passed = useSyncExternalStore(onScroll, () => scrollY > innerHeight - (innerWidth < 768 ? 110 : 56), () => false)
  const over = pathname === '/' && !passed
  return (
    <header className={cn('sticky top-0 z-sticky text-foreground transition-colors duration-slow', WET.includes(pathname) && 'dark', !over && 'bg-background/90 backdrop-blur-xl')}>
      <div className={cn(container, 'flex h-16 items-center justify-between gap-6 md:h-20')}>
        <Link href="/" aria-label={`${spa.name} ${spa.koreanName} 첫 화면`} tabIndex={over ? -1 : undefined} className={cn('flex min-h-11 items-center font-latin text-[1.375rem] leading-none font-light tracking-[-0.01em] transition-opacity duration-slow md:text-[1.5rem]', over && 'pointer-events-none opacity-0', focusRing)}>
          {spa.name}
        </Link>
        <nav aria-label="주요 메뉴">
          <ul className="flex items-center gap-7 lg:gap-10">
            {menu.map(({ href, label }) => (
              <li key={href} className={cn(href !== '/location' && 'max-md:hidden')}>
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn(link, pathname.startsWith(href) && 'underline decoration-1')}>{label}</Link>
              </li>
            ))}
            <li><Link href="/booking" className={cn(link, pathname === '/booking' && 'underline decoration-1')}>예약 확인</Link></li>
            <li className="max-md:hidden">
              <Link href="/reserve" className={cn('flex h-10 items-center border border-foreground px-6 text-label font-medium transition-colors', over ? 'hover:bg-foreground hover:text-background' : 'bg-foreground text-background hover:bg-transparent hover:text-foreground', focusRing)}>예약</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
