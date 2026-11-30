"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, Lightbulb, Clock } from "lucide-react"
import { playSound } from "@/lib/sound-effects"
import { useState } from "react"

interface HintsPanelProps {
  chapterIndex: number
  onClose: () => void
}

const chapterHints: Record<number, string[]> = {
  0: [
    "Cherchez des objets interactifs dans l'environnement. Ils brillent souvent !",
    "La clé est cachée quelque part sur la plage. Cliquez partout !",
    "Dans ce monde inspiré de Monkey Island, l'humour est la clé. Ne prenez rien trop au sérieux !",
  ],
  1: [
    "Les Gobliiins adorent les puzzles logiques. Pensez à la cause et à l'effet.",
    "L'ordre correct est : Clé, Poisson, Chaussette, Champignon, Chope, Pièce (🗝️🐟🧦🍄🍺🪙)",
    "Si quelque chose semble étrange, c'est probablement un indice !",
  ],
  2: [
    "Dans cet univers DOOM, la rapidité est essentielle. Restez en mouvement !",
    "Utilisez les flèches ↑↓ ou les boutons tactiles pour éviter les obstacles.",
    "Survivez jusqu'à 300 points pour gagner !",
  ],
  3: [
    "Le monde TRON fonctionne selon des règles numériques strictes.",
    "La séquence correcte est: A → C → B → D",
    "Dans le cyberespace, tout est question de timing et de précision.",
  ],
  4: [
    "Comme dans Lemmings, planifiez vos actions à l'avance.",
    "Le chemin du milieu est souvent le plus sûr.",
    "Parfois, la solution la plus simple est la bonne !",
  ],
  5: [
    "Prince of Persia demande précision et timing parfait.",
    "Arrêtez la barre quand elle est dans la zone verte (au milieu).",
    "La patience est une vertu dans les palais anciens.",
  ],
}

export function HintsPanel({ chapterIndex, onClose }: HintsPanelProps) {
  const [revealedHints, setRevealedHints] = useState<number[]>([])
  const hints = chapterHints[chapterIndex] || ["Aucun indice disponible pour ce chapitre."]

  const revealHint = (index: number) => {
    if (!revealedHints.includes(index)) {
      setRevealedHints([...revealedHints, index])
      playSound("unlock")
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
      <Card className="max-w-2xl w-full p-6 md:p-8 bg-gray-900/95 border-2 border-cyan-400/50 relative max-h-[90vh] overflow-y-auto">
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-cyan-400 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </Button>

        <div className="flex items-center gap-3 mb-8">
          <Lightbulb className="w-6 h-6 text-cyan-400" />
          <h2 className="text-2xl font-bold text-cyan-400">Indices</h2>
        </div>

        <div className="space-y-4">
          {hints.map((hint, index) => (
            <div
              key={index}
              className="p-4 bg-gray-800/50 rounded-lg border border-cyan-400/30 transition-all hover:border-cyan-400/50"
            >
              <div className="flex items-start gap-3">
                <div className="text-2xl">💡</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm text-cyan-400 font-bold">Indice {index + 1}</span>
                  </div>
                  {revealedHints.includes(index) ? (
                    <p className="text-gray-300 leading-relaxed animate-fade-in">{hint}</p>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => revealHint(index)}
                      className="bg-cyan-400 text-gray-900 hover:bg-cyan-300 cursor-pointer"
                    >
                      Révéler l&apos;indice
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-purple-900/30 rounded-lg border border-purple-400/30">
          <p className="text-sm text-gray-300 leading-relaxed">
            💡 <strong>Astuce :</strong> Essayez de résoudre les énigmes par vous-même d&apos;abord. Les indices sont là
            si vous êtes vraiment bloqué !
          </p>
        </div>
      </Card>
    </div>
  )
}
