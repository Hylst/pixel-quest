"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Eye, Hand, MessageSquare, Package } from "lucide-react"
import type { GameType } from "@/lib/chapters-data"
import { playSound } from "@/lib/sound-effects"
import { screenShake, createFloatingText, confetti } from "@/lib/visual-effects"
import { ParticleSystem } from "@/components/particle-system"
import Image from "next/image"

interface PointClickGameProps {
  game: GameType
  onSuccess: () => void
}

interface SceneObject {
  id: string
  emoji: string
  x: number
  y: number
  name: string
  message: string
  hasKey?: boolean
  canCombine?: string[]
  combinedResult?: string
}

const sceneObjects: SceneObject[] = [
  {
    id: "palm",
    emoji: "🌴",
    x: 10,
    y: 20,
    name: "Palmier",
    message: "Un beau palmier. Il a l'air... interactif ? Non, c'est juste un palmier.",
  },
  {
    id: "chest",
    emoji: "📦",
    x: 75,
    y: 60,
    name: "Coffre",
    message: "Un vieux coffre. Fermé à clé. Comme c'est pratique.",
    canCombine: ["shell"],
    combinedResult: "Vous utilisez la clé trouvée sous le coquillage ! Le coffre s'ouvre !",
  },
  {
    id: "bottle",
    emoji: "🍾",
    x: 45,
    y: 75,
    name: "Bouteille",
    message: "Une bouteille de rhum vide. Quelqu'un est passé avant moi.",
  },
  { id: "skull", emoji: "💀", x: 85, y: 25, name: "Crâne", message: "Un crâne. Il sourit. Je n'aime pas ça." },
  {
    id: "parrot",
    emoji: "🦜",
    x: 25,
    y: 15,
    name: "Perroquet",
    message: "Le perroquet crie : 'PIÈCES DE HUIT !' Original.",
  },
  {
    id: "shell",
    emoji: "🐚",
    x: 60,
    y: 80,
    name: "Coquillage",
    message: "Un joli coquillage. Attendez... il y a quelque chose dessous !",
    hasKey: true,
  },
  { id: "crab", emoji: "🦀", x: 30, y: 70, name: "Crabe", message: "Un crabe. Il me regarde mechamment. Je recule." },
  { id: "anchor", emoji: "⚓", x: 90, y: 75, name: "Ancre", message: "Une ancre rouillee. Lourde. Inutile." },
  {
    id: "map",
    emoji: "🗺️",
    x: 55,
    y: 35,
    name: "Carte",
    message: "Une vieille carte. Elle mène... ailleurs. Pas utile pour l'instant.",
  },
  {
    id: "sword",
    emoji: "🗡️",
    x: 15,
    y: 55,
    name: "Épée",
    message: "Une épée plantée dans le sable. Je ne suis pas le roi Arthur.",
  },
  {
    id: "gem",
    emoji: "💎",
    x: 70,
    y: 40,
    name: "Gemme",
    message: "Une gemme brillante. Jolie mais ce n'est pas ce que je cherche.",
  },
  {
    id: "coconut",
    emoji: "🥥",
    x: 40,
    y: 25,
    name: "Noix de coco",
    message: "Une noix de coco. J'ai faim mais ce n'est pas le moment.",
  },
]

export function PointClickGame({ game, onSuccess }: PointClickGameProps) {
  const [found, setFound] = useState(false)
  const [clicks, setClicks] = useState(0)
  const [currentMessage, setCurrentMessage] = useState<string | null>(null)
  const [clickedObjects, setClickedObjects] = useState<string[]>([])
  const [inventory, setInventory] = useState<string[]>([])
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [showParticles, setShowParticles] = useState(false)
  const [particlePos, setParticlePos] = useState({ x: 0, y: 0 })
  const [hoveredObject, setHoveredObject] = useState<string | null>(null)
  const [gerardThought, setGerardThought] = useState<string | null>(null)
  const [actionMode, setActionMode] = useState<"look" | "use" | "talk">("look")

  const gerardComments: Record<string, string> = {
    palm: "Un palmier. Classique. Je pourrais grimper... si j'avais 40 ans de moins.",
    chest: "Ce coffre me rappelle quelque chose. Toujours verrouillé au début.",
    bottle: "Du rhum. Comme dans le jeu. Sauf que là ça sent vraiment mauvais.",
    skull: "Yorick, tu me reconnais ? Non ? C'est normal, t'es un crâne.",
    parrot: "Ce perroquet est programmé pour dire ça. Je le sais. MAIS C'EST ADORABLE.",
    shell: "Un coquillage. Dans Monkey Island, c'est souvent LÀ que ça se cache.",
    crab: "Ce crabe me juge. Je le sens. Il a raison.",
    anchor: "Une ancre. Pour un bateau. Que je n'ai pas. Logique des jeux d'aventure.",
    map: "Une carte au trésor ! Ah non, juste une carte. Me décevoir moi-même est un talent.",
    sword: "Excalibur du pauvre. Je vais la laisser là.",
    gem: "Brillant mais inutile. Comme mes diplômes.",
    coconut: "Une noix de coco. Je pourrais la combiner avec... quelque chose ? TOUT ?",
  }

  const handleClick = (obj: SceneObject, event: React.MouseEvent) => {
    if (found) return

    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2

    setClicks(clicks + 1)
    setClickedObjects((prev) => (prev.includes(obj.id) ? prev : [...prev, obj.id]))
    setCurrentMessage(obj.message)
    setGerardThought(gerardComments[obj.id] || "Intéressant...")
    playSound("click")
    
    // Visual feedback
    createFloatingText(obj.name, x, y, "#f59e0b")

    // Check for combination with selected item
    if (selectedItem && obj.canCombine?.includes(selectedItem)) {
      screenShake("medium")
      setCurrentMessage(obj.combinedResult || "Ça a marché !")
      setSelectedItem(null)
      setParticlePos({ x, y })
      setShowParticles(true)
      
      setTimeout(() => {
        playSound("success")
        setFound(true)
        confetti(80)
        setTimeout(() => {
          onSuccess()
        }, 2000)
      }, 1000)
      
      return
    }

    if (obj.hasKey) {
      setInventory([...inventory, obj.id])
      setParticlePos({ x, y })
      setShowParticles(true)
      screenShake("light")
      createFloatingText("+1 Clé !", x, y - 50, "#22d3ee")
    }
  }

  const selectInventoryItem = (itemId: string) => {
    playSound("click")
    setSelectedItem(selectedItem === itemId ? null : itemId)
  }

  return (
    <>
      {showParticles && (
        <ParticleSystem
          type="sparkle"
          count={12}
          x={particlePos.x}
          y={particlePos.y}
          onComplete={() => setShowParticles(false)}
        />
      )}
      
      <Card className="w-full max-w-6xl p-4 md:p-8 bg-gradient-to-br from-gray-900 via-amber-900/20 to-gray-900 border-2 border-amber-400 shadow-2xl">
        {/* Header with Gerard portrait */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-amber-400">
              <Image src="/pixel-quest/gerard-confused-beach.webp" alt="Gérard" fill className="object-cover" />
            </div>
            <div>
              <h4 className="text-2xl font-bold text-amber-300">L'Île aux Singes</h4>
              <p className="text-amber-500 text-sm">Style Point-and-Click classique</p>
            </div>
          </div>
          
          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setActionMode("look")
                playSound("click")
              }}
              className={`p-3 rounded-lg transition-all ${
                actionMode === "look"
                  ? "bg-amber-400 text-gray-900"
                  : "bg-gray-700 text-gray-400 hover:bg-gray-600"
              }`}
              title="Regarder"
            >
              <Eye className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setActionMode("use")
                playSound("click")
              }}
              className={`p-3 rounded-lg transition-all ${
                actionMode === "use"
                  ? "bg-amber-400 text-gray-900"
                  : "bg-gray-700 text-gray-400 hover:bg-gray-600"
              }`}
              title="Utiliser"
            >
              <Hand className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setActionMode("talk")
                playSound("click")
              }}
              className={`p-3 rounded-lg transition-all ${
                actionMode === "talk"
                  ? "bg-amber-400 text-gray-900"
                  : "bg-gray-700 text-gray-400 hover:bg-gray-600"
              }`}
              title="Parler"
            >
              <MessageSquare className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Inventory */}
        {inventory.length > 0 && (
          <div className="mb-4 p-3 bg-gray-900 rounded-lg border-2 border-cyan-400/50">
            <p className="text-cyan-400 text-sm mb-2 font-bold">Inventaire :</p>
            <div className="flex gap-2">
              {inventory.map((itemId) => {
                const obj = sceneObjects.find((o) => o.id === itemId)
                return (
                  <button
                    key={itemId}
                    type="button"
                    onClick={() => selectInventoryItem(itemId)}
                    className={`p-2 rounded cursor-pointer transition-all hover:scale-110 ${
                      selectedItem === itemId
                        ? "bg-cyan-500 ring-2 ring-cyan-300 scale-110"
                        : "bg-gray-700 hover:bg-gray-600"
                    }`}
                    title={obj?.name}
                  >
                    <span className="text-2xl">{obj?.emoji}</span>
                  </button>
                )
              })}
            </div>
            {selectedItem && <p className="text-cyan-300 text-xs mt-2 italic">Utilisez cet objet avec...</p>}
          </div>
        )}

        {/* Scene container */}
        <div className="relative bg-gradient-to-b from-sky-600 via-sky-400 to-amber-200 rounded-lg overflow-hidden border-4 border-amber-600/50 aspect-[16/10]">
          {/* Beach/Sand at bottom */}
          <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-amber-300 to-amber-200" />

          {/* Ocean waves with animation */}
          <div className="absolute top-[40%] left-0 right-0 h-8 bg-gradient-to-b from-blue-400/50 to-transparent animate-pulse" />

          {/* Sun */}
          <div className="absolute top-4 right-8 w-12 h-12 bg-yellow-300 rounded-full shadow-[0_0_30px_rgba(253,224,71,0.8)] animate-pulse" />

          {/* Birds flying */}
          <div className="absolute top-8 left-[20%] text-xl animate-float">🦅</div>
          <div className="absolute top-12 left-[40%] text-xl animate-float" style={{ animationDelay: "1s" }}>
            🦅
          </div>

          {/* Interactive objects */}
          {sceneObjects.map((obj) => (
            <button
              key={obj.id}
              type="button"
              onClick={(e) => handleClick(obj, e)}
              onMouseEnter={() => setHoveredObject(obj.id)}
              onMouseLeave={() => setHoveredObject(null)}
              disabled={found || inventory.includes(obj.id)}
              className={`absolute flex min-h-11 min-w-11 items-center justify-center transition-all duration-200 cursor-pointer text-3xl md:text-4xl ${
                inventory.includes(obj.id)
                  ? "opacity-30"
                  : clickedObjects.includes(obj.id)
                    ? "opacity-70"
                    : "opacity-100"
              } ${hoveredObject === obj.id ? "scale-125 drop-shadow-[0_0_15px_rgba(255,255,255,1)] animate-bounce" : ""} ${found && obj.hasKey ? "animate-pulse scale-150" : ""}`}
              style={{ left: `${obj.x}%`, top: `${obj.y}%`, transform: "translate(-50%, -50%)" }}
              title={obj.name}
            >
              {obj.emoji}
              {found && obj.hasKey && <span className="absolute -top-2 -right-2 text-2xl">🔑</span>}
            </button>
          ))}
        </div>

        {/* Message boxes - LucasArts style dual display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Scene description */}
          <div className="p-4 bg-gray-900 rounded-lg border-2 border-amber-400/50 min-h-[100px]">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-amber-400 font-bold uppercase">Description</span>
            </div>
            {currentMessage ? (
              <p className="text-amber-200 text-sm leading-relaxed animate-fade-in">{currentMessage}</p>
            ) : (
              <p className="text-gray-500 text-sm italic">Cliquez sur un objet pour l'examiner...</p>
            )}
          </div>

          {/* Gerard's thoughts */}
          <div className="p-4 bg-purple-900/30 rounded-lg border-2 border-purple-400/50 min-h-[100px]">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-purple-400 font-bold uppercase">Gérard pense</span>
            </div>
            {gerardThought ? (
              <p className="text-purple-200 text-sm leading-relaxed italic animate-fade-in">
                &ldquo;{gerardThought}&rdquo;
              </p>
            ) : (
              <p className="text-gray-500 text-sm italic">Les pensées de Gérard apparaîtront ici...</p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 p-4 bg-gray-800/50 rounded-lg border border-amber-400/30">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-400" />
              <span className="text-gray-300">
                Objets: <span className="text-cyan-400 font-bold">{clickedObjects.length}</span>
                <span className="text-gray-500">/{sceneObjects.length}</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Hand className="w-4 h-4 text-amber-400" />
              <span className="text-gray-300">
                Clics: <span className="text-amber-400 font-bold">{clicks}</span>
              </span>
            </div>
            {inventory.length > 0 && (
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-purple-400" />
                <span className="text-gray-300">
                  Inventaire: <span className="text-purple-400 font-bold">{inventory.length}</span>
                </span>
              </div>
            )}
          </div>
          
          {/* Progress bar */}
          <div className="flex-1 max-w-xs mx-4">
            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-500"
                style={{ width: `${(clickedObjects.length / sceneObjects.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {found && (
          <p className="text-center text-amber-400 mt-4 text-lg font-bold animate-pulse">
            Coffre ouvert ! La clé était sous le coquillage, évidemment.
          </p>
        )}
      </Card>

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translate(0, 0);
          }
          50% {
            transform: translate(100px, -20px);
          }
        }
        .animate-float {
          animation: float 8s ease-in-out infinite;
        }
      `}</style>
    </>
  )
}
