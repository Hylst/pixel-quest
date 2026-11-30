"use client"

import Image from "next/image"
import type { ReactNode } from "react"
import { useEffect, useState } from "react"

interface CinematicSceneProps {
  image: string
  imageAlt: string
  title?: string
  subtitle?: string
  overlay?: "dark" | "warm" | "cool" | "sepia" | "magic"
  vignette?: boolean
  parallax?: boolean
  scanlines?: boolean
  dust?: boolean
  children?: ReactNode
}

const OVERLAYS: Record<NonNullable<CinematicSceneProps["overlay"]>, string> = {
  dark: "from-black/90 via-black/60 to-black/30",
  warm: "from-amber-950/80 via-orange-900/40 to-transparent",
  cool: "from-slate-950/85 via-cyan-950/50 to-transparent",
  sepia: "from-amber-900/70 via-yellow-900/30 to-amber-950/60",
  magic: "from-indigo-950/80 via-fuchsia-900/40 to-cyan-900/30",
}

/**
 * Cinematic scene frame with hero image, parallax, tonal overlay, scanlines
 * and dust particles. The child narration content sits below in a legible
 * panel, fully decoupled from the image.
 */
export function CinematicScene({
  image,
  imageAlt,
  title,
  subtitle,
  overlay = "dark",
  vignette = true,
  parallax = true,
  scanlines = true,
  dust = true,
  children,
}: CinematicSceneProps) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 })

  useEffect(() => {
    if (!parallax) return
    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2
      const y = (e.clientY / window.innerHeight - 0.5) * 2
      setMouse({ x, y })
    }
    window.addEventListener("mousemove", onMove)
    return () => window.removeEventListener("mousemove", onMove)
  }, [parallax])

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black">
      {/* Hero image with subtle parallax */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out"
        style={{
          transform: `scale(1.08) translate(${mouse.x * -8}px, ${mouse.y * -8}px)`,
        }}
      >
        <Image
          src={image || "/placeholder.svg"}
          alt={imageAlt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      </div>

      {/* Tonal overlay */}
      <div className={`absolute inset-0 bg-gradient-to-b ${OVERLAYS[overlay]}`} />

      {/* Vignette */}
      {vignette && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.65) 100%)",
          }}
        />
      )}

      {/* Scanlines */}
      {scanlines && (
        <div
          className="absolute inset-0 pointer-events-none opacity-25 mix-blend-overlay"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 3px)",
          }}
        />
      )}

      {/* Floating dust motes */}
      {dust && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(18)].map((_, i) => (
            <span
              key={i}
              className="absolute block w-1 h-1 rounded-full bg-white/40"
              style={{
                top: `${(i * 53) % 100}%`,
                left: `${(i * 37) % 100}%`,
                animation: `dust-float ${8 + (i % 5)}s ease-in-out ${i * 0.3}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* Title stripe */}
      {(title || subtitle) && (
        <div className="relative z-10 pt-8 md:pt-16 px-6 md:px-12 text-center">
          {subtitle && (
            <p className="text-xs md:text-sm uppercase tracking-[0.4em] text-cyan-300/90 mb-2 animate-fade-in">
              {subtitle}
            </p>
          )}
          {title && (
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.8)] leading-tight animate-fade-in-up">
              {title}
            </h2>
          )}
        </div>
      )}

      {/* Content slot */}
      <div className="relative z-10 flex items-end md:items-center justify-center min-h-screen px-4 py-8 md:py-12">
        <div className="w-full max-w-4xl">{children}</div>
      </div>

      <style jsx>{`
        @keyframes dust-float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.25; }
          50% { transform: translateY(-30px) translateX(10px); opacity: 0.9; }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.9s ease-out both; }
      `}</style>
    </div>
  )
}
