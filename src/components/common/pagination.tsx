import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface PaginationProps {
  totalPages: number
  initialPage?: number
  onPageChange?: (page: number) => void
}

export default function Pagination({ totalPages = 10, initialPage = 1, onPageChange }: PaginationProps) {
  const [currentPage, setCurrentPage] = useState(initialPage)

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
    onPageChange?.(page)
  }

  const renderPageNumbers = () => {
    const pages = []
    const maxVisiblePages = 5

    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1)
    }

    if (startPage > 1) {
      pages.push(
        <button
          key={1}
          onClick={() => handlePageChange(1)}
          className="h-9 w-9 rounded-md text-sm transition-colors hover:bg-accent"
        >
          1
        </button>,
      )

      if (startPage > 2) {
        pages.push(
          <span key="start-ellipsis" className="h-9 w-9 flex items-center justify-center">
            ...
          </span>,
        )
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={cn(
            "h-9 w-9 rounded-md text-sm transition-colors",
            currentPage === i ? "bg-primary text-primary-foreground" : "hover:bg-accent",
          )}
        >
          {i}
        </button>,
      )
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(
          <span key="end-ellipsis" className="h-9 w-9 flex items-center justify-center">
            ...
          </span>,
        )
      }

      pages.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className="h-9 w-9 rounded-md text-sm transition-colors hover:bg-accent"
        >
          {totalPages}
        </button>,
      )
    }

    return pages
  }

  return (
    <nav className="mx-auto flex w-full items-center justify-center space-x-1.5">
      <button
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={cn(
          "inline-flex h-0 w-9 items-center justify-center rounded-md text-sm transition-colors",
          currentPage === 1 ? "cursor-not-allowed opacity-50" : "hover:bg-accent",
        )}
        aria-label="Go to previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="flex items-center space-x-1.5">{renderPageNumbers()}</div>

      <button
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={cn(
          "inline-flex h-0 w-9 items-center justify-center rounded-md text-sm transition-colors",
          currentPage === totalPages ? "cursor-not-allowed opacity-50" : "hover:bg-accent",
        )}
        aria-label="Go to next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}

