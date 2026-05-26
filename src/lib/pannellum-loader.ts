// ─────────────────────────────────────────────────────────────
//  Pannellum (360° viewer) — carregamento lazy via CDN.
//  Idempotente: múltiplas chamadas reusam a mesma Promise.
// ─────────────────────────────────────────────────────────────

const PANNELLUM_VERSION = '2.5.6'
const CDN_BASE = `https://cdn.jsdelivr.net/npm/pannellum@${PANNELLUM_VERSION}/build`

declare global {
  interface Window {
    pannellum?: {
      viewer: (containerId: string | HTMLElement, config: PannellumConfig) => PannellumViewer
    }
  }
}

export interface PannellumHotspot {
  pitch: number
  yaw: number
  type?: 'info' | 'scene'
  text?: string
  sceneId?: string
  cssClass?: string
  createTooltipFunc?: (hotSpotDiv: HTMLDivElement, args: unknown) => void
  createTooltipArgs?: unknown
  clickHandlerFunc?: (e: Event, args: unknown) => void
  clickHandlerArgs?: unknown
}

export interface PannellumScene {
  type: 'equirectangular'
  panorama: string
  hfov?: number
  yaw?: number
  pitch?: number
  title?: string
  hotSpots?: PannellumHotspot[]
}

export interface PannellumConfig {
  default?: { firstScene?: string; sceneFadeDuration?: number; autoLoad?: boolean; autoRotate?: number; compass?: boolean; hfov?: number; pitch?: number; yaw?: number; showZoomCtrl?: boolean; showFullscreenCtrl?: boolean; showControls?: boolean }
  scenes?: Record<string, PannellumScene>
  type?: 'equirectangular'
  panorama?: string
  hfov?: number; pitch?: number; yaw?: number
  hotSpots?: PannellumHotspot[]
  autoRotate?: number
  autoLoad?: boolean
  compass?: boolean
  showZoomCtrl?: boolean
  showFullscreenCtrl?: boolean
  showControls?: boolean
}

export interface PannellumViewer {
  destroy: () => void
  loadScene: (sceneId: string, pitch?: number, yaw?: number, hfov?: number) => void
  getPitch: () => number
  getYaw: () => number
  getHfov: () => number
  setPitch: (pitch: number) => void
  setYaw: (yaw: number) => void
  setHfov: (hfov: number) => void
  mouseEventToCoords: (event: MouseEvent) => [number, number]  // [pitch, yaw]
  on: (event: string, cb: (...args: unknown[]) => void) => void
  startAutoRotate: (speed?: number) => void
  stopAutoRotate: () => void
  isLoaded: () => boolean
}

type Pannellum = NonNullable<typeof window.pannellum>
let loadPromise: Promise<Pannellum> | null = null

export function loadPannellum(): Promise<Pannellum> {
  if (typeof window === 'undefined') return Promise.reject(new Error('SSR not supported'))
  if (window.pannellum) return Promise.resolve(window.pannellum)
  if (loadPromise) return loadPromise

  loadPromise = new Promise<Pannellum>((resolve, reject) => {
    // Carrega CSS
    if (!document.querySelector('link[data-pannellum]')) {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = `${CDN_BASE}/pannellum.css`
      link.dataset.pannellum = 'true'
      document.head.appendChild(link)
    }

    // Se já está carregando, espera por window.pannellum
    if (document.querySelector('script[data-pannellum]')) {
      const wait = setInterval(() => {
        if (window.pannellum) { clearInterval(wait); resolve(window.pannellum) }
      }, 50)
      setTimeout(() => { clearInterval(wait); if (!window.pannellum) reject(new Error('Pannellum load timeout')) }, 15000)
      return
    }
    const script = document.createElement('script')
    script.src = `${CDN_BASE}/pannellum.js`
    script.async = true
    script.dataset.pannellum = 'true'
    script.onload = () => {
      if (window.pannellum) resolve(window.pannellum)
      else reject(new Error('Pannellum failed to expose window.pannellum'))
    }
    script.onerror = () => reject(new Error('Failed to load Pannellum from CDN'))
    document.head.appendChild(script)
  })

  return loadPromise
}
