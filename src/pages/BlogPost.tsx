import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calendar, Clock, User, Loader2, AlertCircle, Share2, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { VehicleCard } from '@/components/VehicleCard'
import { MarkdownPreview } from '@/components/MarkdownPreview'
import { fetchBlogPostBySlug, fetchRelatedVehiclesForPost } from '@/lib/api'
import { useAgency } from '@/lib/useVehicles'
import type { PublicBlogPost } from '@/types/database'
import type { Vehicle } from '@/data/vehicles'
import { useSeo } from '@/lib/seo'
import { formatDate } from '@/lib/format'
import { whatsappUrl } from '@/lib/whatsapp'

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  const { data: agency } = useAgency()
  const [post, setPost] = useState<PublicBlogPost | null>(null)
  const [related, setRelated] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!slug) return
    let alive = true
    setLoading(true)
    fetchBlogPostBySlug(slug)
      .then(async (p) => {
        if (!alive) return
        setPost(p)
        if (p?.related_vehicle_ids && p.related_vehicle_ids.length > 0) {
          const v = await fetchRelatedVehiclesForPost(p.related_vehicle_ids)
          if (alive) setRelated(v)
        }
      })
      .catch((e) => { if (alive) setError(e instanceof Error ? e.message : String(e)) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [slug])

  useSeo({
    title: post ? `${post.seo_title ?? post.title} · ${agency?.name ?? 'Performante Motors'}` : 'Carregando…',
    description: post?.seo_description ?? post?.excerpt ?? undefined,
    image: post?.cover_url ?? undefined,
    type: 'article',
    jsonLd: post && agency ? {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.excerpt,
      image: post.cover_url ? [post.cover_url] : undefined,
      datePublished: post.published_at,
      dateModified: post.published_at,
      author: post.author_name
        ? { '@type': 'Person', name: post.author_name }
        : { '@type': 'Organization', name: agency.name },
      publisher: {
        '@type': 'Organization',
        name: agency.name,
        logo: agency.logo_url ? { '@type': 'ImageObject', url: agency.logo_url } : undefined,
      },
      mainEntityOfPage: typeof window !== 'undefined' ? window.location.href : undefined,
    } : undefined,
  })

  async function shareCopy() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); window.setTimeout(() => setCopied(false), 2000) }
    catch { /* ignore */ }
  }

  if (loading) {
    return (
      <section className="pt-32 pb-32">
        <div className="container flex items-center gap-3 text-silver-400">
          <Loader2 className="h-4 w-4 animate-spin" /> Carregando post…
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="pt-32 pb-32">
        <div className="container max-w-xl">
          <div className="border border-danger/40 bg-danger/10 px-5 py-4 flex items-start gap-3 text-sm text-danger">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><span>{error}</span>
          </div>
        </div>
      </section>
    )
  }

  if (!post) return <Navigate to="/blog" replace />

  const wppText = `Achei interessante esse post: "${post.title}" — ${typeof window !== 'undefined' ? window.location.href : ''}`

  return (
    <>
      <section className="pt-28 pb-6">
        <div className="container">
          <Link to="/blog" className="inline-flex items-center gap-2 text-xs text-silver-500 hover:text-bone uppercase tracking-[0.3em]">
            <ArrowLeft className="h-3.5 w-3.5" /> Voltar ao blog
          </Link>
        </div>
      </section>

      <article>
        <header className="container max-w-3xl">
          {post.category && <p className="eyebrow">{post.category}</p>}
          <h1 className="display-1 mt-4 text-balance">{post.title}</h1>
          {post.excerpt && <p className="text-silver-400 text-xl mt-6 leading-relaxed text-pretty">{post.excerpt}</p>}

          <div className="flex items-center gap-5 mt-8 text-sm text-silver-500 flex-wrap">
            {post.author_name && (
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-silver-600" /> {post.author_name}
              </span>
            )}
            {post.published_at && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-silver-600" /> {formatDate(post.published_at)}
              </span>
            )}
            {post.reading_minutes && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-silver-600" /> {post.reading_minutes} min de leitura
              </span>
            )}
          </div>
        </header>

        {post.cover_url && (
          <div className="container max-w-5xl mt-10">
            <img
              src={post.cover_url}
              alt={post.cover_alt ?? post.title}
              className="w-full aspect-[16/9] object-cover border border-silver-800/40"
            />
          </div>
        )}

        <div className="container max-w-3xl py-12">
          <MarkdownPreview source={post.body_markdown} />

          {post.tags && post.tags.length > 0 && (
            <div className="mt-12 pt-6 border-t border-silver-800/40">
              <p className="eyebrow !text-[0.55rem] mb-3">Tags</p>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <Link key={t} to={`/blog?tag=${t}`} className="px-2 py-1 text-xs border border-silver-800/60 text-silver-400 hover:text-bone hover:border-silver-500">
                    #{t}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Share bar */}
          <div className="mt-10 pt-6 border-t border-silver-800/40 flex items-center gap-3 flex-wrap">
            <span className="eyebrow !text-[0.55rem]"><Share2 className="h-3 w-3 inline mr-1.5" /> Compartilhar</span>
            <a
              href={whatsappUrl(wppText)}
              target="_blank" rel="noreferrer"
              className="text-xs text-silver-300 hover:text-bone border border-silver-800 px-3 py-1.5"
            >
              WhatsApp
            </a>
            <button onClick={() => void shareCopy()} className="text-xs text-silver-300 hover:text-bone border border-silver-800 px-3 py-1.5 inline-flex items-center gap-1.5">
              {copied ? <><Check className="h-3 w-3 text-success" /> Copiado</> : <><Copy className="h-3 w-3" /> Copiar link</>}
            </button>
          </div>
        </div>
      </article>

      {/* Veículos relacionados */}
      {related.length > 0 && (
        <section className="py-20 border-t border-silver-800/40 bg-onyx/20">
          <div className="container">
            <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
              <div>
                <p className="eyebrow">Falamos sobre</p>
                <h2 className="display-2 mt-3">Veículos <em className="silver-text not-italic">mencionados</em></h2>
              </div>
              <Button asChild variant="outline" size="md">
                <Link to="/estoque">Ver estoque completo</Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
