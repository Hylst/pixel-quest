import { useState, useEffect } from "react"
import type { GameProgress, Achievement, GameStats } from "@/lib/types"
import { achievements as defaultAchievements } from "@/lib/achievements"

const SAVE_KEY = "gameProgress"
export const SAVE_VERSION = 2

const DEFAULT_STATS = (totalChapters: number): GameStats => ({
  chaptersCompleted: 0,
  totalChapters,
  gamesPlayed: 0,
  successRate: 100,
  playTime: 0,
})

function asInteger(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((entry): entry is string => typeof entry === "string" && entry.trim().length > 0))]
}

function normalizeUnlocked(value: unknown, totalChapters: number): number {
  const valid = asStringArray(
    Array.isArray(value)
      ? value.map((entry) => (typeof entry === "number" && Number.isInteger(entry) ? String(entry) : ""))
      : [],
  )
    .map((entry) => Number(entry))
    .filter((entry) => entry >= 0 && entry < totalChapters)
  return valid.length ? Math.max(...valid) : 0
}

function normalizeStats(value: unknown, totalChapters: number): GameStats {
  const source = value && typeof value === "object" ? (value as Partial<GameStats>) : {}
  const chaptersCompleted = Math.min(totalChapters, asInteger(source.chaptersCompleted))
  const gamesPlayed = Math.max(chaptersCompleted, asInteger(source.gamesPlayed))
  return {
    chaptersCompleted,
    totalChapters,
    gamesPlayed,
    successRate:
      typeof source.successRate === "number" && Number.isFinite(source.successRate)
        ? Math.min(100, Math.max(0, Math.round(source.successRate)))
        : 100,
    playTime: Math.min(60 * 60 * 24 * 365, asInteger(source.playTime)),
  }
}

function normalizeProgress(
  raw: unknown,
  totalChapters: number,
): { progress: GameProgress; migrated: boolean } | null {
  if (!raw || typeof raw !== "object") return null
  const source = raw as Partial<GameProgress>
  if (typeof source.version === "number" && source.version > SAVE_VERSION) return null

  const unlockedChapters = normalizeUnlocked(source.unlockedChapters, totalChapters)
  const inventory = asStringArray(source.inventory).slice(0, 24)
  const achievements = defaultAchievements.map((achievement) => {
    const previous = Array.isArray(source.achievements)
      ? source.achievements.find((entry) => entry && entry.id === achievement.id)
      : undefined
    return { ...achievement, unlocked: Boolean(previous?.unlocked) }
  })
  const sourceStats = source.stats && typeof source.stats === "object" ? source.stats : {}
  const stats = normalizeStats(
    {
      ...sourceStats,
      // Un chapitre debloque implique que le precedent est termine.
      chaptersCompleted: Math.max(asInteger((sourceStats as Partial<GameStats>).chaptersCompleted), unlockedChapters),
    },
    totalChapters,
  )
  const availableChapters = Array.from(
    { length: Math.min(totalChapters, stats.chaptersCompleted + 1) },
    (_, index) => index,
  )
  const savedChapter =
    typeof source.currentChapter === "number" &&
    Number.isInteger(source.currentChapter) &&
    source.currentChapter >= 0 &&
    source.currentChapter < totalChapters &&
    availableChapters.includes(source.currentChapter)
      ? source.currentChapter
      : null

  return {
    progress: {
      version: SAVE_VERSION,
      savedAt: typeof source.savedAt === "string" ? source.savedAt : undefined,
      currentChapter: savedChapter,
      unlockedChapters: availableChapters,
      inventory,
      achievements,
      stats,
    },
    migrated: source.version !== SAVE_VERSION,
  }
}

function persist(progress: GameProgress): boolean {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress))
    return true
  } catch (error) {
    console.warn("Sauvegarde locale indisponible:", error)
    return false
  }
}

export function useGameProgress(totalChapters: number) {
  const [unlockedChapters, setUnlockedChapters] = useState<number[]>([0])
  const [inventory, setInventory] = useState<string[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>(defaultAchievements)
  const [stats, setStats] = useState<GameStats>(() => DEFAULT_STATS(totalChapters))
  const [savedChapter, setSavedChapter] = useState<number | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVE_KEY)
      if (saved) {
        const normalized = normalizeProgress(JSON.parse(saved), totalChapters)
        if (normalized) {
          setUnlockedChapters(normalized.progress.unlockedChapters)
          setInventory(normalized.progress.inventory)
          setAchievements(normalized.progress.achievements)
          setStats(normalized.progress.stats)
          setSavedChapter(normalized.progress.currentChapter)
          persist(normalized.progress)
        } else {
          localStorage.removeItem(SAVE_KEY)
        }
      }
    } catch (error) {
      console.warn("Progression illisible, nouvelle partie:", error)
      try {
        localStorage.removeItem(SAVE_KEY)
      } catch {
        // Stockage indisponible, on continue en memoire.
      }
    }
    setIsLoaded(true)
  }, [totalChapters])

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
    const safeChapter =
      typeof currentChapter === "number" &&
      Number.isInteger(currentChapter) &&
      currentChapter >= 0 &&
      currentChapter < totalChapters
        ? currentChapter
        : null
    const progress: GameProgress = {
      version: SAVE_VERSION,
      savedAt: new Date().toISOString(),
      currentChapter: safeChapter,
      unlockedChapters: overrides?.unlockedChapters ?? unlockedChapters,
      inventory: overrides?.inventory ?? inventory,
      achievements: overrides?.achievements ?? achievements,
      stats: overrides?.stats ?? stats,
    }
    if (persist(progress)) setSavedChapter(safeChapter)
  }

  const resetProgress = () => {
    try {
      localStorage.removeItem(SAVE_KEY)
    } catch {
      // Stockage indisponible : l'etat memoire est reinitialise plus bas.
    }
    setUnlockedChapters([0])
    setInventory([])
    setAchievements(defaultAchievements)
    setStats(DEFAULT_STATS(totalChapters))
    setSavedChapter(null)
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
    savedChapter,
    isLoaded,
    saveProgress,
    resetProgress,
  }
}
