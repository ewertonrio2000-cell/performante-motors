import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, Quote, ArrowRight, ExternalLink, Award } from 'lucide-react'
import { StarRating } from '@/components/StarRating'
import { fetchReviews, fetchReviewsSummary } from '@/lib/api'
import { useAgency } from '@/lib/useVehicles'
import type { PublicReview, PublicReviewsSummary } from '@/types/database'
import { formatDate } from '@/lib/format'
import { Reveal } from '@/components/Reveal'

const SOURCE_LABEL: Record<string, string> = {
  google: 'Google', reclame_aqui: 'Reclame Aqui',
  facebook: 'Facebook', instagram: 'Instagram',
  manual: '', site_form: 'Site',
}

export function ReviewsSection() {
  const { data: agency } = useAgency()
  const [reviews, setReviews] = useState<PublicReview[]>([])
  const [summary, setSummary] = useState<PublicReviewsSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    Promise.all([fetchReviews({ limit: 6 }), fetchReviewsSummary()])
      .then(([r, s]) => { if (alive) { setReviews(r); setSummary(s) } })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  if (loading || reviews.length === 0) return null

  const raScore = (agency as { reclame_aqui_score?: number | null })?.reclame_aqui_score
  const raUrl = (agency as { reclame_aqui_url?: string | null })?.reclame_aqui_url

  return (
    <section className="relative py-24 lg:py-32 border-y border-silver-800/40 bg-onyx/30 overflow-hidden">
      <span aria-hidden="true" className="ghost-text absolute -right-8 -top-10 text-[14rem] md:text-[22rem] hidden md:block pointer-events-none">
        Reviews
      </span>

      <div className="container relative z-10">
        <Reveal className="text-center max-w-3xl mx-auto mb-16">
          <p className="eyebrow">O que dizem nossos clientes</p>
          <h2 className="display-1 mt-4 text-balance">
            Confiança que se <em className="silver-text not-italic">comprova</em>
          </h2>
        </Reveal>

        {/* Big stats */}
        {summary && (
          <Reveal delay={100} className="grid grid-cols-1 md:grid-cols-3 gap-px bg-silver-800/40 border border-silver-800/40 mb-16 max-w-4xl mx-auto">
            <div className="bg-ink p-8 text-center">
              <p className="silver-text font-display text-6xl tracking-tight">{summary.average_rating ?? '—'}</p>
              <StarRating value={Math.round(Number(summary.average_rating ?? 0))} size="lg" className="mt-3 justify-center" />
              <p className="eyebrow mt-3">Avaliação média</p>
            </div>
            <div className="bg-ink p-8 text-center">
              <p className="silver-text font-display text-6xl tracking-tight">{summary.total}</p>
              <p className="eyebrow mt-4">Avaliações totais</p>
              <p className="text-xs text-silver-500 mt-2">Google · Manual · Site</p>
            </div>
            {raScore && raUrl ? (
              <a href={raUrl} target="_blank" rel="noreferrer" className="bg-ink p-8 text-center group hover:bg-onyx transition-colors">
                <p className="silver-text font-display text-6xl tracking-tight">{raScore}</p>
                <p className="eyebrow mt-4 inline-flex items-center gap-1.5 justify-center">
                  Reclame Aqui <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
                <p className="text-xs text-silver-500 mt-2">Nota verificada</p>
              </a>
            ) : (
              <div className="bg-ink p-8 text-center">
                <p className="silver-text font-display text-6xl tracking-tight inline-flex items-center gap-2">
                  <Award className="h-12 w-12" />
                </p>
                <p className="eyebrow mt-4">Atendimento premiado</p>
                <p className="text-xs text-silver-500 mt-2">15+ anos no mercado</p>
              </div>
            )}
          </Reveal>
        )}

        {/* Cards grid */}
        <Reveal delay={200} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
        </Reveal>

        <Reveal delay={300} className="text-center mt-12">
          <Link to="/avaliacoes" className="inline-flex items-center gap-3 text-silver-300 hover:text-bone group border-b border-silver-800 hover:border-silver-300 transition-colors pb-2 uppercase tracking-[0.25em] text-xs">
            Ver todas as avaliações
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

export function ReviewCard({ review }: { review: PublicReview }) {
  const sourceLabel = SOURCE_LABEL[review.source] ?? ''
  return (
    <article className="border border-silver-800/60 bg-ink p-6 flex flex-col h-full relative">
      <Quote className="h-6 w-6 text-silver-700 absolute top-5 right-5" />
      <header className="flex items-start gap-3 mb-4">
        {review.author_avatar_url ? (
          <img src={review.author_avatar_url} alt="" loading="lazy" className="h-11 w-11 rounded-full border border-silver-800/60 object-cover" />
        ) : (
          <div className="h-11 w-11 rounded-full bg-silver-300/10 border border-silver-700 grid place-items-center text-silver-300 font-medium">
            {review.author_name[0]?.toUpperCase() ?? '?'}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-bone text-sm font-medium truncate">{review.author_name}</p>
          <div className="flex items-center gap-2 mt-1">
            <StarRating value={review.rating} size="sm" />
            {sourceLabel && (
              <span className="text-[0.55rem] uppercase tracking-[0.2em] text-silver-600 border-l border-silver-800 pl-2 ml-0.5">
                {sourceLabel}
              </span>
            )}
          </div>
        </div>
      </header>

      {review.title && <p className="text-bone font-medium text-sm mb-2">{review.title}</p>}
      {review.body && (
        <p className="text-silver-300 text-sm leading-relaxed flex-1 line-clamp-6">{review.body}</p>
      )}

      {review.reply && (
        <div className="mt-4 ml-2 pl-3 border-l-2 border-silver-700 text-xs">
          <p className="text-[0.55rem] uppercase tracking-[0.2em] text-silver-500 mb-1">Resposta da loja</p>
          <p className="text-silver-400 line-clamp-3 leading-relaxed">{review.reply}</p>
        </div>
      )}

      <footer className="mt-4 pt-3 border-t border-silver-800/40 flex items-center justify-between text-[0.65rem] text-silver-600">
        <span>{formatDate(review.source_created_at ?? review.created_at)}</span>
        {review.is_featured && (
          <span className="inline-flex items-center gap-1 text-silver-500 uppercase tracking-[0.2em] text-[0.55rem]">
            <Star className="h-2.5 w-2.5 fill-current" /> Destacada
          </span>
        )}
      </footer>
    </article>
  )
}
