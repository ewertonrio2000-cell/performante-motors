import { supabase, getAgencySlug } from './supabase'
import type { PublicAgency, PublicVehicleRow, PublicVehiclePhoto, PublicBlogPost, PublicReview, PublicReviewsSummary } from '@/types/database'
import type { Vehicle } from '@/data/vehicles'

type VehicleWithPhotos = PublicVehicleRow & { photos: PublicVehiclePhoto[] | null }

function toVehicle(row: VehicleWithPhotos): Vehicle {
  const photos = (row.photos ?? []).slice().sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1
    return a.position - b.position
  })
  return {
    id: row.id,
    agencyId: row.agency_id,
    brand: row.brand,
    model: row.model,
    version: row.version,
    yearMake: row.year_make,
    yearModel: row.year_model,
    km: row.km,
    price: Number(row.price),
    color: row.color,
    transmission: row.transmission ?? '',
    fuel: row.fuel ?? '',
    slug: row.slug,
    images: photos.map((p) => p.url),
    category: (row.category as Vehicle['category']) ?? 'SUV',
    highlights: row.highlights ?? undefined,
  }
}

// ─────────────────────────────────────────────────────────────
//  AGENCY
// ─────────────────────────────────────────────────────────────
let agencyCache: PublicAgency | null = null

export async function fetchAgency(): Promise<PublicAgency> {
  if (agencyCache) return agencyCache
  const slug = await getAgencySlug()
  const { data, error } = await supabase
    .from('public_agencies')
    .select('*')
    .eq('slug', slug)
    .single()
  if (error) throw error
  if (!data) throw new Error(`Agency "${slug}" not found`)
  agencyCache = data
  return data
}

// ─────────────────────────────────────────────────────────────
//  VEHICLES
// ─────────────────────────────────────────────────────────────
export async function fetchVehicles(): Promise<Vehicle[]> {
  const agency = await fetchAgency()
  const { data, error } = await supabase
    .from('public_vehicles')
    .select('*, photos:public_vehicle_photos(*)')
    .eq('agency_id', agency.id)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((row) => toVehicle(row as unknown as VehicleWithPhotos))
}

export async function fetchVehicleById(id: string): Promise<Vehicle | null> {
  const agency = await fetchAgency()
  const { data, error } = await supabase
    .from('public_vehicles')
    .select('*, photos:public_vehicle_photos(*)')
    .eq('id', id)
    .eq('agency_id', agency.id)
    .maybeSingle()
  if (error) throw error
  return data ? toVehicle(data as unknown as VehicleWithPhotos) : null
}

export function getSimilarVehicles(all: Vehicle[], vehicle: Vehicle, limit = 3): Vehicle[] {
  return all
    .filter((v) => v.id !== vehicle.id && (v.brand === vehicle.brand || v.category === vehicle.category))
    .slice(0, limit)
}

export function getBrandsFromVehicles(list: Vehicle[]): string[] {
  return Array.from(new Set(list.map((v) => v.brand))).sort()
}

// ─────────────────────────────────────────────────────────────
//  BLOG
// ─────────────────────────────────────────────────────────────
export async function fetchBlogPosts(opts?: { category?: string; tag?: string }): Promise<PublicBlogPost[]> {
  const agency = await fetchAgency()
  let q = supabase
    .from('public_blog_posts')
    .select('*')
    .eq('agency_id', agency.id)
    .order('published_at', { ascending: false })
  if (opts?.category) q = q.eq('category', opts.category)
  if (opts?.tag) q = q.contains('tags', [opts.tag])
  const { data, error } = await q
  if (error) throw error
  return data ?? []
}

export async function fetchBlogPostBySlug(slug: string): Promise<PublicBlogPost | null> {
  const agency = await fetchAgency()
  const { data, error } = await supabase
    .from('public_blog_posts')
    .select('*')
    .eq('agency_id', agency.id)
    .eq('slug', slug)
    .maybeSingle()
  if (error) throw error

  // Fire-and-forget view increment (não bloqueia render)
  if (data) {
    supabase.rpc('increment_blog_views', { post_slug: slug, agency_slug: agency.slug })
      .then(() => undefined, () => undefined)
  }

  return data
}

// ─────────────────────────────────────────────────────────────
//  REVIEWS
// ─────────────────────────────────────────────────────────────
export async function fetchReviews(opts?: { featuredOnly?: boolean; limit?: number }): Promise<PublicReview[]> {
  const agency = await fetchAgency()
  let q = supabase
    .from('public_reviews')
    .select('*')
    .eq('agency_id', agency.id)
    .order('is_featured', { ascending: false })
    .order('source_created_at', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })
  if (opts?.featuredOnly) q = q.eq('is_featured', true)
  if (opts?.limit) q = q.limit(opts.limit)
  const { data, error } = await q
  if (error) throw error
  return data ?? []
}

export async function fetchReviewsSummary(): Promise<PublicReviewsSummary | null> {
  const agency = await fetchAgency()
  const { data, error } = await supabase
    .from('public_reviews_summary')
    .select('*')
    .eq('agency_id', agency.id)
    .maybeSingle()
  if (error) throw error
  return data ?? null
}

// ─────────────────────────────────────────────────────────────
//  CONTRATOS (página pública /contrato/:token)
// ─────────────────────────────────────────────────────────────
import type { PublicContract, PublicContractSignature } from '@/types/database'

export async function fetchContractByToken(token: string): Promise<PublicContract | null> {
  const { data, error } = await supabase
    .from('public_contract_by_token')
    .select('*')
    .eq('signature_token', token)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function fetchContractSignaturesByToken(token: string): Promise<PublicContractSignature[]> {
  const { data, error } = await supabase
    .from('public_contract_signatures_by_token')
    .select('*')
    .eq('signature_token', token)
  if (error) throw error
  return data ?? []
}

export async function signContractBiometricByToken(args: {
  token: string
  signer_name: string
  signer_doc: string
  signer_email: string | null
  selfie_url: string
  liveness_frames: string[]
  doc_front_url: string | null
  doc_back_url: string | null
  geolocation?: { lat: number; lng: number; accuracy: number } | null
}) {
  const { data, error } = await supabase.rpc('sign_contract_biometric_by_token', {
    p_token: args.token,
    p_signer_name: args.signer_name,
    p_signer_doc: args.signer_doc,
    p_signer_email: args.signer_email,
    p_selfie_url: args.selfie_url,
    p_liveness_frames: args.liveness_frames,
    p_doc_front_url: args.doc_front_url,
    p_doc_back_url: args.doc_back_url,
    p_geolocation: args.geolocation ?? null,
    p_user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
  })
  if (error) throw error
  return data
}

/** Upload de imagem (selfie/documento/liveness) para o bucket privado de assinaturas. */
export async function uploadSignatureAsset(file: Blob, agencyId: string, contractId: string, kind: 'selfie' | 'liveness' | 'doc_front' | 'doc_back', idx?: number): Promise<string> {
  const ext = (file as File).name?.split('.').pop() ?? 'jpg'
  const suffix = idx != null ? `-${idx}` : ''
  const path = `${agencyId}/signatures/${contractId}/${kind}${suffix}-${Date.now()}.${ext}`
  const { error } = await supabase.storage.from('signatures').upload(path, file, { contentType: file.type || 'image/jpeg' })
  if (error) throw error
  return path
}

export async function signContractByToken(args: {
  token: string
  role: 'vendedor' | 'comprador' | 'testemunha_1' | 'testemunha_2' | 'fiador'
  signer_name: string
  signer_doc: string | null
  signer_email: string | null
  signature_data_url: string | null
}) {
  const { data, error } = await supabase.rpc('sign_contract_by_token', {
    p_token:              args.token,
    p_role:               args.role,
    p_signer_name:        args.signer_name,
    p_signer_doc:         args.signer_doc,
    p_signer_email:       args.signer_email,
    p_signature_data_url: args.signature_data_url,
    p_user_agent:         typeof navigator !== 'undefined' ? navigator.userAgent : null,
  })
  if (error) throw error
  return data
}

// ─────────────────────────────────────────────────────────────
//  VEHICLE TOUR 360° (storefront)
// ─────────────────────────────────────────────────────────────
import type { PublicVehicleTour, PublicVehicleTourScene, PublicVehicleTourHotspot } from '@/types/database'

export async function fetchVehicleTour(vehicleId: string): Promise<{
  tour: PublicVehicleTour
  scenes: PublicVehicleTourScene[]
  hotspots: PublicVehicleTourHotspot[]
} | null> {
  const { data: tour, error: te } = await supabase
    .from('public_vehicle_tour')
    .select('*')
    .eq('vehicle_id', vehicleId)
    .maybeSingle()
  if (te) throw te
  if (!tour) return null

  const [scenesRes, hotspotsRes] = await Promise.all([
    supabase.from('public_vehicle_tour_scenes').select('*').eq('tour_id', tour.id).order('order_index'),
    (async () => {
      // hotspots vêm via join na view; filtra pelos scene_ids do tour
      const { data: scenes } = await supabase.from('public_vehicle_tour_scenes').select('id').eq('tour_id', tour.id)
      const ids = (scenes ?? []).map((s) => s.id)
      if (ids.length === 0) return { data: [] as PublicVehicleTourHotspot[], error: null }
      return supabase.from('public_vehicle_tour_hotspots').select('*').in('scene_id', ids)
    })(),
  ])
  if (scenesRes.error)   throw scenesRes.error
  if (hotspotsRes.error) throw hotspotsRes.error

  return {
    tour,
    scenes: scenesRes.data ?? [],
    hotspots: (hotspotsRes.data as PublicVehicleTourHotspot[]) ?? [],
  }
}

// ─────────────────────────────────────────────────────────────
//  TEST DRIVE (storefront)
// ─────────────────────────────────────────────────────────────
import type { PublicVehicleTestDrive, PublicTestDrive } from '@/types/database'

export async function fetchVehicleAvailability(vehicleId: string): Promise<PublicVehicleTestDrive[]> {
  const { data, error } = await supabase
    .from('public_vehicle_test_drives')
    .select('*')
    .eq('vehicle_id', vehicleId)
  if (error) throw error
  return data ?? []
}

export async function fetchTestDriveByToken(token: string): Promise<PublicTestDrive | null> {
  const { data, error } = await supabase
    .from('public_test_drive_by_token')
    .select('*')
    .eq('public_token', token)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function bookTestDrive(args: {
  vehicleId: string
  scheduledAt: string  // ISO
  name: string
  phone: string
  email: string | null
  doc: string | null
  cnh: string | null
  notes?: string | null
}) {
  const { data, error } = await supabase.rpc('book_test_drive_public', {
    p_vehicle_id:    args.vehicleId,
    p_scheduled_at:  args.scheduledAt,
    p_customer_name: args.name,
    p_customer_phone: args.phone,
    p_customer_email: args.email,
    p_customer_doc:   args.doc,
    p_customer_cnh:   args.cnh,
    p_notes:          args.notes ?? null,
    p_user_agent:     typeof navigator !== 'undefined' ? navigator.userAgent : null,
  })
  if (error) throw error
  return data as { ok: boolean; id: string; public_token: string; scheduled_at: string; status: string }
}

export async function cancelTestDrive(token: string, reason?: string) {
  const { data, error } = await supabase.rpc('cancel_test_drive_by_token', {
    p_token: token,
    p_reason: reason ?? null,
  })
  if (error) throw error
  return data
}

export async function fetchRelatedVehiclesForPost(ids: string[]): Promise<Vehicle[]> {
  if (!ids || ids.length === 0) return []
  const agency = await fetchAgency()
  const { data, error } = await supabase
    .from('public_vehicles')
    .select('*, photos:public_vehicle_photos(*)')
    .eq('agency_id', agency.id)
    .in('id', ids)
  if (error) throw error
  return (data ?? []).map((row) => toVehicle(row as unknown as VehicleWithPhotos))
}
