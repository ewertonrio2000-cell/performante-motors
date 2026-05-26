import type { MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Gauge, Fuel, Heart, Scale } from 'lucide-react'
import type { Vehicle } from '@/data/vehicles'
import { formatBRL, formatKm } from '@/lib/format'
import { useFavorites } from '@/lib/FavoritesContext'
import { useCompare } from '@/lib/CompareContext'
import { cn } from '@/lib/utils'

function handleMouseMove(e: MouseEvent<HTMLAnchorElement>) {
  const target = e.currentTarget
  const rect = target.getBoundingClientRect()
  target.style.setProperty('--mx', `${e.clientX - rect.left}px`)
  target.style.setProperty('--my', `${e.clientY - rect.top}px`)
}

export function VehicleCard({ vehicle, eager = false }: { vehicle: Vehicle; eager?: boolean }) {
  const { has: isFav, toggle: toggleFav } = useFavorites()
  const { has: isCompared, toggle: toggleCompare, isFull } = useCompare()
  const favored = isFav(vehicle.id)
  const compared = isCompared(vehicle.id)

  function onFav(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    toggleFav(vehicle.id)
  }

  function onCompare(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    if (isFull && !compared) return
    toggleCompare(vehicle.id)
  }

  return (
    <Link
      to={`/veiculo/${vehicle.id}`}
      onMouseMove={handleMouseMove}
      className="card-vehicle card-lit group relative flex flex-col border border-silver-800/60 bg-onyx/40 overflow-hidden"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-graphite">
        <img
          src={vehicle.images[0]}
          alt={`${vehicle.brand} ${vehicle.model} ${vehicle.yearModel}`}
          loading={eager ? 'eager' : 'lazy'}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent pointer-events-none" />

        {/* Brand badge */}
        <div className="absolute top-3 left-3 px-3 py-1 bg-ink/80 backdrop-blur-sm border border-silver-700/50 z-10">
          <span className="eyebrow !text-[0.6rem]">{vehicle.brand}</span>
        </div>

        {/* Quick actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
          <button
            type="button"
            onClick={onFav}
            title={favored ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
            aria-pressed={favored}
            className={cn(
              'h-9 w-9 grid place-items-center backdrop-blur-sm border transition-all',
              favored
                ? 'bg-red-500/20 border-red-400/50 text-red-300 hover:bg-red-500/30'
                : 'bg-ink/80 border-silver-700/50 text-silver-300 hover:text-bone hover:border-silver-300',
            )}
          >
            <Heart className={cn('h-4 w-4', favored && 'fill-current')} />
          </button>
          <button
            type="button"
            onClick={onCompare}
            disabled={isFull && !compared}
            title={
              compared ? 'Remover da comparação' :
              isFull ? 'Máximo 3 veículos pra comparar' :
              'Adicionar à comparação'
            }
            aria-pressed={compared}
            className={cn(
              'h-9 w-9 grid place-items-center backdrop-blur-sm border transition-all',
              compared
                ? 'bg-silver-300/20 border-silver-300/60 text-silver-100 hover:bg-silver-300/30'
                : 'bg-ink/80 border-silver-700/50 text-silver-300 hover:text-bone hover:border-silver-300 disabled:opacity-30 disabled:cursor-not-allowed',
            )}
          >
            <Scale className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative z-10 flex flex-col p-6 gap-4">
        <div>
          <h3 className="font-porsche text-xl leading-tight text-bone">
            {vehicle.model}
          </h3>
          <p className="mt-1 text-xs text-silver-500 line-clamp-1">{vehicle.version}</p>
        </div>

        <div className="flex items-center gap-4 text-xs text-silver-400 border-t border-silver-800/60 pt-4">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-silver-600" />
            {vehicle.yearMake}/{vehicle.yearModel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 text-silver-600" />
            {formatKm(vehicle.km)}
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <Fuel className="h-3.5 w-3.5 text-silver-600 shrink-0" />
            <span className="truncate">{vehicle.fuel.split(' ')[0]}</span>
          </span>
        </div>

        <div className="flex items-baseline justify-between border-t border-silver-800/60 pt-4">
          <span className="eyebrow !text-[0.6rem]">a partir de</span>
          <span className="silver-text font-porsche text-2xl tracking-tight">
            {formatBRL(vehicle.price)}
          </span>
        </div>
      </div>
    </Link>
  )
}
