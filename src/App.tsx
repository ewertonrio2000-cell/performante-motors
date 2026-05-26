import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { Loader2 } from 'lucide-react'

const Home      = lazy(() => import('./pages/Home'))
const Estoque   = lazy(() => import('./pages/Estoque'))
const Veiculo   = lazy(() => import('./pages/Veiculo'))
const Favoritos = lazy(() => import('./pages/Favoritos'))
const Comparar  = lazy(() => import('./pages/Comparar'))
const Blog       = lazy(() => import('./pages/Blog'))
const BlogPost   = lazy(() => import('./pages/BlogPost'))
const Avaliacoes = lazy(() => import('./pages/Avaliacoes'))
const Contrato      = lazy(() => import('./pages/Contrato'))
const TestDrivePublic = lazy(() => import('./pages/TestDrivePublic'))
const NotFound      = lazy(() => import('./pages/NotFound'))

function PageLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center text-silver-500">
      <Loader2 className="h-5 w-5 animate-spin mr-2" />
      <span className="text-sm">Carregando…</span>
    </div>
  )
}

function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        {/* Rotas standalone (sem Layout) */}
        <Route path="/contrato/:token" element={<Contrato />} />
        <Route path="/test-drive/:token" element={<TestDrivePublic />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/estoque" element={<Estoque />} />
          <Route path="/veiculo/:id" element={<Veiculo />} />
          <Route path="/favoritos" element={<Favoritos />} />
          <Route path="/comparar" element={<Comparar />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/avaliacoes" element={<Avaliacoes />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
