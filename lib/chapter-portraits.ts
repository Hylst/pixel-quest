/**
 * Registre centralise des illustrations de personnage par chapitre.
 *
 * Avant ce module, `ChapterThoughts` et `ChapterSuccess` codaient en dur
 * `if (chapter.icon === "🏝️")` et pointaient vers `/gerard-confused-beach.jpg`
 * et `/gerard-found-key.jpg`, deux fichiers absents du projet. Resultat :
 * aucune illustration ne s'affichait, et seul le chapitre 1 y avait droit.
 *
 * Tous les chemins ci-dessous sont verifies presents dans `public/`.
 */

export type GerardEmotion =
  | "confused"
  | "curious"
  | "determined"
  | "nostalgic"
  | "tender"
  | "focused"

export interface ChapterPortrait {
  /** Portrait affiche pendant les pensees interieures. */
  thoughtPortrait: string
  /** Illustration affichee sur l'ecran de reussite. */
  successPortrait: string
  /** Emotion dominante du chapitre (pilote l'accent visuel). */
  emotion: GerardEmotion
  /** Texte alternatif de la scene de reussite. */
  successAlt: string
  /** Texte alternatif du portrait de pensees. */
  thoughtAlt: string
}

/**
 * Indexe par numero de chapitre (0-based), aligne sur `lib/chapters-data.ts`.
 * Les portraits de pensees reutilisent les visuels `character-*.webp` deja
 * presents dans le projet plutot que d'en generer de nouveaux.
 */
const PORTRAITS: ChapterPortrait[] = [
  {
    thoughtPortrait: "/pixel-quest/images/character-confused.webp",
    successPortrait: "/pixel-quest/images/chapters/ch1-gerard-success.webp",
    emotion: "confused",
    thoughtAlt: "Gérard perplexe, tentant de comprendre où il a atterri",
    successAlt: "Gérard brandissant la clé rouillée trouvée sous un coquillage",
  },
  {
    thoughtPortrait: "/pixel-quest/images/character-help.webp",
    successPortrait: "/pixel-quest/images/chapters/ch2-gerard-success.webp",
    emotion: "curious",
    thoughtAlt: "Gérard dépassé par la logique gobeline",
    successAlt: "Gérard entouré de gobelins qui l'applaudissent",
  },
  {
    thoughtPortrait: "/pixel-quest/images/character-determined.webp",
    successPortrait: "/pixel-quest/images/chapters/ch3-gerard-success.webp",
    emotion: "determined",
    thoughtAlt: "Gérard rassemblant son courage face aux démons",
    successAlt: "Gérard adossé à un mur, essoufflé mais vivant",
  },
  {
    thoughtPortrait: "/pixel-quest/images/character-intro.webp",
    successPortrait: "/pixel-quest/images/chapters/ch4-gerard-success.webp",
    emotion: "nostalgic",
    thoughtAlt: "Gérard songeant au programmeur qu'il n'est jamais devenu",
    successAlt: "Gérard illuminé de cyan devant le portail de la grille",
  },
  {
    thoughtPortrait: "/pixel-quest/images/character-playing.webp",
    successPortrait: "/pixel-quest/images/chapters/ch5-gerard-success.webp",
    emotion: "tender",
    thoughtAlt: "Gérard attendri par les petites créatures",
    successAlt: "Gérard entouré des lemmings sauvés, une larme sur la joue",
  },
  {
    thoughtPortrait: "/pixel-quest/images/character-determined.webp",
    successPortrait: "/pixel-quest/images/chapters/ch6-gerard-success.webp",
    emotion: "focused",
    thoughtAlt: "Gérard jaugeant le saut, entre genoux fatigués et mémoire musculaire",
    successAlt: "Gérard à l'atterrissage du saut parfait dans le palais",
  },
]

/** Bordure/halo accordes a l'emotion, pour rester coherent avec les accents narratifs. */
const EMOTION_RING: Record<GerardEmotion, string> = {
  confused: "border-purple-400/60",
  curious: "border-emerald-400/60",
  determined: "border-orange-400/60",
  nostalgic: "border-cyan-400/60",
  tender: "border-emerald-400/60",
  focused: "border-amber-400/60",
}

/** Retourne le jeu de portraits d'un chapitre, ou `null` si l'index est hors bornes. */
export function getChapterPortrait(chapterIndex: number | undefined): ChapterPortrait | null {
  if (chapterIndex === undefined || chapterIndex < 0) return null
  return PORTRAITS[chapterIndex] ?? null
}

/** Classe de bordure Tailwind associee a l'emotion d'un portrait. */
export function getEmotionRing(emotion: GerardEmotion): string {
  return EMOTION_RING[emotion]
}
