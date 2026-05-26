import { useEffect, useRef, useState } from 'react'
import {
  Camera, Check, RefreshCw, AlertCircle, ScanFace,
  CreditCard, Upload, ArrowRight, ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Step = 'intro' | 'selfie-front' | 'selfie-left' | 'selfie-right' | 'doc-front' | 'doc-back' | 'review'

const LIVENESS_STEPS: { key: Step; label: string; icon: typeof Camera; instruction: string }[] = [
  { key: 'selfie-front', label: 'Olhe para frente',    icon: ScanFace,      instruction: 'Posicione seu rosto no centro e olhe para a câmera.' },
  { key: 'selfie-left',  label: 'Vire à esquerda',     icon: ArrowLeftIcon, instruction: 'Vire suavemente o rosto para a sua esquerda.' },
  { key: 'selfie-right', label: 'Vire à direita',      icon: ArrowRightIcon, instruction: 'Agora vire para a sua direita.' },
]

export type BiometricResult = {
  livenessFrames: Blob[]   // 3 blobs: front, left, right
  docFront: Blob | null
  docBack: Blob | null
}

interface Props {
  requireDocument?: boolean
  onComplete: (result: BiometricResult) => void
  onCancel?: () => void
}

export function BiometricCapture({ requireDocument = true, onComplete, onCancel }: Props) {
  const [step, setStep] = useState<Step>('intro')
  const [error, setError] = useState<string | null>(null)
  const [livenessFrames, setLivenessFrames] = useState<Blob[]>([])
  const [docFront, setDocFront] = useState<Blob | null>(null)
  const [docBack, setDocBack] = useState<Blob | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const isLivenessStep = step.startsWith('selfie-')

  // Inicia webcam quando entra em step de selfie
  useEffect(() => {
    if (!isLivenessStep) return
    let cancelled = false
    setError(null)
    void (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
          audio: false,
        })
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
      } catch (e) {
        setError(e instanceof Error ? `Não consegui acessar a câmera: ${e.message}` : 'Câmera indisponível')
      }
    })()
    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [isLivenessStep])

  async function captureFrame(): Promise<Blob | null> {
    const video = videoRef.current
    if (!video || video.videoWidth === 0) return null
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')!
    // Espelha como no preview
    ctx.translate(canvas.width, 0)
    ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0)
    return new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.85))
  }

  async function nextLivenessStep() {
    const blob = await captureFrame()
    if (!blob) { setError('Falha ao capturar imagem.'); return }
    const newFrames = [...livenessFrames, blob]
    setLivenessFrames(newFrames)
    setError(null)
    if (step === 'selfie-front') setStep('selfie-left')
    else if (step === 'selfie-left') setStep('selfie-right')
    else if (step === 'selfie-right') {
      // libera webcam
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
      setStep(requireDocument ? 'doc-front' : 'review')
    }
  }

  function retake() {
    setLivenessFrames([])
    setStep('selfie-front')
  }

  function handleDocUpload(side: 'front' | 'back') {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      if (file.size > 10 * 1024 * 1024) {
        setError('Arquivo muito grande. Máx 10MB.')
        return
      }
      if (side === 'front') {
        setDocFront(file)
        setStep('doc-back')
      } else {
        setDocBack(file)
        setStep('review')
      }
      setError(null)
    }
  }

  function finish() {
    onComplete({
      livenessFrames,
      docFront,
      docBack,
    })
  }

  const livenessIdx = step === 'selfie-front' ? 0 : step === 'selfie-left' ? 1 : 2
  const currentLiveness = LIVENESS_STEPS[livenessIdx]
  const LivenessIcon = currentLiveness.icon

  return (
    <div className="space-y-5">
      {/* Stepper visual */}
      <div className="flex items-center gap-1.5 text-[0.55rem] uppercase tracking-[0.18em] text-silver-500">
        <Pill active={step !== 'intro'}><ScanFace className="h-3 w-3" /> Biometria</Pill>
        <span className="text-silver-700">·</span>
        {requireDocument && <>
          <Pill active={['doc-front','doc-back','review'].includes(step)}><CreditCard className="h-3 w-3" /> Documento</Pill>
          <span className="text-silver-700">·</span>
        </>}
        <Pill active={step === 'review'}><Check className="h-3 w-3" /> Confirmação</Pill>
      </div>

      {error && (
        <div className="border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 flex items-start gap-2">
          <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" /><span>{error}</span>
        </div>
      )}

      {step === 'intro' && (
        <div className="border border-silver-800/60 bg-onyx/40 p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 grid place-items-center border border-silver-700 text-silver-300 shrink-0">
              <ScanFace className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-2xl text-bone uppercase">Verificação biométrica</h3>
              <p className="text-silver-400 text-sm mt-2">
                Para garantir a validade jurídica reforçada da sua assinatura, precisaremos:
              </p>
            </div>
          </div>

          <ul className="text-sm text-silver-300 space-y-2 ml-2">
            <li className="flex items-start gap-2"><Check className="h-3.5 w-3.5 text-emerald-300 mt-0.5 shrink-0" /> 3 fotos curtas do seu rosto (frente, esquerda, direita) para prova de vida</li>
            {requireDocument && <li className="flex items-start gap-2"><Check className="h-3.5 w-3.5 text-emerald-300 mt-0.5 shrink-0" /> Foto do seu RG ou CNH (frente e verso)</li>}
            <li className="flex items-start gap-2"><Check className="h-3.5 w-3.5 text-emerald-300 mt-0.5 shrink-0" /> IP e localização são registrados automaticamente</li>
          </ul>

          <p className="text-[0.65rem] text-silver-500 uppercase tracking-[0.18em] flex items-start gap-2">
            <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" />
            Suas imagens são armazenadas em servidor seguro e usadas apenas para validar o contrato.
          </p>

          <div className="flex gap-2 pt-2 border-t border-silver-800/40">
            {onCancel && <Button type="button" variant="outline" onClick={onCancel} className="flex-1">Cancelar</Button>}
            <Button type="button" variant="primary" onClick={() => setStep('selfie-front')} className="flex-1">
              <Camera className="h-4 w-4" /> Começar
            </Button>
          </div>
        </div>
      )}

      {isLivenessStep && (
        <div className="border border-silver-800/60 bg-onyx/40 p-6 space-y-4">
          <div>
            <p className="eyebrow flex items-center gap-2"><LivenessIcon className="h-3 w-3" /> Etapa {livenessIdx + 1}/3 · {currentLiveness.label}</p>
            <p className="text-silver-400 text-sm mt-2">{currentLiveness.instruction}</p>
          </div>

          <div className="relative aspect-square w-full max-w-sm mx-auto bg-black/60 border border-silver-700 overflow-hidden">
            <video
              ref={videoRef}
              playsInline muted autoPlay
              style={{ transform: 'scaleX(-1)' }}
              className="w-full h-full object-cover"
            />
            {/* Guia oval */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="h-3/4 aspect-[3/4] border-2 border-silver-300/60 rounded-full" />
            </div>
            {/* Indicadores de progresso */}
            <div className="absolute top-3 left-3 flex gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn(
                  'h-1.5 w-8',
                  i < livenessFrames.length ? 'bg-emerald-400' : i === livenessIdx ? 'bg-silver-200 animate-pulse' : 'bg-silver-800',
                )} />
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            {livenessFrames.length > 0 && (
              <Button type="button" variant="outline" onClick={retake} className="flex-1">
                <RefreshCw className="h-4 w-4" /> Refazer
              </Button>
            )}
            <Button type="button" variant="primary" onClick={() => void nextLivenessStep()} className="flex-1">
              <Camera className="h-4 w-4" /> Capturar
            </Button>
          </div>
        </div>
      )}

      {(step === 'doc-front' || step === 'doc-back') && (
        <div className="border border-silver-800/60 bg-onyx/40 p-6 space-y-4">
          <div>
            <p className="eyebrow flex items-center gap-2"><CreditCard className="h-3 w-3" /> Documento {step === 'doc-front' ? '· Frente' : '· Verso'}</p>
            <p className="text-silver-400 text-sm mt-2">
              Tire ou selecione uma foto nítida {step === 'doc-front' ? 'da frente' : 'do verso'} do seu RG ou CNH.
              O documento deve estar totalmente visível, sem reflexos.
            </p>
          </div>

          <label className="block border-2 border-dashed border-silver-700 hover:border-silver-500 bg-ink p-12 text-center cursor-pointer transition-colors">
            <Upload className="h-8 w-8 text-silver-500 mx-auto mb-3" />
            <p className="text-silver-200 text-sm">Selecionar foto</p>
            <p className="text-[0.65rem] text-silver-600 mt-1 uppercase tracking-[0.18em]">JPG, PNG · até 10MB</p>
            <input
              type="file" accept="image/*" capture="environment"
              className="hidden"
              onChange={handleDocUpload(step === 'doc-front' ? 'front' : 'back')}
            />
          </label>

          {step === 'doc-back' && (
            <Button type="button" variant="ghost" onClick={() => setStep('doc-front')}>
              ← Refazer frente
            </Button>
          )}
        </div>
      )}

      {step === 'review' && (
        <div className="border border-emerald-500/40 bg-emerald-500/5 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Check className="h-6 w-6 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-2xl text-bone uppercase">Tudo pronto!</h3>
              <p className="text-silver-300 text-sm mt-2">
                Capturamos sua biometria{requireDocument && ' e o documento'}. Confira no preview abaixo.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {livenessFrames.map((f, i) => (
              <div key={i} className="aspect-square border border-silver-800/60 bg-black/40 relative overflow-hidden">
                <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                <p className="absolute bottom-1 left-1 text-[0.55rem] uppercase tracking-[0.2em] text-silver-200 bg-ink/70 px-1.5 py-0.5">
                  {LIVENESS_STEPS[i].label}
                </p>
              </div>
            ))}
          </div>

          {requireDocument && (docFront || docBack) && (
            <div className="grid grid-cols-2 gap-2">
              {docFront && <DocPreview blob={docFront} label="Frente" />}
              {docBack && <DocPreview blob={docBack} label="Verso" />}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" onClick={retake} className="flex-1">
              <RefreshCw className="h-4 w-4" /> Refazer
            </Button>
            <Button type="button" variant="primary" onClick={finish} className="flex-1">
              <Check className="h-4 w-4" /> Confirmar e assinar <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function Pill({ children, active }: { children: React.ReactNode; active: boolean }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 px-2 py-1 border',
      active ? 'border-silver-300 text-silver-100' : 'border-silver-800 text-silver-500',
    )}>{children}</span>
  )
}

function DocPreview({ blob, label }: { blob: Blob; label: string }) {
  return (
    <div className="border border-silver-800/60 bg-black/30 p-2">
      <img src={URL.createObjectURL(blob)} alt={label} className="w-full h-24 object-contain" />
      <p className="text-[0.6rem] text-silver-500 uppercase tracking-[0.18em] text-center mt-1">{label}</p>
    </div>
  )
}
