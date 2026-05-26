import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Scale, X, ArrowRight, Loader2, AlertCircle, Calendar, Gauge, Fuel, Cog, Palette, Tag, Check, Award } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fetchVehicleById } from '@/lib/api'
import type { Vehicle } from '@/data/vehicles'
import { useCompare } from '@/lib/CompareContext'
import { whatsappUrl, vehicleWhatsappMessage } from '@/lib/whatsapp'
import { formatBRL, formatKm } from '@/lib/format'
import { useSeo } from '@/lib/seo'
import { cn } from '@/lib/utils'

export default function Comparar() {
  const [params] = useSearchParams()
  const { remove } = useCompare()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const ids = params.get('ids')?.split(',').filter(Boolean) ?? []

  useSeo({
    title: 'Comparar veículos · Performante Motors',
    description: `Compare lado a lado especificações, preço, ano, quilometragem e mais.`,
  })

  useEffect(() => {
    let alive = true
    setLoading(true)
    Promise.all(ids.map(fetchVehicleById))
      .then((arr) => {
        if (!alive) return
        setVehicles(arr.filter(Boolean) as Vehicle[])
      })
      .catch((e) => { if (alive) setError(e instanceof Error ? e.message : String(e)) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.get('ids')])

  const rows: { label: string; icon?: typeof Calendar; render: (v: Vehicle) => React.ReactNode }[] = [
    { label: 'Preço',         render: (v) => <span className="silver-text font-porsche text-2xl">{formatBRL(v.price)}</span> },
    { label: 'Ano',            icon: Calendar, render: (v) => `${v.yearMake}/${v.yearModel}` },
    { label: 'Quilometragem',  icon: Gauge,    render: (v) => formatKm(v.km) },
    { label: 'Câmbio',         icon: Cog,      render: (v) => v.transmission || '—' },
    { label: 'Combustível',    icon: Fuel,     render: (v) => v.fuel || '—' },
    { label: 'Cor',            icon: Palette,  render: (v) => v.color ?? '—' },
    { label: 'Categoria',      icon: Tag,      render: (v) => v.category },
    { label: 'Destaques',      icon: Award,    render: (v) => v.highlights?.length
        ? <ul className="space-y-1 text-left">{v.highlights.map((h) => (
            <li key={h} className="flex items-start gap-1.5 text-xs"><Check className="h-3 w-3 mt-0.5 text-silver-300 shrink-0" />{h}</li>
          ))}</ul>
        : <span className="text-silver-700">—</span>
    },
  ]

  return (
    <>
      <section className="relative pt-32 pb-8 border-b border-silver-800/40">
        <span aria-hidden="true" className="ghost-text absolute -right-4 -top-6 text-[10rem] md:text-[16rem] hidden md:block">
          Comparar
        </span>
        <div className="container relative z-10">
          <p className="eyebrow flex items-center gap-2"><Scale className="h-3 w-3" /> Análise lado a lado</p>
          <h1 className="display-1 mt-4">Comparar <em className="silver-text not-italic">veículos</em></h1>
          <p className="text-silver-400 mt-4">Especificações, preço e diferenciais em paralelo pra decisão informada.</p>
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          {error && (
            <div className="mb-6 border border-danger/40 bg-danger/10 px-4 py-3 flex items-start gap-2 text-sm text-danger">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center gap-3 text-silver-500 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" /> Carregando veículos…
            </div>
          ) : vehicles.length < 2 ? (
            <div className="border border-silver-800/60 bg-onyx/40 p-16 text-center">
              <Scale className="h-10 w-10 mx-auto text-silver-700 mb-4" />
              <p className="font-display text-3xl text-bone">Selecione pelo menos 2 veículos</p>
              <p className="text-silver-500 mt-3 text-sm max-w-md mx-auto">
                Use o ícone de balança em qualquer card do estoque pra adicionar à comparação. Até 3 carros simultaneamente.
              </p>
              <Button asChild variant="primary" size="md" className="mt-6">
                <Link to="/estoque">Ir ao estoque <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[800px]">
                <thead>
                  <tr>
                    <th className="w-40 text-left p-3 align-bottom"></th>
                    {vehicles.map((v) => (
                      <th key={v.id} className="p-3 align-bottom min-w-[220px]">
                        <div className="relative border border-silver-800/60 bg-onyx/40">
                          <button
                            onClick={() => remove(v.id)}
                            title="Remover desta comparação"
                            className="absolute top-2 right-2 z-10 h-7 w-7 grid place-items-center bg-ink/90 border border-silver-700 text-silver-400 hover:text-bone"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                          <Link to={`/veiculo/${v.id}`} className="block">
                            <div className="aspect-[4/3] overflow-hidden bg-graphite">
                              <img src={v.images[0]} alt="" className="h-full w-full object-cover" />
                            </div>
                            <div className="p-4 text-left">
                              <p className="eyebrow !text-[0.55rem]">{v.brand}</p>
                              <p className="font-porsche text-xl text-bone mt-1">{v.model}</p>
                              <p className="text-xs text-silver-500 mt-1 line-clamp-2">{v.version}</p>
                              <Button asChild variant="primary" size="sm" className="w-full mt-3">
                                <a href={whatsappUrl(vehicleWhatsappMessage({ brand: v.brand, model: `${v.model} ${v.version}`, year: v.yearModel, price: v.price }))} target="_blank" rel="noreferrer">
                                  Tenho interesse
                                </a>
                              </Button>
                            </div>
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => {
                    const values = vehicles.map(row.render)
                    const stringValues = values.map((v) => typeof v === 'string' ? v : null)
                    const allEqual = stringValues.every((v, i) => i === 0 || v === stringValues[0])
                    const Icon = row.icon
                    return (
                      <tr key={row.label} className={cn(idx % 2 === 0 && 'bg-silver-300/[0.02]')}>
                        <td className="text-left p-4 border-y border-silver-800/40">
                          <div className="flex items-center gap-2 text-silver-500">
                            {Icon && <Icon className="h-3.5 w-3.5" />}
                            <span className="eyebrow !text-[0.6rem]">{row.label}</span>
                          </div>
                        </td>
                        {vehicles.map((v, i) => (
                          <td key={v.id} className={cn(
                            'p-4 text-center border-y border-silver-800/40 text-sm',
                            allEqual ? 'text-silver-400' : 'text-bone'
                          )}>
                            {values[i]}
                          </td>
                        ))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
