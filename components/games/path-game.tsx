"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { GameType } from "@/lib/chapters-data"
import { playSound } from "@/lib/sound-effects"
import { screenShake, confetti } from "@/lib/visual-effects"

interface PathGameProps {
  game: GameType
  onSuccess: () => void
}

const paths = [
  { label: "Gauche", icon: "⬅️", correct: false, danger: "Precipice !", deathEmoji: "💀" },
  { label: "Milieu", icon: "⬆️", correct: true, danger: "", deathEmoji: "" },
  { label: "Droite", icon: "➡️", correct: false, danger: "Piege a pics !", deathEmoji: "🪦" },
]

export function PathGame({ game, onSuccess }: PathGameProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [lemmingsPositions, setLemmingsPositions] = useState<number[]>([0, -20, -40, -60, -80])
  const [lemmingsSaved, setLemmingsSaved] = useState(0)

  // Animate lemmings marching
  useEffect(() => {
    if (showResult) return

    const interval = setInterval(() => {
      setLemmingsPositions((prev) => prev.map((pos) => (pos >= 100 ? -20 : pos + 2)))
    }, 100)

    return () => clearInterval(interval)
  }, [showResult])

  // Animate lemmings going through chosen path
  useEffect(() => {
    if (!showResult || selected === null) return

    if (paths[selected].correct) {
      // Success animation - count saved lemmings
      const interval = setInterval(() => {
        setLemmingsSaved((prev) => {
          if (prev >= 5) {
            clearInterval(interval)
            confetti(60)
            setTimeout(() => onSuccess(), 500)
            return 5
          }
          playSound("click")
          return prev + 1
        })
      }, 300)
      return () => clearInterval(interval)
    }
  }, [showResult, selected, onSuccess])

  const handleSelect = (index: number) => {
    if (selected !== null) return

    setSelected(index)
    setShowResult(true)

    if (paths[index].correct) {
      playSound("success")
      screenShake("light")
    } else {
      playSound("fail")
      screenShake("strong")
      setTimeout(() => {
        setSelected(null)
        setShowResult(false)
        setLemmingsSaved(0)
      }, 2000)
    }
  }

  return (
    <Card className="w-full max-w-3xl p-4 md:p-6 bg-gradient-to-b from-sky-900 to-green-900 border-green-400/50">
      <h4 className="text-xl font-bold text-green-400 mb-2 text-center">Sauvez les Lemmings !</h4>
      <p className="text-green-300/70 text-center mb-4 text-sm">
        Ces petites créatures marchent sans réfléchir. Guidez-les vers la sortie !
      </p>

      {/* Lemmings animation area */}
      <div className="relative h-24 bg-gradient-to-r from-green-800 via-green-700 to-green-800 rounded-lg mb-6 overflow-hidden border-2 border-green-600">
        {/* Ground */}
        <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-amber-800 to-amber-700" />

        {/* Lemmings marching */}
        {lemmingsPositions.map((pos, index) => (
          <div key={index} className="absolute bottom-6 transition-none text-2xl" style={{ left: `${pos}%` }}>
            🐹
          </div>
        ))}

        {/* Counter */}
        <div className="absolute top-2 right-2 bg-black/50 px-3 py-1 rounded text-green-400 text-sm font-mono">
          Lemmings: 5
        </div>
      </div>

      {/* Path choices */}
      <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
        {paths.map((path, index) => (
          <div key={index} className="flex flex-col items-center gap-2">
            {/* Path preview */}
            <div
              className={`w-full h-20 rounded-lg flex items-center justify-center transition-all ${
                selected === index
                  ? path.correct
                    ? "bg-green-500/30 border-2 border-green-400"
                    : "bg-red-500/30 border-2 border-red-400"
                  : "bg-gray-800/50 border-2 border-gray-600"
              }`}
            >
              {selected === index && !path.correct && (
                <span className="text-4xl animate-bounce">{path.deathEmoji}</span>
              )}
              {selected === index && path.correct && <span className="text-4xl animate-bounce">🏠</span>}
              {selected !== index && <span className="text-3xl opacity-50">❓</span>}
            </div>

            <Button
              type="button"
              onClick={() => handleSelect(index)}
              disabled={selected !== null}
              className={`w-full h-16 text-lg flex flex-col items-center justify-center gap-1 cursor-pointer transition-all ${
                selected === index
                  ? path.correct
                    ? "bg-green-500 hover:bg-green-500 text-white"
                    : "bg-red-500 hover:bg-red-500 text-white"
                  : "bg-gray-700 text-gray-300 hover:bg-green-600 hover:text-white"
              } border-2 ${selected === index ? (path.correct ? "border-green-400" : "border-red-400") : "border-gray-600"}`}
            >
              <span className="text-2xl">{path.icon}</span>
              <span className="text-xs">{path.label}</span>
            </Button>
          </div>
        ))}
      </div>

      {/* Saved counter */}
      {showResult && selected !== null && paths[selected].correct && (
        <div className="text-center mb-4">
          <div className="flex justify-center gap-2 mb-2">
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className={`text-3xl transition-all ${i < lemmingsSaved ? "opacity-100 scale-110" : "opacity-30"}`}
              >
                🐹
              </span>
            ))}
          </div>
          <p className="text-green-400 font-bold">Sauvés: {lemmingsSaved} / 5</p>
        </div>
      )}

      {/* Result message */}
      {showResult && selected !== null && (
        <p className={`text-center text-lg font-bold ${paths[selected].correct ? "text-green-400" : "text-red-400"}`}>
          {paths[selected].correct
            ? lemmingsSaved >= 5
              ? "Tous les lemmings sont sauvés ! Vous êtes un héros !"
              : "Ils arrivent..."
            : `${paths[selected].danger} Les lemmings sont tombés... Réessayez !`}
        </p>
      )}
    </Card>
  )
}
