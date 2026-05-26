import type React from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
    </svg>
  )
}
function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}
import { Logo } from '@/components/Logo'
import { PHONE_DISPLAY, PHONE_LANDLINE, whatsappUrl } from '@/lib/whatsapp'

export function Footer() {
  return (
    <footer className="relative mt-32 border-t border-silver-800/60 bg-onyx/40">
      <div className="container py-20 grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-6 text-sm leading-relaxed text-silver-500 max-w-xs">
            Tradição em alta performance. Curadoria de veículos premium nacionais e importados,
            com laudo cautelar e revisão criteriosa.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="h-10 w-10 grid place-items-center border border-silver-800 text-silver-400 hover:text-bone hover:border-silver-300 transition-colors"
              aria-label="Instagram"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              className="h-10 w-10 grid place-items-center border border-silver-800 text-silver-400 hover:text-bone hover:border-silver-300 transition-colors"
              aria-label="Facebook"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div className="md:col-span-3">
          <h4 className="eyebrow mb-6">Navegação</h4>
          <ul className="space-y-3 text-sm">
            <li><Link to="/" className="text-silver-300 hover:text-bone transition-colors">Início</Link></li>
            <li><Link to="/estoque" className="text-silver-300 hover:text-bone transition-colors">Estoque</Link></li>
            <li><Link to="/venda-seu-carro" className="text-silver-300 hover:text-bone transition-colors">Venda seu Carro</Link></li>
            <li><Link to="/financiamento" className="text-silver-300 hover:text-bone transition-colors">Financiamento</Link></li>
            <li><Link to="/quem-somos" className="text-silver-300 hover:text-bone transition-colors">Quem Somos</Link></li>
          </ul>
        </div>

        <div className="md:col-span-5">
          <h4 className="eyebrow mb-6">Contato</h4>
          <ul className="space-y-4 text-sm">
            <li className="flex gap-3 text-silver-300">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-silver-500" />
              <span>Estrada da Barra da Tijuca, 1636 — Loja A, Bloco A<br />Itanhangá · Rio de Janeiro · RJ</span>
            </li>
            <li className="flex items-center gap-3 text-silver-300">
              <Phone className="h-4 w-4 shrink-0 text-silver-500" />
              <a href={`tel:${PHONE_LANDLINE.replace(/\D/g, '')}`} className="hover:text-bone">{PHONE_LANDLINE}</a>
              <span className="text-silver-700">·</span>
              <a href={whatsappUrl()} target="_blank" rel="noreferrer" className="hover:text-bone">
                {PHONE_DISPLAY}
              </a>
            </li>
            <li className="flex items-center gap-3 text-silver-300">
              <Mail className="h-4 w-4 shrink-0 text-silver-500" />
              <a href="mailto:contato@performantemotors.com.br" className="hover:text-bone">contato@performantemotors.com.br</a>
            </li>
            <li className="flex items-center gap-3 text-silver-300">
              <Clock className="h-4 w-4 shrink-0 text-silver-500" />
              <span>Seg–Sex 9h–18h · Sáb 9h–15h</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-silver-800/60">
        <div className="container py-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-silver-600">
          <span>© {new Date().getFullYear()} Performante Motors. Todos os direitos reservados.</span>
          <Link to="/politica-de-privacidade" className="hover:text-silver-300">Política de Privacidade</Link>
        </div>
      </div>
    </footer>
  )
}
