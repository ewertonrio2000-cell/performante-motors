import { useEffect, useMemo, useState, type FormEvent } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X, Calendar, Loader2, AlertCircle, Check, Car, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Vehicle } from '@/data/vehicles'
import { whatsappUrl } from '@/lib/whatsapp'
import { bookTestDrive, fetchVehicleAvailability } from '@/lib/api'
import type { PublicVehicleTestDrive } from '@/types/database'
import { cn } from '@/lib/utils'

type Props = {
  open: boolean
  onClose: () => void
  vehicle: Vehicle
}

const DURATION_MIN = 60        // duração default
const STEP_MIN = 30            // granularidade dos slots
const MIN_HOUR = 9             // 9h
const MAX_HOUR = 18            // último slot começa às 17h, dura até 18h
const LUNCH_START = 12         // 12-13h indisponível
const LUNCH_END   = 13
const MIN_ADVANCE_HOURS = 4    // antecedência mínima
const MAX_ADVANCE_DAYS = 14    // visualização de 14 dias

export default function TestDriveModal({ open, onClose, vehicle }: Props) {
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [availability, setAvailability] = useState<PublicVehicleTestDrive[]>([])

  // wizard state
  const [step, setStep] = useState<'slot' | 'form' | 'success'>('slot')
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [weekOffset, setWeekOffset] = useState(0)  // 0 = primeira semana

  // form
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [doc, setDoc] = useState('')
  const [cnh, setCnh] = useState('')
  const [note, setNote] = useState('')
  const [bookingResult, setBookingResult] = useState<{ public_token: string } | null>(null)

  useEffect(() => {
    if (!open) return
    void (async () => {
      try {
        const data = await fetchVehicleAvailability(vehicle.id)
        setAvailability(data)
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
      }
    })()
  }, [open, vehicle.id])

  function reset() {
    setStep('slot'); setSelectedDate(null); setSelectedTime(null); setWeekOffset(0)
    setName(''); setPhone(''); setEmail(''); setDoc(''); setCnh(''); setNote('')
    setError(null); setDone(false); setBookingResult(null)
  }

  function handleClose() { onClose(); setTimeout(reset, 300) }

  const days = useMemo(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const start = new Date(today)
    start.setDate(today.getDate() + weekOffset * 7)
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      return d
    }).filter((d) => {
      const diff = (d.getTime() - today.getTime()) / 86400000
      return diff >= 0 && diff <= MAX_ADVANCE_DAYS
    })
  }, [weekOffset])

  function isSlotAvailable(slotStart: Date): boolean {
    const slotEnd = new Date(slotStart.getTime() + DURATION_MIN * 60000)
    // verifica antecedência mínima
    const now = new Date()
    if (slotStart.getTime() - now.getTime() < MIN_ADVANCE_HOURS * 3600 * 1000) return false
    // verifica almoço
    if (slotStart.getHours() >= LUNCH_START && slotStart.getHours() < LUNCH_END) return false
    // verifica conflito com agendamentos existentes
    for (const a of availability) {
      const aStart = new Date(a.scheduled_at)
      const aEnd = new Date(aStart.getTime() + a.duration_minutes * 60000)
      if (slotStart < aEnd && slotEnd > aStart) return false
    }
    return true
  }

  function timeSlotsForDay(day: Date): { time: string; available: boolean }[] {
    const slots: { time: string; available: boolean }[] = []
    for (let h = MIN_HOUR; h < MAX_HOUR; h++) {
      for (let m = 0; m < 60; m += STEP_MIN) {
        const slotDate = new Date(day)
        slotDate.setHours(h, m, 0, 0)
        // domingo: closed
        if (day.getDay() === 0) continue
        // sábado: only morning
        if (day.getDay() === 6 && h >= 14) continue
        slots.push({
          time: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
          available: isSlotAvailable(slotDate),
        })
      }
    }
    return slots
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!selectedDate || !selectedTime) return
    setBusy(true); setError(null)
    try {
      const [h, m] = selectedTime.split(':').map(Number)
      const scheduled = new Date(selectedDate)
      scheduled.setHours(h, m, 0, 0)
      const res = await bookTestDrive({
        vehicleId: vehicle.id,
        scheduledAt: scheduled.toISOString(),
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        doc: doc.trim() || null,
        cnh: cnh.trim() || null,
        notes: note.trim() || null,
      })
      setBookingResult({ public_token: res.public_token })
      setStep('success'); setDone(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const fmtDate = (d: Date) => d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })

  return (
    <Dialog.Root open={open} onOpenChange={(o) => { if (!o) handleClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-ink/80 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[95vw] max-w-2xl max-h-[92vh] overflow-y-auto bg-ink border border-silver-700/60 focus:outline-none">
          <Dialog.Title className="sr-only">Agendar test drive — {vehicle.brand} {vehicle.model}</Dialog.Title>
          <Dialog.Description className="sr-only">Selecione um horário e preencha seus dados</Dialog.Description>

          <header className="border-b border-silver-800/60 px-6 py-4 flex items-center justify-between sticky top-0 bg-ink z-10">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 grid place-items-center border border-silver-700 text-silver-300">
                <Car className="h-4 w-4" />
              </div>
              <div>
                <p className="eyebrow !text-[0.55rem]">Test drive</p>
                <h2 className="font-porsche text-xl uppercase tracking-wide leading-none mt-1">{vehicle.brand} {vehicle.model}</h2>
              </div>
            </div>
            <Dialog.Close className="h-9 w-9 grid place-items-center border border-silver-800 text-silver-400 hover:text-bone">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </header>

          {/* STEP 1: SLOT */}
          {step === 'slot' && (
            <div className="p-6 space-y-5">
              <div>
                <p className="eyebrow flex items-center gap-2 mb-2"><Calendar className="h-3 w-3" /> Escolha data e horário</p>
                <p className="text-silver-400 text-sm">Slots ocupados aparecem riscados. Cada test drive dura aproximadamente {DURATION_MIN} minutos.</p>
              </div>

              {/* Navegação semanal */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
                  disabled={weekOffset === 0}
                  className="text-xs text-silver-400 hover:text-bone uppercase tracking-[0.18em] disabled:opacity-30 flex items-center gap-1"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Semana anterior
                </button>
                <button
                  type="button"
                  onClick={() => setWeekOffset((w) => w + 1)}
                  disabled={weekOffset >= 1}
                  className="text-xs text-silver-400 hover:text-bone uppercase tracking-[0.18em] disabled:opacity-30 flex items-center gap-1"
                >
                  Próxima semana <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Grade de dias */}
              <div className="grid grid-cols-7 gap-1">
                {days.map((d) => {
                  const isSelected = selectedDate && d.toDateString() === selectedDate.toDateString()
                  const isClosed = d.getDay() === 0
                  return (
                    <button
                      key={d.toISOString()}
                      type="button"
                      onClick={() => !isClosed && (setSelectedDate(d), setSelectedTime(null))}
                      disabled={isClosed}
                      className={cn(
                        'p-3 border text-center transition-colors',
                        isSelected
                          ? 'border-silver-300 bg-silver-300/10 text-silver-100'
                          : isClosed
                            ? 'border-silver-900 text-silver-700 cursor-not-allowed line-through'
                            : 'border-silver-800/60 text-silver-300 hover:border-silver-500 hover:text-bone',
                      )}
                    >
                      <p className="text-[0.55rem] uppercase tracking-[0.22em]">{d.toLocaleDateString('pt-BR', { weekday: 'short' })}</p>
                      <p className="font-display text-2xl mt-1">{d.getDate()}</p>
                      <p className="text-[0.6rem] text-silver-600 mt-0.5">{d.toLocaleDateString('pt-BR', { month: 'short' })}</p>
                    </button>
                  )
                })}
              </div>

              {/* Slots de hora */}
              {selectedDate && (
                <div>
                  <p className="text-[0.65rem] uppercase tracking-[0.22em] text-silver-500 mb-3 flex items-center gap-2">
                    <Clock className="h-3 w-3" /> Horários disponíveis em {fmtDate(selectedDate)}
                  </p>
                  <div className="grid grid-cols-4 md:grid-cols-6 gap-1.5">
                    {timeSlotsForDay(selectedDate).map(({ time, available }) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => available && setSelectedTime(time)}
                        disabled={!available}
                        className={cn(
                          'py-2 px-2 text-xs border tabular-nums transition-colors',
                          selectedTime === time
                            ? 'border-silver-300 bg-silver-300/10 text-silver-100'
                            : available
                              ? 'border-silver-800/60 text-silver-300 hover:border-silver-500 hover:text-bone'
                              : 'border-silver-900 text-silver-700 line-through cursor-not-allowed',
                        )}
                      >{time}</button>
                    ))}
                  </div>
                  {timeSlotsForDay(selectedDate).every((s) => !s.available) && (
                    <p className="text-amber-300 text-xs mt-3">Nenhum horário disponível neste dia. Tente outra data.</p>
                  )}
                </div>
              )}

              {/* CTA avançar */}
              <div className="flex gap-2 pt-2 border-t border-silver-800/40">
                <Dialog.Close asChild>
                  <Button type="button" variant="outline" size="md" className="flex-1">Fechar</Button>
                </Dialog.Close>
                <Button
                  type="button"
                  variant="primary" size="md" className="flex-1"
                  disabled={!selectedDate || !selectedTime}
                  onClick={() => setStep('form')}
                >Continuar</Button>
              </div>
            </div>
          )}

          {/* STEP 2: FORM */}
          {step === 'form' && selectedDate && selectedTime && (
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="border border-silver-800/60 bg-onyx/40 p-3 flex items-center gap-3">
                <Calendar className="h-4 w-4 text-silver-300" />
                <div className="flex-1">
                  <p className="text-silver-100 text-sm">{selectedDate.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}, às {selectedTime}</p>
                  <p className="text-[0.65rem] text-silver-500 uppercase tracking-[0.18em]">Duração ~{DURATION_MIN} min</p>
                </div>
                <button type="button" onClick={() => setStep('slot')} className="text-xs text-silver-400 hover:text-bone uppercase tracking-[0.18em]">Trocar</button>
              </div>

              <p className="text-silver-400 text-sm">Confirme seus dados pra agendar.</p>

              <Field label="Nome completo *">
                <input required value={name} onChange={(e) => setName(e.target.value)} className={cls} placeholder="Seu nome" />
              </Field>
              <Field label="Telefone / WhatsApp *">
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className={cls} placeholder="(21) 99999-9999" />
              </Field>
              <Field label="E-mail (opcional)">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cls} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="CPF (opcional)">
                  <input value={doc} onChange={(e) => setDoc(e.target.value)} className={cls} placeholder="000.000.000-00" />
                </Field>
                <Field label="CNH (opcional)">
                  <input value={cnh} onChange={(e) => setCnh(e.target.value)} className={cls} placeholder="nº da CNH" />
                </Field>
              </div>
              <Field label="Observações (opcional)">
                <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Prefiro testar em via rápida, irei acompanhado…" className={cls + ' resize-y'} />
              </Field>

              {error && (
                <div className="border border-danger/40 bg-danger/10 px-3 py-2 text-xs text-danger flex items-start gap-2">
                  <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" /><span>{error}</span>
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t border-silver-800/40">
                <Button type="button" variant="outline" size="md" className="flex-1" onClick={() => setStep('slot')}>Voltar</Button>
                <Button type="submit" variant="primary" size="md" disabled={busy} className="flex-1">
                  {busy ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Enviando…</> : 'Confirmar agendamento'}
                </Button>
              </div>
            </form>
          )}

          {/* STEP 3: SUCCESS */}
          {step === 'success' && done && (
            <div className="p-8 text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center border border-emerald-500/60 text-emerald-300 mb-5">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="font-display text-3xl text-bone">Agendado!</h3>
              <p className="text-silver-400 text-sm mt-3 leading-relaxed max-w-sm mx-auto">
                Seu test drive do <strong className="text-silver-200">{vehicle.brand} {vehicle.model}</strong> está pré-agendado para{' '}
                <strong className="text-silver-200">
                  {selectedDate?.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}, às {selectedTime}
                </strong>.
                Você receberá uma confirmação por WhatsApp.
              </p>
              <div className="mt-6 flex flex-col gap-2">
                <Button asChild variant="primary" size="md">
                  <a
                    href={whatsappUrl(`Olá! Acabei de agendar test drive do ${vehicle.brand} ${vehicle.model} para ${selectedDate?.toLocaleDateString('pt-BR')} às ${selectedTime}.`)}
                    target="_blank" rel="noreferrer"
                  >
                    Falar no WhatsApp
                  </a>
                </Button>
                {bookingResult?.public_token && (
                  <Button asChild variant="outline" size="md">
                    <a href={`/test-drive/${bookingResult.public_token}`} target="_blank" rel="noreferrer">
                      Acompanhar agendamento
                    </a>
                  </Button>
                )}
                <Button variant="ghost" size="md" onClick={handleClose}>Fechar</Button>
              </div>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const cls = 'h-11 w-full bg-transparent border-b border-silver-800 text-bone placeholder:text-silver-700 focus:outline-none focus:border-silver-300 text-sm px-1 py-2'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="eyebrow !text-[0.6rem] block mb-2">{label}</label>
      {children}
    </div>
  )
}
