import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { BrandLogo } from './BrandLogo'

type Props = {
  brand: string
  count: number
  highlight?: string
}

export function BrandCard({ brand, count, highlight }: Props) {
  return (
    <Link
      to={`/estoque?marca=${encodeURIComponent(brand)}`}
      className="card-vehicle group relative flex flex-col justify-between border border-silver-800/60 bg-onyx/40 p-7 min-h-[280px] overflow-hidden"
    >
      {/* Letra gigante de fundo — esvai no hover */}
      <span
        aria-hidden="true"
        className="absolute -bottom-8 -right-2 font-display text-[9rem] leading-none text-silver-300/[0.05] transition-opacity duration-500 pointer-events-none uppercase tracking-tight group-hover:opacity-0"
      >
        {brand.charAt(0)}
      </span>

      {/* HOLOGRAMA — aparece no hover, projetado acima do nome */}
      <div className="absolute left-0 right-0 top-12 flex flex-col items-center pointer-events-none z-10">
        {/* Beam vertical */}
        <span
          aria-hidden="true"
          className="hologram-beam opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ height: '110px' }}
        />

        {/* Símbolo holográfico */}
        <div
          className="hologram-scan opacity-0 -translate-y-2 scale-90 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 transition-all duration-700 ease-out"
          style={{ transitionDelay: 'var(--holo-delay, 100ms)' }}
        >
          <BrandLogo brand={brand} size={88} className="hologram" />
        </div>
      </div>

      {/* Linha-base do projetor logo acima do nome */}
      <span
        aria-hidden="true"
        className="hologram-base absolute opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ bottom: '88px' }}
      />

      {/* Top row */}
      <div className="relative z-10 flex items-start justify-between">
        <span className="eyebrow !text-[0.6rem]">{count} {count === 1 ? 'veículo' : 'veículos'}</span>
        <ArrowUpRight className="h-4 w-4 text-silver-600 group-hover:text-silver-200 transition-all group-hover:rotate-12" />
      </div>

      {/* Brand name */}
      <div className="relative z-10">
        <h3 className="font-display text-4xl text-bone leading-none uppercase tracking-wide transition-colors group-hover:text-silver-100">
          {brand}
        </h3>
        {highlight && <p className="text-xs text-silver-500 mt-2">{highlight}</p>}
      </div>
    </Link>
  )
}
