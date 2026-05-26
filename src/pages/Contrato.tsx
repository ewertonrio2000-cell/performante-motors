import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Loader2, AlertCircle, CheckCircle2, FileSignature, Printer, Shield, Clock, ScanFace, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SignaturePad } from '@/components/SignaturePad'
import { BiometricCapture, type BiometricResult } from '@/components/BiometricCapture'
import {
  fetchContractByToken, fetchContractSignaturesByToken,
  signContractByToken, signContractBiometricByToken, uploadSignatureAsset,
} from '@/lib/api'
import type { PublicContract, PublicContractSignature } from '@/types/database'
import { useSeo } from '@/lib/seo'

export default function Contrato() {
  const { token } = useParams<{ token: string }>()
  const [contract, setContract] = useState<PublicContract | null>(null)
  const [signatures, setSignatures] = useState<PublicContractSignature[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [name, setName] = useState('')
  const [doc, setDoc] = useState('')
  const [email, setEmail] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [biometricOpen, setBiometricOpen] = useState(false)

  useSeo({
    title: contract ? `Contrato ${contract.contract_number} · ${contract.agency_name}` : 'Contrato',
    description: 'Contrato de compra e venda — assinatura digital.',
  })

  async function load() {
    if (!token) return
    try {
      setLoading(true); setError(null)
      const c = await fetchContractByToken(token)
      if (!c) {
        setError('Contrato não encontrado ou ainda não foi liberado para assinatura.')
        return
      }
      setContract(c)
      const sigs = await fetchContractSignaturesByToken(token)
      setSignatures(sigs)
      // Pré-preenche nome do comprador
      setName(c.comprador_name)
      setDoc(c.comprador_doc)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { void load() /* eslint-disable-next-line */ }, [token])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!token || !contract) return
    if (!accepted) {
      setError('Você precisa concordar com os termos antes de assinar.')
      return
    }
    if (!signatureDataUrl) {
      setError('Por favor, faça sua assinatura no campo acima.')
      return
    }
    setError(null); setSubmitting(true)
    try {
      await signContractByToken({
        token, role: 'comprador',
        signer_name: name, signer_doc: doc, signer_email: email || null,
        signature_data_url: signatureDataUrl,
      })
      setSuccess(true)
      // Recarrega assinaturas + status
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleBiometricSubmit(result: BiometricResult) {
    if (!token || !contract) return
    if (!accepted) { setError('Aceite os termos antes de assinar.'); return }
    setError(null); setSubmitting(true)
    try {
      // Upload assets
      const liveness: string[] = []
      for (let i = 0; i < result.livenessFrames.length; i++) {
        liveness.push(await uploadSignatureAsset(result.livenessFrames[i], contract.agency_id, contract.id, 'liveness', i))
      }
      const selfieUrl = liveness[0]  // a primeira (frente) é a selfie principal
      const docFrontUrl = result.docFront ? await uploadSignatureAsset(result.docFront, contract.agency_id, contract.id, 'doc_front') : null
      const docBackUrl  = result.docBack  ? await uploadSignatureAsset(result.docBack,  contract.agency_id, contract.id, 'doc_back')  : null

      // Geolocation best-effort
      const geo = await getGeolocation()
      await signContractBiometricByToken({
        token, signer_name: name, signer_doc: doc, signer_email: email || null,
        selfie_url: selfieUrl, liveness_frames: liveness,
        doc_front_url: docFrontUrl, doc_back_url: docBackUrl, geolocation: geo,
      })
      setSuccess(true); setBiometricOpen(false)
      await load()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSubmitting(false)
    }
  }

  async function getGeolocation(): Promise<{ lat: number; lng: number; accuracy: number } | null> {
    if (!('geolocation' in navigator)) return null
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy }),
        () => resolve(null),
        { enableHighAccuracy: false, timeout: 3000 },
      )
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-silver-500">
        <div className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Carregando contrato…</div>
      </div>
    )
  }

  if (error && !contract) {
    return (
      <div className="min-h-screen grid place-items-center px-6">
        <div className="max-w-md text-center">
          <AlertCircle className="h-12 w-12 text-rose-400 mx-auto mb-4" />
          <h1 className="font-display text-3xl text-bone uppercase">Contrato indisponível</h1>
          <p className="text-silver-400 mt-3">{error}</p>
        </div>
      </div>
    )
  }
  if (!contract) return null

  const buyerSigned = signatures.some((s) => s.role === 'comprador')
  const isClosed = contract.status === 'signed' || contract.status === 'closed'

  return (
    <main className="min-h-screen bg-gradient-to-b from-ink to-onyx py-16 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center no-print">
          <p className="eyebrow flex items-center justify-center gap-2"><FileSignature className="h-3 w-3" /> Contrato {contract.kind === 'avista' ? 'À Vista' : contract.kind === 'parcelado' ? 'Parcelado' : 'com Financiamento'}</p>
          <h1 className="display-1 mt-3">{contract.contract_number}</h1>
          <p className="text-silver-400 mt-3">
            Emitido por <strong className="text-silver-200">{contract.agency_name}</strong>{' '}
            para <strong className="text-silver-200">{contract.comprador_name}</strong>
          </p>
          {isClosed && (
            <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 text-sm">
              <CheckCircle2 className="h-4 w-4" /> Contrato assinado em {new Date(contract.signed_at ?? Date.now()).toLocaleDateString('pt-BR')}
            </div>
          )}
        </header>

        {/* Contract paper */}
        <article className="contract-paper">
          <header className="contract-header">
            <div className="flex items-center justify-between">
              {contract.agency_logo
                ? <img src={contract.agency_logo} alt={contract.agency_name} className="h-10 object-contain" />
                : <p className="font-display text-2xl uppercase tracking-wide">{contract.agency_name}</p>}
              <div className="text-right">
                <p className="text-[9px] uppercase tracking-[0.25em] text-stone-500">Contrato Nº</p>
                <p className="font-mono text-sm font-semibold text-stone-900">{contract.contract_number}</p>
              </div>
            </div>
          </header>
          <div className="contract-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{contract.body_rendered_markdown ?? '_Texto do contrato não disponível._'}</ReactMarkdown>
          </div>
        </article>

        {/* Assinaturas existentes */}
        {signatures.length > 0 && (
          <section className="border border-silver-800/60 bg-onyx/40 p-6 no-print">
            <p className="eyebrow mb-4">Assinaturas registradas</p>
            <ul className="space-y-3">
              {signatures.map((s) => (
                <li key={s.id} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-silver-100">{s.signer_name} <span className="text-silver-500">— {s.role}</span></p>
                    <p className="text-xs text-silver-500">{new Date(s.signed_at).toLocaleString('pt-BR')}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Redirect para Clicksign quando configurado */}
        {!buyerSigned && contract.status === 'sent' && contract.signature_method === 'clicksign' && contract.signature_provider_signed_url && (
          <section className="border border-silver-800/60 bg-onyx/60 p-8 no-print">
            <p className="eyebrow flex items-center gap-2 mb-2"><Shield className="h-3 w-3" /> Cartório Digital · Clicksign</p>
            <h2 className="font-display text-3xl text-bone uppercase">Assinatura com biometria e validade reforçada</h2>
            <p className="text-silver-400 text-sm mt-2 max-w-xl">
              Este contrato será assinado pela plataforma <strong className="text-silver-200">Clicksign</strong> com
              prova de vida, validação documental e averbação digital.
            </p>
            <Button asChild variant="primary" size="lg" className="mt-6">
              <a href={contract.signature_provider_signed_url} target="_blank" rel="noreferrer">
                Abrir Clicksign para assinar <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          </section>
        )}

        {/* Modo biométrico nativo */}
        {!buyerSigned && contract.status === 'sent' && contract.signature_method === 'biometric' && !biometricOpen && !success && (
          <section className="border border-silver-800/60 bg-onyx/60 p-8 no-print">
            <p className="eyebrow flex items-center gap-2 mb-2"><ScanFace className="h-3 w-3" /> Assinatura biométrica</p>
            <h2 className="font-display text-3xl text-bone uppercase">Vamos verificar quem é você</h2>
            <p className="text-silver-400 text-sm mt-2 max-w-xl">
              Para este contrato pedimos verificação reforçada: selfie com prova de vida + foto do documento.
              Tudo é capturado direto do seu dispositivo, sem precisar baixar nada.
            </p>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Nome completo" value={name} onChange={setName} required />
              <FormField label="CPF / CNPJ" value={doc} onChange={setDoc} required />
              <FormField label="E-mail (opcional)" value={email} onChange={setEmail} type="email" className="md:col-span-2" />
            </div>
            <label className="mt-5 flex items-start gap-3 text-sm text-silver-300 cursor-pointer">
              <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-1 h-4 w-4 accent-silver-300" />
              <span>Declaro que <strong className="text-silver-100">li integralmente</strong> o contrato acima e <strong className="text-silver-100">concordo</strong> com seus termos.</span>
            </label>
            <Button
              type="button" variant="primary" size="lg" className="mt-5"
              disabled={!accepted || !name || !doc}
              onClick={() => setBiometricOpen(true)}
            >
              <ScanFace className="h-4 w-4" /> Iniciar verificação
            </Button>
          </section>
        )}

        {biometricOpen && !success && contract && (
          <section className="border border-silver-800/60 bg-onyx/60 p-8 no-print">
            <p className="eyebrow flex items-center gap-2 mb-2"><ScanFace className="h-3 w-3" /> Verificação · {name}</p>
            <BiometricCapture
              requireDocument
              onCancel={() => setBiometricOpen(false)}
              onComplete={(result) => void handleBiometricSubmit(result)}
            />
            {submitting && (
              <p className="text-silver-400 text-sm mt-4 flex items-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Enviando assinatura…
              </p>
            )}
            {error && (
              <div className="mt-4 border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 flex items-start gap-2">
                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" /><span>{error}</span>
              </div>
            )}
          </section>
        )}

        {/* Form de assinatura canvas (fallback / método padrão) */}
        {!buyerSigned && !success && contract.status === 'sent' && contract.signature_method === 'canvas' && (
          <section className="border border-silver-800/60 bg-onyx/60 p-8 no-print">
            <p className="eyebrow flex items-center gap-2 mb-2"><FileSignature className="h-3 w-3" /> Assinatura do COMPRADOR</p>
            <h2 className="font-display text-3xl text-bone uppercase">Sua assinatura digital</h2>
            <p className="text-silver-400 text-sm mt-2">
              Ao assinar, você confirma que leu e concorda integralmente com os termos do contrato acima.
              Esta assinatura tem validade jurídica conforme a <strong className="text-silver-200">Lei 14.063/2020</strong> e MP 2.200-2/2001.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Nome completo" value={name} onChange={setName} required />
                <FormField label="CPF / CNPJ" value={doc} onChange={setDoc} required />
                <FormField label="E-mail (opcional)" value={email} onChange={setEmail} type="email" className="md:col-span-2" />
              </div>

              <div>
                <label className="block text-[0.65rem] uppercase tracking-[0.22em] text-silver-500 mb-2">Assinatura</label>
                <SignaturePad onChange={setSignatureDataUrl} height={160} />
              </div>

              <label className="flex items-start gap-3 text-sm text-silver-300 cursor-pointer">
                <input
                  type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-silver-300"
                />
                <span>
                  Declaro que <strong className="text-silver-100">li integralmente</strong> o contrato acima
                  e <strong className="text-silver-100">concordo</strong> com todos os seus termos e condições, ciente de seu caráter irrevogável e irretratável.
                </span>
              </label>

              {error && (
                <div className="border border-rose-500/40 bg-rose-500/10 px-4 py-3 flex items-start gap-2 text-sm text-rose-200">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" /><span>{error}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-[0.65rem] text-silver-500 flex items-center gap-2 uppercase tracking-[0.18em]">
                  <Shield className="h-3 w-3" /> Assinatura registrada com IP, data/hora e dispositivo.
                </p>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => window.print()}>
                    <Printer className="h-4 w-4" /> Imprimir / PDF
                  </Button>
                  <Button type="submit" variant="primary" disabled={submitting}>
                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Assinar contrato
                  </Button>
                </div>
              </div>
            </form>
          </section>
        )}

        {success && (
          <section className="border border-emerald-500/40 bg-emerald-500/10 p-8 text-center no-print">
            <CheckCircle2 className="h-12 w-12 text-emerald-300 mx-auto mb-4" />
            <h2 className="font-display text-3xl text-bone uppercase">Assinatura registrada</h2>
            <p className="text-silver-200 mt-3 max-w-xl mx-auto">
              Sua assinatura foi capturada com sucesso. A {contract.agency_name} receberá o aviso e dará continuidade ao processo.
              Imprima ou salve uma cópia deste contrato para seus registros.
            </p>
            <Button variant="outline" className="mt-6" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Salvar PDF / Imprimir
            </Button>
          </section>
        )}

        {!buyerSigned && contract.status !== 'sent' && (
          <section className="border border-amber-500/40 bg-amber-500/10 p-6 flex items-start gap-3 no-print">
            <Clock className="h-5 w-5 text-amber-300 mt-0.5" />
            <div>
              <p className="text-amber-100 font-medium">Contrato aguardando outras assinaturas</p>
              <p className="text-amber-200/70 text-sm mt-1">A loja precisa finalizar a emissão antes que esta página fique disponível para assinatura.</p>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="text-center text-[0.65rem] text-silver-600 uppercase tracking-[0.25em] no-print">
          {contract.agency_name} · Performante SaaS
        </footer>
      </div>
    </main>
  )
}

function FormField({ label, value, onChange, type = 'text', required, className }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; className?: string
}) {
  return (
    <div className={className}>
      <label className="block text-[0.65rem] uppercase tracking-[0.22em] text-silver-500 mb-1.5">{label}{required && ' *'}</label>
      <input
        type={type} value={value} required={required}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-ink border border-silver-800/60 px-3 py-2.5 text-sm text-silver-100 focus:border-silver-500 outline-none"
      />
    </div>
  )
}
