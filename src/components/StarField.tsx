import { useEffect, useRef, useMemo } from 'react'

interface Star {
  x: number
  y: number
  size: number
  opacity: number
  duration: number
  delay: number
}

interface FloatingCase {
  id: string
  x: number
  y: number
  size: number
  rotation: number
}

export default function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const stars = useMemo<Star[]>(() => {
    return Array.from({ length: 200 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 0.5,
      opacity: Math.random() * 0.8 + 0.2,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 5,
    }))
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let startTime = performance.now()

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const animate = (currentTime: number) => {
      const elapsed = (currentTime - startTime) / 1000

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      stars.forEach((star) => {
        const twinkle = Math.sin((elapsed + star.delay) * (1 / star.duration) * Math.PI * 2) * 0.3 + 0.7
        const alpha = star.opacity * twinkle

        ctx.beginPath()
        ctx.arc(
          (star.x / 100) * canvas.width,
          (star.y / 100) * canvas.height,
          star.size,
          0,
          Math.PI * 2
        )
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
        ctx.fill()

        if (star.size > 1.5) {
          ctx.beginPath()
          ctx.arc(
            (star.x / 100) * canvas.width,
            (star.y / 100) * canvas.height,
            star.size * 2,
            0,
            Math.PI * 2
          )
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.1})`
          ctx.fill()
        }
      })

      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animationId)
    }
  }, [stars])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ background: 'linear-gradient(to bottom, #0a0a1a, #1a1a3a, #0f0f2f)' }}
    />
  )
}
