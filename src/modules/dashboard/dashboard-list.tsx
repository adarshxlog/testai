// @ts-nocheck
import type React from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { ChevronDown, Plus, ChevronLeft, ChevronRight } from "lucide-react"
import type { Dashboard } from "@/types/dashboard"

interface DashboardListProps {
  dashboards: Dashboard[]
  currentDashboardId: string | null
  onSelectDashboard: (id: string) => void
  onCreateDashboard: () => void
  onNavigateDashboard: (direction: 'prev' | 'next') => void
  currentDashboard?: Dashboard
}

export const DashboardList: React.FC<DashboardListProps> = ({
  dashboards,
  currentDashboardId,
  onSelectDashboard,
  onCreateDashboard,
  onNavigateDashboard,
  currentDashboard,
}) => {
  const predefinedDashboards = dashboards.filter(d => d.type === "predefined")
  const customDashboards = dashboards.filter(d => d.type === "custom" || !d.type)

  // Check if current dashboard has multiple pages
  const hasMultiplePages = currentDashboard?.type === "predefined" && 
                          currentDashboard.totalPages && 
                          currentDashboard.totalPages > 1

  // Only show navigation if the current dashboard has multiple pages
  // Remove the condition for multiple dashboards - only show for multi-page dashboards
  const shouldShowNavigation = hasMultiplePages

  // Get navigation label
  const getNavigationLabel = () => {
    if (hasMultiplePages) {
      const currentPage = currentDashboard?.currentPage || 1
      const totalPages = currentDashboard?.totalPages || 1
      return `Page ${currentPage} of ${totalPages}`
    }
    return "Navigate Dashboards"
  }

  // Check if previous button should be disabled
  const isPrevDisabled = () => {
    if (hasMultiplePages) {
      const currentPage = currentDashboard?.currentPage || 1
      return currentPage <= 1
    }
    return true // Always disabled if not multi-page
  }

  // Check if next button should be disabled
  const isNextDisabled = () => {
    if (hasMultiplePages) {
      const currentPage = currentDashboard?.currentPage || 1
      const totalPages = currentDashboard?.totalPages || 1
      return currentPage >= totalPages
    }
    return true // Always disabled if not multi-page
  }

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="w-[200px] justify-between">
            {currentDashboard ? currentDashboard.name : "Select Dashboard"}
            <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-[200px]">
          {predefinedDashboards.length > 0 && (
            <>
              <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase">
                Predefined
              </div>
              {predefinedDashboards.map((dashboard) => (
                <DropdownMenuItem key={dashboard.id} onSelect={() => onSelectDashboard(dashboard.id)}>
                  {dashboard.name}
                </DropdownMenuItem>
              ))}
            </>
          )}
          {customDashboards.length > 0 && (
            <>
              <div className="px-2 py-1 text-xs font-semibold text-gray-500 uppercase">
                Custom
              </div>
              {customDashboards.map((dashboard) => (
                <DropdownMenuItem key={dashboard.id} onSelect={() => onSelectDashboard(dashboard.id)}>
                  {dashboard.name}
                </DropdownMenuItem>
              ))}
            </>
          )}
          <DropdownMenuItem onSelect={onCreateDashboard}>
            <Plus className="mr-2 h-4 w-4" />
            New Custom Dashboard
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      
      {/* Navigation Arrows - Only show if current dashboard has multiple pages */}
      {shouldShowNavigation && (
        <div className="flex items-center gap-1">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onNavigateDashboard('prev')}
            className="p-2"
            title="Previous Page"
            disabled={isPrevDisabled()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          {/* Show page indicator for multi-page dashboards */}
          <span className="text-xs text-gray-600 px-2 py-1 bg-gray-100 rounded">
            {getNavigationLabel()}
          </span>
          
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onNavigateDashboard('next')}
            className="p-2"
            title="Next Page"
            disabled={isNextDisabled()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

