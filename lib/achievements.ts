export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
}

export const achievements: Achievement[] = [
  {
    id: "first-steps",
    title: "Premiers Pas",
    description: "Terminer le premier chapitre",
    icon: "🏆",
    unlocked: false,
  },
  {
    id: "island-explorer",
    title: "Explorateur d'Île",
    description: "Trouver la clé sur l'Île aux Singes",
    icon: "🗝️",
    unlocked: false,
  },
  {
    id: "goblin-friend",
    title: "Ami des Gobelins",
    description: "Résoudre l'énigme des Gobelins",
    icon: "👹",
    unlocked: false,
  },
  {
    id: "survivor",
    title: "Survivant",
    description: "Survivre aux couloirs de DOOM",
    icon: "💪",
    unlocked: false,
  },
  {
    id: "grid-master",
    title: "Maître de la Grille",
    description: "Naviguer dans le monde TRON",
    icon: "⚡",
    unlocked: false,
  },
  {
    id: "lemming-savior",
    title: "Sauveur de Lemmings",
    description: "Sauver tous les Lemmings",
    icon: "🎯",
    unlocked: false,
  },
  {
    id: "prince",
    title: "Prince Agile",
    description: "Réussir le saut parfait",
    icon: "⚔️",
    unlocked: false,
  },
  {
    id: "completionist",
    title: "Perfectionniste",
    description: "Terminer tous les chapitres",
    icon: "👑",
    unlocked: false,
  },
  {
    id: "speed-runner",
    title: "Speedrunner",
    description: "Terminer 3 chapitres sans retour au menu",
    icon: "⚡",
    unlocked: false,
  },
  {
    id: "nostalgic",
    title: "Nostalgique",
    description: "Voir l'introduction complète",
    icon: "💾",
    unlocked: false,
  },
]

export function getAchievementForChapter(chapterIndex: number): string {
  const achievementIds = ["island-explorer", "goblin-friend", "survivor", "grid-master", "lemming-savior", "prince"]
  return achievementIds[chapterIndex] || ""
}
