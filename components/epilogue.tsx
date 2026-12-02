"use client"

import { useEffect, useRef, useState } from "react"
import { CinematicScene } from "@/components/cinematic/cinematic-scene"
import { CinematicTransition, type TransitionKind } from "@/components/cinematic/cinematic-transition"
import { RichNarration } from "@/components/narration/rich-narration"
import { useEpilogueContent } from "@/hooks/use-bookend-content"
import { Button } from "@/components/ui/button"
import { playSound } from "@/lib/sound-effects"
import { chapters } from "@/lib/chapters-data"
import type { GameStats, Achievement } from "@/lib/types"
import { ArrowRight, Home, RotateCcw, Sparkles } from "lucide-react"

type Act =
  | "ejection"
  | "return"
  | "objects"
  | "reflection-thoughts"
  | "reflection-narration"
  | "credits"

interface EpilogueProps {
  onRestart: () => void
  onMenu: () => void
  stats?: GameStats
  inventory?: string[]
  achievements?: Achievement[]
}

/**
 * Formate une duree de jeu en libelle court lisible (ex. "1h 04m").
 * `useGameProgress` incremente `playTime` d'une unite par minute : l'unite
 * d'entree est donc la MINUTE, pas la seconde.
 */
function formatPlayTime(totalMinutes: number): string {
  const safe = Math.max(0, Math.floor(totalMinutes || 0))
  if (safe < 1) return "< 1m"
  const hours = Math.floor(safe / 60)
  const minutes = safe % 60
  if (hours === 0) return `${minutes}m`
  return `${hours}h ${String(minutes).padStart(2, "0")}m`
}

const ORDER: Act[] = [
  "ejection",
  "return",
  "objects",
  "reflection-thoughts",
  "reflection-narration",
  "credits",
]

const IMAGE: Record<Act, string> = {
  ejection: "/pixel-quest/images/prologue/summon.webp",
  return: "/pixel-quest/images/epilogue/return.webp",
  objects: "/pixel-quest/images/epilogue/return.webp",
  "reflection-thoughts": "/pixel-quest/images/epilogue/reflection.webp",
  "reflection-narration": "/pixel-quest/images/epilogue/reflection.webp",
  credits: "/pixel-quest/images/epilogue/credits.webp",
}

const OVERLAY: Record<Act, "warm" | "sepia" | "magic" | "cool" | "dark"> = {
  ejection: "magic",
  return: "warm",
  objects: "warm",
  "reflection-thoughts": "cool",
  "reflection-narration": "cool",
  credits: "warm",
}

const TRANSITION: Record<Act, TransitionKind> = {
  ejection: "flash",
  return: "dissolve",
  objects: "fade",
  "reflection-thoughts": "fade",
  "reflection-narration": "fade",
  credits: "iris",
}

export function Epilogue({ onRestart, onMenu, stats, inventory, achievements }: EpilogueProps) {
  const [act, setAct] = useState<Act>(ORDER[0])
  const [ready, setReady] = useState(false)
  const [transitioning, setTransitioning] = useState(false)
  const [pendingAct, setPendingAct] = useState<Act | null>(null)
  const [revealedObjects, setRevealedObjects] = useState<number[]>([])
  const content = useEpilogueContent()
  const actIndex = ORDER.indexOf(act)

  // Staggered reveal of inventory items on the objects act
  useEffect(() => {
    if (act !== "objects") return
    setRevealedObjects([])
    chapters.forEach((_, i) => {
      setTimeout(() => {
        setRevealedObjects((prev) => [...prev, i])
        playSound("unlock")
      }, 400 + i * 350)
    })
  }, [act])

  const goTo = (next: Act | null) => {
    setReady(false)
    setTransitioning(true)
    setPendingAct(next)
    playSound("transition")
  }

  const advance = () => {
    const nextIdx = actIndex + 1
    if (nextIdx >= ORDER.length) return
    goTo(ORDER[nextIdx])
  }

  const handleMid = () => {
    if (pendingAct) {
      setAct(pendingAct)
      setPendingAct(null)
    }
  }

  const progress = ((actIndex + 1) / ORDER.length) * 100

  return (
    <div className="relative min-h-screen bg-black">
      {act !== "credits" && (
        <button
          type="button"
          onClick={onMenu}
          className="absolute top-5 right-5 z-50 rounded-lg border border-white/20 px-3 py-1.5 text-xs uppercase tracking-widest text-white/50 transition-all hover:border-white/40 hover:text-white"
        >
          Passer l&apos;épilogue
        </button>
      )}
      <CinematicScene
        image={IMAGE[act]}
        imageAlt="Épilogue"
        overlay={OVERLAY[act]}
        parallax={act !== "credits"}
      >
        <div className="backdrop-blur-sm bg-black/60 rounded-2xl border border-white/10 p-6 md:p-10 shadow-2xl">
          {/* Chip */}
          <div className="flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-200 text-xs tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Épilogue · {actIndex + 1}/{ORDER.length}
            </span>
            <span className="text-white/50 text-xs uppercase tracking-widest">
              {actLabel(act)}
            </span>
          </div>

          <div className="min-h-[260px]">
            <ActBody
              key={act}
              act={act}
              content={content}
              onReady={() => setReady(true)}
              revealedObjects={revealedObjects}
              onRestart={onRestart}
              onMenu={onMenu}
              stats={stats}
              inventory={inventory}
              achievements={achievements}
            />
          </div>

          {/* Navigation bar (hidden on credits which uses its own buttons) */}
          {act !== "credits" && (
            <div className="mt-8 flex items-center gap-4">
              <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-rose-400 to-cyan-300 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <Button
                type="button"
                onClick={advance}
                disabled={!ready}
                className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-white font-bold px-6 py-5 disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-2">
                  Continuer
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Button>
            </div>
          )}
        </div>
      </CinematicScene>

      <CinematicTransition
        show={transitioning}
        kind={pendingAct ? TRANSITION[pendingAct] : "fade"}
        duration={pendingAct === "credits" ? 1200 : 800}
        onMid={handleMid}
        onEnd={() => setTransitioning(false)}
      />
    </div>
  )
}

function actLabel(act: Act): string {
  switch (act) {
    case "ejection":
      return "L'éjection"
    case "return":
      return "Le retour"
    case "objects":
      return "Les reliques"
    case "reflection-thoughts":
      return "Pensées silencieuses"
    case "reflection-narration":
      return "Le plateau de lumière"
    case "credits":
      return "Credits"
  }
}

function ActBody({
  act,
  content,
  onReady,
  revealedObjects,
  onRestart,
  onMenu,
  stats,
  inventory,
  achievements,
}: {
  act: Act
  content: ReturnType<typeof useEpilogueContent>
  onReady: () => void
  revealedObjects: number[]
  onRestart: () => void
  onMenu: () => void
  stats?: GameStats
  inventory?: string[]
  achievements?: Achievement[]
}) {
  const readyRef = useRef(false)
  useEffect(() => {
    readyRef.current = false
  }, [act])

  const markReady = () => {
    if (!readyRef.current) {
      readyRef.current = true
      onReady()
    }
  }

  if (act === "ejection") {
    return (
      <RichNarration
        blocks={content.ret.ejection.blocks ?? []}
        accentColor="fuchsia"
        onComplete={markReady}
      />
    )
  }
  if (act === "return") {
    return (
      <RichNarration
        blocks={content.ret.narration.blocks ?? []}
        accentColor="amber"
        onComplete={markReady}
      />
    )
  }
  if (act === "objects") {
    return (
      <div className="space-y-6">
        <RichNarration
          blocks={content.ret.objects.blocks ?? []}
          accentColor="amber"
          onComplete={markReady}
          revealInterval={650}
        />
        <div className="pt-4">
          <h3 className="text-amber-200/80 text-xs uppercase tracking-widest mb-4 text-center">
            Les six reliques
          </h3>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {chapters.map((chapter, i) => {
              const visible = revealedObjects.includes(i)
              // Une relique n'est "acquise" que si elle figure dans l'inventaire reel.
              // Sans inventaire fourni, on considere tout acquis (retro-compatibilite).
              const owned = inventory ? inventory.includes(chapter.reward) : true
              return (
                <div
                  key={i}
                  className={`relative flex flex-col items-center p-3 rounded-lg border transition-all duration-500 ${
                    visible
                      ? owned
                        ? "opacity-100 scale-100 border-amber-400/60 bg-amber-400/5"
                        : "opacity-60 scale-100 border-white/10 bg-white/5"
                      : "opacity-0 scale-75 border-transparent"
                  }`}
                  style={{ transitionDelay: `${i * 60}ms` }}
                >
                  <span
                    className={`text-3xl md:text-4xl mb-1 ${owned ? "" : "grayscale opacity-50"}`}
                    aria-hidden="true"
                  >
                    {chapter.reward}
                  </span>
                  <span
                    className={`text-[10px] md:text-xs text-center leading-tight ${
                      owned ? "text-white/70" : "text-white/40 line-through"
                    }`}
                  >
                    {chapter.rewardName}
                  </span>
                  <span className="sr-only">
                    {owned ? "Relique obtenue" : "Relique non obtenue"}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }
  if (act === "reflection-thoughts") {
    return (
      <RichNarration
        blocks={content.reflection.thoughts.blocks ?? []}
        accentColor="cyan"
        italic
        onComplete={markReady}
      />
    )
  }
  if (act === "reflection-narration") {
    return (
      <RichNarration
        blocks={content.reflection.narration.blocks ?? []}
        accentColor="cyan"
        onComplete={markReady}
      />
    )
  }
  // credits, statistiques reelles derivees de la progression sauvegardee
  const relicsOwned = inventory
    ? chapters.filter((c) => inventory.includes(c.reward)).length
    : chapters.length
  const totalAchievements = achievements?.length ?? 0
  const unlockedAchievements = achievements?.filter((a) => a.unlocked).length ?? 0

  return (
    <div className="space-y-8">
      <RichNarration
        blocks={content.credits.finalCard.blocks ?? []}
        accentColor="amber"
        onComplete={markReady}
        revealInterval={700}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-black/30 rounded-lg border border-white/10">
        <div className="text-center">
          <p className="text-3xl font-bold text-cyan-300">
            {stats ? stats.chaptersCompleted : chapters.length}
            <span className="text-base text-white/40">
              /{stats?.totalChapters || chapters.length}
            </span>
          </p>
          <p className="text-xs text-white/60 uppercase tracking-widest">Mondes</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-amber-300">{relicsOwned}</p>
          <p className="text-xs text-white/60 uppercase tracking-widest">Reliques</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-emerald-300">
            {totalAchievements > 0 ? unlockedAchievements : "-"}
            {totalAchievements > 0 && (
              <span className="text-base text-white/40">/{totalAchievements}</span>
            )}
          </p>
          <p className="text-xs text-white/60 uppercase tracking-widest">Succès</p>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold text-rose-300">{formatPlayTime(stats?.playTime ?? 0)}</p>
          <p className="text-xs text-white/60 uppercase tracking-widest">Voyage</p>
        </div>
      </div>

      {/* Carte auteur */}
      <div className="rounded-lg border border-amber-400/20 bg-gradient-to-br from-amber-400/5 to-transparent p-5 text-center">
        <p className="text-[10px] uppercase tracking-[0.2em] text-amber-200/70 mb-2">
          Écrit et développé par
        </p>
        <p className="text-xl font-bold text-amber-100">Geoffroy Streit (Hylst)</p>
        <p className="text-xs text-white/50 mt-2 leading-relaxed max-w-md mx-auto">
          Adaptateur de littérature, de jeux de rôle et de code. Cette aventure est libre,
          gratuite, et fut écrite pour le seul plaisir de raconter.
        </p>
        <p className="text-xs text-amber-200/60 mt-3 leading-relaxed max-w-md mx-auto">
          Avec l&apos;assistance d&apos;une IA. Graphismes générés par IA.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button
          type="button"
          onClick={() => {
            playSound("click")
            onRestart()
          }}
          className="bg-amber-400 text-gray-900 hover:bg-amber-300 font-bold"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Rejouer
        </Button>
        <Button
          type="button"
          onClick={() => {
            playSound("click")
            onMenu()
          }}
          variant="outline"
          className="border-cyan-400 text-cyan-300 hover:bg-cyan-400/10"
        >
          <Home className="w-4 h-4 mr-2" />
          Menu principal
        </Button>
      </div>

      <p className="text-center text-white/40 text-xs italic pt-4">
        « Les vrais joueurs ne meurent jamais, ils réapparaissent. »
      </p>
    </div>
  )
}
