"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Lock, Gamepad2, Trophy, RotateCcw, Package, BarChart3, SettingsIcon, User } from "lucide-react"
import type { ChapterData } from "@/lib/chapters-data"
import type { Achievement } from "@/lib/achievements"
import { playSound } from "@/lib/sound-effects"
import { AchievementsPanel } from "@/components/achievements-panel"
import { InventoryPanel } from "@/components/inventory-panel"
import { StatsPanel } from "@/components/stats-panel"
import { SettingsPanel } from "@/components/settings-panel"
import { PlayerProfile } from "@/components/player-profile"

interface MenuProps {
  chapters: ChapterData[]
  unlockedChapters: number[]
  onStartChapter: (index: number) => void
  achievements: Achievement[]
  inventory: string[]
  stats: {
    chaptersCompleted: number
    totalChapters: number
    gamesPlayed: number
    successRate: number
    playTime: number
  }
}

export function Menu({ chapters, unlockedChapters, onStartChapter, achievements, inventory, stats }: MenuProps) {
  const [showAchievements, setShowAchievements] = useState(false)
  const [showInventory, setShowInventory] = useState(false)
  const [showStats, setShowStats] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showProfile, setShowProfile] = useState(false)

  const resetProgress = () => {
    if (confirm("Êtes-vous sûr de vouloir réinitialiser votre progression ?")) {
      localStorage.removeItem("gameProgress")
      localStorage.removeItem("onboardingSeen")
      localStorage.removeItem("prologueSeen")
      localStorage.removeItem("hasSeenOnboarding")
      playSound("transition")
      window.location.reload()
    }
  }

  const completionPercent = Math.round((unlockedChapters.length / chapters.length) * 100)
  const unlockedAchievements = achievements.filter((a) => a.unlocked).length

  const handleChapterClick = (index: number) => {
    const isUnlocked = unlockedChapters.includes(index)
    if (isUnlocked) {
      playSound("click")
      onStartChapter(index)
    } else {
      playSound("fail")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 p-4 md:p-8 relative overflow-hidden">
      <div className="absolute inset-0 opacity-30 bg-[linear-gradient(rgba(34,211,238,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.05)_1px,transparent_1px)] bg-[size:50px_50px]" />

      <div className="absolute top-4 right-4 flex gap-2 z-20">
        <Button
          type="button"
          onClick={() => {
            playSound("click")
            setShowProfile(true)
          }}
          className="bg-gray-800 hover:bg-gray-700 text-cyan-400 border-2 border-cyan-400/30 hover:border-cyan-400 transition-all cursor-pointer"
        >
          <User className="w-4 h-4" />
        </Button>
        <Button
          type="button"
          onClick={() => {
            playSound("click")
            setShowSettings(true)
          }}
          className="bg-gray-800 hover:bg-gray-700 text-cyan-400 border-2 border-cyan-400/30 hover:border-cyan-400 transition-all cursor-pointer"
        >
          <SettingsIcon className="w-4 h-4" />
        </Button>
      </div>

      <div className="max-w-4xl mx-auto relative z-10 pt-14 md:pt-0">
        <div className="text-center mb-8 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Gamepad2 className="w-12 h-12 text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
            <h1 className="text-4xl md:text-6xl font-bold text-cyan-400 tracking-tight leading-tight drop-shadow-[0_0_12px_rgba(34,211,238,0.6)]">
              Pixel Quest
            </h1>
          </div>
          <p className="text-base md:text-lg text-gray-300 leading-relaxed max-w-2xl mx-auto">
            Un vieux geek se retrouve piégé dans ses jeux préférés.
            <br />
            Il va devoir traverser des mondes qu&apos;il croyait connaître...
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              onClick={() => {
                playSound("click")
                setShowAchievements(true)
              }}
              className="bg-gray-800 hover:bg-gray-700 text-cyan-400 border-2 border-cyan-400/30 hover:border-cyan-400 transition-all cursor-pointer"
            >
              <Trophy className="w-4 h-4 mr-2" />
              Succès ({unlockedAchievements}/{achievements.length})
            </Button>
            <Button
              type="button"
              onClick={() => {
                playSound("click")
                setShowInventory(true)
              }}
              className="bg-gray-800 hover:bg-gray-700 text-cyan-400 border-2 border-cyan-400/30 hover:border-cyan-400 transition-all cursor-pointer"
            >
              <Package className="w-4 h-4 mr-2" />
              Inventaire ({inventory.length})
            </Button>
            <Button
              type="button"
              onClick={() => {
                playSound("click")
                setShowStats(true)
              }}
              className="bg-gray-800 hover:bg-gray-700 text-cyan-400 border-2 border-cyan-400/30 hover:border-cyan-400 transition-all cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Stats
            </Button>
          </div>

          <div className="mt-6 flex flex-col items-center gap-3">
            <div className="flex items-center gap-4">
              <Trophy className="w-6 h-6 text-cyan-400" />
              <div className="text-cyan-400 font-bold text-sm">
                Progression: {unlockedChapters.length} / {chapters.length}
              </div>
            </div>
            <div className="w-64 h-4 bg-gray-900/80 rounded-full overflow-hidden border-2 border-cyan-400/30 shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 transition-all duration-500 ease-out"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <span className="text-gray-400 text-xs">{completionPercent}% complété</span>
          </div>
        </div>

        <div className="grid gap-4 md:gap-6">
          {chapters.map((chapter, index) => {
            const isUnlocked = unlockedChapters.includes(index)
            return (
              <Card
                key={index}
                className={`p-6 transition-all duration-300 border-2 relative overflow-hidden cursor-pointer ${
                  isUnlocked
                    ? "bg-gray-900/90 border-cyan-400/50 hover:border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)] hover:scale-[1.01]"
                    : "bg-gray-950/60 border-gray-700 opacity-60 cursor-not-allowed"
                }`}
                onClick={() => handleChapterClick(index)}
              >
                <div className="flex items-center gap-4 relative z-10">
                  <div
                    className={`w-14 h-14 rounded-lg flex items-center justify-center text-2xl font-bold transition-all ${
                      isUnlocked
                        ? "bg-cyan-400 text-gray-900 shadow-[0_0_15px_rgba(34,211,238,0.5)]"
                        : "bg-gray-800 text-gray-600"
                    }`}
                  >
                    {isUnlocked ? chapter.icon : <Lock className="w-6 h-6" />}
                  </div>
                  <div className="flex-1">
                    <h3
                      className={`text-lg md:text-xl font-bold mb-1 leading-tight ${isUnlocked ? "text-cyan-400" : "text-gray-600"}`}
                    >
                      {chapter.title}
                    </h3>
                    <p className="text-sm text-gray-400">{chapter.subtitle}</p>
                  </div>
                  {isUnlocked && (
                    <Button
                      type="button"
                      className="bg-cyan-400 text-gray-900 hover:bg-cyan-300 transition-all hover:scale-105 shadow-lg cursor-pointer"
                    >
                      Jouer
                    </Button>
                  )}
                </div>
              </Card>
            )
          })}
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          <p className="text-sm text-gray-500">Progression sauvegardée automatiquement</p>
          <Button
            type="button"
            onClick={resetProgress}
            variant="ghost"
            className="text-gray-500 hover:text-gray-300 text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Réinitialiser la progression
          </Button>
        </div>
      </div>

      {showAchievements && <AchievementsPanel achievements={achievements} onClose={() => setShowAchievements(false)} />}
      {showInventory && <InventoryPanel items={inventory} onClose={() => setShowInventory(false)} />}
      {showStats && <StatsPanel stats={stats} onClose={() => setShowStats(false)} />}
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
      {showProfile && <PlayerProfile onClose={() => setShowProfile(false)} />}
    </div>
  )
}
