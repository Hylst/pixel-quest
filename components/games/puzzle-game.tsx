"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import type { GameType } from "@/lib/chapters-data"
import { playSound } from "@/lib/sound-effects"
import { screenShake, createFloatingText, confetti } from "@/lib/visual-effects"
import { ParticleSystem } from "@/components/particle-system"

interface PuzzleGameProps {
  game: GameType
  onSuccess: () => void
}

const items = [
  { emoji: "🗝️", name: "Clé tordue", hint: "Elle ouvre... quelque chose" },
  { emoji: "🍺", name: "Chope vide", hint: "Parfaite pour boire... ou autre chose" },
  { emoji: "🪙", name: "Pièce trouée", hint: "Elle ne vaut rien mais elle brille" },
  { emoji: "🐟", name: "Poisson mort", hint: "Il sent mauvais. Très mauvais." },
  { emoji: "🧦", name: "Chaussette", hint: "Une seule. Orpheline." },
  { emoji: "🍄", name: "Champignon", hint: "Ne pas manger. Sérieusement." },
]

// Absurd correct order: Key unlocks fish, fish goes in sock, sock on mushroom, mushroom in mug, mug needs coin
const correctOrder = [0, 3, 4, 5, 1, 2] // Cle, Poisson, Chaussette, Champignon, Chope, Piece
const explanations = [
  "La clé... ouvre le poisson ? Bien sûr que oui.",
  "Le poisson va dans la chaussette. Logique imparable.",
  "La chaussette sur le champignon. Ça absorbe l'humidité, non ?",
  "Le champignon dans la chope. Pour le goût.",
  "Et la pièce pour payer tout ça. Voilà !",
]

export function PuzzleGame({ game, onSuccess }: PuzzleGameProps) {
  const [selected, setSelected] = useState<number[]>([])
  const [isComplete, setIsComplete] = useState(false)
  const [showError, setShowError] = useState(false)
  const [currentExplanation, setCurrentExplanation] = useState<string | null>(null)
  const [showParticles, setShowParticles] = useState(false)
  const [particlePos, setParticlePos] = useState({ x: 0, y: 0 })
  const [draggedItem, setDraggedItem] = useState<number | null>(null)

  const handleSelect = (index: number, event: React.MouseEvent) => {
    if (selected.includes(index) || isComplete) return

    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2

    playSound("click")
    const newSelected = [...selected, index]
    setSelected(newSelected)

    // Visual feedback
    setParticlePos({ x, y })
    setShowParticles(true)
    createFloatingText(items[index].name, x, y, "#e879f9")

    // Show absurd explanation for each correct step
    const stepIndex = newSelected.length - 1
    if (newSelected[stepIndex] === correctOrder[stepIndex] && stepIndex < explanations.length) {
      setCurrentExplanation(explanations[stepIndex])
      screenShake("light")
    } else {
      setCurrentExplanation(null)
    }

    if (newSelected.length === 6) {
      const isCorrect = newSelected.every((val, idx) => val === correctOrder[idx])
      if (isCorrect) {
        playSound("success")
        setIsComplete(true)
        confetti(60)
        screenShake("medium")
        setTimeout(() => {
          onSuccess()
        }, 2000)
      } else {
        playSound("fail")
        setShowError(true)
        screenShake("strong")
        setTimeout(() => {
          setSelected([])
          setShowError(false)
          setCurrentExplanation(null)
        }, 1500)
      }
    }
  }

  return (
    <>
      {showParticles && (
        <ParticleSystem
          type="magic"
          count={8}
          x={particlePos.x}
          y={particlePos.y}
          onComplete={() => setShowParticles(false)}
        />
      )}
      
      <Card className="w-full max-w-3xl p-4 md:p-6 bg-gray-800/90 border-fuchsia-400/50">
      <h4 className="text-xl font-bold text-fuchsia-400 mb-2 text-center">L'énigme des Gobelins</h4>
      <p className="text-gray-400 text-center mb-2 text-sm">Associez les objets dans le bon ordre.</p>
      <p className="text-fuchsia-300 text-center mb-6 text-xs italic">La logique gobeline est... spéciale.</p>

      {/* Items grid */}
      <div className="grid grid-cols-3 gap-3 md:gap-4 mb-6">
        {items.map((item, index) => (
          <button
            key={index}
            type="button"
            onClick={(e) => handleSelect(index, e)}
            onMouseEnter={() => !selected.includes(index) && playSound("click")}
            disabled={selected.includes(index) || isComplete}
            className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-1 transition-all cursor-pointer border-2 p-2 ${
              selected.includes(index)
                ? "bg-fuchsia-400/30 border-fuchsia-400 opacity-50 scale-95"
                : "bg-gray-700 border-gray-600 hover:border-fuchsia-400 hover:bg-gray-600 hover:scale-105 hover:shadow-[0_0_20px_rgba(232,121,249,0.5)]"
            } ${draggedItem === index ? "scale-110 rotate-6" : ""}`}
          >
            <span className="text-4xl md:text-5xl transition-transform hover:scale-110">{item.emoji}</span>
            <span className="text-xs text-gray-300 text-center">{item.name}</span>
          </button>
        ))}
      </div>

      {/* Sequence display */}
      <div className="flex gap-2 justify-center mb-4 flex-wrap">
        {[...Array(6)].map((_, index) => (
          <div
            key={index}
            className={`w-12 h-12 md:w-14 md:h-14 rounded-lg border-2 flex items-center justify-center text-2xl md:text-3xl transition-all ${
              showError && index < selected.length
                ? "border-red-500 bg-red-500/20 animate-shake"
                : index < selected.length
                  ? "border-fuchsia-400 bg-fuchsia-400/20"
                  : "border-gray-600 bg-gray-800"
            }`}
          >
            {index < selected.length && items[selected[index]].emoji}
          </div>
        ))}
      </div>

      {/* Explanation box */}
      <div className="p-3 bg-gray-900 rounded-lg border border-fuchsia-400/30 min-h-[60px] mb-4">
        {currentExplanation ? (
          <p className="text-fuchsia-300 text-center text-sm animate-fade-in italic">"{currentExplanation}"</p>
        ) : (
          <p className="text-gray-500 text-center text-sm italic">
            {selected.length === 0 ? "Commencez par ce qui ouvre les choses..." : "Hmm... ça semble correct ?"}
          </p>
        )}
      </div>

      {isComplete && (
        <p className="text-center text-green-400 text-lg font-bold animate-pulse">
          Parfait ! Meme les gobelins sont impressionnes !
        </p>
      )}
      {showError && (
        <p className="text-center text-red-400 text-lg font-bold">
          Non non non ! La logique gobeline ne fonctionne pas comme ca !
        </p>
      )}
    </Card>
    </>
  )
}
