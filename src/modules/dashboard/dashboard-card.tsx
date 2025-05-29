// @ts-nocheck
import type React from "react"
import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Input } from "../../components/ui/input"
import { Button } from "../../components/ui/button"
import { Resizable } from "re-resizable"
import { X } from "lucide-react"
import type { DashboardCard } from "../../types/dashboard"

interface DashboardCardProps {
  card: DashboardCard
  isEditing: boolean
  onUpdate: (updates: Partial<DashboardCard>) => void
  onRemove: () => void
  canvasRef: React.RefObject<HTMLDivElement>
}

export const DashboardCard: React.FC<DashboardCardProps> = ({ card, isEditing, onUpdate, onRemove, canvasRef }) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [title, setTitle] = useState(card.title)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value)
  }

  const handleTitleBlur = () => {
    onUpdate({ title })
    setIsEditingTitle(false)
  }

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: any) => {
    if (canvasRef.current && cardRef.current) {
      const canvasRect = canvasRef.current.getBoundingClientRect()
      const cardRect = cardRef.current.getBoundingClientRect()

      const newX = card.x + info.delta.x
      const newY = card.y + info.delta.y

      onUpdate({
        x: Math.max(0, Math.min(newX, canvasRect.width - cardRect.width)),
        y: Math.max(0, Math.min(newY, canvasRect.height - cardRect.height)),
      })
    }
  }

  return (
    <motion.div
      ref={cardRef}
      drag={isEditing}
      dragMomentum={false}
      dragElastic={0}
      onDragEnd={handleDragEnd}
      initial={false}
      style={{
        position: "absolute",
        left: card.x,
        top: card.y,
        width: card.width,
        height: card.height,
      }}
    >
      <Resizable
        size={{ width: card.width, height: card.height }}
        onResizeStart={(e) => {
          e.stopPropagation()
        }}
        onResize={(e, direction, ref, d) => {
          const updatedWidth = card.width + d.width
          const updatedHeight = card.height + d.height
          ref.style.width = `${updatedWidth}px`
          ref.style.height = `${updatedHeight}px`
        }}
        onResizeStop={(e, direction, ref, d) => {
          onUpdate({
            width: card.width + d.width,
            height: card.height + d.height,
          })
        }}
        enable={{ bottom: isEditing, right: isEditing, bottomRight: isEditing }}
      >
        <Card className="h-full">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            {isEditingTitle ? (
              <Input
                value={title}
                onChange={handleTitleChange}
                onBlur={handleTitleBlur}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleTitleBlur()
                  }
                }}
                autoFocus
                className="max-w-[200px]"
              />
            ) : (
              <CardTitle
                className="text-sm font-medium cursor-pointer hover:text-primary transition-colors"
                onClick={() => isEditing && setIsEditingTitle(true)}
              >
                {card.title}
              </CardTitle>
            )}
            {isEditing && (
              <Button variant="ghost" size="sm" onClick={onRemove}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {card.type === "chart" && (
              <div className="flex h-[calc(100%-2rem)] items-center justify-center rounded-md border-2 border-dashed bg-muted/50 transition-colors hover:border-primary/50">
                <p className="text-sm text-muted-foreground">Chart Placeholder</p>
              </div>
            )}
            {card.type === "text" && (
              <textarea
                className="w-full h-[calc(100%-2rem)] p-2 text-sm bg-muted/50 border-2 border-dashed rounded-md resize-none focus:outline-none focus:border-primary/50"
                placeholder="Enter text here..."
                value={card.content}
                onChange={(e) => onUpdate({ content: e.target.value })}
                readOnly={!isEditing}
              />
            )}
            {card.type === "image" && (
              <div className="flex h-[calc(100%-2rem)] items-center justify-center rounded-md border-2 border-dashed bg-muted/50 transition-colors hover:border-primary/50">
                {card.content ? (
                  <img
                    src={card.content || "/placeholder.svg"}
                    alt="Card content"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">Image Placeholder</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </Resizable>
    </motion.div>
  )
}

