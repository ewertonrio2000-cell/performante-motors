import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Calendar, Gauge, Fuel, Cog, Palette, Check, Phone, Loader2, AlertCircle, Car, Compass, X } from 'lucide-react'
import TestDriveModal from '@/components/TestDriveModal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { VehicleCard } from '@/components/VehicleCard'
import { useVehicle, useVehicles, useAgency } from '@/lib/useVehicles'
import { getSimilarVehicles, fetchVehicleTour } from '@/lib/api'
import { supabase } from '@/lib/supabase'
import { formatBRL, formatKm } from '@/lib/format'
import { whatsappUrl, vehicleWhatsappMessage, PHONE_LANDLINE } from '@/lib/whatsapp'
import { useSeo } from '@/lib/seo'
import type { PublicVehicleTourScene, PublicVehicleTourHotspot } from '@/types/database'

const TourViewer = lazy(() => import('@/components/TourViewer'))

export default function Veiculo() {
  const { id } = useParams<{ id: string }>()
  const { data: vehicle, loading, error } = useVehicle(id)
  const { data: allVehicles } = useVehicles()
  const { data: agency } = useAgency()

  useSeo({
    title: vehicle ? `${vehicle.brand} ${vehicle.model} ${vehicle.yearModel} — ${agency?.name ?? 'Performante Motors'}` : 'Carregando veículo…',
    description: vehicle
      ? `${vehicle.brand} ${vehicle.model} ${vehicle.version} · ${vehicle.yearMake}/${vehicle.yearModel} · ${vehicle.km.toLocaleString('pt-BR')} km · ${vehicle.fuel} · ${formatBRL(vehicle.price)}`
      : undefined,
    image: vehicle?.images[0],
    type: 'product',
    jsonLd: vehicle ? {
      '@context': 'https://schema.org',
      '@type': 'Vehicle',
      name: `${vehicle.brand} ${vehicle.model}`,
      model: vehicle.model,
      vehicleModelDate: String(vehicle.yearModel),
      manufacturer: { '@type': 'Organization', name: vehicle.brand },
      description: vehicle.version,
      vehicleTransmission: vehicle.transmission,
      fuelType: vehicle.fuel,
      color: vehicle.color,
      mileageFromOdometer: { '@type': 'QuantitativeValue', value: vehicle.km, unitCode: 'KMT' },
      image: vehicle.images,
      offers: {
        '@type': 'Offer',
        price: vehicle.price,
        priceCurrency: 'BRL',
        availability: 'https://schema.org/InStock',
        seller: agency ? { '@type': 'AutoDealer', name: agency.name } : undefined,
      },
    } : undefined,
  })
  const [activeImage, setActiveImage] = useState(0)
  const [downPercent, setDownPercent] = useState(30)
  const [months, setMonths] = useState(48)

  const [formName, setFormName] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitOk, setSubmitOk] = useState(false)
  const [testDriveOpen, setTestDriveOpen] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const [tourData, setTourData] = useState<{
    defaultSceneId: string | null
    autoRotate: boolean
    autoRotateSpeed: number
    scenes: PublicVehicleTourScene[]
    hotspots: PublicVehicleTourHotspot[]
  } | null>(null)

  useEffect(() => {
    if (!id) return
    void (async () => {
      try {
        const res = await fetchVehicleTour(id)
        if (res && res.scenes.length > 0) {
          setTourData({
            defaultSceneId: res.tour.default_scene_id,
            autoRotate: res.tour.auto_rotate,
            autoRotateSpeed: res.tour.auto_rotate_speed ?? 1,
            scenes: res.scenes,
            hotspots: res.hotspots,
          })
        }
      } catch { /* silencioso — tour é opcional */ }
    })()
  }, [id])

  const similar = useMemo(
    () => (vehicle && allVehicles ? getSimilarVehicles(allVehicles, vehicle, 3) : []),
    [vehicle, allVehicles]
  )

  if (loading) {
    return (
      <section className="pt-32 pb-32">
        <div className="container flex items-center gap-3 text-silver-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Carregando veículo…</span>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="pt-32 pb-32">
        <div className="container max-w-xl">
          <div className="border border-danger/40 bg-danger/10 px-5 py-4 flex items-start gap-3 text-sm text-danger">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">Erro ao carregar veículo</p>
              <p className="text-xs mt-1 opacity-90">{error.message}</p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (!vehicle) return <Navigate to="/estoque" replace />

  const downValue = Math.round(vehicle.price * (downPercent / 100))
  const financed = vehicle.price - downValue
  const monthlyRate = 0.0149
  const installment = financed * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)

  const whatsappMessage = vehicleWhatsappMessage({
    brand: vehicle.brand,
    model: `${vehicle.model} ${vehicle.version}`,
    year: vehicle.yearModel,
    price: vehicle.price,
  })

  const specs = [
    { icon: Calendar, label: 'Ano', value: `${vehicle.yearMake}/${vehicle.yearModel}` },
    { icon: Gauge, label: 'Quilometragem', value: formatKm(vehicle.km) },
    { icon: Cog, label: 'Câmbio', value: vehicle.transmission },
    { icon: Fuel, label: 'Combustível', value: vehicle.fuel },
    { icon: Palette, label: 'Cor', value: vehicle.color ?? '—' },
  ]

  async function handleSubmitLead(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!vehicle) return
    setSubmitting(true)
    try {
      const { error: insertErr } = await supabase.from('leads').insert({
        agency_id: vehicle.agencyId,
        vehicle_id: vehicle.id,
        source: 'site_form',
        kind: 'purchase_interest',
        name: formName,
        phone: formPhone,
        message: formMessage || null,
      })
      if (insertErr) console.warn('Lead insert failed:', insertErr.message)
      setSubmitOk(true)
      window.open(whatsappUrl(`${whatsappMessage}\n\n${formMessage}`), '_blank')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {/* Breadcrumb */}
      <section className="pt-28 pb-6">
        <div className="container">
          <Link to="/estoque" className="inline-flex items-center gap-2 text-xs text-silver-500 hover:text-bone uppercase tracking-[0.3em]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao estoque
          </Link>
        </div>
      </section>

      <section className="pb-12">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-3">
            <div className="aspect-[16/10] bg-graphite overflow-hidden border border-silver-800/40">
              <img
                src={vehicle.images[activeImage]}
                alt={`${vehicle.brand} ${vehicle.model}`}
                className="h-full w-full object-cover"
              />
            </div>
            {vehicle.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {vehicle.images.map((src, i) => (
                  <button
                    key={src}
                    onClick={() => setActiveImage(i)}
                    className={`aspect-[4/3] overflow-hidden border ${i === activeImage ? 'border-silver-300' : 'border-silver-800/60'}`}
                  >
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="eyebrow">{vehicle.brand}</p>
              <h1 className="display-2 mt-2">{vehicle.model}</h1>
              <p className="text-silver-400 mt-3">{vehicle.version}</p>
            </div>

            <div className="border-y border-silver-800/60 py-6">
              <p className="eyebrow !text-[0.6rem]">À vista</p>
              <p className="silver-text font-display text-5xl font-semibold tracking-tight mt-1">
                {formatBRL(vehicle.price)}
              </p>
              <p className="text-xs text-silver-500 mt-2">
                ou {formatBRL(installment)}/mês em {months}x com {downPercent}% de entrada
              </p>
            </div>

            <div className="grid grid-cols-2 gap-px bg-silver-800/40 border border-silver-800/40">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-ink p-4">
                  <div className="flex items-center gap-2 text-silver-500 mb-1">
                    <Icon className="h-3.5 w-3.5" />
                    <span className="text-[0.65rem] uppercase tracking-[0.2em]">{label}</span>
                  </div>
                  <p className="text-bone text-sm">{value}</p>
                </div>
              ))}
            </div>

            {vehicle.highlights && (
              <div className="space-y-2">
                <p className="eyebrow">Destaques</p>
                <ul className="space-y-2">
                  {vehicle.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-3 text-sm text-silver-300">
                      <Check className="h-4 w-4 text-silver-300 shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-3">
              <Button asChild variant="primary" size="lg" className="w-full">
                <a href={whatsappUrl(whatsappMessage)} target="_blank" rel="noreferrer">
                  Tenho Interesse <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
              {tourData && (
                <Button variant="outline" size="lg" className="w-full ring-1 ring-silver-300/40 hover:ring-silver-300" onClick={() => setTourOpen(true)}>
                  <Compass className="h-4 w-4" />
                  Tour 360° · explorar por dentro
                </Button>
              )}
              <Button variant="outline" size="lg" className="w-full" onClick={() => setTestDriveOpen(true)}>
                <Car className="h-4 w-4" />
                Agendar test drive
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full">
                <a href={`tel:${PHONE_LANDLINE.replace(/\D/g, '')}`}>
                  <Phone className="h-4 w-4" />
                  Ligar agora · {PHONE_LANDLINE}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FINANCING SIMULATOR */}
      <section className="py-20 border-t border-silver-800/40 bg-onyx/30">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Simulador</p>
            <h2 className="display-2 mt-4">Financiamento <em className="silver-text not-italic">facilitado</em></h2>
            <p className="text-silver-400 mt-4 leading-relaxed">
              Estimativa baseada em taxa média de mercado. Nossa equipe trabalha com os
              principais bancos para encontrar a melhor condição para o seu perfil.
            </p>
            <p className="text-xs text-silver-600 mt-6">
              * Simulação ilustrativa · taxa nominal 1,49% a.m. · sujeita à aprovação de crédito.
            </p>
          </div>

          <div className="lg:col-span-7 border border-silver-800/60 bg-ink p-8 space-y-8">
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="eyebrow !text-[0.6rem]">Entrada</label>
                <span className="text-silver-200 text-sm font-medium">{formatBRL(downValue)} · {downPercent}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={70}
                step={5}
                value={downPercent}
                onChange={(e) => setDownPercent(Number(e.target.value))}
                className="w-full accent-silver-300"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="eyebrow !text-[0.6rem]">Parcelas</label>
                <span className="text-silver-200 text-sm font-medium">{months}x</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {[24, 36, 48, 60, 72].map((m) => (
                  <button
                    key={m}
                    onClick={() => setMonths(m)}
                    className={`px-4 py-2 text-xs uppercase tracking-[0.2em] border transition-colors ${
                      m === months
                        ? 'border-silver-300 bg-silver-300/10 text-silver-100'
                        : 'border-silver-800 text-silver-500 hover:text-silver-200'
                    }`}
                  >
                    {m}x
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-silver-800/60 pt-6">
              <p className="eyebrow !text-[0.6rem] mb-2">Parcela estimada</p>
              <p className="silver-text font-display text-4xl font-semibold tracking-tight">
                {formatBRL(installment)}
                <span className="text-silver-500 text-base ml-2">/mês</span>
              </p>
              <p className="text-xs text-silver-500 mt-3">
                Valor financiado: {formatBRL(financed)} · Total a pagar: {formatBRL(downValue + installment * months)}
              </p>
              <Button asChild variant="primary" size="md" className="mt-6 w-full md:w-auto">
                <a href={whatsappUrl(`${whatsappMessage}\n\nGostaria de simular financiamento com ${downPercent}% de entrada em ${months}x.`)} target="_blank" rel="noreferrer">
                  Solicitar Proposta Real
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT FORM — agora grava lead no Supabase */}
      <section className="py-20">
        <div className="container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Entre em contato</p>
            <h2 className="display-2 mt-4">Fale com um <em className="silver-text not-italic">especialista</em></h2>
            <p className="text-silver-400 mt-4 leading-relaxed">
              Tire dúvidas, agende uma visita ou solicite mais fotos e vídeos deste veículo.
              Retornamos em até 1 hora útil.
            </p>
          </div>
          <form
            className="lg:col-span-7 border border-silver-800/60 bg-onyx/40 p-8 grid grid-cols-1 md:grid-cols-2 gap-6"
            onSubmit={handleSubmitLead}
          >
            <div className="md:col-span-1">
              <label className="eyebrow !text-[0.6rem] block mb-2">Nome</label>
              <Input required placeholder="Seu nome" value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>
            <div className="md:col-span-1">
              <label className="eyebrow !text-[0.6rem] block mb-2">Telefone</label>
              <Input required placeholder="(21) 99999-9999" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="eyebrow !text-[0.6rem] block mb-2">Mensagem</label>
              <textarea
                rows={4}
                placeholder="Quero mais informações sobre este veículo..."
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
                className="w-full bg-transparent border-b border-silver-800 text-bone placeholder:text-silver-600 py-2 focus:outline-none focus:border-silver-300 transition-colors"
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-4">
              <Button type="submit" variant="primary" size="lg" disabled={submitting}>
                {submitting ? 'Enviando…' : 'Enviar e abrir WhatsApp'} <ArrowRight className="h-4 w-4" />
              </Button>
              {submitOk && (
                <span className="text-xs text-success inline-flex items-center gap-2">
                  <Check className="h-4 w-4" /> Recebemos seu contato.
                </span>
              )}
            </div>
          </form>
        </div>
      </section>

      <TestDriveModal open={testDriveOpen} onClose={() => setTestDriveOpen(false)} vehicle={vehicle} />

      {/* Modal de Tour 360° */}
      {tourOpen && tourData && (
        <div className="fixed inset-0 z-[60] bg-ink/95 backdrop-blur-sm">
          <div className="absolute top-3 left-3 z-30 flex items-center gap-2">
            <button
              onClick={() => setTourOpen(false)}
              className="h-9 px-3 grid place-items-center bg-ink/80 border border-silver-800/60 text-silver-300 hover:text-bone"
            >
              <X className="h-4 w-4 mr-2" /> <span className="text-xs uppercase tracking-[0.18em]">Fechar</span>
            </button>
            <div className="hidden md:block bg-ink/80 border border-silver-800/60 px-3 py-2">
              <p className="font-porsche text-xs uppercase tracking-wider text-silver-300">{vehicle.brand} {vehicle.model}</p>
            </div>
          </div>
          <Suspense fallback={
            <div className="absolute inset-0 grid place-items-center text-silver-400">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          }>
            <TourViewer
              scenes={tourData.scenes.map((s) => ({
                id: s.id, title: s.title, panorama_url: s.panorama_url,
                initial_yaw: s.initial_yaw, initial_pitch: s.initial_pitch, initial_hfov: s.initial_hfov,
              }))}
              hotspots={tourData.hotspots.map((h) => ({
                id: h.id, scene_id: h.scene_id, type: h.type, label: h.label,
                description: h.description, pitch: h.pitch, yaw: h.yaw, target_scene_id: h.target_scene_id,
              }))}
              defaultSceneId={tourData.defaultSceneId}
              autoRotate={tourData.autoRotate}
              autoRotateSpeed={tourData.autoRotateSpeed}
              height="100vh"
            />
          </Suspense>
        </div>
      )}

      {similar.length > 0 && (
        <section className="py-20 border-t border-silver-800/40">
          <div className="container">
            <div className="flex items-end justify-between flex-wrap gap-4 mb-12">
              <div>
                <p className="eyebrow">Você também pode gostar</p>
                <h2 className="display-2 mt-3">Veículos <em className="silver-text not-italic">semelhantes</em></h2>
              </div>
              <Link to="/estoque" className="text-sm text-silver-300 hover:text-bone inline-flex items-center gap-2 group">
                Ver todos <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {similar.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
