"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface DialogueBoxProps {
  text: string
  character?: string
  onComplete?: () => void
  autoAdvance?: boolean
}

export function DialogueBox({ text, character = "Gérard", onComplete, autoAdvance = false }: DialogueBoxProps) {
  const [displayedText, setDisplayedText] = useState("")
  const [isComplete, setIsComplete] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[currentIndex])
        setCurrentIndex((prev) => prev + 1)
      }, 30)
      return () => clearTimeout(timeout)
    } else {
      setIsComplete(true)
      if (autoAdvance && onComplete) {
        const timeout = setTimeout(() => {
          onComplete()
        }, 2000)
        return () => clearTimeout(timeout)
      }
    }
  }, [currentIndex, text, autoAdvance, onComplete])

  const skipToEnd = () => {
    setDisplayedText(text)
    setCurrentIndex(text.length)
    setIsComplete(true)
  }

  return (
    <Card
      className="fixed bottom-8 left-1/2 -translate-x-1/2 max-w-3xl w-full mx-4 p-6 bg-gray-900/95 border-2 border-cyan-400/50 glow-box-cyan z-50 animate-slide-up cursor-pointer"
      onClick={skipToEnd}
    >
      <div className="flex items-start gap-4">
        <div className="text-4xl">{character === "Gérard" ? "🧓" : "❓"}</div>
        <div className="flex-1">
          <p className="text-cyan-400 font-bold mb-2 font-display">{character}</p>
          <p className="text-gray-100 leading-relaxed font-retro">
            {displayedText}
            {!isComplete && <span className="animate-pulse">▊</span>}
          </p>
        </div>
      </div>
      {isComplete && onComplete && !autoAdvance && (
        <div className="mt-4 flex justify-end">
          <Button onClick={onComplete} className="bg-cyan-400 text-gray-900 hover:bg-cyan-300 font-display">
            Continuer →
          </Button>
        </div>
      )}
    </Card>
  )
}
