import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  Loader2, AlertCircle, CheckCircle2, Calendar, Clock, Car, MapPin, MessageSquare, XCircle,
  Hourglass, Phone,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fetchTestDriveByToken, cancelTestDrive } from '@/lib/api'
import type { PublicTestDrive } from '@/types/database'
import { useSeo } from '@/lib/seo'
import { whatsappUrl } from '@/lib/whatsapp'
import { cn } from '@/lib/utils'

const STATUS: Record<PublicTestDrive['status'], { label: string; cls: string; icon: typeof CheckCircle2 }> = {
  requested:  { label: 'Aguardando confirmação', cls: 'border-amber-500/60 text-amber-200 bg-amber-500/10',     icon: Hourglass },
  confirmed:  { label: 'Confirmado',             cls: 'border-emerald-500/60 text-emerald-200 bg-emerald-500/10', icon: CheckCircle2 },
  completed:  { label: 'Realizado',              cls: 'border-emerald-700 text-emerald-300 bg-emerald-700/15',  icon: CheckCircle2 },
  no_show:    { label: 'Não compareceu',         cls: 'border-rose-500/60 text-rose-200 bg-rose-500/10',        icon: AlertCircle },
  cancelled:  { label: 'Cancelado',              cls: 'border-silver-700 text-silver-400 bg-silver-300/5',       icon: XCircle },
}

export default function TestDrivePublic() {
  const { token } = useParams<{ token: string }>()
  const [td, setTd] = useState<PublicTestDrive | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState(false)

  useSeo({ title: td ? `Test drive · ${td.agency_name}` : 'Test drive', description: 'Acompanhe seu agendamento de test drive.' })

  async function load() {
    if (!token) return
    try {
      setLoading(true); setError(null)
      const data = await fetchTestDriveByToken(token)
      if (!data) {
        setError('Agendamento não encontrado.')
        return
      }
      setTd(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally { setLoading(false) }
  }
  useEffect(() => { void load() /* eslint-disable-next-line */ }, [token])

  async function handleCancel() {
    if (!token || !td) return
    const reason = prompt('Motivo do cancelamento (opcional):') ?? undefined
    if (reason === null) return
    setCancelling(true)
    try {
      await cancelTestDrive(token, reason)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally { setCancelling(false) }
  }

  if (loading) return (
    <div className="min-h-screen grid place-items-center text-silver-500">
      <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Carregando…</div>
    </div>
  )

  if (error || !td) return (
    <div className="min-h-screen grid place-items-center px-6">
      <div className="max-w-md text-center">
        <AlertCircle className="h-12 w-12 text-rose-400 mx-auto mb-4" />
        <h1 className="font-display text-3xl text-bone uppercase">Não encontrado</h1>
        <p className="text-silver-400 mt-3">{error ?? 'Verifique o link e tente novamente.'}</p>
      </div>
    </div>
  )

  const meta = STATUS[td.status]
  const Icon = meta.icon
  const date = new Date(td.scheduled_at)
  const canCancel = td.status === 'requested' || td.status === 'confirmed'
  const waLink = td.agency_whatsapp
    ? `https://wa.me/${td.agency_whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Olá, sobre meu test drive do ${td.brand} ${td.model} marcado pra ${date.toLocaleDateString('pt-BR')} às ${date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}…`)}`
    : whatsappUrl()

  return (
    <main className="min-h-screen bg-gradient-to-b from-ink to-onyx py-16 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <header className="text-center">
          {td.agency_logo
            ? <img src={td.agency_logo} alt={td.agency_name} className="h-12 object-contain mx-auto" />
            : <p className="font-display text-3xl uppercase tracking-wide silver-text">{td.agency_name}</p>}
          <p className="eyebrow flex items-center justify-center gap-2 mt-6"><Calendar className="h-3 w-3" /> Test Drive</p>
          <h1 className="display-1 mt-3 text-balance">{td.brand} {td.model}</h1>
          <p className="text-silver-400 mt-2">{td.version} · {td.year_model}{td.color ? ` · ${td.color}` : ''}</p>
        </header>

        {/* Status */}
        <div className="border border-silver-800/60 bg-onyx/40 p-8 text-center">
          <span className={cn('inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] border px-4 py-2', meta.cls)}>
            <Icon className="h-3.5 w-3.5" /> {meta.label}
          </span>
          <p className="mt-6 font-display text-4xl text-bone tabular-nums">
            {date.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
          </p>
          <p className="text-silver-300 text-lg mt-2 tabular-nums flex items-center justify-center gap-2">
            <Clock className="h-4 w-4" />
            às {date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            <span className="text-silver-500 text-sm">· {td.duration_minutes} min</span>
          </p>
        </div>

        {/* Local */}
        {(td.agency_address || td.agency_city) && (
          <div className="border border-silver-800/60 bg-onyx/40 p-6">
            <p className="eyebrow flex items-center gap-2 mb-3"><MapPin className="h-3 w-3" /> Local</p>
            <p className="text-silver-100">{td.agency_name}</p>
            <p className="text-silver-400 text-sm mt-1">
              {td.agency_address}
              {td.agency_city && <>, {td.agency_city}</>}
              {td.agency_state && <> – {td.agency_state}</>}
            </p>
          </div>
        )}

        {/* Veículo */}
        <div className="border border-silver-800/60 bg-onyx/40 p-6">
          <p className="eyebrow flex items-center gap-2 mb-3"><Car className="h-3 w-3" /> Veículo</p>
          <p className="text-silver-100">{td.brand} {td.model} {td.version}</p>
          <p className="text-silver-400 text-sm mt-1">{td.year_model}{td.color ? ` · ${td.color}` : ''}{td.plate ? ` · placa ${td.plate}` : ''}</p>
        </div>

        {/* Cliente */}
        <div className="border border-silver-800/60 bg-onyx/40 p-6">
          <p className="eyebrow flex items-center gap-2 mb-3">Cliente</p>
          <p className="text-silver-100">{td.customer_name}</p>
          <p className="text-silver-400 text-sm mt-1 flex items-center gap-2"><Phone className="h-3 w-3" /> {td.customer_phone}</p>
        </div>

        {/* Ações */}
        <div className="flex flex-col gap-2">
          <Button asChild variant="primary" size="lg">
            <a href={waLink} target="_blank" rel="noreferrer"><MessageSquare className="h-4 w-4" /> Falar no WhatsApp</a>
          </Button>
          {canCancel && (
            <Button variant="outline" size="lg" onClick={() => void handleCancel()} disabled={cancelling}>
              {cancelling ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />} Cancelar agendamento
            </Button>
          )}
        </div>

        {td.notes && (
          <div className="border border-silver-800/40 bg-onyx/20 p-4 text-sm">
            <p className="text-[0.65rem] uppercase tracking-[0.22em] text-silver-500 mb-1">Suas observações</p>
            <p className="text-silver-300 whitespace-pre-wrap">{td.notes}</p>
          </div>
        )}

        <footer className="text-center text-[0.65rem] text-silver-600 uppercase tracking-[0.25em]">
          {td.agency_name}
        </footer>
      </div>
    </main>
  )
}
