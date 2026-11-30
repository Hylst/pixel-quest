"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { playSound } from "@/lib/sound-effects"
import { chapters } from "@/lib/chapters-data"

interface GameEndingProps {
  onRestart: () => void
  onMenu: () => void
}

export function GameEnding({ onRestart, onMenu }: GameEndingProps) {
  const [showCredits, setShowCredits] = useState(false)
  const [revealedRewards, setRevealedRewards] = useState<number[]>([])

  useEffect(() => {
    playSound("success")

    // Reveal rewards one by one
    chapters.forEach((_, index) => {
      setTimeout(
        () => {
          setRevealedRewards((prev) => [...prev, index])
          playSound("unlock")
        },
        (index + 1) * 500,
      )
    })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-gray-950 to-cyan-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.03)_2px,transparent_2px),linear-gradient(90deg,rgba(34,211,238,0.03)_2px,transparent_2px)] bg-[size:40px_40px]" />

      <Card className="max-w-2xl w-full p-8 bg-gray-900/90 border-2 border-cyan-400/50 text-center relative z-10">
        <div className="text-6xl mb-6 animate-bounce">🏆</div>

        <h1 className="text-3xl md:text-4xl font-bold text-cyan-400 mb-4">Félicitations !</h1>

        <p className="text-gray-300 mb-6 leading-relaxed">
          Gérard a traversé tous les mondes de ses souvenirs vidéoludiques.
          <br />
          Il peut enfin rentrer chez lui... ou peut-être recommencer ?
        </p>

        {/* Collected items */}
        <div className="mb-8">
          <h3 className="text-lg font-bold text-purple-400 mb-4">Objets collectés :</h3>
          <div className="flex justify-center gap-4 flex-wrap">
            {chapters.map((chapter, index) => (
              <div
                key={index}
                className={`flex flex-col items-center transition-all duration-500 ${
                  revealedRewards.includes(index) ? "opacity-100 scale-100" : "opacity-0 scale-50"
                }`}
              >
                <span className="text-4xl mb-1">{chapter.reward}</span>
                <span className="text-xs text-gray-400">{chapter.rewardName}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-3 gap-4 mb-8 p-4 bg-gray-800/50 rounded-lg">
          <div>
            <p className="text-2xl font-bold text-cyan-400">6</p>
            <p className="text-xs text-gray-400">Mondes explores</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-purple-400">6</p>
            <p className="text-xs text-gray-400">Mini-jeux reussis</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-green-400">100%</p>
            <p className="text-xs text-gray-400">Completion</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 justify-center flex-wrap">
          <Button
            type="button"
            onClick={() => {
              playSound("click")
              onRestart()
            }}
            className="bg-cyan-400 text-gray-900 hover:bg-cyan-300 cursor-pointer"
          >
            Rejouer
          </Button>
          <Button
            type="button"
            onClick={() => {
              playSound("click")
              onMenu()
            }}
            variant="outline"
            className="border-cyan-400 text-cyan-400 hover:bg-cyan-400/20 cursor-pointer"
          >
            Menu principal
          </Button>
          <Button
            type="button"
            onClick={() => setShowCredits(!showCredits)}
            variant="ghost"
            className="text-gray-400 hover:text-cyan-400 cursor-pointer"
          >
            Credits
          </Button>
        </div>

        {/* Credits */}
        {showCredits && (
          <div className="mt-6 p-4 bg-gray-800/50 rounded-lg text-left animate-fade-in">
            <h4 className="text-cyan-400 font-bold mb-2">Credits</h4>
            <p className="text-gray-400 text-sm">
              Inspiré par : Monkey Island, Gobliiins, DOOM, TRON, Lemmings, Prince of Persia
              <br />
              <br />
              Merci d'avoir joué à cette aventure nostalgique !
            </p>
          </div>
        )}

        {/* Easter egg quote */}
        <p className="mt-8 text-gray-500 text-sm italic">
          "Les vrais gamers ne meurent jamais, ils respawn." - Gérard, probablement
        </p>
      </Card>
    </div>
  )
}
