import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Calendar, Gauge } from 'lucide-react'
import type { Vehicle } from '@/data/vehicles'
import { formatBRL, formatKm } from '@/lib/format'

function handleMouseMove(e: MouseEvent<HTMLAnchorElement>) {
  const target = e.currentTarget
  const rect = target.getBoundingClientRect()
  target.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  target.style.setProperty('--my', `${e.clientY - rect.top}px`)
}

/** Featured-size vehicle card for hero/mosaic placement */
export function VehicleCardHero({ vehicle }: { vehicle: Vehicle }) {
  return (
    <Link
      to={`/veiculo/${vehicle.id}`}
      onMouseMove={handleMouseMove}
      className="card-vehicle card-lit group relative flex flex-col justify-end border border-silver-800/60 bg-onyx/40 overflow-hidden min-h-[500px] lg:min-h-full"
    >
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={vehicle.images[0]}
          alt={`${vehicle.brand} ${vehicle.model}`}
          loading="eager"
          className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent" />
      </div>

      <div className="absolute top-6 left-6 right-6 flex items-start justify-between z-10">
        <div className="flex flex-col gap-2">
          <span className="px-3 py-1 bg-ink/70 backdrop-blur-md border border-silver-700/50 eyebrow !text-[0.6rem] w-fit">
            Destaque
          </span>
          <span className="px-3 py-1 bg-silver-200 text-ink eyebrow !text-[0.6rem] w-fit !text-ink">
            {vehicle.brand}
          </span>
        </div>
        <ArrowUpRight className="h-6 w-6 text-bone transition-transform group-hover:scale-125 group-hover:rotate-12" />
      </div>

      <div className="relative z-10 p-8 lg:p-10 space-y-4">
        <div>
          <h3 className="font-porsche text-3xl lg:text-4xl text-bone leading-tight">{vehicle.model}</h3>
          <p className="text-sm text-silver-400 mt-3 line-clamp-1">{vehicle.version}</p>
        </div>

        <div className="flex items-center gap-5 text-xs text-silver-300 pt-3 border-t border-silver-700/40">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-silver-500" />
            {vehicle.yearMake}/{vehicle.yearModel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 text-silver-500" />
            {formatKm(vehicle.km)}
          </span>
        </div>

        <div className="flex items-baseline justify-between pt-3 border-t border-silver-700/40">
          <span className="eyebrow !text-[0.6rem]">A partir de</span>
          <span className="silver-text font-porsche text-3xl lg:text-4xl tracking-tight">
            {formatBRL(vehicle.price)}
          </span>
        </div>
      </div>
    </Link>
  )
}
