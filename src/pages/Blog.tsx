import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Calendar, Clock, Newspaper, ArrowRight, AlertCircle } from 'lucide-react'
import { fetchBlogPosts } from '@/lib/api'
import { useAgency } from '@/lib/useVehicles'
import type { PublicBlogPost } from '@/types/database'
import { useSeo } from '@/lib/seo'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'

export default function Blog() {
  const [params, setParams] = useSearchParams()
  const { data: agency } = useAgency()
  const [posts, setPosts] = useState<PublicBlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const category = params.get('cat') ?? null
  const tag = params.get('tag') ?? null

  useSeo({
    title: `Blog · ${agency?.name ?? 'Performante Motors'}`,
    description: `Conteúdo sobre carros premium, reviews, mercado e dicas — ${agency?.name ?? ''}.`,
  })

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)
    fetchBlogPosts({ category: category ?? undefined, tag: tag ?? undefined })
      .then((data) => { if (alive) setPosts(data) })
      .catch((e) => { if (alive) setError(e instanceof Error ? e.message : String(e)) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [category, tag])

  const categories = useMemo(() => {
    const set = new Set<string>()
    posts.forEach((p) => { if (p.category) set.add(p.category) })
    return Array.from(set).sort()
  }, [posts])

  const allTags = useMemo(() => {
    const set = new Set<string>()
    posts.forEach((p) => p.tags?.forEach((t) => set.add(t)))
    return Array.from(set).sort()
  }, [posts])

  function setFilter(key: 'cat' | 'tag', value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <>
      <section className="relative pt-32 pb-12 border-b border-silver-800/40">
        <span aria-hidden="true" className="ghost-text absolute -left-4 -top-6 text-[10rem] md:text-[16rem] hidden md:block">
          Blog
        </span>
        <div className="container relative z-10">
          <p className="eyebrow flex items-center gap-2"><Newspaper className="h-3 w-3" /> Conteúdo</p>
          <h1 className="display-1 mt-4">Blog <em className="silver-text not-italic">Performante</em></h1>
          <p className="text-silver-400 mt-4 max-w-xl">
            Reviews, análises de mercado e dicas sobre veículos premium.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container">
          {(categories.length > 0 || allTags.length > 0) && (
            <div className="mb-10 flex flex-wrap items-center gap-2">
              <button
                onClick={() => { setFilter('cat', null); setFilter('tag', null) }}
                className={cn(
                  'px-3 py-1.5 text-xs uppercase tracking-[0.18em] border transition-colors',
                  !category && !tag ? 'border-silver-300 bg-silver-300/10 text-silver-100' : 'border-silver-800 text-silver-500 hover:text-silver-200',
                )}
              >
                Todos
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setFilter('cat', category === c ? null : c)}
                  className={cn(
                    'px-3 py-1.5 text-xs uppercase tracking-[0.18em] border transition-colors',
                    category === c ? 'border-silver-300 bg-silver-300/10 text-silver-100' : 'border-silver-800 text-silver-500 hover:text-silver-200',
                  )}
                >
                  {c}
                </button>
              ))}
              {allTags.length > 0 && (
                <span className="text-silver-700 text-xs mx-1">·</span>
              )}
              {allTags.slice(0, 10).map((t) => (
                <button
                  key={t}
                  onClick={() => setFilter('tag', tag === t ? null : t)}
                  className={cn(
                    'px-2 py-1 text-[0.65rem] uppercase tracking-[0.15em] border transition-colors',
                    tag === t ? 'border-silver-400 text-silver-200' : 'border-silver-800/60 text-silver-600 hover:text-silver-300',
                  )}
                >
                  #{t}
                </button>
              ))}
            </div>
          )}

          {error && (
            <div className="border border-danger/40 bg-danger/10 px-4 py-3 flex items-start gap-2 text-sm text-danger">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[16/9] bg-graphite/60 mb-4" />
                  <div className="h-6 bg-graphite/60 w-3/4 mb-2" />
                  <div className="h-3 bg-graphite/40 w-full" />
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="border border-silver-800/60 bg-onyx/40 p-16 text-center">
              <Newspaper className="h-10 w-10 mx-auto text-silver-700 mb-4" />
              <p className="font-display text-3xl text-bone">Nenhum post publicado ainda</p>
              <p className="text-silver-500 mt-3 text-sm max-w-md mx-auto">
                Em breve teremos conteúdo aqui sobre veículos premium, reviews e dicas.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((p) => <BlogCard key={p.id} post={p} />)}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

function BlogCard({ post }: { post: PublicBlogPost }) {
  return (
    <Link to={`/blog/${post.slug}`} className="block group">
      <div className="aspect-[16/9] overflow-hidden bg-graphite border border-silver-800/40 mb-4">
        {post.cover_url ? (
          <img
            src={post.cover_url}
            alt={post.cover_alt ?? post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full grid place-items-center text-silver-700">
            <Newspaper className="h-8 w-8" />
          </div>
        )}
      </div>
      {post.category && (
        <p className="eyebrow !text-[0.55rem] mb-2">{post.category}</p>
      )}
      <h2 className="font-display text-2xl uppercase tracking-wide text-bone group-hover:text-silver-100 transition-colors leading-tight">
        {post.title}
      </h2>
      {post.excerpt && (
        <p className="text-silver-400 text-sm mt-3 line-clamp-3 leading-relaxed">{post.excerpt}</p>
      )}
      <div className="flex items-center gap-4 mt-4 text-xs text-silver-600">
        {post.published_at && (
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3 w-3" /> {formatDate(post.published_at)}
          </span>
        )}
        {post.reading_minutes && (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3 w-3" /> {post.reading_minutes} min
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-1 text-silver-400 group-hover:text-bone transition-colors">
          Ler <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  )
}
