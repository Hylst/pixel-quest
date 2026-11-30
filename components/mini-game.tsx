"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { GameType } from "@/lib/chapters-data"
import { PointClickGame } from "@/components/games/point-click-game"
import { PuzzleGame } from "@/components/games/puzzle-game"
import { AvoidGame } from "@/components/games/avoid-game"
import { PathGame } from "@/components/games/path-game"
import { TimingGame } from "@/components/games/timing-game"
import { SwitchGame } from "@/components/games/switch-game"
import { playSound } from "@/lib/sound-effects"

interface MiniGameProps {
  game: GameType
  onSuccess: () => void
}

export function MiniGame({ game, onSuccess }: MiniGameProps) {
  const [showInstructions, setShowInstructions] = useState(true)

  const handleStartGame = () => {
    playSound("click")
    setShowInstructions(false)
  }

  if (showInstructions) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <Card className="p-8 bg-gray-800/95 border-2 border-cyan-400 text-center shadow-2xl">
            <h3 className="text-2xl md:text-3xl font-bold text-cyan-400 mb-6">Mini-jeu</h3>
            <p className="text-gray-300 mb-8 leading-relaxed text-lg">{game.instructions}</p>
            <Button
              type="button"
              onClick={handleStartGame}
              size="lg"
              className="w-full bg-cyan-400 text-gray-900 hover:bg-cyan-300 text-xl py-8 transition-all hover:scale-105 shadow-xl cursor-pointer pointer-events-auto"
            >
              Commencer
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {game.type === "point-click" && <PointClickGame game={game} onSuccess={onSuccess} />}
      {game.type === "puzzle" && <PuzzleGame game={game} onSuccess={onSuccess} />}
      {game.type === "avoid" && <AvoidGame game={game} onSuccess={onSuccess} />}
      {game.type === "path" && <PathGame game={game} onSuccess={onSuccess} />}
      {game.type === "timing" && <TimingGame game={game} onSuccess={onSuccess} />}
      {game.type === "switch" && <SwitchGame game={game} onSuccess={onSuccess} />}
    </div>
  )
}
