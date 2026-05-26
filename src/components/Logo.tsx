import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col leading-none', className)}>
      <span className="font-display text-3xl tracking-[0.02em] text-bone uppercase leading-none">
        Performante
      </span>
      <span className="eyebrow mt-1 !text-[0.5rem] !tracking-[0.5em] text-silver-500">
        Motors · Rio de Janeiro
      </span>
    </div>
  )
}
