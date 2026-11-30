"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Brain, Sparkles } from "lucide-react"
import type { ChapterData } from "@/lib/types"
import { playSound } from "@/lib/sound-effects"
import Image from "next/image"
import { useChapterContent } from "@/hooks/use-chapter-content"
import { RichNarration } from "@/components/narration/rich-narration"
import { getChapterPortrait, getEmotionRing } from "@/lib/chapter-portraits"

interface ChapterThoughtsProps {
  chapter: ChapterData
  chapterIndex?: number
  onContinue: () => void
}

export function ChapterThoughts({ chapter, chapterIndex, onContinue }: ChapterThoughtsProps) {
  const [thoughtIndex, setThoughtIndex] = useState(0)
  const [richDone, setRichDone] = useState(false)
  const { thoughts } = useChapterContent(chapterIndex ?? -1)
  const useRich = thoughts.blocks !== null && thoughts.blocks.length > 0 && !thoughts.error
  const portrait = getChapterPortrait(chapterIndex)

  const handleNext = () => {
    if (useRich && !richDone) return
    if (thoughtIndex < chapter.innerThoughts.length - 1 && !useRich) {
      playSound("click")
      setThoughtIndex(thoughtIndex + 1)
    } else {
      playSound("transition")
      onContinue()
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 animate-fade-in relative z-10">
      <div className="max-w-4xl w-full">
        {/* Portrait de Gerard : desormais disponible pour TOUS les chapitres */}
        {portrait && (
          <div
            className={`relative w-48 h-48 mx-auto mt-12 md:mt-0 mb-6 rounded-full overflow-hidden border-4 shadow-2xl ${getEmotionRing(
              portrait.emotion,
            )}`}
          >
            <Image
              src={portrait.thoughtPortrait || "/placeholder.svg"}
              alt={portrait.thoughtAlt}
              fill
              sizes="192px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 to-transparent" />
          </div>
        )}

        <Card className="p-8 md:p-12 bg-gradient-to-br from-purple-900/90 via-gray-800/90 to-purple-900/90 border-2 border-purple-400/50 shadow-2xl relative overflow-hidden">
          {/* Thought bubbles floating effect */}
          <div className="absolute top-4 right-4 opacity-20">
            <Sparkles className="w-12 h-12 text-purple-300 animate-pulse" />
          </div>
          <div className="absolute bottom-4 left-4 opacity-20">
            <Sparkles className="w-8 h-8 text-purple-300 animate-pulse" style={{ animationDelay: "1s" }} />
          </div>

          <div className="flex items-center gap-3 mb-8">
            <Brain className="w-8 h-8 text-purple-300 animate-pulse" />
            <h3 className="text-2xl md:text-3xl font-bold text-purple-300">Dans la tête de Gérard...</h3>
          </div>

          {useRich ? (
            <>
              <div className="mb-8">
                <RichNarration
                  blocks={thoughts.blocks!}
                  accentColor="purple"
                  italic
                  onComplete={() => setRichDone(true)}
                />
              </div>
              <Button
                type="button"
                onClick={handleNext}
                disabled={!richDone}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-500 hover:to-purple-400 text-lg md:text-xl py-6 md:py-8 transition-all hover:scale-[1.02] shadow-lg cursor-pointer font-bold relative overflow-hidden group disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100"
              >
                <span className="relative z-10">{richDone ? "Que faire maintenant ?" : "Pensées en cours..."}</span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </Button>
            </>
          ) : (
            <>
              {/* Single thought display with typewriter effect */}
              <div className="min-h-[200px] flex items-center justify-center mb-8">
                <blockquote className="text-xl md:text-2xl text-purple-100 leading-relaxed italic text-center px-4 animate-fade-in relative">
                  <span className="text-6xl text-purple-400/30 absolute -top-4 -left-2">&ldquo;</span>
                  {chapter.innerThoughts[thoughtIndex]}
                  <span className="text-6xl text-purple-400/30 absolute -bottom-8 -right-2">&rdquo;</span>
                </blockquote>
              </div>

              {/* Thought progress */}
              <div className="flex items-center justify-center gap-3 mb-8">
                {chapter.innerThoughts.map((_, index) => (
                  <div
                    key={index}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === thoughtIndex
                        ? "bg-purple-300 scale-150"
                        : index < thoughtIndex
                          ? "bg-purple-400/50"
                          : "bg-gray-600"
                    }`}
                  />
                ))}
              </div>

              <Button
                type="button"
                onClick={handleNext}
                className="w-full bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-500 hover:to-purple-400 text-lg md:text-xl py-6 md:py-8 transition-all hover:scale-[1.02] shadow-lg cursor-pointer font-bold relative overflow-hidden group"
              >
                <span className="relative z-10">
                  {thoughtIndex < chapter.innerThoughts.length - 1 ? "Pensée suivante" : "Que faire maintenant ?"}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </Button>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}
