import { useState, useEffect, useCallback } from "react"

interface Position {
  x: number
  y: number
}

export const useDraggable = (id: string, initialPosition: Position) => {
  const [position, setPosition] = useState<Position>(initialPosition)

  const handleDragStart = useCallback(
    (e: DragEvent) => {
      if (e.target instanceof HTMLElement && e.target.id === id) {
        const rect = e.target.getBoundingClientRect()
        const offsetX = e.clientX - rect.left
        const offsetY = e.clientY - rect.top
        e.dataTransfer?.setData("text/plain", JSON.stringify({ id, offsetX, offsetY }))
      }
    },
    [id],
  )

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault()
    e.dataTransfer!.dropEffect = "move"
  }, [])

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault()
      const data = e.dataTransfer?.getData("text/plain")
      if (data) {
        const { id: draggedId, offsetX, offsetY } = JSON.parse(data)
        if (draggedId === id) {
          const newX = e.clientX - offsetX
          const newY = e.clientY - offsetY
          setPosition({ x: newX, y: newY })
        }
      }
    },
    [id],
  )

  useEffect(() => {
    document.addEventListener("dragstart", handleDragStart)
    document.addEventListener("dragover", handleDragOver)
    document.addEventListener("drop", handleDrop)

    return () => {
      document.removeEventListener("dragstart", handleDragStart)
      document.removeEventListener("dragover", handleDragOver)
      document.removeEventListener("drop", handleDrop)
    }
  }, [handleDragStart, handleDragOver, handleDrop])

  return { position, setPosition }
}

