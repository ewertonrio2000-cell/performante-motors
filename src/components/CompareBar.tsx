import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Scale, X, ChevronRight } from 'lucide-react'
import { useCompare } from '@/lib/CompareContext'
import { fetchVehicleById } from '@/lib/api'
import type { Vehicle } from '@/data/vehicles'
import { cn } from '@/lib/utils'

export function CompareBar() {
  const { selected, count, remove, clear, max } = useCompare()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])

  useEffect(() => {
    let alive = true
    Promise.all(selected.map(fetchVehicleById))
      .then((arr) => { if (alive) setVehicles(arr.filter(Boolean) as Vehicle[]) })
      .catch(() => { /* ignore */ })
    return () => { alive = false }
  }, [selected])

  if (count === 0) return null

  const compareUrl = `/comparar?ids=${selected.join(',')}`

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-[640px] w-[calc(100%-3rem)]">
      <div className="border border-silver-700/60 bg-ink/95 backdrop-blur-md shadow-2xl shadow-black/50">
        <div className="px-4 py-3 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-silver-200 text-xs uppercase tracking-[0.25em]">
            <Scale className="h-3.5 w-3.5" />
            <span>{count}/{max} comparando</span>
          </div>

          <div className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto">
            {vehicles.map((v) => (
              <div key={v.id} className="relative group/chip shrink-0">
                <div className="h-12 w-16 border border-silver-700/50 overflow-hidden bg-graphite">
                  <img src={v.images[0]} alt="" className="h-full w-full object-cover" />
                </div>
                <button
                  onClick={() => remove(v.id)}
                  title={`Remover ${v.brand} ${v.model}`}
                  className="absolute -top-1 -right-1 h-4 w-4 grid place-items-center bg-ink border border-silver-600 rounded-full opacity-0 group-hover/chip:opacity-100 transition-opacity"
                >
                  <X className="h-2.5 w-2.5 text-silver-300" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={clear}
              className="text-xs text-silver-500 hover:text-bone uppercase tracking-[0.2em]"
            >
              Limpar
            </button>
            <Link
              to={compareUrl}
              className={cn(
                'inline-flex items-center gap-1.5 px-4 py-2 bg-silver-200 text-ink text-xs uppercase tracking-[0.2em] font-medium hover:bg-silver-50 transition-colors',
                count < 2 && 'opacity-50 pointer-events-none',
              )}
            >
              Comparar
              <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
