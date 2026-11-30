"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, Trophy } from "lucide-react"
import type { Achievement } from "@/lib/achievements"

interface AchievementsPanelProps {
  achievements: Achievement[]
  onClose: () => void
}

export function AchievementsPanel({ achievements, onClose }: AchievementsPanelProps) {
  const unlockedCount = achievements.filter((a) => a.unlocked).length
  const totalCount = achievements.length

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <Card className="max-w-2xl w-full bg-gray-800/95 border-cyan-400/50 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Trophy className="w-7 h-7 text-cyan-400" />
              <h2 className="text-2xl font-bold text-cyan-400">Succès</h2>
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

          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Progression</span>
              <span>
                {unlockedCount} / {totalCount}
              </span>
            </div>
            <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-500"
                style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
              />
            </div>
          </div>

          <div className="grid gap-3">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`p-4 rounded-lg border-2 transition-all ${
                  achievement.unlocked
                    ? "bg-gray-700/50 border-cyan-400/50"
                    : "bg-gray-900/50 border-gray-700 opacity-50"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{achievement.icon}</div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-cyan-400 mb-1">{achievement.title}</h3>
                    <p className="text-sm text-gray-300">{achievement.description}</p>
                    {achievement.unlocked && (
                      <span className="inline-block mt-2 text-xs bg-cyan-400/20 text-cyan-400 px-2 py-1 rounded">
                        Débloqué
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  )
}
