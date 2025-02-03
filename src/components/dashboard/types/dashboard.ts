export interface DashboardCard {
    id: string
    title: string
    width: number // Grid columns
    height: number // Grid rows
  }
  
  export interface Dashboard {
    id: string
    name: string
    cards: DashboardCard[]
  }
  
  