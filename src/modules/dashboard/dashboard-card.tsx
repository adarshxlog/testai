import type React from "react"
import { useState, useRef } from "react"
import { motion } from "framer-motion"
import type { PanInfo } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Input } from "../../components/ui/input"
import { Button } from "../../components/ui/button"
import { Resizable } from "re-resizable"
import { X } from "lucide-react"
import type { DashboardCard as DashboardCardModel } from "../../types/dashboard"

interface DashboardCardProps {
  card: DashboardCardModel
  isEditing: boolean
  onUpdate: (updates: Partial<DashboardCardModel>) => void
  onRemove: () => void
  canvasRef: React.RefObject<HTMLDivElement>
}

export const DashboardCard: React.FC<DashboardCardProps> = ({ card, isEditing, onUpdate, onRemove, canvasRef }) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [title, setTitle] = useState(card.title)
  const cardRef = useRef<HTMLDivElement>(null)

  const typeMeta: Record<
    DashboardCardModel["type"],
    { label: string; accent: string; tagColor: string; softBg: string }
  > = {
    chart: {
      label: "Chart Widget",
      accent: "from-primary/10 via-background to-card",
      tagColor: "bg-primary/15 text-primary",
      softBg: "bg-gradient-to-br from-primary/5 via-muted/40 to-background",
    },
    text: {
      label: "Notes",
      accent: "from-secondary/20 via-background to-card",
      tagColor: "bg-secondary/20 text-secondary-foreground",
      softBg: "bg-gradient-to-br from-secondary/10 via-muted/40 to-background",
    },
    image: {
      label: "Media",
      accent: "from-accent/30 via-background to-card",
      tagColor: "bg-accent/20 text-accent-foreground",
      softBg: "bg-gradient-to-br from-accent/10 via-muted/40 to-background",
    },
  }

  const meta = typeMeta[card.type] || typeMeta.chart

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value)
  }

  const handleTitleBlur = () => {
    onUpdate({ title })
    setIsEditingTitle(false)
  }

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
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
      whileHover={{ scale: isEditing ? 1.005 : 1.01 }}
      transition={{ type: "spring", stiffness: 260, damping: 25 }}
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
        handleWrapperClass="rounded-xl"
        handleStyles={{
          bottom: { cursor: isEditing ? "ns-resize" : "default" },
          right: { cursor: isEditing ? "ew-resize" : "default" },
          bottomRight: {
            cursor: isEditing ? "nwse-resize" : "default",
            borderRadius: "999px",
            background: isEditing ? "rgba(99,102,241,0.7)" : "transparent",
            width: "12px",
            height: "12px",
            right: "-6px",
            bottom: "-6px",
          },
        }}
      >
        <Card
          className={`h-full rounded-2xl border border-border/80 bg-gradient-to-br ${meta.accent} shadow-lg transition-all ${
            isEditing ? "ring-2 ring-primary/50 shadow-primary/20" : "hover:shadow-xl"
          }`}
        >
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
                className="flex items-center gap-2 text-sm font-semibold tracking-tight cursor-pointer hover:text-primary transition-colors"
                onClick={() => isEditing && setIsEditingTitle(true)}
              >
                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground bg-muted/60">
                  {meta.label}
                </span>
                {card.title}
              </CardTitle>
            )}
            {isEditing && (
              <Button variant="ghost" size="sm" onClick={onRemove} className="text-muted-foreground hover:text-destructive">
                <X className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="h-[calc(100%-2.75rem)]">
            {card.type === "chart" && (
              <div
                className={`${meta.softBg} flex h-full items-center justify-center rounded-xl border border-dashed border-primary/30 text-primary`}
              >
                <p className="text-sm font-medium text-primary/90">Chart placeholder</p>
              </div>
            )}
            {card.type === "text" && (
              <textarea
                className={`${meta.softBg} h-full w-full resize-none rounded-xl border border-transparent p-3 text-sm text-foreground shadow-inner focus:outline-none focus:ring-2 focus:ring-primary/40`}
                placeholder="Enter text here..."
                value={card.content}
                onChange={(e) => onUpdate({ content: e.target.value })}
                readOnly={!isEditing}
              />
            )}
            {card.type === "image" && (
              <div className={`${meta.softBg} flex h-full items-center justify-center rounded-xl border border-dashed border-accent/40`}>
                {card.content ? (
                  <img
                    src={card.content || "/placeholder.svg"}
                    alt="Card content"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">Image placeholder</p>
                )}
              </div>
            )}
          </CardContent>
          {isEditing && (
            <div className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-dashed border-primary/30 opacity-70" />
          )}
        </Card>
      </Resizable>
    </motion.div>
  )
}

