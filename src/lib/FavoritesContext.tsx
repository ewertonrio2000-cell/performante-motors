import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

const KEY = 'performante-favorites-v1'

type Ctx = {
  favorites: string[]
  count: number
  has: (id: string) => boolean
  toggle: (id: string) => void
  clear: () => void
}

const FavoritesCtx = createContext<Ctx | undefined>(undefined)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] }
  })

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(favorites)) } catch { /* ignore */ }
  }, [favorites])

  // Sync across tabs
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === KEY && e.newValue) {
        try { setFavorites(JSON.parse(e.newValue)) } catch { /* ignore */ }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const toggle = useCallback((id: string) => {
    setFavorites((arr) => (arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]))
  }, [])

  const has = useCallback((id: string) => favorites.includes(id), [favorites])
  const clear = useCallback(() => setFavorites([]), [])

  return (
    <FavoritesCtx.Provider value={{ favorites, count: favorites.length, has, toggle, clear }}>
      {children}
    </FavoritesCtx.Provider>
  )
}

export function useFavorites() {
  const ctx = useContext(FavoritesCtx)
  if (!ctx) throw new Error('useFavorites must be used inside <FavoritesProvider>')
  return ctx
}
