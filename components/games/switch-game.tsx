"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import type { GameType } from "@/lib/chapters-data"
import { playSound } from "@/lib/sound-effects"
import { screenShake, confetti } from "@/lib/visual-effects"

interface SwitchGameProps {
  game: GameType
  onSuccess: () => void
}

const correctSequence = [0, 2, 1, 3]
const switchLabels = ["A", "B", "C", "D"]

export function SwitchGame({ game, onSuccess }: SwitchGameProps) {
  const [switches, setSwitches] = useState([false, false, false, false])
  const [sequence, setSequence] = useState<number[]>([])
  const [isComplete, setIsComplete] = useState(false)
  const [showError, setShowError] = useState(false)
  const [glowPulse, setGlowPulse] = useState(false)

  // Pulsing glow effect
  useEffect(() => {
    const interval = setInterval(() => {
      setGlowPulse((p) => !p)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const toggleSwitch = (index: number) => {
    if (isComplete || switches[index]) return

    playSound("click")
    screenShake("light")
    const newSwitches = [...switches]
    newSwitches[index] = true
    setSwitches(newSwitches)

    const newSequence = [...sequence, index]
    setSequence(newSequence)

    if (newSequence.length === 4) {
      const isCorrect = newSequence.every((val, idx) => val === correctSequence[idx])
      if (isCorrect) {
        playSound("success")
        setIsComplete(true)
        screenShake("medium")
        confetti(80)
        setTimeout(() => {
          onSuccess()
        }, 2000)
      } else {
        playSound("fail")
        setShowError(true)
        screenShake("strong")
        setTimeout(() => {
          setSwitches([false, false, false, false])
          setSequence([])
          setShowError(false)
        }, 1500)
      }
    }
  }

  return (
    <Card className="w-full max-w-3xl p-4 md:p-6 bg-black/95 border-cyan-400/50 relative overflow-hidden">
      {/* TRON grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(0,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.1)_1px,transparent_1px)] bg-[size:30px_30px]" />

      <div className="relative z-10">
        <h4 className="text-xl font-bold text-cyan-400 mb-2 text-center font-mono tracking-wider">
          SYSTEME DE SECURITE TRON
        </h4>
        <p className="text-cyan-300/70 text-center mb-6 text-sm font-mono">
          ACTIVEZ LA SEQUENCE CORRECTE POUR DEVERROUILLER
        </p>

        {/* Switch grid with neon effects */}
        <div className="grid grid-cols-2 gap-6 md:gap-8 mb-6 max-w-md mx-auto">
          {switches.map((isOn, index) => (
            <button
              key={index}
              type="button"
              onClick={() => toggleSwitch(index)}
              disabled={isComplete || isOn}
              className={`aspect-square rounded-lg flex flex-col items-center justify-center gap-2 transition-all cursor-pointer relative overflow-hidden ${
                isOn
                  ? "bg-cyan-400/20 border-4 border-cyan-400"
                  : "bg-gray-900/80 border-4 border-cyan-900 hover:border-cyan-600"
              }`}
              style={{
                boxShadow: isOn
                  ? `0 0 30px rgba(0, 255, 255, 0.8), inset 0 0 30px rgba(0, 255, 255, 0.3)`
                  : glowPulse
                    ? "0 0 10px rgba(0, 255, 255, 0.2)"
                    : "none",
              }}
            >
              {/* Inner glow ring */}
              <div
                className={`absolute inset-4 rounded-full border-2 transition-all ${
                  isOn ? "border-cyan-400 animate-pulse" : "border-cyan-900"
                }`}
              />

              <span className={`text-2xl font-mono font-bold ${isOn ? "text-cyan-300" : "text-cyan-700"}`}>
                {switchLabels[index]}
              </span>
              <div
                className={`w-8 h-8 rounded-full transition-all ${
                  isOn ? "bg-cyan-400 shadow-[0_0_20px_rgba(0,255,255,1)]" : "bg-gray-800 border-2 border-cyan-900"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Sequence display - like TRON identity discs */}
        <div className="flex justify-center gap-3 mb-6">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className={`w-12 h-12 rounded-full flex items-center justify-center font-mono font-bold text-lg transition-all ${
                showError && index < sequence.length
                  ? "bg-red-900/50 border-2 border-red-500 text-red-400"
                  : index < sequence.length
                    ? "bg-cyan-900/50 border-2 border-cyan-400 text-cyan-400 shadow-[0_0_15px_rgba(0,255,255,0.5)]"
                    : "bg-gray-900 border-2 border-cyan-900 text-cyan-900"
              }`}
            >
              {index < sequence.length ? switchLabels[sequence[index]] : "?"}
            </div>
          ))}
        </div>

        {/* Status messages */}
        <div className="text-center font-mono">
          {isComplete && (
            <div className="text-cyan-400 text-lg animate-pulse">
              <span className="text-2xl">✓</span> ACCÈS AUTORISÉ - PORTAIL OUVERT
            </div>
          )}
          {showError && (
            <div className="text-red-400 text-lg">
              <span className="text-2xl">✗</span> SÉQUENCE INCORRECTE - RÉINITIALISATION
            </div>
          )}
          {!isComplete && !showError && (
            <p className="text-cyan-600 text-sm">Indice: Le premier vient avant C, B est troisième...</p>
          )}
        </div>
      </div>
    </Card>
  )
}
