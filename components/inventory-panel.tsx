"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { X, Package } from "lucide-react"

interface InventoryPanelProps {
  items: string[]
  onClose: () => void
}

export function InventoryPanel({ items, onClose }: InventoryPanelProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <Card className="max-w-xl w-full bg-gray-800/95 border-cyan-400/50">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Package className="w-7 h-7 text-cyan-400" />
              <h2 className="text-2xl font-bold text-cyan-400">Inventaire</h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="text-gray-300 hover:text-cyan-400 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Package className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <p>Votre inventaire est vide</p>
              <p className="text-sm mt-2">Terminez des chapitres pour obtenir des objets</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {items.map((item, index) => (
                <div
                  key={index}
                  className="aspect-square bg-gray-700/50 border-2 border-cyan-400/30 rounded-lg flex flex-col items-center justify-center p-4 hover:border-cyan-400 transition-colors"
                >
                  <div className="text-4xl mb-2">{item}</div>
                  <div className="text-xs text-gray-400 text-center">Objet {index + 1}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
