"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { ChapterData } from "@/lib/types"
import { playSound } from "@/lib/sound-effects"

interface ChapterChoicesProps {
  chapter: ChapterData
  onChoice: () => void
}

export function ChapterChoices({ chapter, onChoice }: ChapterChoicesProps) {
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null)

  const handleChoice = (index: number) => {
    setSelectedChoice(index)
    playSound("click")
    setTimeout(() => {
      playSound("transition")
      onChoice()
    }, 800)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 animate-fade-in relative z-10">
      <div className="max-w-2xl w-full">
        <Card className="p-6 md:p-8 bg-gray-800/80 border-2 border-cyan-400/50 shadow-2xl">
          <h3 className="text-xl md:text-2xl font-bold text-cyan-400 mb-6">Que faire ?</h3>
          <div className="space-y-4">
            {chapter.choices.map((choice, index) => (
              <Button
                key={index}
                type="button"
                onClick={() => handleChoice(index)}
                className={`w-full text-left justify-start p-4 md:p-6 text-sm md:text-base transition-all cursor-pointer ${
                  selectedChoice === index
                    ? "bg-cyan-400 text-gray-900 scale-[1.02]"
                    : "bg-gray-700 text-gray-300 hover:bg-cyan-400/20 hover:text-cyan-400"
                }`}
                disabled={selectedChoice !== null && selectedChoice !== index}
              >
                <span className="mr-3 font-bold">{index + 1}.</span>
                {choice}
              </Button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
