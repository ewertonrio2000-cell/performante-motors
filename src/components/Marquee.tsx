import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  children: ReactNode
  speed?: number // seconds for one loop
  reverse?: boolean
  className?: string
}

export function Marquee({ children, speed = 40, reverse = false, className }: Props) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      <div
        className={cn('flex gap-16 whitespace-nowrap will-change-transform', reverse ? 'animate-marquee-reverse' : 'animate-marquee')}
        style={{ animationDuration: `${speed}s` }}
      >
        <div className="flex shrink-0 items-center gap-16 pr-16">{children}</div>
        <div aria-hidden="true" className="flex shrink-0 items-center gap-16 pr-16">{children}</div>
      </div>
    </div>
  )
}
