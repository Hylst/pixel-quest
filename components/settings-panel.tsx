"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, Settings, Volume2, VolumeX, Zap, ZapOff } from "lucide-react"
import { playSound } from "@/lib/sound-effects"

interface SettingsPanelProps {
  onClose: () => void
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [effectsEnabled, setEffectsEnabled] = useState(true)

  useEffect(() => {
    const savedSettings = localStorage.getItem("gameSettings")
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings)
        setSoundEnabled(settings.soundEnabled ?? true)
        setEffectsEnabled(settings.effectsEnabled ?? true)
      } catch {
        // Ignore parse errors
      }
    }
  }, [])

  const saveSettings = (sound: boolean, effects: boolean) => {
    localStorage.setItem(
      "gameSettings",
      JSON.stringify({
        soundEnabled: sound,
        effectsEnabled: effects,
      }),
    )
  }

  const toggleSound = () => {
    const newValue = !soundEnabled
    setSoundEnabled(newValue)
    saveSettings(newValue, effectsEnabled)
    if (newValue) playSound("click")
  }

  const toggleEffects = () => {
    const newValue = !effectsEnabled
    setEffectsEnabled(newValue)
    saveSettings(soundEnabled, newValue)
    playSound("click")
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <Card className="max-w-md w-full p-6 md:p-8 bg-gray-900/95 border-2 border-cyan-400/50 relative">
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-cyan-400 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </Button>

        <div className="flex items-center gap-3 mb-8">
          <Settings className="w-6 h-6 text-cyan-400" />
          <h2 className="text-2xl font-bold text-cyan-400">Paramètres</h2>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-cyan-400/30">
            <div className="flex items-center gap-3">
              {soundEnabled ? (
                <Volume2 className="w-5 h-5 text-cyan-400" />
              ) : (
                <VolumeX className="w-5 h-5 text-gray-500" />
              )}
              <div>
                <h3 className="text-gray-100 font-bold">Effets sonores</h3>
                <p className="text-sm text-gray-400">Sons du jeu et interactions</p>
              </div>
            </div>
            <Button
              type="button"
              onClick={toggleSound}
              className={`cursor-pointer ${
                soundEnabled
                  ? "bg-cyan-400 text-gray-900 hover:bg-cyan-300"
                  : "bg-gray-700 text-gray-400 hover:bg-gray-600"
              } transition-all`}
            >
              {soundEnabled ? "Activé" : "Désactivé"}
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-cyan-400/30">
            <div className="flex items-center gap-3">
              {effectsEnabled ? (
                <Zap className="w-5 h-5 text-cyan-400" />
              ) : (
                <ZapOff className="w-5 h-5 text-gray-500" />
              )}
              <div>
                <h3 className="text-gray-100 font-bold">Effets visuels</h3>
                <p className="text-sm text-gray-400">Animations et lueurs</p>
              </div>
            </div>
            <Button
              type="button"
              onClick={toggleEffects}
              className={`cursor-pointer ${
                effectsEnabled
                  ? "bg-cyan-400 text-gray-900 hover:bg-cyan-300"
                  : "bg-gray-700 text-gray-400 hover:bg-gray-600"
              } transition-all`}
            >
              {effectsEnabled ? "Activé" : "Désactivé"}
            </Button>
          </div>

          <div className="p-4 bg-gray-800/50 rounded-lg border border-cyan-400/30">
            <h3 className="text-gray-100 font-bold mb-2">À propos</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Pixel Quest v1.0 - Un voyage nostalgique à travers les jeux vidéo rétro des années 90. Créé avec amour
              pour les passionnés de gaming vintage.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}
