import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

type Props = { value: number; max?: number; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }

const SIZE = { sm: 'h-3 w-3', md: 'h-4 w-4', lg: 'h-5 w-5', xl: 'h-7 w-7' }

export function StarRating({ value, max = 5, size = 'md', className }: Props) {
  return (
    <div className={cn('inline-flex items-center gap-0.5', className)} aria-label={`${value} de ${max} estrelas`}>
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={cn(SIZE[size], i < value ? 'text-amber-300 fill-current' : 'text-silver-700')}
          aria-hidden="true"
        />
      ))}
    </div>
  )
}
