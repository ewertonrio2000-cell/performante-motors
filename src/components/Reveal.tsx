import { type ReactNode } from 'react'
import { useInView } from '@/lib/useInView'
import { cn } from '@/lib/utils'

type Props = {
  children: ReactNode
  className?: string
  delay?: number
  as?: 'div' | 'section' | 'article' | 'header'
}

export function Reveal({ children, className, delay = 0, as: Tag = 'div' }: Props) {
  const { ref, inView } = useInView()
  return (
    <Tag
      ref={ref as never}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-all duration-[900ms] ease-out',
        inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8',
        className
      )}
    >
      {children}
    </Tag>
  )
}
