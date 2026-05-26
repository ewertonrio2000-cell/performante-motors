/**
 * Frontend Vehicle shape — populated at runtime by lib/api.ts from Supabase.
 * Used by VehicleCard, VehicleCardHero and pages.
 */

export type Vehicle = {
  id: string
  agencyId: string
  brand: string
  model: string
  version: string
  yearMake: number
  yearModel: number
  km: number
  price: number
  color: string | null
  transmission: string
  fuel: string
  slug: string
  images: string[]
  category: 'SUV' | 'Sedan' | 'Pickup' | 'Hatch' | 'Coupe'
  highlights?: string[]
}
