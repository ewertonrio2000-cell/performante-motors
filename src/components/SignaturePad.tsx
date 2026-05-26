import { useEffect, useRef, useState } from 'react'
import { Eraser } from 'lucide-react'

interface Props {
  onChange?: (dataUrl: string | null) => void
  width?: number
  height?: number
}

/** Canvas de desenho para assinatura (mouse + toque). */
export function SignaturePad({ onChange, width = 600, height = 180 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [empty, setEmpty] = useState(true)

  function clear() {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    setEmpty(true)
    onChange?.(null)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    // Ajusta resolução pro DPR pra ficar nítido
    const dpr = window.devicePixelRatio || 1
    canvas.width  = width  * dpr
    canvas.height = height * dpr
    canvas.style.width  = width  + 'px'
    canvas.style.height = height + 'px'
    const ctx = canvas.getContext('2d')!
    ctx.scale(dpr, dpr)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 2.4
    ctx.strokeStyle = '#0f172a'
  }, [width, height])

  function pos(e: PointerEvent | React.PointerEvent): { x: number; y: number } {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      x: (e.clientX - rect.left),
      y: (e.clientY - rect.top),
    }
  }

  function handleDown(e: React.PointerEvent) {
    drawing.current = true
    last.current = pos(e)
    canvasRef.current?.setPointerCapture(e.pointerId)
  }
  function handleMove(e: React.PointerEvent) {
    if (!drawing.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const p = pos(e)
    if (last.current) {
      ctx.beginPath()
      ctx.moveTo(last.current.x, last.current.y)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
    }
    last.current = p
  }
  function handleUp(e: React.PointerEvent) {
    if (!drawing.current) return
    drawing.current = false
    last.current = null
    canvasRef.current?.releasePointerCapture(e.pointerId)
    const dataUrl = canvasRef.current?.toDataURL('image/png') ?? null
    setEmpty(false)
    onChange?.(dataUrl)
  }

  return (
    <div className="space-y-2">
      <div className="border border-silver-700 bg-white relative">
        <canvas
          ref={canvasRef}
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerLeave={handleUp}
          style={{ touchAction: 'none', display: 'block', cursor: 'crosshair' }}
        />
        {empty && (
          <div className="absolute inset-0 grid place-items-center pointer-events-none text-stone-400 text-sm">
            Assine aqui usando mouse ou toque
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={clear}
        className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.22em] text-silver-500 hover:text-bone"
      >
        <Eraser className="h-3 w-3" /> Limpar assinatura
      </button>
    </div>
  )
}
