"use client"

import { useEffect, useState } from "react"
import { createParticles, type ParticleType } from "@/lib/visual-effects"

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  life: number
  emoji: string
  size: number
}

interface ParticleSystemProps {
  type: ParticleType
  count: number
  x: number
  y: number
  onComplete?: () => void
}

export function ParticleSystem({ type, count, x, y, onComplete }: ParticleSystemProps) {
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    setParticles(createParticles(type, count, x, y))

    const interval = setInterval(() => {
      setParticles((prev) => {
        const updated = prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.2, // Gravity
            life: p.life - 0.02,
          }))
          .filter((p) => p.life > 0)

        if (updated.length === 0 && onComplete) {
          onComplete()
        }

        return updated
      })
    }, 16)

    return () => clearInterval(interval)
  }, [type, count, x, y, onComplete])

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999]">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute transition-none"
          style={{
            left: `${p.x}px`,
            top: `${p.y}px`,
            fontSize: `${p.size}px`,
            opacity: p.life,
            transform: `scale(${p.life})`,
          }}
        >
          {p.emoji}
        </div>
      ))}
    </div>
  )
}
