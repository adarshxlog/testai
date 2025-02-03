"use client"

import * as React from "react"
import { Pencil, Plus, X } from "lucide-react"
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd"
import { Resizable } from "re-resizable"

import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select"
import { Input } from "../../../components/ui/input"
import { DashboardDialog } from "./dashboard-dialog"
import type { Dashboard, DashboardCard } from "../types/dashboard"

const DEFAULT_CARD: DashboardCard = {
  id: "",
  title: "New Card",
  width: 1,
  height: 300,
}

export function Dashboard() {
  const [dashboards, setDashboards] = React.useState<Dashboard[]>([
    {
      id: "default",
      name: "Default Dashboard",
      cards: [
        { id: "project-info", title: "Project Information", width: 1, height: 300 },
        { id: "budget", title: "Budget Overview", width: 1, height: 300 },
        { id: "duration", title: "Project Duration", width: 1, height: 300 },
        { id: "work-status", title: "Project Work Status", width: 1, height: 300 }, 
        { id: "stage", title: "Projects by Stage", width: 1, height: 300 },
        { id: "completion", title: "Project Completion", width: 1, height: 300 },
      ],
    },
  ])
  const [currentDashboard, setCurrentDashboard] = React.useState("default")
  const [isEditing, setIsEditing] = React.useState(false)
  const [editingTitle, setEditingTitle] = React.useState<string | null>(null)

  const dashboard = dashboards.find((d) => d.id === currentDashboard)!

  const handleDragEnd = (result: any) => {
    if (!result.destination) return

    const items = Array.from(dashboard.cards)
    const [reorderedItem] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, reorderedItem)

    setDashboards(dashboards.map((d) => (d.id === currentDashboard ? { ...d, cards: items } : d)))
  }

  const handleAddCard = () => {
    const newCard = {
      ...DEFAULT_CARD,
      id: `card-${Date.now()}`,
    }
    setDashboards(dashboards.map((d) => (d.id === currentDashboard ? { ...d, cards: [...d.cards, newCard] } : d)))
  }

  const handleRemoveCard = (cardId: string) => {
    setDashboards(
      dashboards.map((d) => (d.id === currentDashboard ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) } : d)),
    )
  }

  const handleCreateDashboard = (name: string) => {
    const newDashboard: Dashboard = {
      id: `dashboard-${Date.now()}`,
      name,
      cards: [],
    }
    setDashboards([...dashboards, newDashboard])
    setCurrentDashboard(newDashboard.id)
  }

  const handleUpdateCardSize = (cardId: string, width: number, height: number) => {
    setDashboards(
      dashboards.map((d) =>
        d.id === currentDashboard
          ? {
              ...d,
              cards: d.cards.map((c) => (c.id === cardId ? { ...c, width, height } : c)),
            }
          : d,
      ),
    )
  }

  const handleUpdateCardTitle = (cardId: string, title: string) => {
    setDashboards(
      dashboards.map((d) =>
        d.id === currentDashboard
          ? {
              ...d,
              cards: d.cards.map((c) => (c.id === cardId ? { ...c, title } : c)),
            }
          : d,
      ),
    )
    setEditingTitle(null)
  }

  return (
    <div className="p-0">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Select value={currentDashboard} onValueChange={setCurrentDashboard}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select dashboard" />
            </SelectTrigger>
            <SelectContent>
              {dashboards.map((dashboard) => (
                <SelectItem key={dashboard.id} value={dashboard.id}>
                  {dashboard.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DashboardDialog onSave={handleCreateDashboard} />
        </div>
        <div className="flex items-center gap-2">
          {isEditing && (
            <Button variant="outline" size="sm" onClick={handleAddCard}>
              <Plus className="mr-2 h-4 w-4" />
              Add Card
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => setIsEditing(!isEditing)}>
            <Pencil className="mr-2 h-4 w-4" />
            {isEditing ? "Save Layout" : "Edit Layout"}
          </Button>
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="dashboard" direction="vertical">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {dashboard.cards.map((card, index) => (
                <Draggable key={card.id} draggableId={card.id} index={index} isDragDisabled={!isEditing}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={`${isEditing ? "cursor-move border-2 border-dashed" : ""}`}
                    >
                      <Resizable
                        size={{ width: "100%", height: card.height }}
                        enable={
                          isEditing
                            ? {
                                top: true,
                                right: true,
                                bottom: true,
                                left: true,
                                topRight: true,
                                bottomRight: true,
                                bottomLeft: true,
                                topLeft: true,
                              }
                            : {}
                        }
                        onResizeStop={(e, direction, ref, d) => {
                          handleUpdateCardSize(card.id, card.width, card.height + d.height)
                        }}
                      >
                        <Card className="h-full">
                          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            {editingTitle === card.id ? (
                              <Input
                                value={card.title}
                                onChange={(e) => handleUpdateCardTitle(card.id, e.target.value)}
                                onBlur={() => setEditingTitle(null)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    handleUpdateCardTitle(card.id, (e.target as HTMLInputElement).value)
                                  }
                                }}
                                autoFocus
                              />
                            ) : (
                              <CardTitle
                                className="text-sm font-medium"
                                onClick={() => isEditing && setEditingTitle(card.id)}
                              >
                                {card.title}
                              </CardTitle>
                            )}
                            {isEditing && (
                              <Button variant="ghost" size="sm" onClick={() => handleRemoveCard(card.id)}>
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </CardHeader>
                          <CardContent>
                            <div className="flex h-[calc(100%-2rem)] items-center justify-center rounded-md border-2 border-dashed">
                              <p className="text-sm text-muted-foreground">Chart Placeholder</p>
                            </div>
                          </CardContent>
                        </Card>
                      </Resizable>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  )
}

    