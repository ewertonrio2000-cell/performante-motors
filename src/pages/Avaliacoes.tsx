import { useEffect, useMemo, useState } from 'react'
import { Star, AlertCircle, ExternalLink } from 'lucide-react'
import { ReviewCard } from '@/components/ReviewsSection'
import { StarRating } from '@/components/StarRating'
import { fetchReviews, fetchReviewsSummary } from '@/lib/api'
import { useAgency } from '@/lib/useVehicles'
import type { PublicReview, PublicReviewsSummary } from '@/types/database'
import { useSeo } from '@/lib/seo'
import { cn } from '@/lib/utils'

const SOURCES = [
  { value: 'all', label: 'Todas' },
  { value: 'google', label: 'Google' },
  { value: 'manual', label: 'Diretas' },
  { value: 'reclame_aqui', label: 'Reclame Aqui' },
] as const

export default function Avaliacoes() {
  const { data: agency } = useAgency()
  const [reviews, setReviews] = useState<PublicReview[]>([])
  const [summary, setSummary] = useState<PublicReviewsSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sourceFilter, setSourceFilter] = useState<typeof SOURCES[number]['value']>('all')
  const [minRating, setMinRating] = useState<number | null>(null)

  useSeo({
    title: `Avaliações · ${agency?.name ?? 'Performante Motors'}`,
    description: summary
      ? `${summary.total} avaliações de clientes · nota média ${summary.average_rating}/5`
      : `Veja o que clientes da ${agency?.name ?? 'agência'} dizem sobre nosso atendimento.`,
    jsonLd: agency && summary && summary.total > 0 ? {
      '@context': 'https://schema.org',
      '@type': 'AutoDealer',
      name: agency.name,
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: summary.average_rating,
        reviewCount: summary.total,
        bestRating: 5,
        worstRating: 1,
      },
    } : undefined,
  })

  useEffect(() => {
    let alive = true
    setLoading(true)
    Promise.all([fetchReviews({ limit: 200 }), fetchReviewsSummary()])
      .then(([r, s]) => { if (alive) { setReviews(r); setSummary(s) } })
      .catch((e) => { if (alive) setError(e instanceof Error ? e.message : String(e)) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (sourceFilter !== 'all' && r.source !== sourceFilter) return false
      if (minRating && r.rating < minRating) return false
      return true
    })
  }, [reviews, sourceFilter, minRating])

  const raScore = (agency as { reclame_aqui_score?: number | null })?.reclame_aqui_score
  const raUrl = (agency as { reclame_aqui_url?: string | null })?.reclame_aqui_url

  return (
    <>
      <section className="relative pt-32 pb-12 border-b border-silver-800/40">
        <span aria-hidden="true" className="ghost-text absolute -left-4 -top-6 text-[10rem] md:text-[16rem] hidden md:block">
          Avaliações
        </span>
        <div className="container relative z-10">
          <p className="eyebrow flex items-center gap-2"><Star className="h-3 w-3" /> Prova social</p>
          <h1 className="display-1 mt-4">Avaliações <em className="silver-text not-italic">verificadas</em></h1>
          <p className="text-silver-400 mt-4 max-w-2xl">
            Todas as avaliações são reais — importadas do Google Business, coletadas no Reclame Aqui e enviadas direto pela base de clientes.
          </p>
        </div>
      </section>

      {summary && summary.total > 0 && (
        <section className="py-12 border-b border-silver-800/40 bg-onyx/30">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8 items-start">
              <div className="border border-silver-800/60 bg-ink p-8 text-center">
                <p className="silver-text font-display text-7xl tracking-tight">{summary.average_rating}</p>
                <StarRating value={Math.round(Number(summary.average_rating))} size="xl" className="mt-3 justify-center" />
                <p className="text-silver-400 text-sm mt-4">Baseado em <span className="text-silver-200">{summary.total}</span> avaliações</p>
                {raScore && raUrl && (
                  <a href={raUrl} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-xs text-silver-300 hover:text-bone border-t border-silver-800 pt-4 w-full justify-center">
                    Reclame Aqui: <strong>{raScore}/10</strong> <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((s) => {
                  const c = (summary as unknown as Record<string, number>)[`stars_${s}`] ?? 0
                  const pct = summary.total > 0 ? (c / summary.total) * 100 : 0
                  return (
                    <button
                      key={s}
                      onClick={() => setMinRating(minRating === s ? null : s)}
                      className={cn(
                        'w-full flex items-center gap-3 text-sm py-2 px-3 border transition-colors',
                        minRating === s
                          ? 'border-silver-300 bg-silver-300/5'
                          : 'border-transparent hover:bg-silver-300/[0.03]',
                      )}
                    >
                      <span className="text-silver-400 w-4">{s}</span>
                      <Star className="h-3.5 w-3.5 text-amber-300 fill-current" />
                      <div className="flex-1 h-2 bg-silver-900">
                        <div className="h-full bg-amber-300/70 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-silver-500 w-12 text-right tabular-nums text-xs">{c}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-12">
        <div className="container">
          {/* Filtros */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {SOURCES.map((s) => (
              <button
                key={s.value}
                onClick={() => setSourceFilter(s.value)}
                className={cn(
                  'px-3 py-1.5 text-xs uppercase tracking-[0.18em] border transition-colors',
                  sourceFilter === s.value
                    ? 'border-silver-300 bg-silver-300/10 text-silver-100'
                    : 'border-silver-800 text-silver-500 hover:text-silver-200',
                )}
              >
                {s.label}
              </button>
            ))}
            {minRating && (
              <button onClick={() => setMinRating(null)} className="text-xs text-silver-500 hover:text-bone uppercase tracking-[0.2em] ml-auto">
                Limpar filtro de {minRating} estrelas
              </button>
            )}
          </div>

          {error && (
            <div className="border border-danger/40 bg-danger/10 px-4 py-3 flex items-start gap-2 text-sm text-danger">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="border border-silver-800/60 bg-onyx/40 p-6 animate-pulse">
                  <div className="h-11 bg-graphite/60 mb-4" />
                  <div className="h-3 bg-graphite/40 w-full mb-2" />
                  <div className="h-3 bg-graphite/40 w-3/4" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-silver-800/60 bg-onyx/40 p-16 text-center">
              <Star className="h-8 w-8 text-silver-700 mx-auto mb-4" />
              <p className="font-display text-2xl text-bone">Nenhuma avaliação encontrada</p>
              <p className="text-silver-500 mt-2 text-sm">Ajuste os filtros pra ver outras avaliações.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((r) => <ReviewCard key={r.id} review={r} />)}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
