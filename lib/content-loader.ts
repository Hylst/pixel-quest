/**
 * ContentLoader - Systeme de chargement modulaire du contenu narratif
 *
 * Supporte : prologue, epilogue, chapitres, assets partages (personnages, UI).
 * Cache memoire pour eviter les rechargements et pre-chargement parallele.
 */

import type {
  ChapterMetadata,
  SceneSequence,
  DialogueLine,
  InteractiveObject,
  SequencesFile,
  DialoguesFile,
  ObjectsFile,
  SceneConfig,
  PrologueMetadata,
  EpilogueMetadata,
  GerardPortraitsFile,
  NPCRegistryFile,
  UIAssetsFile,
  ContentIndex,
} from "./types/content"

type SegmentKind = "prologue" | "epilogue" | "chapter"

export class ContentLoader {
  private baseUrl = "/pixel-quest/content"
  private cache: Map<string, unknown> = new Map()

  // -------------------------------------------------------------------------
  // Internal helpers
  // -------------------------------------------------------------------------

  private async fetchJSON<T>(path: string, cacheKey: string): Promise<T> {
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey) as T
    const res = await fetch(path)
    if (!res.ok) throw new Error(`[ContentLoader] ${path} -> ${res.status}`)
    const data = (await res.json()) as T
    this.cache.set(cacheKey, data)
    return data
  }

  private async fetchText(path: string, cacheKey: string): Promise<string> {
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey) as string
    const res = await fetch(path)
    if (!res.ok) throw new Error(`[ContentLoader] ${path} -> ${res.status}`)
    const text = await res.text()
    this.cache.set(cacheKey, text)
    return text
  }

  private basePath(kind: SegmentKind, chapterSlug?: string): string {
    if (kind === "prologue") return `${this.baseUrl}/prologue`
    if (kind === "epilogue") return `${this.baseUrl}/epilogue`
    if (!chapterSlug) throw new Error("[ContentLoader] chapterSlug required for chapter")
    return `${this.baseUrl}/chapters/${chapterSlug}`
  }

  // -------------------------------------------------------------------------
  // Master index
  // -------------------------------------------------------------------------

  async loadIndex(): Promise<ContentIndex> {
    return this.fetchJSON<ContentIndex>(`${this.baseUrl}/index.json`, "content-index")
  }

  // -------------------------------------------------------------------------
  // Chapter loaders (legacy-compatible names)
  // -------------------------------------------------------------------------

  async loadChapter(chapterId: string): Promise<ChapterMetadata> {
    return this.fetchJSON<ChapterMetadata>(
      `${this.basePath("chapter", chapterId)}/metadata/chapter.json`,
      `chapter-${chapterId}`,
    )
  }

  async loadSequences(chapterId: string): Promise<SceneSequence[]> {
    const file = await this.fetchJSON<SequencesFile | SceneSequence[]>(
      `${this.basePath("chapter", chapterId)}/metadata/sequences.json`,
      `sequences-${chapterId}`,
    )
    // Support both { sequences: [...] } and [...] formats
    return Array.isArray(file) ? file : (file.sequences ?? [])
  }

  async loadDialogues(chapterId: string): Promise<DialogueLine[]> {
    const file = await this.fetchJSON<DialoguesFile | DialogueLine[]>(
      `${this.basePath("chapter", chapterId)}/metadata/dialogues.json`,
      `dialogues-${chapterId}`,
    )
    return Array.isArray(file) ? file : (file.dialogues ?? [])
  }

  async loadObjects(chapterId: string): Promise<InteractiveObject[]> {
    const file = await this.fetchJSON<ObjectsFile | InteractiveObject[]>(
      `${this.basePath("chapter", chapterId)}/metadata/objects.json`,
      `objects-${chapterId}`,
    )
    return Array.isArray(file) ? file : (file.objects ?? [])
  }

  async loadSceneNarration(chapterId: string, sceneId: string): Promise<string> {
    return this.fetchText(
      `${this.basePath("chapter", chapterId)}/scenes/${sceneId}/narration.txt`,
      `narration-${chapterId}-${sceneId}`,
    )
  }

  async loadSceneThoughts(chapterId: string, sceneId: string): Promise<string> {
    return this.fetchText(
      `${this.basePath("chapter", chapterId)}/scenes/${sceneId}/thoughts.txt`,
      `thoughts-${chapterId}-${sceneId}`,
    )
  }

  async loadSceneText(
    kind: SegmentKind,
    sceneFolder: string,
    fileName: string,
    chapterSlug?: string,
  ): Promise<string> {
    const base = this.basePath(kind, chapterSlug)
    const key = `text-${kind}-${chapterSlug ?? "-"}-${sceneFolder}-${fileName}`
    return this.fetchText(`${base}/scenes/${sceneFolder}/${fileName}`, key)
  }

  async loadSceneConfig(
    kind: SegmentKind,
    sceneFolder: string,
    chapterSlug?: string,
  ): Promise<SceneConfig> {
    const base = this.basePath(kind, chapterSlug)
    const key = `config-${kind}-${chapterSlug ?? "-"}-${sceneFolder}`
    return this.fetchJSON<SceneConfig>(`${base}/scenes/${sceneFolder}/scene.json`, key)
  }

  // -------------------------------------------------------------------------
  // Prologue / Epilogue
  // -------------------------------------------------------------------------

  async loadPrologueMetadata(): Promise<PrologueMetadata> {
    return this.fetchJSON<PrologueMetadata>(
      `${this.baseUrl}/prologue/metadata/prologue.json`,
      "prologue-meta",
    )
  }

  async loadPrologueSequences(): Promise<SceneSequence[]> {
    const file = await this.fetchJSON<SequencesFile | SceneSequence[]>(
      `${this.baseUrl}/prologue/metadata/sequences.json`,
      "prologue-sequences",
    )
    return Array.isArray(file) ? file : (file.sequences ?? [])
  }

  async loadEpilogueMetadata(): Promise<EpilogueMetadata> {
    return this.fetchJSON<EpilogueMetadata>(
      `${this.baseUrl}/epilogue/metadata/epilogue.json`,
      "epilogue-meta",
    )
  }

  async loadEpilogueSequences(): Promise<SceneSequence[]> {
    const file = await this.fetchJSON<SequencesFile | SceneSequence[]>(
      `${this.baseUrl}/epilogue/metadata/sequences.json`,
      "epilogue-sequences",
    )
    return Array.isArray(file) ? file : (file.sequences ?? [])
  }

  // -------------------------------------------------------------------------
  // Shared assets
  // -------------------------------------------------------------------------

  async loadGerardPortraits(): Promise<GerardPortraitsFile> {
    return this.fetchJSON<GerardPortraitsFile>(
      `${this.baseUrl}/shared/characters/gerard/portraits.json`,
      "gerard-portraits",
    )
  }

  async loadNPCRegistry(): Promise<NPCRegistryFile> {
    return this.fetchJSON<NPCRegistryFile>(
      `${this.baseUrl}/shared/characters/npcs.json`,
      "npc-registry",
    )
  }

  async loadUIAssets(): Promise<UIAssetsFile> {
    return this.fetchJSON<UIAssetsFile>(
      `${this.baseUrl}/shared/ui/ui-assets.json`,
      "ui-assets",
    )
  }

  // -------------------------------------------------------------------------
  // Aggregate loaders
  // -------------------------------------------------------------------------

  async loadFullChapter(chapterId: string) {
    const [metadata, sequences, dialogues, objects] = await Promise.all([
      this.loadChapter(chapterId),
      this.loadSequences(chapterId),
      this.loadDialogues(chapterId).catch(() => []),
      this.loadObjects(chapterId).catch(() => []),
    ])
    return { metadata, sequences, dialogues, objects }
  }

  async loadFullPrologue() {
    const [metadata, sequences] = await Promise.all([
      this.loadPrologueMetadata(),
      this.loadPrologueSequences(),
    ])
    return { metadata, sequences }
  }

  async loadFullEpilogue() {
    const [metadata, sequences] = await Promise.all([
      this.loadEpilogueMetadata(),
      this.loadEpilogueSequences(),
    ])
    return { metadata, sequences }
  }

  // -------------------------------------------------------------------------
  // Pre-loading utilities
  // -------------------------------------------------------------------------

  async preloadAssets(chapterId: string): Promise<void> {
    const [chapter, objects] = await Promise.all([
      this.loadChapter(chapterId),
      this.loadObjects(chapterId).catch(() => []),
    ])

    const imagesToPreload: string[] = []
    if (chapter.music) imagesToPreload.push(...Object.values(chapter.music))
    for (const obj of objects) {
      if (obj.sprite) imagesToPreload.push(obj.sprite)
      if (obj.states) imagesToPreload.push(...Object.values(obj.states))
    }

    await Promise.all(
      imagesToPreload.map(
        (src) =>
          new Promise<void>((resolve) => {
            if (!src) return resolve()
            const img = new Image()
            img.onload = () => resolve()
            img.onerror = () => resolve()
            img.src = src
          }),
      ),
    )
  }

  async preloadAll(): Promise<void> {
    const index = await this.loadIndex()
    const tasks: Promise<unknown>[] = [
      this.loadFullPrologue(),
      this.loadFullEpilogue(),
      this.loadGerardPortraits(),
      this.loadNPCRegistry(),
      this.loadUIAssets(),
    ]
    for (const ch of index.chapters ?? []) {
      tasks.push(this.loadFullChapter(ch.slug))
    }
    await Promise.allSettled(tasks)
  }

  // -------------------------------------------------------------------------
  // Paths & cache
  // -------------------------------------------------------------------------

  getAssetPath(chapterId: string, category: string, filename: string): string {
    return `${this.baseUrl}/chapters/${chapterId}/assets/${category}/${filename}`
  }

  getSharedAssetPath(category: "gerard" | "npcs" | "ui", filename: string): string {
    if (category === "gerard") return `${this.baseUrl}/shared/characters/gerard/${filename}`
    if (category === "npcs") return `${this.baseUrl}/shared/characters/${filename}`
    return `${this.baseUrl}/shared/ui/${filename}`
  }

  clearCache(): void {
    this.cache.clear()
  }
}

export const contentLoader = new ContentLoader()
