"use client"

import { useState, useEffect } from "react"
import { Chapter } from "@/components/chapter"
import { Menu } from "@/components/menu"
import { Onboarding } from "@/components/onboarding"
import { Prologue } from "@/components/prologue"
import { Epilogue } from "@/components/epilogue"
import { ChapterTransition } from "@/components/chapter-transition"
import { chapters } from "@/lib/chapters-data"
import { getAchievementForChapter } from "@/lib/achievements"
import { useGameProgress } from "@/hooks/use-game-progress"

export default function Home() {
  const [currentChapter, setCurrentChapter] = useState<number | null>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [showPrologue, setShowPrologue] = useState(false)
  const [showEpilogue, setShowEpilogue] = useState(false)
  const [showTransition, setShowTransition] = useState(false)
  const [pendingChapter, setPendingChapter] = useState<number | null>(null)

  const {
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
  } = useGameProgress(chapters.length)

  useEffect(() => {
    if (!isLoaded) return
    const hasSeenOnboarding = localStorage.getItem("onboardingSeen")
    const hasSeenPrologue = localStorage.getItem("prologueSeen") || localStorage.getItem("hasSeenOnboarding")
    if (!hasSeenOnboarding) {
      setShowOnboarding(true)
    } else if (!hasSeenPrologue) {
      setShowPrologue(true)
    } else {
      setShowMenu(true)
    }
  }, [isLoaded])

  const handleChapterComplete = (chapterIndex: number) => {
    const chapterReward = chapters[chapterIndex].reward
    const newInventory = inventory.includes(chapterReward) ? inventory : [...inventory, chapterReward]

    const achievementId = getAchievementForChapter(chapterIndex)
    const completedCount = Math.max(stats.chaptersCompleted, chapterIndex + 1)
    const newAchievements = achievements.map((ach) => {
      const unlocked =
        ach.id === achievementId ||
        (ach.id === "first-steps" && chapterIndex === 0) ||
        (ach.id === "speed-runner" && completedCount >= 3) ||
        (ach.id === "completionist" && completedCount >= chapters.length)
      return unlocked ? { ...ach, unlocked: true } : ach
    })

    const newStats = {
      ...stats,
      chaptersCompleted: completedCount,
      gamesPlayed: stats.gamesPlayed + (stats.chaptersCompleted > chapterIndex ? 0 : 1),
    }

    const nextChapter = chapterIndex + 1
    let newUnlocked = unlockedChapters

    if (nextChapter < chapters.length && !unlockedChapters.includes(nextChapter)) {
      newUnlocked = [...unlockedChapters, nextChapter]
    }

    setUnlockedChapters(newUnlocked)
    setInventory(newInventory)
    setAchievements(newAchievements)
    setStats(newStats)
    // Les setters sont asynchrones : on persiste explicitement les valeurs fraiches.
    saveProgress(null, {
      unlockedChapters: newUnlocked,
      inventory: newInventory,
      achievements: newAchievements,
      stats: newStats,
    })

    if (chapterIndex === chapters.length - 1) {
      setCurrentChapter(null)
      setShowEpilogue(true)
    } else {
      setShowMenu(true)
      setCurrentChapter(null)
    }
  }

  const startChapter = (index: number) => {
    setPendingChapter(index)
    setShowMenu(false)
    setShowTransition(true)
  }

  const handleTransitionComplete = () => {
    setShowTransition(false)
    if (pendingChapter !== null) {
      setCurrentChapter(pendingChapter)
      saveProgress(pendingChapter)
      setPendingChapter(null)
    }
  }

  const backToMenu = () => {
    setShowMenu(true)
    setCurrentChapter(null)
    saveProgress(null)
  }

  const handleOnboardingComplete = () => {
    localStorage.setItem("onboardingSeen", "true")
    setShowOnboarding(false)
    setShowPrologue(true)
  }

  const handlePrologueComplete = () => {
    localStorage.setItem("prologueSeen", "true")
    const newAchievements = achievements.map((ach) => (ach.id === "nostalgic" ? { ...ach, unlocked: true } : ach))
    setAchievements(newAchievements)
    saveProgress(null, { achievements: newAchievements })
    setShowPrologue(false)
    setShowMenu(true)
  }

  const handleRestart = () => {
    localStorage.removeItem("onboardingSeen")
    localStorage.removeItem("prologueSeen")
    localStorage.removeItem("hasSeenOnboarding")
    resetProgress()
    setShowEpilogue(false)
    setShowOnboarding(true)
  }

  const handleEpilogueToMenu = () => {
    setShowEpilogue(false)
    setShowMenu(true)
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-950 via-purple-950 to-gray-950 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🎮</div>
          <div className="text-cyan-400 text-2xl font-bold animate-pulse">Chargement...</div>
        </div>
      </div>
    )
  }

  if (showTransition && pendingChapter !== null) {
    return <ChapterTransition chapterIndex={pendingChapter} onComplete={handleTransitionComplete} />
  }

  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />
  }

  if (showEpilogue) {
    return (
      <Epilogue
        onRestart={handleRestart}
        onMenu={handleEpilogueToMenu}
        stats={stats}
        inventory={inventory}
        achievements={achievements}
      />
    )
  }

  if (showPrologue) {
    return <Prologue onComplete={handlePrologueComplete} />
  }

  if (currentChapter !== null) {
    return (
      <Chapter
        chapter={chapters[currentChapter]}
        chapterIndex={currentChapter}
        totalChapters={chapters.length}
        onComplete={handleChapterComplete}
        onBack={backToMenu}
      />
    )
  }

  if (showMenu) {
    return (
      <Menu
        chapters={chapters}
        unlockedChapters={unlockedChapters}
        onStartChapter={startChapter}
        resumeChapter={savedChapter}
        achievements={achievements}
        inventory={inventory}
        stats={stats}
      />
    )
  }

  return (
    <Menu
      chapters={chapters}
      unlockedChapters={unlockedChapters}
      onStartChapter={startChapter}
      resumeChapter={savedChapter}
      achievements={achievements}
      inventory={inventory}
      stats={stats}
    />
  )
}
