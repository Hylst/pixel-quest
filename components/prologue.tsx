"use client"

import { useEffect, useRef, useState } from "react"
import { CinematicScene } from "@/components/cinematic/cinematic-scene"
import { CinematicTransition, type TransitionKind } from "@/components/cinematic/cinematic-transition"
import { RichNarration } from "@/components/narration/rich-narration"
import { usePrologueContent } from "@/hooks/use-bookend-content"
import { Button } from "@/components/ui/button"
import { playSound } from "@/lib/sound-effects"
import { ArrowRight, Sparkles } from "lucide-react"

type Act =
  | "bedroom-narration"
  | "bedroom-thoughts"
  | "flashback"
  | "summon-narration"
  | "summon-interaction"

interface PrologueProps {
  onComplete: () => void
}

const ORDER: Act[] = [
  "bedroom-narration",
  "bedroom-thoughts",
  "flashback",
  "summon-narration",
  "summon-interaction",
]

const IMAGE: Record<Act, string> = {
  "bedroom-narration": "/pixel-quest/images/prologue/bedroom.webp",
  "bedroom-thoughts": "/pixel-quest/images/prologue/bedroom.webp",
  flashback: "/pixel-quest/images/prologue/flashback.webp",
  "summon-narration": "/pixel-quest/images/prologue/summon.webp",
  "summon-interaction": "/pixel-quest/images/prologue/summon.webp",
}

const OVERLAY: Record<Act, "warm" | "sepia" | "magic" | "cool" | "dark"> = {
  "bedroom-narration": "warm",
  "bedroom-thoughts": "warm",
  flashback: "sepia",
  "summon-narration": "magic",
  "summon-interaction": "magic",
}

const TRANSITION: Record<Act, TransitionKind> = {
  "bedroom-narration": "fade",
  "bedroom-thoughts": "fade",
  flashback: "dissolve",
  "summon-narration": "pixelate",
  "summon-interaction": "flash",
}

export function Prologue({ onComplete }: PrologueProps) {
  const [act, setAct] = useState<Act>(ORDER[0])
  const [blockReady, setBlockReady] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [pendingAct, setPendingAct] = useState<Act | null>(null)
  const [leverPulled, setLeverPulled] = useState(false)
  const content = usePrologueContent()

  const actIndex = ORDER.indexOf(act)

  const goToAct = (next: Act | null) => {
    setBlockReady(false)
    setTransitioning(true)
    setPendingAct(next)
    playSound("transition")
  }

  const advance = () => {
    const nextIdx = actIndex + 1
    if (nextIdx >= ORDER.length) {
      onComplete()
      return
    }
    goToAct(ORDER[nextIdx])
  }

  const handleMid = () => {
    if (pendingAct) {
      setAct(pendingAct)
      setPendingAct(null)
    }
  }

  const handleEnd = () => {
    setTransitioning(false)
  }

  // Progress bar for the whole prologue
  const progress = ((actIndex + 1) / ORDER.length) * 100

  return (
    <div className="relative min-h-screen bg-black">
      <button
        type="button"
        onClick={onComplete}
        className="absolute top-5 right-5 z-50 rounded-lg border border-white/20 px-3 py-1.5 text-xs uppercase tracking-widest text-white/50 transition-all hover:border-white/40 hover:text-white"
      >
        Passer le prologue
      </button>
      <CinematicScene
        image={IMAGE[act]}
        imageAlt="Prologue"
        overlay={OVERLAY[act]}
        parallax={act !== "summon-interaction"}
      >
        <div className="backdrop-blur-sm bg-black/55 rounded-2xl border border-white/10 p-6 md:p-10 shadow-2xl">
          {/* Chapter chip */}
          <div className="flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-cyan-300 text-xs tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Prologue · {actIndex + 1}/{ORDER.length}
            </span>
            <span className="text-white/50 text-xs uppercase tracking-widest">
              {actLabel(act)}
            </span>
          </div>

          {/* Narration body */}
          <div className="min-h-[260px]">
            <ActBody
              act={act}
              content={content}
              onReady={() => setBlockReady(true)}
              leverPulled={leverPulled}
              onPullLever={() => {
                setLeverPulled(true)
                playSound("unlock")
              }}
            />
          </div>

          {/* Continue button */}
          <div className="mt-8 flex items-center gap-4">
            <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-amber-300 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <Button
              type="button"
              onClick={() => {
                if (act === "summon-interaction" && !leverPulled) return
                advance()
              }}
              disabled={
                !blockReady || (act === "summon-interaction" && !leverPulled)
              }
              className="bg-gradient-to-r from-cyan-500 to-fuchsia-500 hover:from-cyan-400 hover:to-fuchsia-400 text-white font-bold px-6 py-5 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <span className="flex items-center gap-2">
                {act === "summon-interaction"
                  ? leverPulled
                    ? "Se laisser absorber"
                    : "Tirez la manette..."
                  : actIndex === ORDER.length - 1
                  ? "Basculer"
                  : "Continuer"}
                <ArrowRight className="w-4 h-4" />
              </span>
            </Button>
          </div>
        </div>
      </CinematicScene>

      <CinematicTransition
        show={transitioning}
        kind={pendingAct ? TRANSITION[pendingAct] : "fade"}
        duration={pendingAct === "summon-narration" ? 1200 : 800}
        onMid={handleMid}
        onEnd={handleEnd}
      />
    </div>
  )
}

function actLabel(act: Act): string {
  switch (act) {
    case "bedroom-narration":
      return "La chambre"
    case "bedroom-thoughts":
      return "Pensées intérieures"
    case "flashback":
      return "Souvenir d'enfance"
    case "summon-narration":
      return "L'appel de l'écran"
    case "summon-interaction":
      return "La manette"
  }
}

function ActBody({
  act,
  content,
  onReady,
  leverPulled,
  onPullLever,
}: {
  act: Act
  content: ReturnType<typeof usePrologueContent>
  onReady: () => void
  leverPulled: boolean
  onPullLever: () => void
}) {
  const readyRef = useRef(false)
  // Reset ready flag when act changes
  useEffect(() => {
    readyRef.current = false
  }, [act])

  const markReady = () => {
    if (!readyRef.current) {
      readyRef.current = true
      onReady()
    }
  }

  if (act === "bedroom-narration") {
    return (
      <RichNarration
        blocks={content.bedroom.narration.blocks ?? []}
        accentColor="amber"
        onComplete={markReady}
      />
    )
  }
  if (act === "bedroom-thoughts") {
    return (
      <RichNarration
        blocks={content.bedroom.thoughts.blocks ?? []}
        accentColor="purple"
        italic
        onComplete={markReady}
      />
    )
  }
  if (act === "flashback") {
    return (
      <RichNarration
        blocks={content.flashback.blocks ?? []}
        accentColor="amber"
        italic
        onComplete={markReady}
      />
    )
  }
  if (act === "summon-narration") {
    return (
      <RichNarration
        blocks={content.summon.narration.blocks ?? []}
        accentColor="fuchsia"
        onComplete={markReady}
      />
    )
  }
  // summon-interaction
  return (
    <div className="space-y-6">
      <RichNarration
        blocks={content.summon.pull.blocks ?? []}
        accentColor="fuchsia"
        onComplete={markReady}
      />
      <div className="flex justify-center pt-2">
        <button
          type="button"
          onClick={onPullLever}
          disabled={leverPulled}
          className="group relative inline-flex items-center justify-center"
          aria-label="Tirer la manette"
        >
          <span
            className={`absolute inset-0 rounded-full blur-2xl transition-all duration-500 ${
              leverPulled
                ? "bg-fuchsia-400/70 scale-150"
                : "bg-cyan-400/40 scale-100 group-hover:scale-125"
            }`}
          />
          <span
            className={`relative flex items-center justify-center w-28 h-28 rounded-full border-4 ${
              leverPulled ? "border-fuchsia-300" : "border-cyan-300"
            } bg-black/70 font-mono text-xs tracking-widest uppercase text-white transition-transform duration-300 ${
              leverPulled ? "rotate-45 scale-110" : "group-hover:scale-105"
            }`}
          >
            {leverPulled ? "PULLED" : "PULL"}
          </span>
        </button>
      </div>
    </div>
  )
}
