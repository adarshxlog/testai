import { useState, useEffect } from "react"
import { useNavigate, useLocation } from 'react-router-dom';
import { Pencil, Save, LayoutGrid, Moon, Sun, User } from "lucide-react"
import { Button } from "../../components/ui/button"
import { DashboardCanvas } from "./dashboard-canvas"
import { DashboardList } from "./dashboard-list"
import { DashboardModal } from "./dashboard-modal"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../components/ui/dropdown-menu"
import type { DashboardState, Dashboard, DashboardCard } from "../../types/dashboard"

const DEFAULT_CARD: Omit<DashboardCard, "id" | "type"> = {
  title: "New Card",
  content: "",
  width: 300,
  height: 200,
  x: 0,
  y: 0,
}

export function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [state, setState] = useState<DashboardState>(() => {
    const savedState = localStorage.getItem("dashboardState")
    return savedState
      ? JSON.parse(savedState)
      : {
          dashboards: [
            {
              id: "default",
              name: "Default Dashboard",
              cards: [
                {
                  id: "card-1",
                  title: "Project Information",
                  type: "chart",
                  content: "",
                  width: 300,
                  height: 200,
                  x: 0,
                  y: 0,
                },
                {
                  id: "card-2",
                  title: "Budget Overview",
                  type: "chart",
                  content: "",
                  width: 300,
                  height: 200,
                  x: 320,
                  y: 0,
                },
                {
                  id: "card-3",
                  title: "Project Duration",
                  type: "chart",
                  content: "",
                  width: 300,
                  height: 200,
                  x: 640,
                  y: 0,
                },
              ],
            },
          ],
          currentDashboardId: "default",
          isEditing: false,
        }
  })

  const [theme, setTheme] = useState("light");
  const [currentDate, setCurrentDate] = useState(new Date())
  const [isNewDashboardModalOpen, setIsNewDashboardModalOpen] = useState(false)

  const userEmail = localStorage.getItem('email');
  const userRole = localStorage.getItem('role');

  // Reset location state when component mounts
  useEffect(() => {
    if (location.pathname === '/dashboard' && location.state?.fromAdmin) {
      navigate('/dashboard', { replace: true, state: {} });
    }
  }, [location, navigate]);

  useEffect(() => {
    localStorage.setItem("dashboardState", JSON.stringify(state))
  }, [state])

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const currentDashboard = state.dashboards.find((d) => d.id === state.currentDashboardId)!

  const handleAddCard = (type: "chart" | "text" | "image") => {
    const newCard: DashboardCard = {
      ...DEFAULT_CARD,
      id: `card-${Date.now()}`,
      type,
      x: Math.random() * 500,
      y: Math.random() * 300,
    }
    setState((prevState) => ({
      ...prevState,
      dashboards: prevState.dashboards.map((d) =>
        d.id === state.currentDashboardId ? { ...d, cards: [...d.cards, newCard] } : d,
      ),
    }))
  }

  const handleUpdateCard = (cardId: string, updates: Partial<DashboardCard>) => {
    setState((prevState) => ({
      ...prevState,
      dashboards: prevState.dashboards.map((d) =>
        d.id === state.currentDashboardId
          ? { ...d, cards: d.cards.map((c) => (c.id === cardId ? { ...c, ...updates } : c)) }
          : d,
      ),
    }))
  }

  const handleRemoveCard = (cardId: string) => {
    setState((prevState) => ({
      ...prevState,
      dashboards: prevState.dashboards.map((d) =>
        d.id === state.currentDashboardId ? { ...d, cards: d.cards.filter((c) => c.id !== cardId) } : d,
      ),
    }))
  }

  const handleCreateDashboard = (name: string) => {
    const newDashboard: Dashboard = {
      id: `dashboard-${Date.now()}`,
      name,
      cards: [],
    }
    setState((prevState) => ({
      ...prevState,
      dashboards: [...prevState.dashboards, newDashboard],
      currentDashboardId: newDashboard.id,
    }))
  }

  const handleSelectDashboard = (id: string) => {
    setState((prevState) => ({
      ...prevState,
      currentDashboardId: id,
    }))
  }

  const handleAutoLayout = () => {
    if (!currentDashboard) return

    const padding = 20
    const maxWidth = 1200
    let currentX = padding
    let currentY = padding
    let rowHeight = 0

    const newCards = currentDashboard.cards.map((card) => {
      if (currentX + card.width > maxWidth) {
        currentX = padding
        currentY += rowHeight + padding
        rowHeight = 0
      }

      const newCard = {
        ...card,
        x: currentX,
        y: currentY,
      }

      currentX += card.width + padding
      rowHeight = Math.max(rowHeight, card.height)

      return newCard
    })

    setState((prevState) => ({
      ...prevState,
      dashboards: prevState.dashboards.map((d) => (d.id === state.currentDashboardId ? { ...d, cards: newCards } : d)),
    }))
  }

  const toggleEditing = () => {
    setState((prevState) => ({ ...prevState, isEditing: !prevState.isEditing }))
  }

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

  const gotoAdminPage = () => {
    if (userRole === 'ADMIN') {
      navigate('/dashboard/admin', { state: { fromDashboard: true } });
    } else {
      alert('You are not authorized to access this page');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b">
        <div className="container mx-auto py-4 px-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Welcome, {userEmail}</h1>
            <p className="text-sm text-muted-foreground">{currentDate.toLocaleString()}</p>
          </div>
          <div className="flex items-center space-x-4">
            {userRole === 'ADMIN' && (
              <Button variant="outline" size="sm" onClick={gotoAdminPage} className="text-sm">
                <User className="mr-2 h-4 w-4" />
                Admin Dashboard
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-grow container mx-auto py-6 px-6">
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <DashboardList
            dashboards={state.dashboards}
            currentDashboardId={state.currentDashboardId}
            onSelectDashboard={handleSelectDashboard}
            onCreateDashboard={() => setIsNewDashboardModalOpen(true)}
          />
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={toggleEditing}>
              {state.isEditing ? (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Layout
                </>
              ) : (
                <>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit Layout
                </>
              )}
            </Button>
            {state.isEditing && (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Add Card
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => handleAddCard("chart")}>Add Chart</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => handleAddCard("text")}>Add Text</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => handleAddCard("image")}>Add Image</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button variant="outline" size="sm" onClick={handleAutoLayout}>
                  <LayoutGrid className="mr-2 h-4 w-4" />
                  Auto Layout
                </Button>
              </>
            )}
          </div>
        </div>

        {currentDashboard && (
          <div className="bg-muted rounded-lg p-4">
            <DashboardCanvas
              cards={currentDashboard.cards}
              isEditing={state.isEditing}
              onUpdateCard={handleUpdateCard}
              onRemoveCard={handleRemoveCard}
            />
          </div>
        )}
      </main>

      <DashboardModal
        isOpen={isNewDashboardModalOpen}
        onClose={() => setIsNewDashboardModalOpen(false)}
        onCreateDashboard={handleCreateDashboard}
      />
    </div>
  )
}