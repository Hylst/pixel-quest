import { useState, useEffect } from "react"
import type { GameProgress, Achievement, GameStats } from "@/lib/types"
import { achievements as defaultAchievements } from "@/lib/achievements"

export function useGameProgress(totalChapters: number) {
  const [unlockedChapters, setUnlockedChapters] = useState<number[]>([0])
  const [inventory, setInventory] = useState<string[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>(defaultAchievements)
  const [stats, setStats] = useState<GameStats>({
    chaptersCompleted: 0,
    totalChapters,
    gamesPlayed: 0,
    successRate: 100,
    playTime: 0,
  })
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem("gameProgress")
    if (saved) {
      try {
        const progress: GameProgress = JSON.parse(saved)
        setUnlockedChapters(progress.unlockedChapters || [0])
        setInventory(progress.inventory || [])
        // Fusionne les succes enregistres avec la liste courante : une sauvegarde
        // ancienne ou vide ne doit pas effacer les succes disponibles.
        const savedAchievements = Array.isArray(progress.achievements) ? progress.achievements : []
        setAchievements(
          defaultAchievements.map((achievement) => {
            const previous = savedAchievements.find((item) => item.id === achievement.id)
            return previous ? { ...achievement, unlocked: Boolean(previous.unlocked) } : achievement
          }),
        )
        setStats({ ...stats, ...progress.stats })
      } catch (error) {
        console.error("Failed to load progress:", error)
      }
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (!isLoaded) return
    const interval = setInterval(() => {
      setStats((prev) => ({ ...prev, playTime: prev.playTime + 1 }))
    }, 60000)
    return () => clearInterval(interval)
  }, [isLoaded])

  /**
   * Persiste la progression. Les setters React etant asynchrones, les valeurs
   * fraichement calculees doivent etre passees via `overrides`, sinon la closure
   * ecrirait l'etat precedent (perte de la derniere progression).
   */
  const saveProgress = (
    currentChapter: number | null,
    overrides?: Partial<Omit<GameProgress, "currentChapter">>,
  ) => {
    const progress: GameProgress = {
      currentChapter,
      unlockedChapters: overrides?.unlockedChapters ?? unlockedChapters,
      inventory: overrides?.inventory ?? inventory,
      achievements: overrides?.achievements ?? achievements,
      stats: overrides?.stats ?? stats,
    }
    localStorage.setItem("gameProgress", JSON.stringify(progress))
  }

  const resetProgress = () => {
    localStorage.removeItem("gameProgress")
    setUnlockedChapters([0])
    setInventory([])
    setAchievements(defaultAchievements)
    setStats({
      chaptersCompleted: 0,
      totalChapters,
      gamesPlayed: 0,
      successRate: 100,
      playTime: 0,
    })
  }

  return {
    unlockedChapters,
    setUnlockedChapters,
    inventory,
    setInventory,
    achievements,
    setAchievements,
    stats,
    setStats,
    isLoaded,
    saveProgress,
    resetProgress,
  }
}
