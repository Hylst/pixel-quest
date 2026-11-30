"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { X, Cloud, CloudOff, Download, Upload, Trash2, Check } from "lucide-react"
import { saveToCloud, loadFromCloud, syncWithCloud, deleteCloudSave, type CloudSaveData } from "@/lib/cloud-save"

interface CloudSavePanelProps {
  onClose: () => void
}

export function CloudSavePanel({ onClose }: CloudSavePanelProps) {
  const [cloudData, setCloudData] = useState<CloudSaveData | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const [lastAction, setLastAction] = useState<string>("")

  useEffect(() => {
    loadCloudData()
  }, [])

  const loadCloudData = () => {
    const data = loadFromCloud()
    setCloudData(data)
  }

  const handleSync = async () => {
    setIsSyncing(true)
    const data = await syncWithCloud()
    setCloudData(data)
    setIsSyncing(false)
    setLastAction("Synchronisation réussie")
    setTimeout(() => setLastAction(""), 3000)
  }

  const handleUpload = async () => {
    let progress = {}
    try {
      progress = JSON.parse(localStorage.getItem("gameProgress") || "{}")
    } catch {
      progress = {}
    }
    const success = await saveToCloud(progress)
    if (success) {
      setLastAction("Sauvegarde envoyée")
      loadCloudData()
    }
    setTimeout(() => setLastAction(""), 3000)
  }

  const handleDelete = async () => {
    if (confirm("Êtes-vous sûr de vouloir supprimer votre sauvegarde cloud ?")) {
      const success = await deleteCloudSave()
      if (success) {
        setCloudData(null)
        setLastAction("Sauvegarde supprimée")
      }
      setTimeout(() => setLastAction(""), 3000)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-fade-in">
      <Card className="max-w-2xl w-full p-6 bg-gray-900/95 border-2 border-cyan-400 shadow-2xl max-h-[80vh] overflow-y-auto glow-box-cyan">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Cloud className="w-6 h-6 text-cyan-400 glow-cyan" />
            <h3 className="text-2xl font-bold text-cyan-400 font-display glow-cyan">Sauvegarde Cloud</h3>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-gray-400 hover:text-cyan-400">
            <X className="w-6 h-6" />
          </Button>
        </div>

        {lastAction && (
          <div className="mb-4 p-3 bg-cyan-400/20 border border-cyan-400 rounded flex items-center gap-2 animate-fade-in">
            <Check className="w-5 h-5 text-cyan-400" />
            <span className="text-cyan-400 font-retro">{lastAction}</span>
          </div>
        )}

        <div className="space-y-4">
          {cloudData ? (
            <>
              <div className="bg-gray-800/50 p-4 rounded border border-cyan-400/30">
                <p className="text-gray-400 text-sm mb-2 font-retro">ID Joueur</p>
                <p className="text-cyan-400 font-mono text-sm break-all">{cloudData.userId}</p>
              </div>

              <div className="bg-gray-800/50 p-4 rounded border border-cyan-400/30">
                <p className="text-gray-400 text-sm mb-2 font-retro">Dernière sauvegarde</p>
                <p className="text-gray-300 font-retro">{new Date(cloudData.lastSaved).toLocaleString("fr-FR")}</p>
              </div>

              <div className="bg-gray-800/50 p-4 rounded border border-cyan-400/30">
                <p className="text-gray-400 text-sm mb-3 font-retro">Progression</p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 font-retro">Chapitres complétés</p>
                    <p className="text-cyan-400 text-xl font-bold font-display">
                      {cloudData.gameProgress.stats?.chaptersCompleted ?? 0}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 font-retro">Succès débloqués</p>
                    <p className="text-cyan-400 text-xl font-bold font-display">
                      {cloudData.gameProgress.achievements?.filter((achievement) => achievement?.unlocked).length ?? 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSync}
                  disabled={isSyncing}
                  className="flex-1 bg-cyan-400 text-gray-900 hover:bg-cyan-300"
                >
                  <Download className="w-4 h-4 mr-2" />
                  {isSyncing ? "Synchronisation..." : "Synchroniser"}
                </Button>
                <Button
                  onClick={handleUpload}
                  variant="outline"
                  className="flex-1 border-cyan-400 text-cyan-400 hover:bg-cyan-400/20 bg-transparent"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Sauvegarder
                </Button>
              </div>

              <Button
                onClick={handleDelete}
                variant="outline"
                className="w-full border-red-500 text-red-500 hover:bg-red-500/20 bg-transparent"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Supprimer la sauvegarde cloud
              </Button>
            </>
          ) : (
            <div className="text-center py-8">
              <CloudOff className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 mb-4 font-retro">Aucune sauvegarde cloud trouvée</p>
              <Button onClick={handleUpload} className="bg-cyan-400 text-gray-900 hover:bg-cyan-300">
                <Upload className="w-4 h-4 mr-2" />
                Créer une sauvegarde cloud
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
