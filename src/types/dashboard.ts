export interface DashboardCard {
    id: string
    title: string
    type: "chart" | "text" | "image"
    content: string
    width: number
    height: number
    x: number
    y: number
  }
  
  export interface Dashboard {
    id: string
    name: string
    cards: DashboardCard[]
  }
  
  export interface DashboardState {
    dashboards: Dashboard[]
    currentDashboardId: string | null
    isEditing: boolean
  }
  