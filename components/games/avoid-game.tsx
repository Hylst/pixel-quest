"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { GameType } from "@/lib/chapters-data"
import { ArrowUp, ArrowDown } from "lucide-react"
import { playSound } from "@/lib/sound-effects"
import { screenShake, flashScreen } from "@/lib/visual-effects"

interface AvoidGameProps {
  game: GameType
  onSuccess: () => void
}

export function AvoidGame({ game, onSuccess }: AvoidGameProps) {
  const [playerY, setPlayerY] = useState(180)
  const [health, setHealth] = useState(100)
  const [enemies, setEnemies] = useState<
    Array<{ x: number; y: number; id: number; type: "imp" | "fireball" | "cacodemon" }>
  >([])
  const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [gameWon, setGameWon] = useState(false)
  const [kills, setKills] = useState(0)
  const [muzzleFlash, setMuzzleFlash] = useState(false)
  const [hitMarkers, setHitMarkers] = useState<Array<{ x: number; y: number; id: number }>>([])
  const idCounterRef = useRef(0)

  const handleSuccess = useCallback(() => {
    if (!gameWon) {
      setGameWon(true)
      playSound("success")
      setTimeout(() => onSuccess(), 1500)
    }
  }, [onSuccess, gameWon])

  const shoot = useCallback(() => {
    if (gameOver || gameWon) return
    
    playSound("click")
    setMuzzleFlash(true)
    setTimeout(() => setMuzzleFlash(false), 100)
    
    // Check for enemy hits
    const hitEnemies = enemies.filter(e => 
      e.x < 150 && e.x > 50 && Math.abs(e.y - playerY) < 40
    )
    
    if (hitEnemies.length > 0) {
      screenShake("light")
      hitEnemies.forEach(e => {
        setHitMarkers(prev => [...prev, { x: e.x, y: e.y, id: idCounterRef.current++ }])
        setTimeout(() => {
          setHitMarkers(prev => prev.filter(h => h.x !== e.x || h.y !== e.y))
        }, 500)
      })
      setEnemies(prev => prev.filter(e => 
        !hitEnemies.some(h => h.id === e.id)
      ))
      setKills(k => k + hitEnemies.length)
    }
  }, [gameOver, gameWon, enemies, playerY])

  const moveUp = () => {
    if (!gameOver && !gameWon) {
      setPlayerY((y) => Math.max(20, y - 35))
      playSound("click")
    }
  }

  const moveDown = () => {
    if (!gameOver && !gameWon) {
      setPlayerY((y) => Math.min(340, y + 35))
      playSound("click")
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver || gameWon) return
      if (e.key === "ArrowUp") {
        e.preventDefault()
        moveUp()
      } else if (e.key === "ArrowDown") {
        e.preventDefault()
        moveDown()
      } else if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault()
        shoot()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [gameOver, gameWon, shoot])

  useEffect(() => {
    if (gameOver || gameWon) return

    const interval = setInterval(() => {
      setEnemies((prev) => {
        const updated = prev.map((e) => ({ ...e, x: e.x - (e.type === "cacodemon" ? 4 : 6) })).filter((e) => e.x > -50)

        // Spawn enemies randomly
        if (Math.random() > 0.92) {
          const types: Array<"imp" | "fireball" | "cacodemon"> = ["imp", "fireball", "fireball", "cacodemon"]
          updated.push({
            x: 520,
            y: Math.random() * 320 + 20,
            id: idCounterRef.current++,
            type: types[Math.floor(Math.random() * types.length)],
          })
        }

        return updated
      })

      setScore((s) => {
        const newScore = s + 1
        if (newScore >= 300) {
          handleSuccess()
        }
        return newScore
      })

      // Enemies that pass = kills
      setEnemies((prev) => {
        const passed = prev.filter((e) => e.x < 30)
        if (passed.length > 0) {
          setKills((k) => k + passed.length)
        }
        return prev.filter((e) => e.x >= 30)
      })
    }, 50)

    return () => clearInterval(interval)
  }, [gameOver, gameWon, handleSuccess])

  // Collision detection
  useEffect(() => {
    if (gameWon || gameOver) return

    const collision = enemies.some((e) => e.x < 80 && e.x > 20 && Math.abs(e.y - playerY) < 35)

    if (collision) {
      playSound("fail")
      screenShake("strong")
      flashScreen("#ff0000", 200)
      const damage = 25
      setHealth((h) => {
        const newHealth = h - damage
        if (newHealth <= 0) {
          setGameOver(true)
          setTimeout(() => {
            setHealth(100)
            setPlayerY(180)
            setEnemies([])
            setScore(0)
            setKills(0)
            setGameOver(false)
          }, 2000)
        }
        return Math.max(0, newHealth)
      })
      // Remove collided enemy
      setEnemies((prev) => prev.filter((e) => !(e.x < 80 && e.x > 20 && Math.abs(e.y - playerY) < 35)))
    }
  }, [enemies, playerY, gameWon, gameOver])

  const getEnemyEmoji = (type: "imp" | "fireball" | "cacodemon") => {
    switch (type) {
      case "imp":
        return "👹"
      case "fireball":
        return "🔥"
      case "cacodemon":
        return "👿"
    }
  }

  return (
    <Card className="w-full max-w-3xl p-4 md:p-6 bg-gray-900/95 border-red-500/50">
      <h4 className="text-xl font-bold text-red-500 mb-2 text-center font-mono">DOOM - Survie</h4>

      {/* HUD - DOOM style */}
      <div className="flex justify-between items-center mb-4 p-3 bg-gray-800 rounded border-2 border-red-900">
        <div className="flex items-center gap-2">
          <span className="text-red-500 font-mono text-sm">SANTÉ:</span>
          <div className="w-24 h-4 bg-gray-700 rounded overflow-hidden">
            <div
              className={`h-full transition-all ${health > 50 ? "bg-green-500" : health > 25 ? "bg-yellow-500" : "bg-red-500"}`}
              style={{ width: `${health}%` }}
            />
          </div>
          <span className="text-white font-mono text-sm">{health}%</span>
        </div>
        <div className="text-center">
          <span className="text-red-500 font-mono text-sm">SCORE: </span>
          <span className="text-white font-mono">{score}/300</span>
        </div>
        <div>
          <span className="text-red-500 font-mono text-sm">ÉVITÉS: </span>
          <span className="text-white font-mono">{kills}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-4 mb-4">
        <Button
          type="button"
          onMouseDown={moveUp}
          onTouchStart={moveUp}
          className="bg-red-600 hover:bg-red-500 text-white p-4 cursor-pointer border-2 border-red-400"
        >
          <ArrowUp className="w-6 h-6" />
        </Button>
        <Button
          type="button"
          onMouseDown={shoot}
          onTouchStart={shoot}
          className="bg-orange-600 hover:bg-orange-500 text-white px-6 py-4 cursor-pointer border-2 border-orange-400 font-mono"
        >
          TIR
        </Button>
        <Button
          type="button"
          onMouseDown={moveDown}
          onTouchStart={moveDown}
          className="bg-red-600 hover:bg-red-500 text-white p-4 cursor-pointer border-2 border-red-400"
        >
          <ArrowDown className="w-6 h-6" />
        </Button>
      </div>

      {/* Game area - DOOM corridor style */}
      <div
        className="relative rounded-lg overflow-hidden mx-auto border-4 border-red-900"
        style={{
          width: "100%",
          maxWidth: "520px",
          height: "400px",
          background: "linear-gradient(to bottom, #1a0000, #330000, #1a0000)",
        }}
      >
        {/* Corridor walls effect */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(100,0,0,0.3)_0%,transparent_20%,transparent_80%,rgba(100,0,0,0.3)_100%)]" />

        {/* Floor */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-gray-800 to-transparent" />

        {/* Player - Marine */}
        <div
          className="absolute w-14 h-14 flex items-center justify-center text-4xl transition-all duration-75"
          style={{ left: "30px", top: `${playerY}px` }}
        >
          🔫
          {muzzleFlash && (
            <div className="absolute -right-2 w-8 h-8 bg-yellow-300 rounded-full blur-sm animate-pulse" />
          )}
        </div>

        {/* Hit markers */}
        {hitMarkers.map((hit) => (
          <div
            key={hit.id}
            className="absolute text-3xl animate-ping"
            style={{ left: `${hit.x}px`, top: `${hit.y}px` }}
          >
            💥
          </div>
        ))}

        {/* Enemies */}
        {enemies.map((enemy) => (
          <div
            key={enemy.id}
            className="absolute w-10 h-10 flex items-center justify-center text-3xl transition-none"
            style={{ left: `${enemy.x}px`, top: `${enemy.y}px` }}
          >
            {getEnemyEmoji(enemy.type)}
          </div>
        ))}

        {/* Game Over overlay */}
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/90 text-red-400">
            <span className="text-4xl mb-4">💀</span>
            <span className="text-2xl font-mono font-bold">VOUS ÊTES MORT</span>
            <span className="text-sm mt-2">Réessayez...</span>
          </div>
        )}

        {/* Victory overlay */}
        {gameWon && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-green-900/90 text-green-400">
            <span className="text-4xl mb-4">🏆</span>
            <span className="text-2xl font-mono font-bold">NIVEAU TERMINÉ !</span>
          </div>
        )}
      </div>

      <p className="text-center text-gray-400 mt-4 text-xs font-mono">
        Utilisez ↑↓ pour bouger, ESPACE pour tirer, ou les boutons
      </p>
    </Card>
  )
}
