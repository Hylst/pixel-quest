"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BookOpen, Volume2, VolumeX } from "lucide-react"
import type { ChapterData } from "@/lib/types"
import { playSound } from "@/lib/sound-effects"
import Image from "next/image"
import { useChapterContent } from "@/hooks/use-chapter-content"
import { RichNarration } from "@/components/narration/rich-narration"

interface ChapterStoryProps {
  chapter: ChapterData
  chapterIndex?: number
  onContinue: () => void
}

export function ChapterStory({ chapter, chapterIndex, onContinue }: ChapterStoryProps) {
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [currentLine, setCurrentLine] = useState(0)
  const [richDone, setRichDone] = useState(false)
  const { narration, accent } = useChapterContent(chapterIndex ?? -1)
  const useRich = narration.blocks !== null && narration.blocks.length > 0 && !narration.error

  const handleContinue = () => {
    if (useRich && !richDone) return
    if (currentLine < chapter.story.length - 1 && !useRich) {
      playSound("click")
      setCurrentLine(currentLine + 1)
    } else {
      playSound("transition")
      onContinue()
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 animate-fade-in relative z-10">
      <div className="max-w-5xl w-full">
        {/* Hero Image with parallax effect */}
        <div className="relative w-full aspect-[16/10] sm:aspect-[21/9] mt-12 md:mt-0 mb-8 rounded-2xl overflow-hidden shadow-2xl border-4 border-cyan-400/50 group">
          {chapter.image && (
            <Image
              src={chapter.image}
              alt={chapter.title}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
          
          {/* Animated waves overlay for chapter 1 */}
          {chapter.icon === "🏝️" && (
            <>
              <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-cyan-500/20 to-transparent animate-pulse" />
              <div className="absolute bottom-12 left-0 right-0 h-2 bg-cyan-400/30 animate-wave" />
            </>
          )}
          
          {/* Chapter icon overlay */}
          <div className="absolute top-4 right-4 text-6xl md:text-7xl drop-shadow-2xl animate-float">
            {chapter.icon}
          </div>
          
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h2 className="text-2xl md:text-4xl font-bold text-white mb-2 drop-shadow-lg animate-fade-in">
              {chapter.title}
            </h2>
            <p className="text-cyan-300 text-sm md:text-base font-semibold drop-shadow-md">{chapter.subtitle}</p>
          </div>
        </div>

        <Card className="p-6 md:p-10 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 border-2 border-cyan-400/50 shadow-2xl relative overflow-hidden">
          {/* Ambient glow effect */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" />
          
          <div className="flex items-center justify-between gap-3 mb-8">
            <div className="flex items-center gap-3">
              <BookOpen className="w-7 h-7 text-cyan-400 animate-pulse" />
              <h3 className="text-lg md:text-xl font-bold text-cyan-300">Récit</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setSoundEnabled(!soundEnabled)
                playSound("click")
              }}
              className="p-2 rounded-lg bg-gray-700/50 hover:bg-gray-600 transition-colors"
            >
              {soundEnabled ? <Volume2 className="w-5 h-5 text-cyan-400" /> : <VolumeX className="w-5 h-5 text-gray-400" />}
            </button>
          </div>
          
          {useRich ? (
            <>
              <div className="mb-8">
                <RichNarration
                  blocks={narration.blocks!}
                  accentColor={accent}
                  onComplete={() => setRichDone(true)}
                />
              </div>
              <Button
                type="button"
                onClick={handleContinue}
                disabled={!richDone}
                className="w-full bg-gradient-to-r from-cyan-500 to-cyan-400 text-gray-900 hover:from-cyan-400 hover:to-cyan-300 text-lg md:text-xl py-6 md:py-8 transition-all hover:scale-[1.02] shadow-lg cursor-pointer font-bold relative overflow-hidden group disabled:opacity-40 disabled:cursor-not-allowed disabled:scale-100"
              >
                <span className="relative z-10">{richDone ? "Continuer" : "Lecture en cours..."}</span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </Button>
            </>
          ) : (
            <>
              {/* Story text with enhanced typography */}
              <div className="space-y-5 text-gray-200 leading-relaxed mb-8 text-base md:text-xl">
                {chapter.story.slice(0, currentLine + 1).map((line, index) => (
                  <p
                    key={index}
                    className="animate-fade-in-up opacity-0"
                    style={{
                      animationDelay: `${index * 150}ms`,
                      animationFillMode: "forwards",
                    }}
                  >
                    {line}
                  </p>
                ))}
              </div>

              {/* Progress indicator */}
              <div className="flex items-center gap-2 mb-6">
                {chapter.story.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                      index <= currentLine ? "bg-cyan-400" : "bg-gray-700"
                    }`}
                  />
                ))}
              </div>

              <Button
                type="button"
                onClick={handleContinue}
                className="w-full bg-gradient-to-r from-cyan-500 to-cyan-400 text-gray-900 hover:from-cyan-400 hover:to-cyan-300 text-lg md:text-xl py-6 md:py-8 transition-all hover:scale-[1.02] shadow-lg cursor-pointer font-bold relative overflow-hidden group"
              >
                <span className="relative z-10">
                  {currentLine < chapter.story.length - 1 ? "Suite" : "Continuer"}
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </Button>
            </>
          )}
        </Card>
      </div>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes wave {
          0%, 100% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(20px);
          }
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out;
        }
        
        .animate-wave {
          animation: wave 3s ease-in-out infinite;
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
