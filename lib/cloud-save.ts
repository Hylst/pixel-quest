"use client"

import type { GameProgress } from "@/lib/types"

export interface CloudSaveData {
  userId: string
  gameProgress: GameProgress
  lastSaved: string
  version: string
}

const SAVE_KEY = "pixelquest_cloud_save"

function emptyProgress(): GameProgress {
  return {
    currentChapter: null,
    unlockedChapters: [0],
    inventory: [],
    achievements: [],
    stats: {
      chaptersCompleted: 0,
      totalChapters: 6,
      gamesPlayed: 0,
      successRate: 100,
      playTime: 0,
    },
  }
}

export function saveToCloud(data: Partial<GameProgress>): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const existing = loadFromCloud()
      const base = existing?.gameProgress ?? emptyProgress()
      const updated: CloudSaveData = {
        userId: existing?.userId || `player_${Date.now()}`,
        gameProgress: {
          ...base,
          ...data,
          stats: { ...base.stats, ...data.stats },
        },
        lastSaved: new Date().toISOString(),
        version: "1.0.0",
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(updated))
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
      resolve(true)
    } catch (error) {
      console.error("Erreur suppression cloud:", error)
      resolve(false)
    }
  })
}
