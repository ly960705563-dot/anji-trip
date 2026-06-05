import { useEffect, useRef, useState } from 'react'

interface FloatingCardProps {
  children: React.ReactNode
  index: number
  total: number
}

export default function FloatingCard({ children, index, total }: FloatingCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ x: 0, y: 0, rotation: 0 })
  const [isHovered, setIsHovered] = useState(false)

  const goldenAngle = Math.PI * (3 - Math.sqrt(5))
  const radius = 30 + (index / Math.max(total, 1)) * 40
  const angle = index * goldenAngle
  const baseX = radius * Math.cos(angle)
  const baseY = radius * Math.sin(angle) * 0.6
  const baseRotation = (angle * 180 / Math.PI) % 360

  useEffect(() => {
    let animationId: number
    let time = 0
    const speed = 0.3 + Math.random() * 0.4
    const amplitudeX = 8 + Math.random() * 12
    const amplitudeY = 6 + Math.random() * 10
    const phaseOffset = index * 1.5

    const animate = () => {
      time += 0.016
      const floatX = Math.sin(time * speed + phaseOffset) * amplitudeX
      const floatY = Math.cos(time * speed * 0.7 + phaseOffset) * amplitudeY
      const rotateWobble = Math.sin(time * speed * 0.5 + phaseOffset) * 3

      setPosition({
        x: baseX + floatX,
        y: baseY + floatY,
        rotation: baseRotation * 0.03 + rotateWobble,
      })

      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationId)
  }, [baseX, baseY, baseRotation, index])

  return (
    <div
      ref={cardRef}
      className="absolute cursor-pointer group"
      style={{
        left: '50%',
        top: '50%',
        transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px)) rotate(${position.rotation}deg) scale(${isHovered ? 1.15 : 1})`,
        transition: isHovered ? 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'transform 0.2s ease-out',
        zIndex: isHovered ? 100 : 10 + index,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative">
        {/* Glassmorphism Glow */}
        <div
          className={`absolute -inset-4 rounded-[2.5rem] transition-all duration-700 ${
            isHovered
              ? 'bg-blue-400/30 blur-2xl opacity-100 scale-110'
              : 'bg-blue-400/10 blur-xl opacity-0 scale-90'
          }`}
        />
        
        <div
          className={`relative transition-all duration-500 ease-out ${
            isHovered ? '-translate-y-4' : ''
          }`}
        >
          <div className="relative rounded-3xl overflow-hidden backdrop-blur-md bg-white/80 border border-white/40 shadow-[0_8px_32px_rgba(0,0,0,0.08)] group-hover:shadow-[0_20px_48px_rgba(59,130,246,0.15)] transition-all duration-500">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
