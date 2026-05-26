import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X, Phone, Heart, Scale } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { PHONE_LANDLINE } from '@/lib/whatsapp'
import { useFavorites } from '@/lib/FavoritesContext'
import { useCompare } from '@/lib/CompareContext'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/', label: 'Início' },
  { to: '/estoque', label: 'Estoque' },
  { to: '/avaliacoes', label: 'Avaliações' },
  { to: '/blog', label: 'Blog' },
  { to: '/venda-seu-carro', label: 'Venda seu Carro' },
  { to: '/financiamento', label: 'Financiamento' },
  { to: '/contato', label: 'Contato' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { count: favCount } = useFavorites()
  const { count: compareCount } = useCompare()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 z-50 transition-all duration-500',
        scrolled ? 'bg-ink/85 backdrop-blur-md border-b border-silver-800/50' : 'bg-transparent'
      )}
    >
      <div className="container flex h-20 items-center justify-between">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden lg:flex items-center gap-9">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'eyebrow !text-[0.65rem] !tracking-[0.3em] transition-colors',
                  isActive ? '!text-silver-100' : 'hover:!text-silver-200'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-4">
          <Link
            to="/favoritos"
            className="relative h-9 w-9 grid place-items-center text-silver-300 hover:text-bone transition-colors"
            aria-label={`Favoritos (${favCount})`}
            title="Favoritos"
          >
            <Heart className={cn('h-4 w-4', favCount > 0 && 'fill-current text-red-300')} />
            {favCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[1rem] px-1 grid place-items-center bg-silver-200 text-ink text-[0.55rem] font-medium rounded-full">
                {favCount}
              </span>
            )}
          </Link>
          {compareCount > 0 && (
            <Link
              to={`/comparar?ids=`}
              className="relative h-9 w-9 grid place-items-center text-silver-300 hover:text-bone transition-colors"
              aria-label={`Comparar (${compareCount})`}
              title="Comparar"
            >
              <Scale className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 h-4 min-w-[1rem] px-1 grid place-items-center bg-silver-200 text-ink text-[0.55rem] font-medium rounded-full">
                {compareCount}
              </span>
            </Link>
          )}
          <div className="flex items-center gap-2 text-silver-300 border-l border-silver-800/60 pl-4 ml-1">
            <Phone className="h-3.5 w-3.5" />
            <a href={`tel:${PHONE_LANDLINE.replace(/\D/g, '')}`} className="text-xs font-medium tracking-wide hover:text-bone">
              {PHONE_LANDLINE}
            </a>
          </div>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden text-bone"
          aria-label="Menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          'lg:hidden overflow-hidden bg-ink/95 backdrop-blur-md border-b border-silver-800/50 transition-all duration-500',
          open ? 'max-h-[600px]' : 'max-h-0'
        )}
      >
        <nav className="container flex flex-col py-6 gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'py-3 border-b border-silver-800/40 eyebrow !text-xs',
                  isActive ? '!text-silver-100' : ''
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <a
            href={`tel:${PHONE_LANDLINE.replace(/\D/g, '')}`}
            className="mt-4 inline-flex items-center gap-2 text-silver-300"
          >
            <Phone className="h-4 w-4" />
            {PHONE_LANDLINE}
          </a>
        </nav>
      </div>
    </header>
  )
}
