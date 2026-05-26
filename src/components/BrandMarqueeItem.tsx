import { Link } from 'react-router-dom'
import { BrandLogo } from './BrandLogo'
import { cn } from '@/lib/utils'

type Size = 'lg' | 'md'

type Props = {
  brand: string
  size?: Size
}

const SIZES: Record<Size, { text: string; logo: number; padding: string; beamHeight: string; basePosition: string }> = {
  lg: {
    text: 'text-5xl lg:text-7xl',
    logo: 96,
    padding: 'pt-36 pb-3',
    beamHeight: '120px',
    basePosition: 'bottom-[78px] lg:bottom-[96px]',
  },
  md: {
    text: 'text-2xl lg:text-3xl',
    logo: 52,
    padding: 'pt-20 pb-2',
    beamHeight: '70px',
    basePosition: 'bottom-[36px] lg:bottom-[40px]',
  },
}

export function BrandMarqueeItem({ brand, size = 'lg' }: Props) {
  const cfg = SIZES[size]
  return (
    <Link
      to={`/estoque?marca=${encodeURIComponent(brand)}`}
      className={cn(
        'group relative inline-flex flex-col items-center justify-end px-4',
        cfg.padding
      )}
    >
      {/* Beam vertical — sempre visível no mobile, hover no desktop */}
      <span
        aria-hidden="true"
        className="hologram-beam opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500"
        style={{ height: cfg.beamHeight, bottom: size === 'lg' ? '78px' : '36px' }}
      />

      {/* Holograma flutuante — sempre visível no mobile */}
      <div
        className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
        style={{ top: size === 'lg' ? '24px' : '12px' }}
      >
        <div className="hologram-scan opacity-100 translate-y-0 scale-100 md:opacity-0 md:-translate-y-3 md:scale-90 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-hover:scale-100 transition-all duration-700 ease-out">
          <BrandLogo brand={brand} size={cfg.logo} className="hologram" />
        </div>
      </div>

      {/* Linha-base do projetor — sempre visível no mobile */}
      <span
        aria-hidden="true"
        className={cn(
          'hologram-base absolute opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500 pointer-events-none',
          cfg.basePosition
        )}
        style={{ width: size === 'lg' ? '180px' : '90px' }}
      />

      {/* Nome da marca — já claro no mobile, escurece p/ desktop */}
      <span
        className={cn(
          'font-display tracking-[0.02em] uppercase leading-none transition-colors',
          cfg.text,
          'text-silver-100 md:text-silver-700 md:group-hover:text-silver-100'
        )}
      >
        {brand}
      </span>
    </Link>
  )
}
