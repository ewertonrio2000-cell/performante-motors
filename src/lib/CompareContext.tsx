import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

const KEY = 'performante-compare-v1'
const MAX = 3

type Ctx = {
  selected: string[]
  count: number
  isFull: boolean
  has: (id: string) => boolean
  toggle: (id: string) => boolean // returns true if action was applied
  remove: (id: string) => void
  clear: () => void
  max: number
}

const CompareCtx = createContext<Ctx | undefined>(undefined)

export function CompareProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    try { return JSON.parse(sessionStorage.getItem(KEY) ?? '[]') } catch { return [] }
  })

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(selected)) } catch { /* ignore */ }
  }, [selected])

  const has = useCallback((id: string) => selected.includes(id), [selected])

  const toggle = useCallback((id: string): boolean => {
    let applied = true
    setSelected((arr) => {
      if (arr.includes(id)) return arr.filter((x) => x !== id)
      if (arr.length >= MAX) { applied = false; return arr }
      return [...arr, id]
    })
    return applied
  }, [])

  const remove = useCallback((id: string) => {
    setSelected((arr) => arr.filter((x) => x !== id))
  }, [])

  const clear = useCallback(() => setSelected([]), [])

  return (
    <CompareCtx.Provider value={{
      selected,
      count: selected.length,
      isFull: selected.length >= MAX,
      has, toggle, remove, clear,
      max: MAX,
    }}>
      {children}
    </CompareCtx.Provider>
  )
}

export function useCompare() {
  const ctx = useContext(CompareCtx)
  if (!ctx) throw new Error('useCompare must be used inside <CompareProvider>')
  return ctx
}
