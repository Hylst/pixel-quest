/**
 * Mapping centralise entre index de chapitre (0-5) et slug de contenu
 * Permet la coexistence ancien systeme (chapters-data.ts) / nouveau (content/)
 */

export const CHAPTER_SLUGS: Record<number, string> = {
  0: "chapter-1-monkey-island",
  1: "chapter-2-gobliiins",
  2: "chapter-3-doom-corridors",
  3: "chapter-4-tron-grid",
  4: "chapter-5-lemmings",
  5: "chapter-6-prince-of-persia",
}

export function getChapterSlug(index: number): string | null {
  return CHAPTER_SLUGS[index] ?? null
}

export function getChapterIndex(slug: string): number | null {
  const entry = Object.entries(CHAPTER_SLUGS).find(([, s]) => s === slug)
  return entry ? Number(entry[0]) : null
}

export const CONTENT_STAGES = {
  PROLOGUE: "prologue",
  EPILOGUE: "epilogue",
} as const
