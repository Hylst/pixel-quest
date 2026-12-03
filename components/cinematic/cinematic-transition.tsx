"use client"

import { useEffect, useRef, useState } from "react"

export type TransitionKind = "fade" | "dissolve" | "pixelate" | "iris" | "flash"

interface CinematicTransitionProps {
  show: boolean
  kind?: TransitionKind
  duration?: number
  color?: string
  onMid?: () => void
  onEnd?: () => void
}

/**
 * Full-screen cinematic transition overlay. Drives itself through 3 phases:
 *   in (0% -> 100%) -> mid (hold) -> out (100% -> 0%)
 * Fires `onMid` at the moment the screen is fully opaque so the parent can
 * swap content, and `onEnd` when the transition finishes.
 */
export function CinematicTransition({
  show,
  kind = "fade",
  duration = 900,
  color = "#0b0f1a",
  onMid,
  onEnd,
}: CinematicTransitionProps) {
  const [phase, setPhase] = useState<"idle" | "in" | "mid" | "out">("idle")
  const onMidRef = useRef(onMid)
  const onEndRef = useRef(onEnd)

  useEffect(() => {
    onMidRef.current = onMid
    onEndRef.current = onEnd
  }, [onMid, onEnd])

  useEffect(() => {
    if (!show) {
      setPhase("idle")
      return
    }
    setPhase("in")
    const t1 = setTimeout(() => {
      setPhase("mid")
      onMidRef.current?.()
    }, duration)
    const t2 = setTimeout(() => {
      setPhase("out")
    }, duration + 120)
    const t3 = setTimeout(() => {
      setPhase("idle")
      onEndRef.current?.()
    }, duration * 2 + 120)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [show, duration])

  if (phase === "idle") return null

  const visible = phase === "in" || phase === "mid"

  // "iris" and "dissolve" manage their own opacity/clip internally;
  // other kinds use the wrapper opacity.
  const usesWrapperOpacity = kind !== "iris" && kind !== "dissolve"

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[9999] pointer-events-none"
      style={
        usesWrapperOpacity
          ? {
              transition: `opacity ${duration}ms ease`,
              opacity: visible ? 1 : 0,
            }
          : undefined
      }
    >
      {kind === "fade" && (
        <div className="absolute inset-0" style={{ background: color }} />
      )}

      {kind === "flash" && (
        <div
          className="absolute inset-0"
          style={{ background: "white", mixBlendMode: "screen" }}
        />
      )}

      {kind === "pixelate" && (
        <>
          <div className="absolute inset-0" style={{ background: color }} />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
              backgroundSize: visible ? "24px 24px" : "2px 2px",
              transition: `background-size ${duration}ms ease`,
            }}
          />
        </>
      )}

      {kind === "dissolve" && (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at center, ${color} 0%, ${color} 60%, transparent 100%)`,
            transition: `opacity ${duration}ms ease`,
            opacity: visible ? 1 : 0,
          }}
        />
      )}

      {kind === "iris" && (
        <div
          className="absolute inset-0"
          style={{
            background: color,
            // Animate clip-path independently from opacity
            clipPath: visible
              ? "circle(150% at 50% 50%)"
              : "circle(0% at 50% 50%)",
            transition: `clip-path ${duration}ms ease-in-out`,
          }}
        />
      )}
    </div>
  )
}
