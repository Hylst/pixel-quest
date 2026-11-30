"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { User, Edit2, Save, X } from "lucide-react"
import { playSound } from "@/lib/sound-effects"

interface PlayerProfileData {
  name: string
  avatar: string
  createdAt: string
}

interface PlayerProfileProps {
  onClose: () => void
}

export function PlayerProfile({ onClose }: PlayerProfileProps) {
  const [profile, setProfile] = useState<PlayerProfileData>({
    name: "Joueur",
    avatar: "🎮",
    createdAt: new Date().toISOString(),
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(profile.name)

  useEffect(() => {
    const saved = localStorage.getItem("player-profile")
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setProfile(parsed)
        setEditName(parsed.name)
      } catch {
        // Ignore parse errors
      }
    }
  }, [])

  const avatarOptions = ["🎮", "👾", "🕹️", "🎯", "🎲", "🎪", "🎨", "🎭", "🎸", "🦸"]

  const saveProfile = (newProfile: PlayerProfileData) => {
    localStorage.setItem("player-profile", JSON.stringify(newProfile))
    setProfile(newProfile)
    setIsEditing(false)
    playSound("success")
  }

  const handleNameChange = () => {
    saveProfile({ ...profile, name: editName })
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
          <User className="w-6 h-6 text-cyan-400" />
          <h2 className="text-2xl font-bold text-cyan-400">Profil Joueur</h2>
        </div>

        <div className="space-y-6">
          <div className="flex flex-col items-center gap-4">
            <div className="text-6xl bg-gray-800 p-6 rounded-full border-2 border-cyan-400/50">{profile.avatar}</div>

            {isEditing && (
              <div className="grid grid-cols-5 gap-2 animate-fade-in">
                {avatarOptions.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setProfile({ ...profile, avatar: emoji })
                      playSound("click")
                    }}
                    className={`text-3xl p-3 rounded-lg transition-all hover:scale-110 cursor-pointer ${
                      profile.avatar === emoji
                        ? "bg-cyan-400/30 border-2 border-cyan-400"
                        : "bg-gray-800 border border-gray-700 hover:border-cyan-400/50"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-2 block">Nom du joueur</label>
            {isEditing ? (
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-gray-800 border-cyan-400/50 text-gray-100"
                maxLength={20}
              />
            ) : (
              <p className="text-xl text-gray-100 font-bold">{profile.name}</p>
            )}
          </div>

          <div>
            <label className="text-sm text-gray-400 mb-2 block">Membre depuis</label>
            <p className="text-gray-300">
              {new Date(profile.createdAt).toLocaleDateString("fr-FR", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            {isEditing ? (
              <>
                <Button
                  type="button"
                  onClick={handleNameChange}
                  className="flex-1 bg-cyan-400 text-gray-900 hover:bg-cyan-300 cursor-pointer"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Sauvegarder
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    setIsEditing(false)
                    setEditName(profile.name)
                    playSound("click")
                  }}
                  variant="outline"
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800 cursor-pointer"
                >
                  Annuler
                </Button>
              </>
            ) : (
              <Button
                type="button"
                onClick={() => {
                  setIsEditing(true)
                  playSound("click")
                }}
                className="w-full bg-gray-700 text-gray-100 hover:bg-gray-600 cursor-pointer"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Modifier le profil
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
