import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY')
}

export const supabase = createClient<Database>(url, anonKey, {
  auth: { persistSession: false },
})

/**
 * Resolve which agency this storefront should serve.
 * Resolution priority:
 *   1. VITE_AGENCY_SLUG env (single-tenant deploy override — dev or per-agency build)
 *   2. agencies.domain matching window.location.hostname (custom domain mapping)
 *   3. Subdomain pattern <slug>.<root> matching agencies.slug
 *   4. Fallback to 'performante-motors' (so dev still works)
 */
let slugPromise: Promise<string> | null = null

export function getAgencySlug(): Promise<string> {
  if (!slugPromise) slugPromise = resolve()
  return slugPromise
}

async function resolve(): Promise<string> {
  const envSlug = import.meta.env.VITE_AGENCY_SLUG
  if (envSlug) return envSlug

  if (typeof window === 'undefined') return 'performante-motors'
  const host = window.location.hostname

  // 2. Tenta casar com agencies.domain
  const { data: byDomain } = await supabase
    .from('public_agencies')
    .select('slug')
    .eq('domain', host)
    .maybeSingle()
  if (byDomain?.slug) return byDomain.slug

  // 3. Tenta extrair subdomínio <slug>.<resto>
  const parts = host.split('.')
  if (parts.length > 2 && parts[0] !== 'www') {
    const candidate = parts[0]
    const { data: bySlug } = await supabase
      .from('public_agencies')
      .select('slug')
      .eq('slug', candidate)
      .maybeSingle()
    if (bySlug?.slug) return bySlug.slug
  }

  // 4. Fallback
  return 'performante-motors'
}

// Mantém compat: alguns lugares ainda usam o constant (não-resolvido) — só pra typing
export const AGENCY_SLUG_FALLBACK = 'performante-motors'
