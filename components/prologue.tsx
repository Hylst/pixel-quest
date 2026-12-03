"use client"

import { useEffect, useState } from "react"
import { CinematicScene } from "@/components/cinematic/cinematic-scene"
import { CinematicTransition, type TransitionKind } from "@/components/cinematic/cinematic-transition"
import { RichNarration } from "@/components/narration/rich-narration"
import { usePrologueContent } from "@/hooks/use-bookend-content"
import { Button } from "@/components/ui/button"
import { playSound } from "@/lib/sound-effects"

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

  const progress = ((actIndex + 1) / ORDER.length) * 100
  const canContinue = blockReady && (act !== "summon-interaction" || leverPulled)

  return (
    <div className="relative min-h-screen bg-[#08070c]">
      <button
        type="button"
        onClick={onComplete}
        className="absolute right-4 top-4 z-50 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-white/35 backdrop-blur-sm transition hover:border-amber-200/30 hover:text-amber-100/80 md:right-6 md:top-6"
      >
        Passer le prologue
      </button>

      <CinematicScene
        image={IMAGE[act]}
        imageAlt="Prologue"
        overlay={OVERLAY[act]}
        dust={act !== "summon-interaction"}
      >
        <section
          aria-label={`Prologue, acte ${actIndex + 1} sur ${ORDER.length}`}
          className="relative flex max-h-[calc(100dvh-4rem)] w-full flex-col overflow-hidden rounded-[1.6rem] border border-amber-200/15 bg-[#0a0811]/95 text-left shadow-[0_32px_120px_-36px_rgba(0,0,0,0.95)] md:max-h-[min(86vh,760px)]"
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 md:px-8">
            <span className="border-l-2 border-amber-300/70 pl-3 font-serif text-[11px] uppercase tracking-[0.28em] text-amber-200/90">
              Prologue <span className="text-white/30">·</span> {actIndex + 1}/{ORDER.length}
            </span>
            <span className="truncate text-right text-[10px] uppercase tracking-[0.22em] text-white/40 md:text-xs">
              {actLabel(act)}
            </span>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 md:px-8 md:py-7">
            <ActBody
              key={act}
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

          <div className="shrink-0 border-t border-white/10 bg-[#0a0811]/95 px-5 py-4 md:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-white/35">
                  <span>Mémoire</span>
                  <span>{Math.round(progress)} %</span>
                </div>
                <div className="h-px overflow-hidden bg-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-amber-300/90 via-rose-300/70 to-fuchsia-300/60 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <Button
                type="button"
                onClick={() => {
                  if (act === "summon-interaction" && !leverPulled) return
                  advance()
                }}
                disabled={!canContinue}
                className="group w-full rounded-full border border-amber-200/35 bg-amber-100/10 px-6 py-3.5 font-serif text-sm font-normal tracking-wide text-amber-100 shadow-[0_10px_40px_-18px_rgba(251,191,36,0.55)] transition hover:border-amber-200/60 hover:bg-amber-100/15 disabled:border-white/10 disabled:bg-white/5 disabled:text-white/30 disabled:shadow-none sm:w-auto"
              >
                <span className="flex items-center gap-3">
                  {act === "summon-interaction"
                    ? leverPulled
                      ? "Se laisser absorber"
                      : "Tirez la manette..."
                    : actIndex === ORDER.length - 1
                      ? "Basculer"
                      : "Continuer"}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </Button>
            </div>
          </div>
        </section>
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
  const blocks =
    act === "bedroom-narration"
      ? content.bedroom.narration.blocks
      : act === "bedroom-thoughts"
        ? content.bedroom.thoughts.blocks
        : act === "flashback"
          ? content.flashback.blocks
          : act === "summon-narration"
            ? content.summon.narration.blocks
            : content.summon.pull.blocks

  // Un fichier absent ou vide ne doit jamais bloquer le prologue.
  useEffect(() => {
    if (!content.loading && (!blocks || blocks.length === 0)) onReady()
  }, [content.loading, blocks, onReady])

  if (content.loading) {
    return (
      <div className="flex min-h-[180px] items-center justify-center">
        <p className="font-serif text-sm italic text-white/45">La mémoire se rassemble...</p>
      </div>
    )
  }

  if (!blocks || blocks.length === 0) {
    return (
      <p className="font-serif text-sm italic text-white/50">
        Le texte de cette scène est momentanément indisponible. Vous pouvez continuer.
      </p>
    )
  }

  if (act === "bedroom-narration") {
    return <RichNarration blocks={blocks} accentColor="amber" onComplete={onReady} />
  }
  if (act === "bedroom-thoughts") {
    return <RichNarration blocks={blocks} accentColor="purple" italic onComplete={onReady} />
  }
  if (act === "flashback") {
    return <RichNarration blocks={blocks} accentColor="amber" italic onComplete={onReady} />
  }
  if (act === "summon-narration") {
    return <RichNarration blocks={blocks} accentColor="fuchsia" onComplete={onReady} />
  }

  return (
    <div className="space-y-6">
      <RichNarration blocks={blocks} accentColor="fuchsia" onComplete={onReady} />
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
              leverPulled ? "bg-fuchsia-400/70 scale-150" : "bg-cyan-400/40 scale-100 group-hover:scale-125"
            }`}
          />
          <span
            className={`relative flex h-28 w-28 items-center justify-center rounded-full border-4 bg-black/70 font-mono text-xs uppercase tracking-widest text-white transition-transform duration-300 ${
              leverPulled ? "rotate-45 scale-110 border-fuchsia-300" : "border-cyan-300 group-hover:scale-105"
            }`}
          >
            {leverPulled ? "PULLED" : "PULL"}
          </span>
        </button>
      </div>
    </div>
  )
}
