"use client"

import { useMemo } from "react"
import { getChapterSlug } from "@/lib/chapter-slugs"
import { useRichContent } from "@/hooks/use-rich-content"

/**
 * Mapping: chapterIndex -> scene folder name (must match /content files).
 * Chapitres 1 uses "intro", chapitre 4 uses "materialization", all others use "arrival".
 */
const SCENE_FOLDER: Record<number, string> = {
  0: "intro",
  1: "arrival",
  2: "arrival",
  3: "materialization",
  4: "arrival",
  5: "arrival",
}

/**
 * Couleur d'accent narrative par chapitre, accordee a l'univers retro visite.
 * Doit correspondre a une cle de ACCENT_CLASSES dans RichNarration.
 */
export type NarrationAccent = "cyan" | "emerald" | "orange" | "amber"

const CHAPTER_ACCENT: Record<number, NarrationAccent> = {
  0: "cyan", // Monkey Island, mer et tropiques
  1: "emerald", // Gobliiins, foret enchantee
  2: "orange", // DOOM, feu et enfer
  3: "cyan", // TRON, grille lumineuse
  4: "emerald", // Lemmings, falaises pastel verdoyantes
  5: "amber", // Prince of Persia, desert et palais dores
}

/**
 * Charge la narration riche (intro + thoughts + resolution) d'un chapitre depuis /content.
 * Si le chapitre n'a pas de contenu riche, retourne des etats null (fallback a chapters-data.ts).
 */
export function useChapterContent(chapterIndex: number) {
  const slug = getChapterSlug(chapterIndex)
  const folder = SCENE_FOLDER[chapterIndex] ?? "arrival"

  const narrationPath = useMemo(
    () => (slug ? `chapters/${slug}/scenes/${folder}/narration.txt` : null),
    [slug, folder],
  )
  const thoughtsPath = useMemo(
    () => (slug ? `chapters/${slug}/scenes/${folder}/thoughts.txt` : null),
    [slug, folder],
  )
  const resolutionPath = useMemo(
    () => (slug ? `chapters/${slug}/scenes/resolution/narration.txt` : null),
    [slug],
  )

  const narration = useRichContent(narrationPath)
  const thoughts = useRichContent(thoughtsPath)
  const resolution = useRichContent(resolutionPath)

  return {
    slug,
    accent: CHAPTER_ACCENT[chapterIndex] ?? "cyan",
    narration,
    thoughts,
    resolution,
    hasRichContent: narration.blocks !== null && !narration.error,
  }
}
