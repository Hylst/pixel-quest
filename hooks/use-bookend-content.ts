"use client"

import { useRichContent } from "@/hooks/use-rich-content"

/**
 * Loads all markdown scenes for the prologue.
 * Endpoints match the flat files created in /content/prologue/scenes/*.
 */
export function usePrologueContent() {
  const bedroomNarration = useRichContent("prologue/scenes/bedroom/narration.txt")
  const bedroomThoughts = useRichContent("prologue/scenes/bedroom/thoughts.txt")
  const flashback = useRichContent("prologue/scenes/flashback/narration.txt")
  const summon = useRichContent("prologue/scenes/summon/narration.txt")
  const pull = useRichContent("prologue/scenes/summon/pull.txt")

  return {
    bedroom: { narration: bedroomNarration, thoughts: bedroomThoughts },
    flashback,
    summon: { narration: summon, pull },
    loading:
      bedroomNarration.loading ||
      bedroomThoughts.loading ||
      flashback.loading ||
      summon.loading ||
      pull.loading,
  }
}

/**
 * Loads all markdown scenes for the epilogue.
 */
export function useEpilogueContent() {
  const ejection = useRichContent("epilogue/scenes/return/ejection.txt")
  const returnNarration = useRichContent("epilogue/scenes/return/narration.txt")
  const returnObjects = useRichContent("epilogue/scenes/return/objects.txt")
  const reflectionThoughts = useRichContent("epilogue/scenes/reflection/thoughts.txt")
  const reflectionNarration = useRichContent("epilogue/scenes/reflection/narration.txt")
  const finalCard = useRichContent("epilogue/scenes/credits/final-card.txt")

  return {
    ret: { ejection, narration: returnNarration, objects: returnObjects },
    reflection: { thoughts: reflectionThoughts, narration: reflectionNarration },
    credits: { finalCard },
    loading:
      ejection.loading ||
      returnNarration.loading ||
      returnObjects.loading ||
      reflectionThoughts.loading ||
      reflectionNarration.loading ||
      finalCard.loading,
  }
}
