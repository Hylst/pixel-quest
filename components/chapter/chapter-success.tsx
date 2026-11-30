"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Trophy, Sparkles, ArrowRight } from "lucide-react"
import type { ChapterData } from "@/lib/types"
import { playSound } from "@/lib/sound-effects"
import { confetti } from "@/lib/visual-effects"
import Image from "next/image"
import { useChapterContent } from "@/hooks/use-chapter-content"
import { RichNarration } from "@/components/narration/rich-narration"
import { getChapterPortrait } from "@/lib/chapter-portraits"

interface ChapterSuccessProps {
  chapter: ChapterData
  chapterIndex: number
  totalChapters: number
  onContinue: () => void
}

export function ChapterSuccess({ chapter, chapterIndex, totalChapters, onContinue }: ChapterSuccessProps) {
  const [showReward, setShowReward] = useState(false)
  const [richDone, setRichDone] = useState(false)
  const { resolution, accent } = useChapterContent(chapterIndex)
  const useRich = resolution.blocks !== null && resolution.blocks.length > 0 && !resolution.error
  const portrait = getChapterPortrait(chapterIndex)

  useEffect(() => {
    confetti(100)
    setTimeout(() => setShowReward(true), 500)
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 animate-fade-in relative z-10">
      <div className="max-w-3xl w-full">
        {/* Illustration de victoire : desormais disponible pour TOUS les chapitres */}
        {portrait && (
          <div className="relative w-64 h-64 mx-auto mt-12 md:mt-0 mb-8 rounded-2xl overflow-hidden border-4 border-cyan-400 shadow-2xl animate-scale-in">
            <Image
              src={portrait.successPortrait || "/placeholder.svg"}
              alt={portrait.successAlt}
              fill
              sizes="256px"
              priority
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-cyan-900/40 to-transparent" />
            <div className="absolute top-4 right-4">
              <Trophy className="w-12 h-12 text-yellow-300 drop-shadow-lg animate-bounce" />
            </div>
          </div>
        )}

        <Card className="p-8 md:p-12 bg-gradient-to-br from-gray-900 via-cyan-900/30 to-gray-900 border-4 border-cyan-400 shadow-2xl text-center relative overflow-hidden">
          {/* Sparkles decorations */}
          <div className="absolute top-0 left-0 right-0 flex justify-around p-4">
            {[...Array(5)].map((_, i) => (
              <Sparkles
                key={i}
                className="w-6 h-6 text-cyan-300 animate-pulse"
                style={{ animationDelay: `${i * 200}ms` }}
              />
            ))}
          </div>

          <h3 className="text-3xl md:text-5xl font-bold text-cyan-300 mb-6 animate-fade-in-up">
            Chapitre terminé !
          </h3>

          {useRich ? (
            <div className="mb-8 px-4 text-left">
              <RichNarration
                blocks={resolution.blocks!}
                accentColor={accent}
                revealInterval={900}
                onComplete={() => setRichDone(true)}
              />
            </div>
          ) : (
            <p className="text-gray-200 mb-8 leading-relaxed text-lg md:text-xl px-4 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
              {chapter.successMessage}
            </p>
          )}

          {/* Reward showcase */}
          <div className={`bg-gradient-to-br from-cyan-500/20 via-cyan-400/10 to-cyan-500/20 p-8 md:p-10 rounded-2xl mb-8 border-2 border-cyan-400 transform transition-all duration-700 ${showReward ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}>
            <div className="text-8xl md:text-9xl mb-4 animate-bounce-slow">{chapter.reward}</div>
            <p className="text-cyan-300 text-xl md:text-2xl font-bold mb-3">Objet obtenu</p>
            <p className="text-white text-lg md:text-xl font-semibold">{chapter.rewardName}</p>
          </div>

          {/* Progress indicator */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[...Array(totalChapters)].map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-500 ${
                  i <= chapterIndex ? "w-12 bg-cyan-400" : "w-8 bg-gray-600"
                }`}
              />
            ))}
          </div>

          <Button
            type="button"
            onClick={() => {
              playSound("unlock")
              onContinue()
            }}
            disabled={useRich && !richDone}
            className="w-full bg-gradient-to-r from-cyan-500 to-cyan-400 text-gray-900 hover:from-cyan-400 hover:to-cyan-300 text-xl md:text-2xl py-8 transition-all hover:scale-[1.02] shadow-lg cursor-pointer font-bold relative overflow-hidden group disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100"
          >
            <span className="flex items-center justify-center gap-3 relative z-10">
              {chapterIndex < totalChapters - 1 ? "Continuer l'aventure" : "Terminer le Jeu"}
              <ArrowRight className="w-6 h-6" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
          </Button>
        </Card>
      </div>

      <style jsx>{`
        @keyframes scale-in {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-20px);
          }
        }
        
        .animate-scale-in {
          animation: scale-in 0.5s ease-out;
        }
        
        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
