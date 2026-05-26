import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { VehicleCard } from '@/components/VehicleCard'
import { useVehicles, useAgency } from '@/lib/useVehicles'
import { getBrandsFromVehicles } from '@/lib/api'
import { formatBRL } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useSeo } from '@/lib/seo'

const SORTS = [
  { value: 'recent', label: 'Mais recentes' },
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
  { value: 'km-asc', label: 'Menor km' },
  { value: 'year-desc', label: 'Mais novos' },
]

const transmissions = ['Automático', 'CVT', 'Manual']

export default function Estoque() {
  const [params, setParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)
  const { data: vehicles, loading, error } = useVehicles()
  const { data: agency } = useAgency()
  useSeo({
    title: `Estoque · ${agency?.name ?? 'Performante Motors'}`,
    description: `${vehicles?.length ?? 0} veículos premium disponíveis em ${agency?.city ?? 'Rio de Janeiro'}. Filtros por marca, preço, ano e quilometragem.`,
  })

  const brand = params.get('marca') ?? 'all'
  const category = params.get('categoria') ?? 'all'
  const transmission = params.get('cambio') ?? 'all'
  const fuel = params.get('combustivel') ?? 'all'
  const sort = params.get('ordem') ?? 'recent'
  const search = params.get('q') ?? ''
  const minPrice = Number(params.get('min') ?? 0)
  const maxPrice = Number(params.get('max') ?? 1000000)

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value === 'all' || value === '') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const brands = useMemo(() => (vehicles ? getBrandsFromVehicles(vehicles) : []), [vehicles])
  const fuels = useMemo(() => (vehicles ? Array.from(new Set(vehicles.map((v) => v.fuel))) : []), [vehicles])
  const categories = useMemo(() => (vehicles ? Array.from(new Set(vehicles.map((v) => v.category))) : []), [vehicles])

  const filtered = useMemo(() => {
    if (!vehicles) return []
    let result = vehicles.filter((v) => {
      if (brand !== 'all' && v.brand !== brand) return false
      if (category !== 'all' && v.category !== category) return false
      if (transmission !== 'all' && v.transmission !== transmission) return false
      if (fuel !== 'all' && v.fuel !== fuel) return false
      if (v.price < minPrice || v.price > maxPrice) return false
      if (search) {
        const q = search.toLowerCase()
        const hay = `${v.brand} ${v.model} ${v.version}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    switch (sort) {
      case 'price-asc': result = result.sort((a, b) => a.price - b.price); break
      case 'price-desc': result = result.sort((a, b) => b.price - a.price); break
      case 'km-asc': result = result.sort((a, b) => a.km - b.km); break
      case 'year-desc': result = result.sort((a, b) => b.yearModel - a.yearModel); break
      default: break
    }
    return result
  }, [vehicles, brand, category, transmission, fuel, sort, search, minPrice, maxPrice])

  const clear = () => setParams({}, { replace: true })
  const activeFilterCount =
    [brand, category, transmission, fuel].filter((v) => v !== 'all').length +
    (search ? 1 : 0) +
    (minPrice > 0 || maxPrice < 1000000 ? 1 : 0)

  const total = vehicles?.length ?? 0

  return (
    <>
      <section className="relative pt-32 pb-12 border-b border-silver-800/40">
        <span aria-hidden="true" className="ghost-text absolute -left-4 -top-6 text-[10rem] md:text-[16rem] hidden md:block">
          Estoque
        </span>
        <div className="container relative z-10">
          <p className="eyebrow">Catálogo Performante</p>
          <h1 className="display-1 mt-4">Estoque <em className="silver-text not-italic">premium</em></h1>
          <p className="text-silver-400 mt-4 max-w-xl">
            {loading ? 'Carregando estoque…' : `${total} veículos disponíveis · Todos com laudo cautelar`}
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
          <aside
            className={cn(
              'lg:sticky lg:top-28 lg:self-start border border-silver-800/60 bg-onyx/40',
              filtersOpen ? 'block' : 'hidden lg:block'
            )}
          >
            <div className="p-6 flex items-center justify-between border-b border-silver-800/60">
              <h3 className="eyebrow !text-xs">Filtros</h3>
              {activeFilterCount > 0 && (
                <button onClick={clear} className="text-xs text-silver-300 hover:text-bone inline-flex items-center gap-1">
                  <X className="h-3 w-3" /> Limpar ({activeFilterCount})
                </button>
              )}
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="eyebrow !text-[0.6rem] block mb-3">Buscar</label>
                <Input
                  placeholder="Modelo, marca..."
                  value={search}
                  onChange={(e) => setParam('q', e.target.value)}
                />
              </div>

              <div>
                <label className="eyebrow !text-[0.6rem] block mb-3">Marca</label>
                <Select value={brand} onValueChange={(v) => setParam('marca', v)}>
                  <SelectTrigger><SelectValue placeholder="Todas" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as marcas</SelectItem>
                    {brands.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="eyebrow !text-[0.6rem] block mb-3">Categoria</label>
                <Select value={category} onValueChange={(v) => setParam('categoria', v)}>
                  <SelectTrigger><SelectValue placeholder="Todas" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas categorias</SelectItem>
                    {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="eyebrow !text-[0.6rem] block mb-3">Câmbio</label>
                <Select value={transmission} onValueChange={(v) => setParam('cambio', v)}>
                  <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {transmissions.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="eyebrow !text-[0.6rem] block mb-3">Combustível</label>
                <Select value={fuel} onValueChange={(v) => setParam('combustivel', v)}>
                  <SelectTrigger><SelectValue placeholder="Todos" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {fuels.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="eyebrow !text-[0.6rem] block mb-3">
                  Faixa de preço · {formatBRL(minPrice)} – {formatBRL(maxPrice)}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="Mín"
                    value={minPrice || ''}
                    onChange={(e) => setParam('min', e.target.value)}
                  />
                  <Input
                    type="number"
                    inputMode="numeric"
                    placeholder="Máx"
                    value={maxPrice < 1000000 ? maxPrice : ''}
                    onChange={(e) => setParam('max', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </aside>

          <div>
            <div className="flex items-center justify-between mb-6 gap-3">
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="lg:hidden inline-flex items-center gap-2 text-sm text-silver-300"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filtros {activeFilterCount > 0 && `(${activeFilterCount})`}
              </button>
              <p className="text-xs text-silver-500 hidden lg:block">
                <span className="text-silver-200 font-medium">{filtered.length}</span> {filtered.length === 1 ? 'veículo' : 'veículos'}
              </p>
              <div className="flex items-center gap-3 ml-auto">
                <span className="eyebrow !text-[0.6rem] hidden md:inline">Ordenar:</span>
                <div className="w-48">
                  <Select value={sort} onValueChange={(v) => setParam('ordem', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SORTS.map((s) => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {error ? (
              <div className="border border-danger/40 bg-danger/10 px-5 py-4 flex items-start gap-3 text-sm text-danger">
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium">Falha ao carregar o estoque</p>
                  <p className="text-xs mt-1 opacity-90">{error.message}</p>
                </div>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="border border-silver-800/60 bg-onyx/40 animate-pulse">
                    <div className="aspect-[4/3] bg-graphite" />
                    <div className="p-6 space-y-3">
                      <div className="h-6 bg-graphite/60 w-2/3" />
                      <div className="h-3 bg-graphite/40 w-full" />
                      <div className="h-3 bg-graphite/40 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="border border-silver-800/60 bg-onyx/40 p-16 text-center">
                <p className="font-display text-2xl text-bone">Nenhum veículo encontrado</p>
                <p className="text-silver-500 mt-2 text-sm">Tente ajustar os filtros ou limpar a busca.</p>
                <Button variant="outline" size="md" onClick={clear} className="mt-6">
                  Limpar Filtros
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filtered.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

