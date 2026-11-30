import { useEffect, useState } from 'react'
import { contentLoader } from '@/lib/content-loader'
import type {
  ChapterMetadata,
  SceneSequence,
  DialogueLine,
  InteractiveObject,
} from '@/lib/types/content'

interface UseContentLoaderState {
  chapter: ChapterMetadata | null
  sequences: SceneSequence[] | null
  dialogues: DialogueLine[] | null
  objects: InteractiveObject[] | null
  narration: string | null
  thoughts: string | null
  isLoading: boolean
  error: string | null
}

export function useContentLoader(chapterId: string, sceneId?: string) {
  const [state, setState] = useState<UseContentLoaderState>({
    chapter: null,
    sequences: null,
    dialogues: null,
    objects: null,
    narration: null,
    thoughts: null,
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    const loadContent = async () => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }))

        // Load chapter metadata
        const chapter = await contentLoader.loadChapter(chapterId)
        const sequences = await contentLoader.loadSequences(chapterId)
        const dialogues = await contentLoader.loadDialogues(chapterId)
        const objects = await contentLoader.loadObjects(chapterId)

        let narration = null
        let thoughts = null

        // Load scene-specific content if provided
        if (sceneId) {
          narration = await contentLoader.loadSceneNarration(chapterId, sceneId)
          thoughts = await contentLoader.loadSceneThoughts(chapterId, sceneId)
        }

        setState({
          chapter,
          sequences,
          dialogues,
          objects,
          narration,
          thoughts,
          isLoading: false,
          error: null,
        })
      } catch (err) {
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: err instanceof Error ? err.message : 'Failed to load content',
        }))
      }
    }

    loadContent()
  }, [chapterId, sceneId])

  const preloadAssets = async () => {
    try {
      await contentLoader.preloadAssets(chapterId)
    } catch (err) {
      console.error('Failed to preload assets:', err)
    }
  }

  return {
    ...state,
    preloadAssets,
    clearCache: () => contentLoader.clearCache(),
  }
}

// Hook pour charger juste le chapitre metadata
export function useChapterMetadata(chapterId: string) {
  const [chapter, setChapter] = useState<ChapterMetadata | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    contentLoader.loadChapter(chapterId).then((data) => {
      setChapter(data)
      setIsLoading(false)
    })
  }, [chapterId])

  return { chapter, isLoading }
}

// Hook pour charger la narration d'une scene
export function useSceneNarration(chapterId: string, sceneId: string) {
  const [narration, setNarration] = useState<string | null>(null)
  const [thoughts, setThoughts] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const [narrationText, thoughtsText] = await Promise.all([
        contentLoader.loadSceneNarration(chapterId, sceneId),
        contentLoader.loadSceneThoughts(chapterId, sceneId),
      ])
      setNarration(narrationText)
      setThoughts(thoughtsText)
      setIsLoading(false)
    }

    load()
  }, [chapterId, sceneId])

  return { narration, thoughts, isLoading }
}
