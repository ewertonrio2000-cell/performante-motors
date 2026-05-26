import { type ReactNode, useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  children: ReactNode
  /** segundos para uma volta no desktop */
  speed?: number
  /** segundos para uma volta no mobile (default: speed * 0.45, mais ágil) */
  speedMobile?: number
  reverse?: boolean
  className?: string
}

export function Marquee({ children, speed = 40, speedMobile, reverse = false, className }: Props) {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(max-width: 767px)')
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const duration = isMobile
    ? (speedMobile ?? Math.max(speed * 0.45, 14))
    : speed

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <div
        className={cn(
          'flex gap-10 md:gap-16 whitespace-nowrap will-change-transform',
          reverse ? 'animate-marquee-reverse' : 'animate-marquee'
        )}
        style={{ animationDuration: `${duration}s` }}
      >
        <div className="flex shrink-0 items-center gap-10 md:gap-16 pr-10 md:pr-16">{children}</div>
        <div aria-hidden="true" className="flex shrink-0 items-center gap-10 md:gap-16 pr-10 md:pr-16">{children}</div>
      </div>
    </div>
  )
}
