"use client"

import Image from "next/image"
import type { ReactNode } from "react"

interface CinematicSceneProps {
  image: string
  imageAlt: string
  title?: string
  subtitle?: string
  overlay?: "dark" | "warm" | "cool" | "sepia" | "magic"
  vignette?: boolean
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
 * Cadre cinématique statique : image, voile tonal, vignettage, scanlines et
 * poussière. Pas de parallaxe souris ni de transition de transform : le fond
 * ne bouge pas pendant la lecture, ce qui évite le zoom et les saccades.
 */
export function CinematicScene({
  image,
  imageAlt,
  title,
  subtitle,
  overlay = "dark",
  vignette = true,
  scanlines = true,
  dust = true,
  children,
}: CinematicSceneProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-black">
      <div className="absolute inset-0">
        <Image
          src={image || "/placeholder.svg"}
          alt={imageAlt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
      </div>

      <div className={`absolute inset-0 bg-gradient-to-b ${OVERLAYS[overlay]}`} />

      {vignette && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 38%, rgba(0,0,0,0.72) 100%)",
          }}
        />
      )}

      {scanlines && (
        <div
          className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(255,255,255,0.07) 0px, rgba(255,255,255,0.07) 1px, transparent 1px, transparent 4px)",
          }}
        />
      )}

      {dust && (
        <div className="pointer-events-none absolute inset-0 cinematic-dust">
          {[...Array(12)].map((_, i) => (
            <span
              key={i}
              className="cinematic-mote absolute block h-px w-px rounded-full bg-amber-100/35"
              style={{
                top: `${(i * 53) % 100}%`,
                left: `${(i * 37) % 100}%`,
                animation: `dust-float ${10 + (i % 5)}s ease-in-out ${i * 0.3}s infinite`,
              }}
            />
          ))}
        </div>
      )}

      {(title || subtitle) && (
        <div className="relative z-10 px-6 pt-8 text-center md:px-12 md:pt-16">
          {subtitle && (
            <p className="mb-2 text-xs uppercase tracking-[0.4em] text-cyan-300/90 animate-fade-in md:text-sm">
              {subtitle}
            </p>
          )}
          {title && (
            <h2 className="text-3xl font-bold leading-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.8)] animate-fade-in-up md:text-5xl lg:text-6xl">
              {title}
            </h2>
          )}
        </div>
      )}

      <div className="relative z-10 flex min-h-screen items-end justify-center px-3 py-4 md:items-center md:px-4 md:py-12">
        <div className="w-full max-w-4xl">{children}</div>
      </div>

      <style jsx>{`
        @keyframes dust-float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.18; }
          50% { transform: translateY(-24px) translateX(8px); opacity: 0.65; }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fade-in-up 0.9s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .cinematic-mote { animation: none !important; opacity: 0.18; }
        }
      `}</style>
    </div>
  )
}
