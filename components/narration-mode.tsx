"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Volume2, VolumeX, Pause, Play } from "lucide-react"

interface NarrationModeProps {
  text: string
  onComplete?: () => void
  autoPlay?: boolean
}

export function NarrationMode({ text, onComplete, autoPlay = true }: NarrationModeProps) {
  const [isNarrating, setIsNarrating] = useState(false)
  const [displayedText, setDisplayedText] = useState("")
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)

  useEffect(() => {
    if (autoPlay && !isNarrating) {
      startNarration()
    }
  }, [autoPlay])

  useEffect(() => {
    if (isNarrating && !isPaused && currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText((prev) => prev + text[currentIndex])
        setCurrentIndex((prev) => prev + 1)

        if (soundEnabled && Math.random() > 0.7) {
          playTypewriterSound()
        }
      }, 50)

      return () => clearTimeout(timer)
    } else if (currentIndex >= text.length && isNarrating) {
      setIsNarrating(false)
      onComplete?.()
    }
  }, [isNarrating, isPaused, currentIndex, text, soundEnabled, onComplete])

  const startNarration = () => {
    setIsNarrating(true)
    setCurrentIndex(0)
    setDisplayedText("")
    setIsPaused(false)
  }

  const togglePause = () => {
    setIsPaused(!isPaused)
  }

  const skipNarration = () => {
    setDisplayedText(text)
    setCurrentIndex(text.length)
    setIsNarrating(false)
    onComplete?.()
  }

  const playTypewriterSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = 800 + Math.random() * 200
    oscillator.type = "square"

    gainNode.gain.setValueAtTime(0.05, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.05)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.05)
  }

  return (
    <Card className="p-6 bg-gray-800/95 border-2 border-cyan-400 shadow-2xl glow-box-cyan">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {isNarrating && !isPaused && (
            <div className="flex gap-1">
              <div className="w-1 h-4 bg-cyan-400 animate-pulse" />
              <div className="w-1 h-4 bg-cyan-400 animate-pulse delay-100" />
              <div className="w-1 h-4 bg-cyan-400 animate-pulse delay-200" />
            </div>
          )}
          <span className="text-cyan-400 font-display text-sm">
            {isNarrating ? (isPaused ? "En pause" : "Narration...") : "Terminé"}
          </span>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="text-cyan-400 hover:text-cyan-300"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </Button>
          {isNarrating && (
            <Button variant="ghost" size="icon" onClick={togglePause} className="text-cyan-400 hover:text-cyan-300">
              {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
            </Button>
          )}
        </div>
      </div>

      <div className="min-h-[200px] text-gray-300 leading-relaxed text-lg font-retro mb-4">
        {displayedText}
        {isNarrating && <span className="inline-block w-2 h-5 bg-cyan-400 animate-pulse ml-1" />}
      </div>

      <div className="flex gap-2">
        {!isNarrating && currentIndex === 0 && (
          <Button onClick={startNarration} className="flex-1 bg-cyan-400 text-gray-900 hover:bg-cyan-300">
            Démarrer la narration
          </Button>
        )}
        {isNarrating && (
          <Button
            onClick={skipNarration}
            variant="outline"
            className="flex-1 border-cyan-400 text-cyan-400 hover:bg-cyan-400/20 bg-transparent"
          >
            Passer
          </Button>
        )}
      </div>
    </Card>
  )
}
