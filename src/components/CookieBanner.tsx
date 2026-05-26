import { useEffect, useState } from 'react'
import { Cookie, X } from 'lucide-react'
import { Button } from '@/components/ui/button'

const KEY = 'performante-cookies-v1'

export function CookieBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (localStorage.getItem(KEY) !== 'accepted') {
      const t = window.setTimeout(() => setShow(true), 800)
      return () => window.clearTimeout(t)
    }
  }, [])

  function accept() {
    localStorage.setItem(KEY, 'accepted')
    setShow(false)
  }

  if (!show) return null

  return (
    <div className="fixed bottom-6 left-6 right-6 md:right-auto md:max-w-md z-40 border border-silver-700/60 bg-ink/95 backdrop-blur-md p-5 shadow-2xl">
      <div className="flex items-start gap-3">
        <Cookie className="h-4 w-4 text-silver-300 mt-1 shrink-0" />
        <div className="flex-1">
          <p className="text-sm text-bone font-medium">Cookies & Privacidade</p>
          <p className="text-xs text-silver-400 mt-2 leading-relaxed">
            Usamos cookies para melhorar sua experiência de navegação e medir performance via Google Analytics, respeitando a LGPD.
            Ao continuar, você concorda com nossa{' '}
            <a href="/politica-de-privacidade" className="underline text-silver-200">Política de Privacidade</a>.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <Button variant="primary" size="sm" onClick={accept}>Aceitar</Button>
            <button onClick={() => setShow(false)} className="text-xs text-silver-500 hover:text-bone px-2">
              Apenas necessários
            </button>
          </div>
        </div>
        <button onClick={() => setShow(false)} className="text-silver-600 hover:text-bone">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
