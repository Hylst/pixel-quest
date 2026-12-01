"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Lightbulb } from "lucide-react"
import type { ChapterData } from "@/lib/types"
import { MiniGame } from "@/components/mini-game"
import { playSound } from "@/lib/sound-effects"
import { HintsPanel } from "@/components/hints-panel"
import { ChapterStory } from "@/components/chapter/chapter-story"
import { ChapterThoughts } from "@/components/chapter/chapter-thoughts"
import { ChapterChoices } from "@/components/chapter/chapter-choices"
import { ChapterSuccess } from "@/components/chapter/chapter-success"

interface ChapterProps {
  chapter: ChapterData
  chapterIndex: number
  totalChapters: number
  onComplete: (chapterIndex: number) => void
  onBack: () => void
}

export function Chapter({ chapter, chapterIndex, totalChapters, onComplete, onBack }: ChapterProps) {
  const [step, setStep] = useState<"story" | "thoughts" | "choice" | "game" | "success">("story")
  const [showHints, setShowHints] = useState(false)

  const handleGameSuccess = () => {
    playSound("success")
    setStep("success")
  }

  const handleBack = () => {
    playSound("click")
    // Quitter l'ecran de reussite par le menu doit valider le chapitre,
    // sinon la recompense et le succes seraient perdus.
    if (step === "success") {
      onComplete(chapterIndex)
      return
    }
    onBack()
  }

  const chapterThemes = [
    "from-amber-950 via-yellow-950 to-amber-950", // Monkey Island - tropical
    "from-purple-950 via-fuchsia-950 to-purple-950", // Gobliiins - grotesque
    "from-red-950 via-gray-950 to-red-950", // DOOM - infernal
    "from-cyan-950 via-blue-950 to-cyan-950", // TRON - digital
    "from-green-950 via-lime-950 to-green-950", // Lemmings - nature
    "from-orange-950 via-amber-950 to-orange-950", // Prince of Persia - palace
  ]

  const bgTheme = chapterThemes[chapterIndex] || chapterThemes[0]

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgTheme} relative`}>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.03)_2px,transparent_2px),linear-gradient(90deg,rgba(34,211,238,0.03)_2px,transparent_2px)] bg-[size:40px_40px]" />

      <Button
        type="button"
        variant="ghost"
        onClick={handleBack}
        className="absolute top-4 left-4 text-gray-300 hover:text-cyan-400 z-10 transition-all hover:scale-110 border border-cyan-400/30 hover:border-cyan-400 cursor-pointer"
      >
        <ArrowLeft className="w-5 h-5 mr-2" />
        Menu
      </Button>

      {(step === "choice" || step === "game") && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            playSound("click")
            setShowHints(true)
          }}
          className="absolute top-4 right-4 text-gray-300 hover:text-cyan-400 z-10 transition-all hover:scale-110 border border-cyan-400/30 hover:border-cyan-400 cursor-pointer"
        >
          <Lightbulb className="w-5 h-5 mr-2" />
          Indices
        </Button>
      )}

      {step === "story" && (
        <ChapterStory key={`story-${chapterIndex}`} chapter={chapter} chapterIndex={chapterIndex} onContinue={() => setStep("thoughts")} />
      )}

      {step === "thoughts" && (
        <ChapterThoughts key={`thoughts-${chapterIndex}`} chapter={chapter} chapterIndex={chapterIndex} onContinue={() => setStep("choice")} />
      )}

      {step === "choice" && <ChapterChoices chapter={chapter} onChoice={() => setStep("game")} />}

      {step === "game" && (
        <div className="relative z-10">
          <MiniGame game={chapter.game} onSuccess={handleGameSuccess} />
        </div>
      )}

      {step === "success" && (
        <ChapterSuccess
          chapter={chapter}
          chapterIndex={chapterIndex}
          totalChapters={totalChapters}
          onContinue={() => onComplete(chapterIndex)}
        />
      )}

      {showHints && <HintsPanel chapterIndex={chapterIndex} onClose={() => setShowHints(false)} />}
    </div>
  )
}
