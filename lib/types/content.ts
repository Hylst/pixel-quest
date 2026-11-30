export interface ColorPalette {
  primary: string
  secondary: string
  accent: string
  background: string
}

export interface MusicTracks {
  ambient: string
  tension: string
  victory: string
}

export interface ChapterMetadata {
  id: string
  number: number
  title: string
  subtitle: string
  homage: string
  era: string
  themes: string[]
  mood: 'adventurous' | 'mysterious' | 'tense' | 'absurd' | 'epic' | 'melancholic'
  colorPalette: ColorPalette
  music: MusicTracks
  description: string
}

export interface Transition {
  in: 'fade' | 'slide' | 'dissolve' | 'pixelate'
  out: 'fade' | 'slide' | 'dissolve' | 'pixelate'
}

export interface CharacterPosition {
  character: string
  position: 'left' | 'center' | 'right'
  scale: number
  offset: { x: number; y: number }
}

export interface SceneSequence {
  id: string
  type: 'narration' | 'dialogue' | 'thought' | 'choice' | 'game' | 'cinematic'
  duration?: number
  background?: string
  characters?: CharacterPosition[]
  transitions: Transition
  content?: string
  choices?: ChoiceOption[]
}

export interface ChoiceOption {
  id: string
  text: string
  consequence: {
    narrative: string
    dialogue: string
    gerardMood: string
    hint: string
    achievement?: string
  }
  leadsTo: string
}

export interface NarrationBlock {
  id: string
  text: string
  style: 'prose' | 'poetic' | 'dramatic' | 'humorous'
  voice?: 'narrator' | 'gerard' | 'ambient'
  illustration?: string
  effects?: ('typewriter' | 'fade' | 'shake' | 'glow')[]
  delay?: number
}

export interface DialogueLine {
  id: string
  character: string
  portrait: string
  text: string
  emotion: 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised' | 'thoughtful'
  animation?: string
}

export interface ObjectState {
  default: string
  hovered: string
  active: string
  used: string
}

export interface CombinationResult {
  with: string
  result: string
  narration: string
}

export interface InteractionSet {
  look: string
  use: string
  talk?: string
  combine?: CombinationResult[]
}

export interface InteractiveObject {
  id: string
  name: string
  sprite: string
  position: { x: number; y: number }
  hitbox: { width: number; height: number }
  interactions: InteractionSet
  states: ObjectState
  gerardComment: string
  lore?: string
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'
}

export interface SceneContent {
  id: string
  chapterId: string
  title: string
  narration: string
  thoughts: string
  objects?: InteractiveObject[]
  sequences: SceneSequence[]
  music: string
}

export type GameType = 'point-click' | 'puzzle' | 'avoid' | 'switch' | 'path' | 'timing'

export interface GameSequence {
  id: string
  type: GameType
  difficulty: 'easy' | 'normal' | 'hard'
  objective: string
  contextNarration: string
  objects: InteractiveObject[]
  minigameConfig: Record<string, any>
}

// ---------------------------------------------------------------------------
// Extended schemas, prologue, epilogue, shared assets, global index
// ---------------------------------------------------------------------------

export interface SequencesFile {
  sequences: SceneSequence[]
  defaultTransition?: Transition
}

export interface DialoguesFile {
  dialogues: DialogueLine[]
}

export interface ObjectsFile {
  objects: InteractiveObject[]
}

export interface SceneConfig {
  id: string
  title: string
  backgroundImage?: string
  music?: string
  ambientSound?: string
  narrationFile?: string
  thoughtsFile?: string
  durationEstimate?: number
  tags?: string[]
}

export interface PrologueMetadata {
  id: 'prologue'
  title: string
  subtitle: string
  mood: ChapterMetadata['mood']
  themes: string[]
  colorPalette: ColorPalette
  music: MusicTracks
  description: string
}

export interface EpilogueMetadata {
  id: 'epilogue'
  title: string
  subtitle: string
  mood: ChapterMetadata['mood']
  themes: string[]
  colorPalette: ColorPalette
  music: MusicTracks
  description: string
}

export interface GerardPortrait {
  id: string
  label: string
  age: number
  emotion: 'neutral' | 'happy' | 'sad' | 'angry' | 'surprised' | 'thoughtful' | 'nostalgic' | 'triumphant'
  imagePath: string
  context?: string
}

export interface GerardPortraitsFile {
  portraits: GerardPortrait[]
}

export interface NPCEntry {
  id: string
  name: string
  chapterId: string
  portraits: { emotion: string; imagePath: string }[]
  description: string
}

export interface NPCRegistryFile {
  npcs: NPCEntry[]
}

export interface UIAssetEntry {
  id: string
  category: 'icon' | 'frame' | 'cursor' | 'background' | 'decoration'
  imagePath: string
  description?: string
}

export interface UIAssetsFile {
  assets: UIAssetEntry[]
}

export interface ContentIndexChapter {
  slug: string
  id: string
  number: number
  title: string
  path: string
}

export interface ContentIndex {
  version: string
  prologue: { path: string }
  epilogue: { path: string }
  chapters: ContentIndexChapter[]
  shared: {
    gerard: string
    npcs: string
    ui: string
  }
}
