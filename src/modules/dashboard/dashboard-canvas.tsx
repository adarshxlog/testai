// @ts-nocheck
import type React from "react"
import { useRef } from "react"
import { DashboardCard } from "./dashboard-card"
import type { DashboardCard as DashboardCardType } from "../../types/dashboard"
import { User, Calendar, FileQuestion } from "lucide-react" // Import icons

interface DashboardCanvasProps {
  cards: DashboardCardType[]
  isEditing: boolean
  onUpdateCard: (cardId: string, updates: Partial<DashboardCardType>) => void
  onRemoveCard: (cardId: string) => void
  category?: "customer" | "calendar" | "default" // Add this prop
}

export const DashboardCanvas: React.FC<DashboardCanvasProps> = ({
  cards,
  isEditing,
  onUpdateCard,
  onRemoveCard,
  category = "default", // Default to "default"
}) => {
  const canvasRef = useRef<HTMLDivElement>(null)

  // Choose icon based on category
  const getNoDataIcon = () => {
    switch (category) {
      case "customer":
        return <User className="w-12 h-12 text-gray-300 mb-2" />
      case "calendar":
        return <Calendar className="w-12 h-12 text-gray-300 mb-2" />
      default:
        return <FileQuestion className="w-12 h-12 text-gray-300 mb-2" />
    }
  }

  return (
    <div ref={canvasRef} className="relative w-full h-[calc(100vh-240px)] min-h-[400px] overflow-auto">
      {cards.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-lg font-medium">
          {getNoDataIcon()}
          No data available
        </div>
      ) : (
        cards.map((card) => (
          <DashboardCard
            key={card.id}
            card={card}
            isEditing={isEditing}
            onUpdate={(updates) => onUpdateCard(card.id, updates)}
            onRemove={() => onRemoveCard(card.id)}
            canvasRef={canvasRef}
          />
        ))
      )}
    </div>
  )
}

