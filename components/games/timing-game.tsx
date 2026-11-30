"use client"

import { useState, useEffect, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { GameType } from "@/lib/chapters-data"
import { playSound } from "@/lib/sound-effects"
import { screenShake, confetti, slowMotion } from "@/lib/visual-effects"

interface TimingGameProps {
  game: GameType
  onSuccess: () => void
}

export function TimingGame({ game, onSuccess }: TimingGameProps) {
  const [position, setPosition] = useState(0)
  const [direction, setDirection] = useState(1)
  const [attempts, setAttempts] = useState(0)
  const [result, setResult] = useState<"success" | "fail" | null>(null)
  const [isRunning, setIsRunning] = useState(true)
  const [currentJump, setCurrentJump] = useState(1)
  const [jumpAnimation, setJumpAnimation] = useState(false)
  const totalJumps = 3

  const updatePosition = useCallback(() => {
    setPosition((pos) => {
      let newDir = direction
      let newPos = pos + direction * 2

      if (newPos >= 100) {
        newDir = -1
        newPos = 100
      } else if (newPos <= 0) {
        newDir = 1
        newPos = 0
      }

      if (newDir !== direction) {
        setDirection(newDir)
      }

      return newPos
    })
  }, [direction])

  useEffect(() => {
    if (!isRunning || result === "success") return

    const interval = setInterval(updatePosition, 20)
    return () => clearInterval(interval)
  }, [isRunning, result, updatePosition])

  const handleClick = () => {
    if (result === "success") return

    setAttempts((a) => a + 1)
    setIsRunning(false)

    // Success zone is 40-60%
    if (position > 40 && position < 60) {
      playSound("success")
      setJumpAnimation(true)
      screenShake("light")
      slowMotion(500)

      setTimeout(() => {
        setJumpAnimation(false)
        if (currentJump >= totalJumps) {
          setResult("success")
          confetti(100)
          screenShake("medium")
          setTimeout(() => {
            onSuccess()
          }, 1500)
        } else {
          setCurrentJump((j) => j + 1)
          setIsRunning(true)
          setPosition(0)
          setDirection(1)
        }
      }, 800)
    } else {
      playSound("fail")
      setResult("fail")
      screenShake("strong")
      setTimeout(() => {
        setResult(null)
        setIsRunning(true)
        setCurrentJump(1)
      }, 1500)
    }
  }

  return (
    <Card className="w-full max-w-3xl p-4 md:p-6 bg-gradient-to-b from-amber-950 to-orange-950 border-orange-400/50">
      <h4 className="text-xl font-bold text-orange-400 mb-2 text-center">Le Saut du Prince</h4>
      <p className="text-orange-300/70 text-center mb-2 text-sm">Traversez les pièges du palais avec précision !</p>

      {/* Jump progress */}
      <div className="flex justify-center gap-2 mb-4">
        {[...Array(totalJumps)].map((_, i) => (
          <div
            key={i}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              i < currentJump - 1
                ? "bg-green-500 text-white"
                : i === currentJump - 1
                  ? "bg-orange-500 text-white animate-pulse"
                  : "bg-gray-700 text-gray-500"
            }`}
          >
            {i < currentJump - 1 ? "✓" : i + 1}
          </div>
        ))}
      </div>

      {/* Palace scene */}
      <div className="relative h-48 bg-gradient-to-b from-amber-900 to-amber-800 rounded-lg mb-4 overflow-hidden border-4 border-amber-700">
        {/* Stone wall pattern */}
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(0deg,rgba(0,0,0,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.3)_1px,transparent_1px)] bg-[size:20px_20px]" />

        {/* Platforms */}
        <div className="absolute bottom-0 left-0 w-1/4 h-16 bg-gradient-to-t from-stone-700 to-stone-600 border-t-4 border-stone-500" />
        <div className="absolute bottom-0 right-0 w-1/4 h-16 bg-gradient-to-t from-stone-700 to-stone-600 border-t-4 border-stone-500" />

        {/* Spikes trap in middle */}
        <div className="absolute bottom-0 left-1/4 right-1/4 h-12 flex items-end justify-center">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="w-4 h-8 bg-gradient-to-t from-gray-600 to-gray-400 mx-0.5 clip-triangle" />
          ))}
        </div>

        {/* Character */}
        <div
          className={`absolute bottom-16 left-4 text-4xl transition-all ${jumpAnimation ? "animate-jump" : ""}`}
          style={{
            transform: jumpAnimation ? "translateY(-60px) translateX(100px)" : "translateY(0)",
          }}
        >
          🏃
        </div>

        {/* Safe landing zone indicator */}
        {currentJump <= totalJumps && <div className="absolute bottom-16 right-4 text-4xl opacity-50">🎯</div>}
      </div>

      {/* Timing bar - Persian style */}
      <div className="relative h-12 bg-amber-950 rounded-lg mb-4 overflow-hidden border-2 border-orange-600">
        {/* Danger zones */}
        <div className="absolute top-0 bottom-0 left-0 right-[60%] bg-red-900/50" />
        <div className="absolute top-0 bottom-0 left-[60%] right-0 bg-red-900/50" />

        {/* Success zone */}
        <div className="absolute top-0 bottom-0 left-[40%] right-[40%] bg-green-600/50 border-x-2 border-green-400">
          <div className="absolute inset-0 flex items-center justify-center text-xs text-green-300 font-bold">SAUT</div>
        </div>

        {/* Moving bar */}
        <div
          className="absolute top-1 bottom-1 w-2 bg-orange-400 rounded transition-none"
          style={{
            left: `calc(${position}% - 4px)`,
            boxShadow: "0 0 10px rgba(251, 146, 60, 0.8)",
          }}
        />
      </div>

      <Button
        type="button"
        onClick={handleClick}
        disabled={result === "success" || jumpAnimation}
        className="w-full bg-orange-500 text-white hover:bg-orange-400 text-lg py-6 cursor-pointer transition-all hover:scale-[1.02] border-2 border-orange-400"
      >
        Sauter ! (Saut {currentJump}/{totalJumps})
      </Button>

      {/* Result messages */}
      {result === "fail" && (
        <p className="text-center mt-4 text-lg font-bold text-red-400 animate-shake">
          Les pics vous ont eu ! Recommencez depuis le début...
        </p>
      )}

      {result === "success" && (
        <p className="text-center mt-4 text-lg font-bold text-green-400 animate-pulse">
          Magistral ! Le Prince serait fier de vous !
        </p>
      )}

      <p className="text-center text-orange-400/70 mt-4 text-sm">Tentatives: {attempts}</p>

      <style jsx>{`
        .clip-triangle {
          clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
        }
        @keyframes jump {
          0% { transform: translateY(0) translateX(0); }
          50% { transform: translateY(-80px) translateX(50px); }
          100% { transform: translateY(0) translateX(100px); }
        }
        .animate-jump {
          animation: jump 0.8s ease-in-out;
        }
      `}</style>
    </Card>
  )
}
