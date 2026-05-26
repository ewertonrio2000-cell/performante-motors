export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type LeadSource = 'whatsapp' | 'site_form' | 'phone' | 'walk_in' | 'olx' | 'webmotors' | 'icarros' | 'mercado_livre' | 'instagram' | 'other'
type LeadKind = 'purchase_interest' | 'sell_my_car' | 'financing' | 'general' | 'test_drive'
type LeadStatus = 'new' | 'contacted' | 'scheduled_visit' | 'negotiating' | 'won' | 'lost'

type LeadRow = {
  id: string
  agency_id: string
  vehicle_id: string | null
  source: LeadSource
  kind: LeadKind
  name: string
  email: string | null
  phone: string | null
  message: string | null
  sell_car_info: Json | null
  financing_info: Json | null
  created_at: string
  updated_at: string
  status: LeadStatus
}

export type Database = {
  public: {
    Tables: {
      leads: {
        Row: LeadRow
        Insert: {
          agency_id: string
          vehicle_id?: string | null
          source?: LeadSource
          kind?: LeadKind
          name: string
          email?: string | null
          phone?: string | null
          message?: string | null
          sell_car_info?: Json | null
          financing_info?: Json | null
          scheduled_at?: string | null
        }
        Update: Partial<LeadRow>
        Relationships: []
      }
    }
    Views: {
      public_agencies: {
        Row: {
          id: string
          slug: string
          name: string
          cnpj: string | null
          email: string | null
          phone_landline: string | null
          phone_whatsapp: string | null
          address: string | null
          city: string | null
          state: string | null
          cep: string | null
          logo_url: string | null
          hero_image_url: string | null
          primary_color: string | null
          accent_color: string | null
          font_display: string | null
          working_hours: Json | null
          tagline: string | null
          about: string | null
          social_instagram: string | null
          social_facebook: string | null
          domain: string | null
          ga4_id: string | null
          gtm_id: string | null
          meta_pixel_id: string | null
          reclame_aqui_url: string | null
          reclame_aqui_score: number | null
        }
        Insert: never
        Update: never
        Relationships: []
      }
      public_vehicles: {
        Row: {
          id: string
          agency_id: string
          brand: string
          model: string
          version: string
          year_make: number
          year_model: number
          km: number
          price: number
          color: string | null
          transmission: string | null
          fuel: string | null
          category: string | null
          slug: string
          highlights: string[] | null
          description: string | null
          created_at: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      public_vehicle_photos: {
        Row: {
          id: string
          vehicle_id: string
          agency_id: string
          url: string
          position: number
          is_primary: boolean
        }
        Insert: never
        Update: never
        Relationships: []
      }
      public_blog_posts: {
        Row: {
          id: string
          agency_id: string
          slug: string
          title: string
          excerpt: string | null
          body_markdown: string
          cover_url: string | null
          cover_alt: string | null
          category: string | null
          tags: string[] | null
          related_vehicle_ids: string[] | null
          seo_title: string | null
          seo_description: string | null
          author_name: string | null
          published_at: string | null
          reading_minutes: number | null
          views_count: number
          created_at: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      public_reviews: {
        Row: {
          id: string
          agency_id: string
          source: 'google' | 'reclame_aqui' | 'facebook' | 'instagram' | 'manual' | 'site_form'
          external_id: string | null
          author_name: string
          author_avatar_url: string | null
          rating: number
          title: string | null
          body: string | null
          reply: string | null
          reply_at: string | null
          is_featured: boolean
          source_url: string | null
          source_created_at: string | null
          created_at: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      public_contract_by_token: {
        Row: {
          id: string
          signature_token: string
          agency_id: string
          contract_number: string
          status: 'sent' | 'partially_signed' | 'signed' | 'closed'
          kind: 'avista' | 'parcelado' | 'financiamento'
          signature_method: 'canvas' | 'biometric' | 'clicksign' | 'd4sign'
          signature_provider_signed_url: string | null
          body_rendered_markdown: string | null
          total_price: number
          payment_method: string
          down_payment: number | null
          installments_count: number | null
          installments_value: number | null
          first_installment_date: string | null
          has_reserva_dominio: boolean
          has_alienacao_fiduciaria: boolean
          financing_bank: string | null
          financing_total_amount: number | null
          financing_installments: number | null
          comprador_name: string
          comprador_doc: string
          comprador_doc_type: 'cpf' | 'cnpj'
          vendedor_snapshot: Json
          vehicle_snapshot: Json | null
          foro_comarca: string | null
          signed_at: string | null
          sent_at: string | null
          created_at: string
          agency_name: string
          agency_logo: string | null
          agency_slug: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      public_vehicle_tour: {
        Row: {
          id: string; vehicle_id: string; agency_id: string
          default_scene_id: string | null
          auto_rotate: boolean; auto_rotate_speed: number | null
        }
        Insert: never; Update: never; Relationships: []
      }
      public_vehicle_tour_scenes: {
        Row: {
          id: string; tour_id: string
          title: string; panorama_url: string; thumb_url: string | null
          image_width: number | null; image_height: number | null
          initial_yaw: number; initial_pitch: number; initial_hfov: number
          order_index: number
        }
        Insert: never; Update: never; Relationships: []
      }
      public_vehicle_tour_hotspots: {
        Row: {
          id: string; scene_id: string
          type: 'scene' | 'info'
          label: string; description: string | null
          pitch: number; yaw: number
          target_scene_id: string | null; icon: string | null
        }
        Insert: never; Update: never; Relationships: []
      }
      public_vehicle_test_drives: {
        Row: {
          vehicle_id: string
          agency_id: string
          scheduled_at: string
          duration_minutes: number
          status: 'requested' | 'confirmed'
        }
        Insert: never; Update: never; Relationships: []
      }
      public_test_drive_by_token: {
        Row: {
          id: string
          public_token: string
          scheduled_at: string
          duration_minutes: number
          status: 'requested' | 'confirmed' | 'completed' | 'no_show' | 'cancelled'
          customer_name: string
          customer_phone: string
          notes: string | null
          brand: string
          model: string
          version: string
          year_model: number
          color: string | null
          plate: string | null
          agency_name: string
          agency_slug: string
          agency_logo: string | null
          agency_address: string | null
          agency_city: string | null
          agency_state: string | null
          agency_phone: string | null
          agency_whatsapp: string | null
        }
        Insert: never; Update: never; Relationships: []
      }
      public_contract_signatures_by_token: {
        Row: {
          id: string
          signature_token: string
          role: 'vendedor' | 'comprador' | 'testemunha_1' | 'testemunha_2' | 'fiador'
          signer_name: string
          signed_at: string
        }
        Insert: never
        Update: never
        Relationships: []
      }
      public_reviews_summary: {
        Row: {
          agency_id: string
          total: number
          average_rating: number
          stars_5: number
          stars_4: number
          stars_3: number
          stars_2: number
          stars_1: number
        }
        Insert: never
        Update: never
        Relationships: []
      }
    }
    Functions: {
      increment_blog_views: { Args: { post_slug: string; agency_slug: string }; Returns: void }
      book_test_drive_public: {
        Args: {
          p_vehicle_id: string
          p_scheduled_at: string
          p_customer_name: string
          p_customer_phone: string
          p_customer_email: string | null
          p_customer_doc: string | null
          p_customer_cnh: string | null
          p_notes?: string | null
          p_ip?: string | null
          p_user_agent?: string | null
        }
        Returns: Json
      }
      cancel_test_drive_by_token: {
        Args: { p_token: string; p_reason?: string | null }
        Returns: Json
      }
      sign_contract_biometric_by_token: {
        Args: {
          p_token: string
          p_signer_name: string
          p_signer_doc: string
          p_signer_email: string | null
          p_selfie_url: string
          p_liveness_frames: string[]
          p_doc_front_url: string | null
          p_doc_back_url: string | null
          p_geolocation?: Json | null
          p_ip?: string | null
          p_user_agent?: string | null
        }
        Returns: Json
      }
      sign_contract_by_token: {
        Args: {
          p_token: string
          p_role: 'vendedor' | 'comprador' | 'testemunha_1' | 'testemunha_2' | 'fiador'
          p_signer_name: string
          p_signer_doc: string | null
          p_signer_email: string | null
          p_signature_data_url: string | null
          p_ip?: string | null
          p_user_agent?: string | null
        }
        Returns: Json
      }
    }
    Enums: {
      lead_source: LeadSource
      lead_kind: LeadKind
      lead_status: LeadStatus
    }
    CompositeTypes: Record<string, never>
  }
}

export type PublicAgency = Database['public']['Views']['public_agencies']['Row']
export type PublicVehicleRow = Database['public']['Views']['public_vehicles']['Row']
export type PublicVehiclePhoto = Database['public']['Views']['public_vehicle_photos']['Row']
export type PublicBlogPost = Database['public']['Views']['public_blog_posts']['Row']
export type PublicReview = Database['public']['Views']['public_reviews']['Row']
export type PublicReviewsSummary = Database['public']['Views']['public_reviews_summary']['Row']
export type PublicContract = Database['public']['Views']['public_contract_by_token']['Row']
export type PublicContractSignature = Database['public']['Views']['public_contract_signatures_by_token']['Row']
export type PublicVehicleTestDrive = Database['public']['Views']['public_vehicle_test_drives']['Row']
export type PublicTestDrive = Database['public']['Views']['public_test_drive_by_token']['Row']
export type PublicVehicleTour        = Database['public']['Views']['public_vehicle_tour']['Row']
export type PublicVehicleTourScene   = Database['public']['Views']['public_vehicle_tour_scenes']['Row']
export type PublicVehicleTourHotspot = Database['public']['Views']['public_vehicle_tour_hotspots']['Row']
export type LeadInsert = Database['public']['Tables']['leads']['Insert']
