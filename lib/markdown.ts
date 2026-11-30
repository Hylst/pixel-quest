/**
 * Minimal Markdown parser tuned for the narrative prose of Pixel Quest.
 *
 * Supports:
 *   - Headings (#, ##, ###)
 *   - Paragraphs (blank-line separated)
 *   - Emphasis: **bold**, *italic*, _italic_
 *   - Blockquotes (> ...)
 *   - Horizontal rules (---)
 *
 * Returns an array of semantic blocks that the renderer can map to JSX.
 */

export type InlineSpan =
  | { type: "text"; value: string }
  | { type: "bold"; value: string }
  | { type: "italic"; value: string }

export type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3; spans: InlineSpan[] }
  | { type: "paragraph"; spans: InlineSpan[] }
  | { type: "quote"; spans: InlineSpan[] }
  | { type: "hr" }

export type Frontmatter = Record<string, string>

export interface MarkdownDocument {
  frontmatter: Frontmatter
  body: string
  blocks: MarkdownBlock[]
}

/**
 * Detect and extract a leading YAML-ish frontmatter block delimited by `---`.
 * Returns the parsed key/value pairs and the body with the frontmatter removed.
 * Only a leading block (the very first lines of the document) is treated as
 * frontmatter; standalone `---` later in the document remain horizontal rules.
 */
export function extractFrontmatter(raw: string): { frontmatter: Frontmatter; body: string } {
  const normalized = raw.replace(/\r\n/g, "\n")
  // Frontmatter must be the very first thing in the file.
  if (!normalized.startsWith("---\n")) {
    return { frontmatter: {}, body: normalized }
  }
  const end = normalized.indexOf("\n---", 3)
  if (end === -1) {
    return { frontmatter: {}, body: normalized }
  }
  const block = normalized.slice(4, end)
  // Body starts after the closing delimiter line.
  const afterDelimiter = normalized.indexOf("\n", end + 1)
  const body = afterDelimiter === -1 ? "" : normalized.slice(afterDelimiter + 1)

  const frontmatter: Frontmatter = {}
  for (const line of block.split("\n")) {
    const match = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim())
    if (match) {
      let value = match[2].trim()
      // Strip surrounding quotes and simple [a, b] brackets for readability.
      value = value.replace(/^["']|["']$/g, "")
      frontmatter[match[1]] = value
    }
  }
  return { frontmatter, body: body.replace(/^\n+/, "") }
}

const INLINE_PATTERN =
  /(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*)|(_[^_\n]+_)/g

function parseInline(text: string): InlineSpan[] {
  const spans: InlineSpan[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  const regex = new RegExp(INLINE_PATTERN)
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      spans.push({ type: "text", value: text.slice(lastIndex, match.index) })
    }
    const token = match[0]
    if (token.startsWith("**")) {
      spans.push({ type: "bold", value: token.slice(2, -2) })
    } else if (token.startsWith("*")) {
      spans.push({ type: "italic", value: token.slice(1, -1) })
    } else if (token.startsWith("_")) {
      spans.push({ type: "italic", value: token.slice(1, -1) })
    }
    lastIndex = match.index + token.length
  }
  if (lastIndex < text.length) {
    spans.push({ type: "text", value: text.slice(lastIndex) })
  }
  return spans.length ? spans : [{ type: "text", value: text }]
}

export function parseMarkdown(raw: string): MarkdownBlock[] {
  const { body } = extractFrontmatter(raw)
  const lines = body.split("\n")
  const blocks: MarkdownBlock[] = []
  let paragraphBuffer: string[] = []

  const flushParagraph = () => {
    if (paragraphBuffer.length === 0) return
    const joined = paragraphBuffer.join(" ").trim()
    if (joined) {
      blocks.push({ type: "paragraph", spans: parseInline(joined) })
    }
    paragraphBuffer = []
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd()

    if (line.trim() === "") {
      flushParagraph()
      continue
    }

    if (line.startsWith("---")) {
      flushParagraph()
      blocks.push({ type: "hr" })
      continue
    }

    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line)
    if (headingMatch) {
      flushParagraph()
      const level = headingMatch[1].length as 1 | 2 | 3
      blocks.push({
        type: "heading",
        level,
        spans: parseInline(headingMatch[2].trim()),
      })
      continue
    }

    if (line.startsWith("> ")) {
      flushParagraph()
      blocks.push({ type: "quote", spans: parseInline(line.slice(2).trim()) })
      continue
    }

    paragraphBuffer.push(line.trim())
  }
  flushParagraph()

  return blocks
}

/**
 * Parse a full document, returning both the frontmatter metadata and the
 * rendered blocks (with the frontmatter stripped from the body).
 */
export function parseDocument(raw: string): MarkdownDocument {
  const { frontmatter, body } = extractFrontmatter(raw)
  return { frontmatter, body, blocks: parseMarkdown(raw) }
}

/**
 * Split a markdown document into readable "beats" - individual paragraphs,
 * quotes or headings that can be revealed one at a time for a typewriter feel.
 */
export function markdownBeats(raw: string): MarkdownBlock[] {
  return parseMarkdown(raw).filter((b) => b.type !== "hr")
}
