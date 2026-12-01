export interface GameType {
  type: "point-click" | "puzzle" | "avoid" | "path" | "timing" | "switch"
  instructions: string
}

export interface ChapterData {
  title: string
  subtitle: string
  image: string
  icon: string
  story: string[]
  innerThoughts: string[]
  choices: string[]
  game: GameType
  successMessage: string
  failureQuote: string
  reward: string
  rewardName: string
}

export interface GameProgress {
  version?: number
  savedAt?: string
  currentChapter: number | null
  unlockedChapters: number[]
  inventory: string[]
  achievements: Achievement[]
  stats: GameStats
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
}

export interface GameStats {
  chaptersCompleted: number
  totalChapters: number
  gamesPlayed: number
  successRate: number
  playTime: number
}
