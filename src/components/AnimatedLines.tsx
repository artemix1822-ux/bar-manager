import { useEffect, useRef } from 'react'

interface AnimatedLinesProps {
  color?: string
  lineCount?: number
}

export default function AnimatedLines({ color = '255,255,255', lineCount = 10 }: AnimatedLinesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    canvas.width = width
    canvas.height = height

    const handleResize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width
      canvas.height = height
    }
    window.addEventListener('resize', handleResize)

    let animationId: number
    let lastTime = 0
    let t = 0

    const draw = (timestamp: number) => {
      // limite à ~30fps pour rester léger sur PC modeste
      if (timestamp - lastTime < 33) {
        animationId = requestAnimationFrame(draw)
        return
      }
      lastTime = timestamp
      t += 0.004

      ctx.clearRect(0, 0, width, height)

      for (let i = 0; i < lineCount; i++) {
        const phase = i * 0.35
        const amplitude = height * 0.18
        const speed = 0.6 + i * 0.03

        ctx.beginPath()
        ctx.strokeStyle = `rgba(${color}, ${0.08 + (i % 3) * 0.04})`
        ctx.lineWidth = 1

        for (let x = 0; x <= width; x += 12) {
          const progress = x / width
          const y =
            height * 0.5 +
            Math.sin(progress * Math.PI * 2 * (1 + i * 0.15) + t * speed + phase) * amplitude * (0.4 + i * 0.05) -
            i * (height / (lineCount * 2.2))

          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }

      animationId = requestAnimationFrame(draw)
    }

    animationId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [color, lineCount])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 w-full h-full"
      style={{ zIndex: 0 }}
    />
  )
}