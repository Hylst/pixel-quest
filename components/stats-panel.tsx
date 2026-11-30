"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, BarChart3 } from "lucide-react"

interface StatsPanelProps {
  stats: {
    chaptersCompleted: number
    totalChapters: number
    gamesPlayed: number
    successRate: number
    playTime: number
  }
  onClose: () => void
}

export function StatsPanel({ stats, onClose }: StatsPanelProps) {
  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return `${hours}h ${mins}m`
    }
    return `${mins} min`
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <Card className="max-w-xl w-full bg-gray-800/95 border-cyan-400/50">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="w-7 h-7 text-cyan-400" />
              <h2 className="text-2xl font-bold text-cyan-400">Statistiques</h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="text-gray-300 hover:text-cyan-400 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          <div className="grid gap-4">
            <div className="bg-gray-700/50 p-4 rounded-lg border-2 border-cyan-400/30">
              <div className="text-sm text-gray-400 mb-1">Chapitres terminés</div>
              <div className="text-3xl font-bold text-cyan-400">
                {stats.chaptersCompleted} / {stats.totalChapters}
              </div>
              <div className="mt-2 h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-400"
                  style={{ width: `${(stats.chaptersCompleted / stats.totalChapters) * 100}%` }}
                />
              </div>
            </div>

            <div className="bg-gray-700/50 p-4 rounded-lg border-2 border-cyan-400/30">
              <div className="text-sm text-gray-400 mb-1">Mini-jeux joués</div>
              <div className="text-3xl font-bold text-cyan-400">{stats.gamesPlayed}</div>
            </div>

            <div className="bg-gray-700/50 p-4 rounded-lg border-2 border-cyan-400/30">
              <div className="text-sm text-gray-400 mb-1">Taux de réussite</div>
              <div className="text-3xl font-bold text-cyan-400">{stats.successRate}%</div>
            </div>

            <div className="bg-gray-700/50 p-4 rounded-lg border-2 border-cyan-400/30">
              <div className="text-sm text-gray-400 mb-1">Temps de jeu</div>
              <div className="text-3xl font-bold text-cyan-400">{formatTime(stats.playTime)}</div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
