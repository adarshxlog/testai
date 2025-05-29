// @ts-nocheck
import type React from "react"
import { useRef } from "react"
import { DashboardCard } from "./dashboard-card"
import type { DashboardCard as DashboardCardType } from "../../types/dashboard"

interface DashboardCanvasProps {
  cards: DashboardCardType[]
  isEditing: boolean
  onUpdateCard: (cardId: string, updates: Partial<DashboardCardType>) => void
  onRemoveCard: (cardId: string) => void
}

export const DashboardCanvas: React.FC<DashboardCanvasProps> = ({ cards, isEditing, onUpdateCard, onRemoveCard }) => {
  const canvasRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={canvasRef} className="relative w-full h-[calc(100vh-240px)] min-h-[400px] overflow-auto">
      {cards.map((card) => (
        <DashboardCard
          key={card.id}
          card={card}
          isEditing={isEditing}
          onUpdate={(updates) => onUpdateCard(card.id, updates)}
          onRemove={() => onRemoveCard(card.id)}
          canvasRef={canvasRef}
        />
      ))}
    </div>
  )
}

