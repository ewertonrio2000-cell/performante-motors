import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowDown, Shield, Sparkles, FileCheck, HandCoins, Repeat, Truck, FileText, Award } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { VehicleCard } from '@/components/VehicleCard'
import { BrandCard } from '@/components/BrandCard'
import { BrandMarqueeItem } from '@/components/BrandMarqueeItem'
import { Marquee } from '@/components/Marquee'
import { Reveal } from '@/components/Reveal'
import { ReviewsSection } from '@/components/ReviewsSection'
import { useVehicles, useAgency } from '@/lib/useVehicles'
import { getBrandsFromVehicles } from '@/lib/api'
import { whatsappUrl } from '@/lib/whatsapp'
import { useSeo } from '@/lib/seo'

const BRAND_TAGLINES: Record<string, string> = {
  Porsche: 'Engenharia esportiva',
  'Land Rover': 'Luxo off-road',
  BMW: 'Sheer driving pleasure',
  'Mercedes-Benz': 'O melhor ou nada',
  Toyota: 'Confiabilidade absoluta',
  Honda: 'Power of dreams',
  Jeep: 'Vá a qualquer lugar',
}

const STATS = [
  { value: '15+', label: 'Anos de tradição' },
  { value: '100%', label: 'Veículos com laudo cautelar' },
  { value: '2.000+', label: 'Clientes satisfeitos' },
  { value: '24h', label: 'Resposta no WhatsApp' },
]

const DIFFERENTIALS = [
  { icon: FileCheck, title: 'Laudo Cautelar', desc: 'Inspeção técnica independente em 100% do estoque, antes do anúncio.' },
  { icon: Shield, title: 'Garantia Inclusa', desc: 'Cobertura de motor e câmbio em todos os veículos seminovos.' },
  { icon: HandCoins, title: 'Financiamento', desc: 'Parcerias com Santander, Bradesco, Itaú e BV para a melhor taxa.' },
  { icon: Repeat, title: 'Aceitamos Usado', desc: 'Avaliação justa no mesmo dia e proposta de troca ágil.' },
  { icon: Truck, title: 'Entrega no RJ', desc: 'Levamos seu novo veículo até você, em qualquer ponto da região.' },
  { icon: FileText, title: 'Despachante Interno', desc: 'Transferência, RENAVE e comunicação ao Detran cuidados por nós.' },
]

export default function Home() {
  const { data: vehicles, loading } = useVehicles()
  const { data: agency } = useAgency()
  const heroSrc = agency?.hero_image_url || '/hero.jpg'
  const heroTagline = agency?.tagline || 'Alta performance em cada detalhe.'

  useSeo({
    title: agency ? `${agency.name} — ${heroTagline}` : 'Performante Motors',
    description: agency?.about ?? 'Revenda premium de veículos seminovos e usados — Porsche, BMW, Mercedes-Benz, Land Rover e Toyota.',
    image: heroSrc,
    jsonLd: agency ? {
      '@context': 'https://schema.org',
      '@type': 'AutoDealer',
      name: agency.name,
      description: agency.about,
      image: heroSrc,
      telephone: agency.phone_landline,
      email: agency.email,
      address: {
        '@type': 'PostalAddress',
        streetAddress: agency.address,
        addressLocality: agency.city,
        addressRegion: agency.state,
        postalCode: agency.cep,
        addressCountry: 'BR',
      },
    } : undefined,
  })

  const { spotlight, featured, brands, brandCounts, totalCount } = useMemo(() => {
    if (!vehicles || vehicles.length === 0) {
      return { spotlight: null, featured: [], brands: [], brandCounts: {} as Record<string, number>, totalCount: 0 }
    }
    const byPriceDesc = [...vehicles].sort((a, b) => b.price - a.price)
    const counts: Record<string, number> = {}
    for (const v of vehicles) counts[v.brand] = (counts[v.brand] ?? 0) + 1
    return {
      spotlight: byPriceDesc[0],
      featured: byPriceDesc.slice(0, 9),
      brands: getBrandsFromVehicles(vehicles),
      brandCounts: counts,
      totalCount: vehicles.length,
    }
  }, [vehicles])

  return (
    <>
      {/* ───────────── HERO ───────────── */}
      <section className="relative h-screen min-h-[760px] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroSrc}
            alt=""
            className="h-full w-full object-cover animate-ken-burns"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/70 to-ink/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        </div>

        <span
          aria-hidden="true"
          className="ghost-text absolute -left-8 top-[10%] text-[18rem] md:text-[30rem] leading-[0.85] select-none whitespace-nowrap pointer-events-none"
        >
          Performante
        </span>

        <div className="absolute inset-0 pointer-events-none">
          <div className="line-decor top-[28%] -left-20 w-[60%]" />
          <div className="line-decor bottom-[28%] right-0 w-[55%]" />
        </div>

        <div className="container relative z-10 grid grid-cols-1 md:grid-cols-12 gap-12 items-end pb-32 pt-40">
          <div className="md:col-span-7 lg:col-span-7 space-y-7">
            <p className="eyebrow opacity-0 animate-fade-in" style={{ animationDelay: '200ms', animationFillMode: 'forwards' }}>
              Performante · Itanhangá · Rio de Janeiro
            </p>
            <h1
              className="opacity-0 animate-fade-up font-display text-balance uppercase"
              style={{ animationDelay: '400ms', animationFillMode: 'forwards', fontSize: 'clamp(3.5rem, 10vw, 9rem)', lineHeight: 0.88, letterSpacing: '0.005em', fontWeight: 400 }}
            >
              <span className="silver-text">{heroTagline}</span>
            </h1>
            <p className="opacity-0 animate-fade-up text-silver-200 text-lg lg:text-xl leading-relaxed max-w-xl text-pretty"
              style={{ animationDelay: '600ms', animationFillMode: 'forwards' }}>
              Curadoria de veículos premium nacionais e importados.<br />
              Cada carro com laudo cautelar e revisão criteriosa.
            </p>
            <div className="opacity-0 animate-fade-up flex flex-wrap gap-3" style={{ animationDelay: '800ms', animationFillMode: 'forwards' }}>
              <Button asChild variant="primary" size="lg">
                <Link to="/estoque">
                  Ver Estoque <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href={whatsappUrl('Olá! Vim do site da Performante Motors.')} target="_blank" rel="noreferrer">
                  Falar no WhatsApp
                </a>
              </Button>
            </div>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 text-silver-400 animate-pulse-silver">
          <span className="text-[0.6rem] uppercase tracking-[0.4em]">Explorar</span>
          <ArrowDown className="h-4 w-4" />
        </div>
      </section>

      {/* ───────────── MARQUEE HOLOGRÁFICO ───────────── */}
      {brands.length > 0 && (
        <section className="relative border-y border-silver-800/40 bg-onyx/20 overflow-hidden">
          <p className="eyebrow text-center pt-8 hidden md:block">Passe o cursor para projetar</p>
          <p className="eyebrow text-center pt-8 md:hidden">Marcas que projetamos</p>
          <div className="py-6">
            <Marquee speed={50} speedMobile={18} reverse>
              {brands.flatMap((b, i, arr) => [
                <BrandMarqueeItem key={b} brand={b} size="lg" />,
                ...(i === arr.length - 1 ? [] : [<span key={`star-${i}`} className="text-silver-800 text-4xl self-end pb-6">·</span>])
              ])}
            </Marquee>
          </div>
        </section>
      )}

      {/* ───────────── ESTOQUE EM EVIDÊNCIA ───────────── */}
      <section className="relative py-24 lg:py-32 overflow-hidden">
        <span aria-hidden="true" className="ghost-text absolute -right-8 -top-10 text-[14rem] md:text-[22rem] hidden md:block pointer-events-none">
          Estoque
        </span>

        <div className="container relative z-10">
          <Reveal className="flex items-end justify-between flex-wrap gap-6 mb-14">
            <div>
              <p className="eyebrow">{loading ? 'Carregando…' : `${totalCount} veículos disponíveis`}</p>
              <h2 className="display-1 mt-4 text-balance">
                Estoque <span className="silver-text">em evidência</span>
              </h2>
              <p className="text-silver-400 mt-4 max-w-md font-sans normal-case tracking-normal">
                Curadoria de modelos premium com baixa quilometragem e procedência verificada.
              </p>
            </div>
            <Link to="/estoque" className="inline-flex items-center gap-3 text-silver-300 hover:text-bone group border-b border-silver-800 hover:border-silver-300 transition-colors pb-2 uppercase tracking-[0.25em] text-xs">
              Ver estoque completo
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="border border-silver-800/60 bg-onyx/40 animate-pulse">
                  <div className="aspect-[4/3] bg-graphite" />
                  <div className="p-6 space-y-3">
                    <div className="h-6 bg-graphite/60 w-2/3" />
                    <div className="h-3 bg-graphite/40 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Reveal delay={100} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((v) => <VehicleCard key={v.id} vehicle={v} eager />)}
            </Reveal>
          )}

          {totalCount > 0 && (
            <div className="mt-12 text-center">
              <Button asChild variant="outline" size="lg">
                <Link to="/estoque">
                  Ver todos os {totalCount} veículos <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ───────────── MARCAS ───────────── */}
      {brands.length > 0 && (
        <section className="relative py-24 lg:py-32 border-y border-silver-800/40 bg-onyx/30 overflow-hidden">
          <span aria-hidden="true" className="ghost-text absolute -left-8 -top-10 text-[14rem] md:text-[22rem] hidden md:block pointer-events-none">
            Marcas
          </span>

          <div className="container relative z-10">
            <Reveal className="text-center max-w-3xl mx-auto mb-16">
              <p className="eyebrow">Portfólio Performante</p>
              <h2 className="display-1 mt-4 text-balance">
                Marcas que <span className="silver-text">trabalhamos</span>
              </h2>
              <p className="text-silver-400 mt-5 leading-relaxed normal-case tracking-normal font-sans">
                Selecionamos cuidadosamente apenas marcas com histórico comprovado de qualidade
                em engenharia, conforto e desempenho.
              </p>
            </Reveal>

            <Reveal delay={150} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {brands.map((b) => (
                <BrandCard
                  key={b}
                  brand={b}
                  count={brandCounts[b] ?? 0}
                  highlight={BRAND_TAGLINES[b]}
                />
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* ───────────── STATS ───────────── */}
      <section className="relative py-20 lg:py-28">
        <div className="container">
          <Reveal className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-silver-800/40 border border-silver-800/40">
            {STATS.map((s) => (
              <div key={s.label} className="bg-ink text-center py-12 lg:py-16 px-6">
                <p className="silver-text font-display text-6xl lg:text-8xl tracking-tight">{s.value}</p>
                <p className="eyebrow mt-3">{s.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ───────────── AVALIAÇÕES ───────────── */}
      <ReviewsSection />

      {/* ───────────── SPOTLIGHT ───────────── */}
      {spotlight && (
        <section className="relative py-24 lg:py-32 overflow-hidden border-t border-silver-800/40">
          <span aria-hidden="true" className="ghost-text absolute -right-6 top-8 text-[14rem] md:text-[22rem] hidden md:block">
            Premium
          </span>
          <div className="container relative z-10 grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
            <Reveal className="md:col-span-7">
              <Link to={`/veiculo/${spotlight.id}`} className="block relative aspect-[16/10] overflow-hidden group">
                <img src={spotlight.images[0]} alt={spotlight.model} className="w-full h-full object-cover transition-transform duration-[1400ms] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
              </Link>
            </Reveal>
            <Reveal delay={200} className="md:col-span-5 space-y-6">
              <p className="eyebrow">Curadoria Exclusiva</p>
              <h2 className="display-2 text-balance">
                Cada veículo, <br /> uma <span className="silver-text">obra de engenharia</span>.
              </h2>
              <p className="text-silver-400 leading-relaxed">
                Da inspeção independente à entrega assistida, cada etapa é cuidada por especialistas.
                Procedência, baixa quilometragem e histórico verificado em todo o estoque.
              </p>
              <Button asChild variant="outline">
                <Link to={`/veiculo/${spotlight.id}`}>
                  Conhecer {spotlight.brand} {spotlight.model} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </Reveal>
          </div>
        </section>
      )}

      {/* ───────────── DIFERENCIAIS ───────────── */}
      <section className="py-24 lg:py-28 border-y border-silver-800/40 bg-onyx/30">
        <div className="container">
          <Reveal className="text-center max-w-2xl mx-auto mb-16">
            <p className="eyebrow">Por que Performante</p>
            <h2 className="display-1 mt-4">Diferenciais que <span className="silver-text">você sente</span></h2>
          </Reveal>
          <Reveal delay={100} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-silver-800/40 border border-silver-800/40">
            {DIFFERENTIALS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-ink p-8 lg:p-10 group hover:bg-onyx transition-colors">
                <div className="inline-flex h-12 w-12 items-center justify-center border border-silver-700 text-silver-200 mb-5 group-hover:border-silver-300 transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-3xl text-bone mb-2 uppercase tracking-wide">{title}</h3>
                <p className="text-sm text-silver-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ───────────── CTA FINAL ───────────── */}
      <section className="py-24 lg:py-32">
        <div className="container">
          <Reveal>
            <div className="relative border border-silver-800/60 bg-onyx/40 p-12 md:p-20 text-center overflow-hidden">
              <span aria-hidden="true" className="ghost-text absolute inset-x-0 -top-6 text-[10rem] md:text-[20rem] text-center hidden md:block pointer-events-none">
                Drive
              </span>
              <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                <Award className="h-10 w-10 text-silver-300 mx-auto" />
                <h2 className="display-1 text-balance">
                  Pronto para encontrar <span className="silver-text">seu próximo carro</span>?
                </h2>
                <p className="text-silver-400 leading-relaxed normal-case tracking-normal font-sans">
                  Nossa equipe está disponível para uma consultoria personalizada.
                  Agende uma visita ao showroom ou converse pelo WhatsApp.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-4">
                  <Button asChild variant="primary" size="lg">
                    <Link to="/estoque">Explorar Estoque</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <a href={whatsappUrl()} target="_blank" rel="noreferrer">Conversar Agora</a>
                  </Button>
                </div>
                <div className="pt-6 inline-flex items-center gap-2 text-xs text-silver-500">
                  <Sparkles className="h-3.5 w-3.5" />
                  Atendimento Seg–Sex 9h–18h · Sáb 9h–15h
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
