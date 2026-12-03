"use client"

import { useEffect, useMemo, useRef, useState, type ElementType } from "react"
import { parseMarkdown, type MarkdownBlock, type InlineSpan } from "@/lib/markdown"

type AccentColor = "cyan" | "purple" | "amber" | "emerald" | "rose" | "orange" | "fuchsia"

interface RichNarrationProps {
  /** Raw markdown text (utilise si blocks n'est pas fourni). */
  source?: string
  /** Blocks deja parses (prioritaire sur source). */
  blocks?: MarkdownBlock[]
  /** Affichage progressif automatique block par block. Default true. */
  autoReveal?: boolean
  /** Intervalle entre chaque block en ms (si autoReveal). Default 320. */
  revealInterval?: number
  /** Nombre de blocks visibles (override manuel). */
  visibleCount?: number
  /** Callback appele quand tous les blocks sont reveles. */
  onComplete?: () => void
  /** Couleur d'accent pour les citations/titres. */
  accentColor?: AccentColor
  /** Force l'italique sur le texte standard (utile pour pensees). */
  italic?: boolean
  /** Tone typographique. */
  tone?: "narrator" | "thought" | "dialogue"
  /** Class supplementaire. */
  className?: string
}

const ACCENT_CLASSES: Record<AccentColor, { text: string; border: string; heading: string }> = {
  cyan: { text: "text-cyan-100", border: "border-cyan-400/50", heading: "text-cyan-300" },
  purple: { text: "text-purple-100", border: "border-purple-400/50", heading: "text-purple-300" },
  amber: { text: "text-amber-100", border: "border-amber-400/50", heading: "text-amber-300" },
  emerald: { text: "text-emerald-100", border: "border-emerald-400/50", heading: "text-emerald-300" },
  rose: { text: "text-rose-100", border: "border-rose-400/50", heading: "text-rose-300" },
  orange: { text: "text-orange-100", border: "border-orange-400/50", heading: "text-orange-300" },
  fuchsia: { text: "text-fuchsia-100", border: "border-fuchsia-400/50", heading: "text-fuchsia-300" },
}

function renderSpans(spans: InlineSpan[]): React.ReactNode {
  return spans.map((span, index) => {
    if (span.type === "bold") {
      return (
        <strong key={index} className="font-bold">
          {span.value}
        </strong>
      )
    }
    if (span.type === "italic") {
      return (
        <em key={index} className="italic">
          {span.value}
        </em>
      )
    }
    return <span key={index}>{span.value}</span>
  })
}

export function RichNarration({
  source,
  blocks: blocksProp,
  autoReveal = true,
  revealInterval = 320,
  visibleCount,
  onComplete,
  accentColor = "cyan",
  italic = false,
  tone = "narrator",
  className = "",
}: RichNarrationProps) {
  const parsed = useMemo<MarkdownBlock[]>(() => {
    if (blocksProp) return blocksProp
    if (source) return parseMarkdown(source)
    return []
  }, [blocksProp, source])

  const total = parsed.length
  const [revealed, setRevealed] = useState(autoReveal ? 0 : total)
  const completeFired = useRef(false)

  // reset au changement de source
  useEffect(() => {
    completeFired.current = false
    if (!autoReveal) {
      setRevealed(total)
      return
    }
    if (total === 0) return
    setRevealed(1)
  }, [parsed, autoReveal, total])

  // progression automatique
  useEffect(() => {
    if (!autoReveal) return
    if (revealed >= total) return
    const timer = window.setTimeout(() => {
      setRevealed((r) => Math.min(r + 1, total))
    }, revealInterval)
    return () => window.clearTimeout(timer)
  }, [revealed, total, autoReveal, revealInterval])

  // signaler fin
  useEffect(() => {
    if (revealed >= total && total > 0 && !completeFired.current) {
      completeFired.current = true
      onComplete?.()
    }
  }, [revealed, total, onComplete])

  const effectiveCount = typeof visibleCount === "number" ? visibleCount : revealed
  const sliced = parsed.slice(0, effectiveCount)
  const accent = ACCENT_CLASSES[accentColor]

  const baseTextClass = italic || tone === "thought"
    ? `italic ${accent.text}`
    : `text-pretty ${accent.text}`

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {sliced.map((block, index) => {
        const key = `${block.type}-${index}`
        const delay = `${Math.min(index, 6) * 80}ms`

        if (block.type === "hr") {
          return <hr key={key} className={`${accent.border} my-2`} />
        }

        if (block.type === "heading") {
          const Tag = `h${Math.min(block.level + 1, 6)}` as ElementType
          const sizes: Record<number, string> = {
            1: "text-2xl md:text-3xl font-bold mb-2",
            2: "text-xl md:text-2xl font-semibold mb-2 mt-2",
            3: "text-lg md:text-xl font-semibold mb-1 mt-2 opacity-85",
          }
          return (
            <Tag
              key={key}
              className={`${sizes[block.level] ?? sizes[3]} ${accent.heading} text-balance animate-rn-fade opacity-0`}
              style={{ animationDelay: delay, animationFillMode: "forwards" }}
            >
              {renderSpans(block.spans)}
            </Tag>
          )
        }

        if (block.type === "quote") {
          return (
            <blockquote
              key={key}
              className={`italic border-l-2 pl-4 my-1 text-base md:text-lg ${accent.text} ${accent.border} animate-rn-fade opacity-0`}
              style={{ animationDelay: delay, animationFillMode: "forwards" }}
            >
              {renderSpans(block.spans)}
            </blockquote>
          )
        }

        return (
          <p
            key={key}
            className={`text-base md:text-xl leading-relaxed ${baseTextClass} animate-rn-fade opacity-0`}
            style={{ animationDelay: delay, animationFillMode: "forwards" }}
          >
            {renderSpans(block.spans)}
          </p>
        )
      })}

      {autoReveal && revealed < total && (
        <div className="mt-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className={`h-1.5 w-1.5 rounded-full ${accent.heading.replace("text-", "bg-")} animate-pulse`} />
            <span
              className={`h-1.5 w-1.5 rounded-full ${accent.heading.replace("text-", "bg-")} animate-pulse`}
              style={{ animationDelay: "200ms" }}
            />
            <span
              className={`h-1.5 w-1.5 rounded-full ${accent.heading.replace("text-", "bg-")} animate-pulse`}
              style={{ animationDelay: "400ms" }}
            />
          </div>
          <button
            type="button"
            onClick={() => setRevealed(total)}
            className="rounded-full border border-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-white/45 transition hover:border-amber-200/30 hover:text-amber-100/80"
          >
            Tout afficher
          </button>
        </div>
      )}

      <style jsx>{`
        @keyframes rn-fade {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-rn-fade {
          animation: rn-fade 0.55s ease-out;
        }
      `}</style>
    </div>
  )
}

export function useMarkdownBeatCount(source: string): number {
  return useMemo(() => parseMarkdown(source).filter((b) => b.type !== "hr").length, [source])
}
