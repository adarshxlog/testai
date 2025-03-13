// @ts-nocheck
import type React from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { ChevronDown, Plus } from "lucide-react"
import type { Dashboard } from "@/types/dashboard"

interface DashboardListProps {
  dashboards: Dashboard[]
  currentDashboardId: string | null
  onSelectDashboard: (id: string) => void
  onCreateDashboard: () => void
}

export const DashboardList: React.FC<DashboardListProps> = ({
  dashboards,
  currentDashboardId,
  onSelectDashboard,
  onCreateDashboard,
}) => {
  const currentDashboard = dashboards.find((d) => d.id === currentDashboardId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-[200px] justify-between">
          {currentDashboard ? currentDashboard.name : "Select Dashboard"}
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[200px]">
        {dashboards.map((dashboard) => (
          <DropdownMenuItem key={dashboard.id} onSelect={() => onSelectDashboard(dashboard.id)}>
            {dashboard.name}
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem onSelect={onCreateDashboard}>
          <Plus className="mr-2 h-4 w-4" />
          New Dashboard
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

