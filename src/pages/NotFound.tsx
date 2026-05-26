import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <section className="min-h-[80vh] flex items-center">
      <div className="container text-center max-w-xl space-y-8">
        <p className="ghost-text text-[10rem] leading-none">404</p>
        <h1 className="display-2">Página não encontrada</h1>
        <p className="text-silver-400">A página que você procura pode ter sido movida ou nunca existiu.</p>
        <Button asChild variant="primary" size="lg">
          <Link to="/">Voltar ao início</Link>
        </Button>
      </div>
    </section>
  )
}
