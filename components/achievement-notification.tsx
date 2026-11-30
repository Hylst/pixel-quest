"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Trophy } from "lucide-react"

interface AchievementNotificationProps {
  achievement: {
    title: string
    description: string
    icon: string
  } | null
  onClose: () => void
}

export function AchievementNotification({ achievement, onClose }: AchievementNotificationProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (achievement) {
      setVisible(true)
      const timer = setTimeout(() => {
        setVisible(false)
        setTimeout(onClose, 300)
      }, 4000)

      return () => clearTimeout(timer)
    }
  }, [achievement, onClose])

  if (!achievement) return null

  return (
    <div className="fixed top-4 right-4 z-50">
      <Card
        className={`p-4 bg-gray-800 border-2 border-cyan-400 shadow-lg shadow-cyan-400/50 transition-all duration-300 ${
          visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3">
          <Trophy className="w-6 h-6 text-cyan-400" />
          <div className="flex-1">
            <div className="text-xs text-gray-400 mb-1">Succès débloqué !</div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{achievement.icon}</span>
              <div>
                <div className="font-bold text-cyan-400 text-sm">{achievement.title}</div>
                <div className="text-xs text-gray-300">{achievement.description}</div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
