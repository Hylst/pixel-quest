"use client"

export interface CloudSaveData {
  userId: string
  gameProgress: {
    completedChapters: boolean[]
    currentChapter: number
    achievements: string[]
    inventory: string[]
    stats: {
      totalPlayTime: number
      gamesPlayed: number
      gamesWon: number
      chaptersCompleted: number
    }
    playerProfile: {
      name: string
      avatar: string
    }
  }
  lastSaved: string
  version: string
}

const SAVE_KEY = "pixelquest_cloud_save"

export function saveToCloud(data: Partial<CloudSaveData["gameProgress"]>): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const existing = loadFromCloud()
      const updated: CloudSaveData = {
        userId: existing?.userId || `player_${Date.now()}`,
        gameProgress: {
          ...existing?.gameProgress,
          ...data,
        } as CloudSaveData["gameProgress"],
        lastSaved: new Date().toISOString(),
        version: "1.0.0",
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(updated))
      console.log("Sauvegarde cloud réussie")
      resolve(true)
    } catch (error) {
      console.error("Erreur sauvegarde cloud:", error)
      resolve(false)
    }
  })
}

export function loadFromCloud(): CloudSaveData | null {
  try {
    const data = localStorage.getItem(SAVE_KEY)
    if (!data) return null
    return JSON.parse(data)
  } catch (error) {
    console.error("Erreur chargement cloud:", error)
    return null
  }
}

export function syncWithCloud(): Promise<CloudSaveData | null> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data = loadFromCloud()
      resolve(data)
    }, 500)
  })
}

export function deleteCloudSave(): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      localStorage.removeItem(SAVE_KEY)
      console.log("Sauvegarde cloud supprimée")
      resolve(true)
    } catch (error) {
      console.error("Erreur suppression cloud:", error)
      resolve(false)
    }
  })
}
