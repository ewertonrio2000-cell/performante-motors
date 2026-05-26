import { useEffect, useId, useRef, useState } from 'react'
import { Loader2, X, Maximize2, Compass } from 'lucide-react'
import { loadPannellum, type PannellumViewer, type PannellumConfig } from '@/lib/pannellum-loader'
import { cn } from '@/lib/utils'

export interface TourScene {
  id: string
  title: string
  panorama_url: string
  initial_yaw?: number
  initial_pitch?: number
  initial_hfov?: number
}

export interface TourHotspot {
  id: string
  scene_id: string
  type: 'info' | 'scene'
  label: string
  description?: string | null
  pitch: number
  yaw: number
  target_scene_id?: string | null
}

interface Props {
  scenes: TourScene[]
  hotspots: TourHotspot[]
  defaultSceneId?: string | null
  autoRotate?: boolean
  autoRotateSpeed?: number
  height?: number | string
  onSceneChange?: (sceneId: string) => void
  onClose?: () => void
  className?: string
}

export default function TourViewer({
  scenes, hotspots,
  defaultSceneId, autoRotate = true, autoRotateSpeed = 1,
  height = '100%', onSceneChange, onClose, className,
}: Props) {
  const containerId = `pannellum-${useId().replace(/:/g, '')}`
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<PannellumViewer | null>(null)
  const [activeSceneId, setActiveSceneId] = useState<string>(defaultSceneId ?? scenes[0]?.id ?? '')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (scenes.length === 0) {
      setLoading(false); setError('Tour sem cenas configuradas')
      return
    }
    let cancelled = false

    void (async () => {
      try {
        const pannellum = await loadPannellum()
        if (cancelled) return

        // Monta config multi-scene
        const config: PannellumConfig = {
          default: {
            firstScene: defaultSceneId ?? scenes[0].id,
            sceneFadeDuration: 800,
            autoLoad: true,
            autoRotate: autoRotate ? autoRotateSpeed : 0,
            compass: true,
            showFullscreenCtrl: true,
            showZoomCtrl: true,
          },
          scenes: Object.fromEntries(scenes.map((s) => [
            s.id,
            {
              type: 'equirectangular' as const,
              panorama: s.panorama_url,
              title: s.title,
              yaw:   s.initial_yaw   ?? 0,
              pitch: s.initial_pitch ?? 0,
              hfov:  s.initial_hfov  ?? 100,
              hotSpots: hotspots
                .filter((h) => h.scene_id === s.id)
                .map((h) => ({
                  pitch: h.pitch,
                  yaw:   h.yaw,
                  type:  h.type,
                  text:  h.label + (h.description ? ` — ${h.description}` : ''),
                  sceneId: h.target_scene_id ?? undefined,
                  cssClass: h.type === 'scene' ? 'pannellum-hotspot-scene' : 'pannellum-hotspot-info',
                })),
            },
          ])),
        }

        viewerRef.current = pannellum.viewer(containerId, config)
        viewerRef.current.on('scenechange', (sceneId: unknown) => {
          if (typeof sceneId === 'string') {
            setActiveSceneId(sceneId)
            onSceneChange?.(sceneId)
          }
        })
        viewerRef.current.on('load', () => setLoading(false))
        viewerRef.current.on('error', (msg: unknown) => setError(String(msg)))
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
        setLoading(false)
      }
    })()

    return () => {
      cancelled = true
      try { viewerRef.current?.destroy() } catch {}
      viewerRef.current = null
    }
    // eslint-disable-next-line
  }, [scenes.length, hotspots.length])

  function switchScene(sceneId: string) {
    if (!viewerRef.current) return
    viewerRef.current.loadScene(sceneId)
    setActiveSceneId(sceneId)
  }

  function toggleFullscreen() {
    const el = containerRef.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen()
  }

  return (
    <div
      ref={containerRef}
      className={cn('relative w-full bg-black overflow-hidden', className)}
      style={{ height }}
    >
      <div id={containerId} className="absolute inset-0" />

      {loading && (
        <div className="absolute inset-0 grid place-items-center bg-ink/80 z-20 pointer-events-none">
          <div className="text-silver-300 flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="eyebrow">Carregando tour 360°…</span>
          </div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 grid place-items-center bg-ink/80 z-20 px-6 text-center">
          <div>
            <p className="text-rose-300 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Barra de cenas */}
      {scenes.length > 1 && !error && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 max-w-[90vw] overflow-x-auto bg-ink/80 backdrop-blur-md border border-silver-800/60 px-2 py-1.5">
          <Compass className="h-3 w-3 text-silver-500 ml-1.5 shrink-0" />
          {scenes.map((s) => (
            <button
              key={s.id}
              onClick={() => switchScene(s.id)}
              className={cn(
                'px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.22em] transition-colors whitespace-nowrap',
                activeSceneId === s.id
                  ? 'bg-silver-300/15 text-silver-100'
                  : 'text-silver-400 hover:text-bone',
              )}
            >{s.title}</button>
          ))}
        </div>
      )}

      {/* Top controls */}
      <div className="absolute top-3 right-3 z-30 flex gap-1">
        <button
          onClick={toggleFullscreen}
          className="h-9 w-9 grid place-items-center bg-ink/80 backdrop-blur-md border border-silver-800/60 text-silver-300 hover:text-bone"
          aria-label="Tela cheia"
        ><Maximize2 className="h-4 w-4" /></button>
        {onClose && (
          <button
            onClick={onClose}
            className="h-9 w-9 grid place-items-center bg-ink/80 backdrop-blur-md border border-silver-800/60 text-silver-300 hover:text-bone"
            aria-label="Fechar"
          ><X className="h-4 w-4" /></button>
        )}
      </div>
    </div>
  )
}
