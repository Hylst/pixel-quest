"use client"

import { useEffect, useState } from "react"
import { playSound } from "@/lib/sound-effects"

interface ChapterTransitionProps {
  chapterIndex: number
  onComplete: () => void
}

const transitionMessages = [
  { text: "Bienvenue sur l'île...", subtext: "Les aventures point-and-click commencent ici" },
  { text: "Entrée dans le monde des Gobelins...", subtext: "Abandonnez toute logique" },
  { text: "Chargement du niveau...", subtext: "Préparez-vous à l'enfer" },
  { text: "Connexion au système...", subtext: "Bienvenue dans la grille" },
  { text: "Les lemmings arrivent...", subtext: "Ils comptent sur vous" },
  { text: "Entrée dans le palais...", subtext: "Précision requise" },
]

const chapterColors = [
  "from-amber-600 to-yellow-500", // Monkey Island
  "from-fuchsia-600 to-purple-500", // Gobliiins
  "from-red-600 to-orange-500", // DOOM
  "from-cyan-500 to-blue-400", // TRON
  "from-green-500 to-lime-400", // Lemmings
  "from-orange-500 to-amber-400", // Prince of Persia
]

export function ChapterTransition({ chapterIndex, onComplete }: ChapterTransitionProps) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    playSound("transition")

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          setTimeout(onComplete, 300)
          return 100
        }
        return p + 4
      })
    }, 50)

    return () => clearInterval(interval)
  }, [onComplete])

  const message = transitionMessages[chapterIndex] || transitionMessages[0]
  const colorGradient = chapterColors[chapterIndex] || chapterColors[0]

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
      {/* Animated background grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] animate-pulse" />

      {/* Chapter number */}
      <div
        className={`text-8xl font-bold bg-gradient-to-r ${colorGradient} bg-clip-text text-transparent mb-8 animate-pulse`}
      >
        {chapterIndex + 1}
      </div>

      {/* Loading text */}
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 text-center">{message.text}</h2>
      <p className="text-gray-400 text-sm mb-8">{message.subtext}</p>

      {/* Progress bar */}
      <div className="w-64 h-2 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${colorGradient} transition-all duration-100`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-gray-500 mt-4 text-sm font-mono">{progress}%</p>
    </div>
  )
}
