"use client"

import { useEffect, useState } from "react"
import { parseDocument, type MarkdownBlock, type Frontmatter } from "@/lib/markdown"

type CacheEntry = {
  raw: string
  blocks: MarkdownBlock[]
  frontmatter: Frontmatter
}

const cache = new Map<string, CacheEntry>()
const inflight = new Map<string, Promise<CacheEntry>>()

async function fetchContent(path: string): Promise<CacheEntry> {
  if (cache.has(path)) return cache.get(path)!
  if (inflight.has(path)) return inflight.get(path)!

  const promise = (async () => {
    const res = await fetch(`/pixel-quest/content/${path}`, { cache: "force-cache" })
    if (!res.ok) {
      throw new Error(`Content not found: ${path} (${res.status})`)
    }
    const raw = await res.text()
    const { blocks, frontmatter } = parseDocument(raw)
    const entry: CacheEntry = { raw, blocks, frontmatter }
    cache.set(path, entry)
    return entry
  })()

  inflight.set(path, promise)
  try {
    return await promise
  } finally {
    inflight.delete(path)
  }
}

export type RichContentState = {
  blocks: MarkdownBlock[] | null
  raw: string | null
  frontmatter: Frontmatter | null
  loading: boolean
  error: string | null
}

/**
 * Charge un fichier texte depuis /pixel-quest/content/... en statique.
 * Retourne les blocks parses pret a etre rendus par RichNarration.
 *
 * @example
 * const { blocks, loading } = useRichContent("chapters/chapter-1-monkey-island/scenes/intro/narration.md")
 */
export function useRichContent(relativePath: string | null): RichContentState {
  const [state, setState] = useState<RichContentState>({
    blocks: null,
    raw: null,
    frontmatter: null,
    loading: Boolean(relativePath),
    error: null,
  })

  useEffect(() => {
    if (!relativePath) {
      setState({ blocks: null, raw: null, frontmatter: null, loading: false, error: null })
      return
    }
    let cancelled = false
    setState((s) => ({ ...s, loading: true, error: null }))

    fetchContent(relativePath)
      .then((entry) => {
        if (cancelled) return
        setState({
          blocks: entry.blocks,
          raw: entry.raw,
          frontmatter: entry.frontmatter,
          loading: false,
          error: null,
        })
      })
      .catch((err: Error) => {
        if (cancelled) return
        setState({ blocks: null, raw: null, frontmatter: null, loading: false, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [relativePath])

  return state
}

/** Charge plusieurs fichiers en parallele, renvoie tableau ordonne ou null tant que le chargement n'est pas termine */
export function useRichContentBatch(paths: (string | null)[]): {
  items: (RichContentState | null)[]
  allLoaded: boolean
} {
  const [items, setItems] = useState<(RichContentState | null)[]>(() => paths.map(() => null))

  useEffect(() => {
    let cancelled = false
    setItems(paths.map(() => null))

    Promise.all(
      paths.map(async (p) => {
        if (!p)
          return { blocks: null, raw: null, frontmatter: null, loading: false, error: null } as RichContentState
        try {
          const entry = await fetchContent(p)
          return {
            blocks: entry.blocks,
            raw: entry.raw,
            frontmatter: entry.frontmatter,
            loading: false,
            error: null,
          } as RichContentState
        } catch (err) {
          return {
            blocks: null,
            raw: null,
            frontmatter: null,
            loading: false,
            error: (err as Error).message,
          } as RichContentState
        }
      }),
    ).then((results) => {
      if (cancelled) return
      setItems(results)
    })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paths.join("|")])

  const allLoaded = items.every((i) => i !== null)
  return { items, allLoaded }
}
