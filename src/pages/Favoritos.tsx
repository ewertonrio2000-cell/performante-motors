import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ArrowRight, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { VehicleCard } from '@/components/VehicleCard'
import { useFavorites } from '@/lib/FavoritesContext'
import { useVehicles } from '@/lib/useVehicles'
import { useSeo } from '@/lib/seo'

export default function Favoritos() {
  const { favorites, count, clear } = useFavorites()
  const { data: allVehicles, loading } = useVehicles()
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  useSeo({
    title: `Meus favoritos · Performante Motors`,
    description: `${count} veículos salvos para ver depois.`,
  })

  const favorited = useMemo(() => {
    if (!allVehicles) return []
    return allVehicles.filter((v) => favorites.includes(v.id))
  }, [allVehicles, favorites])

  // Limpa do localStorage IDs de veículos que não existem mais (vendidos/arquivados)
  useEffect(() => {
    if (loading || !allVehicles) return
    const validIds = new Set(allVehicles.map((v) => v.id))
    const stale = favorites.filter((id) => !validIds.has(id))
    if (stale.length > 0) {
      // Não removo automaticamente pra não surpreender, só logo
      console.info(`${stale.length} favoritos indisponíveis (provavelmente vendidos)`)
    }
  }, [loading, allVehicles, favorites])

  return (
    <>
      <section className="relative pt-32 pb-12 border-b border-silver-800/40">
        <span aria-hidden="true" className="ghost-text absolute -left-4 -top-6 text-[10rem] md:text-[16rem] hidden md:block">
          Favoritos
        </span>
        <div className="container relative z-10 flex items-end justify-between flex-wrap gap-4">
          <div>
            <p className="eyebrow flex items-center gap-2">
              <Heart className="h-3 w-3" /> Sua lista
            </p>
            <h1 className="display-1 mt-4">Meus <em className="silver-text not-italic">favoritos</em></h1>
            <p className="text-silver-400 mt-4">
              {loading ? 'Carregando…' : count === 0 ? 'Nenhum veículo salvo ainda.' : `${count} ${count === 1 ? 'veículo salvo' : 'veículos salvos'} para ver depois.`}
            </p>
          </div>
          {count > 0 && !showClearConfirm && (
            <Button variant="outline" size="md" onClick={() => setShowClearConfirm(true)}>
              <Trash2 className="h-4 w-4" /> Limpar lista
            </Button>
          )}
          {showClearConfirm && (
            <div className="border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-silver-300 flex items-center gap-3">
              <span>Confirma limpar tudo?</span>
              <Button variant="primary" size="sm" onClick={() => { clear(); setShowClearConfirm(false) }}>Confirmar</Button>
              <Button variant="ghost" size="sm" onClick={() => setShowClearConfirm(false)}>Cancelar</Button>
            </div>
          )}
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          {loading ? (
            <div className="flex items-center gap-3 text-silver-500 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" /> Carregando…
            </div>
          ) : favorited.length === 0 ? (
            <div className="border border-silver-800/60 bg-onyx/40 p-16 text-center">
              <Heart className="h-10 w-10 mx-auto text-silver-700 mb-4" />
              <p className="font-display text-3xl text-bone">Lista vazia</p>
              <p className="text-silver-500 mt-3 text-sm max-w-md mx-auto">
                Toque no ícone de coração em qualquer veículo do estoque pra salvar aqui e voltar depois.
              </p>
              <Button asChild variant="primary" size="md" className="mt-6">
                <Link to="/estoque">Explorar estoque <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favorited.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
