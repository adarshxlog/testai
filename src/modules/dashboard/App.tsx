import { useState, useEffect } from "react"
import { useNavigate, useLocation } from 'react-router-dom';
import { useFeatureAccess } from "@/contexts/FeatureAccessContext";
import { Pencil, Save, LayoutGrid, Moon, Sun, User } from "lucide-react"
import { getUserRoleFromToken, getUserEmailFromToken } from "@/utils/jwtUtils"
import { Button } from "../../components/ui/button"
import { DashboardCanvas } from "./dashboard-canvas"
import { DashboardList } from "./dashboard-list"
import { DashboardModal } from "./dashboard-modal"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../../components/ui/dropdown-menu"
import type { DashboardState, Dashboard, DashboardCard } from "../../types/dashboard"
import { LastUpdatedDisplay } from "../../components/dashboard/LastUpdatedDisplay"
import OverviewDashboard from "./predefined/OverviewDashboard"
import PayablesDashboard from "./predefined/PayableDashboard/PayablesPage1"
import PayablesPage2 from "./predefined/PayableDashboard/PayablesPage2"
import PayablesPage3 from "./predefined/PayableDashboard/PayablesPage3"
import CollectionsPage1 from "./predefined/CollectionsDashboard/CollectionsPage1";
import CollectionsPage2 from "./predefined/CollectionsDashboard/CollectionsPage2";
import CollectionsPage3 from "./predefined/CollectionsDashboard/CollectionsPage3";
import SalesPage1 from "./predefined/SalesDashboard/SalesPage1";
import SalesPage2 from "./predefined/SalesDashboard/SalesPage2";
import SalesPage3 from "./predefined/SalesDashboard/SalesPage3";
import SalesPage4 from "./predefined/SalesDashboard/SalesPage4";
import SalesPage5 from "./predefined/SalesDashboard/SalesPage5";
import SalesPage6 from "./predefined/SalesDashboard/SalesPage6";
import ProfitLossStatement from "./predefined/ProfitLossDashboard/ProfitLossPage";
import CashflowPage1 from "./predefined/CashflowDashboard/CashflowPage1";
import CashflowPage2 from "./predefined/CashflowDashboard/CashfowPage2";
import BalanceSheet from "./predefined/BalanceSheetDashboard/BalanceSheetPage1";
import StockPage1 from './predefined/StockDashboard/StockPage1'
import StockPage2 from './predefined/StockDashboard/StockPage2'
import  ReceivablesPage1  from './predefined/ReceivablesDashboard/ReceivablesPage1'
import ReceivablesPage2 from './predefined/ReceivablesDashboard/ReceivablesPage2'
import  ReceivablesPage3  from './predefined/ReceivablesDashboard/ReceivablesPage3'
import  ReceivablesPage4  from './predefined/ReceivablesDashboard/ReceivablesPage4'
import  ReceivablesPage5  from './predefined/ReceivablesDashboard/ReceivablesPage5'

const DEFAULT_CARD: Omit<DashboardCard, "id" | "type"> = {
  title: "New Card",
  content: "",
  width: 300,
  height: 200,
  x: 0,
  y: 0,
}

const PREDEFINED_DASHBOARDS: Dashboard[] = [
  {
    id: "overview",
    name: "Overview",
    cards: [],
    type: "predefined",
    predefinedType: "overview",
    currentPage: 1,
    totalPages: 1
  },
  {
    id: "sales",
    name: "Sales",
    cards: [],
    type: "predefined",
    predefinedType: "sales",
    currentPage: 1,
    totalPages: 6
  },
  {
    id:"receivables",
    name:"Receivables",
    cards:[],
    type:"predefined",
    predefinedType:"receivables",
    currentPage:1,
    totalPages:5  // Updated to 5 pages
  },
  {
    id: "payables",
    name: "Payables",
    cards: [],
    type: "predefined",
    predefinedType: "payables",
    currentPage: 1,
    totalPages: 3
  },
  {
    id: "stock",
    name: "Stock",
    cards: [],
    type: "predefined",
    predefinedType: "stock",
    currentPage: 1,
    totalPages: 2
  },
  {
    id:"collections",
    name: "Collections",
    cards: [],
    type: "predefined",
    predefinedType: "collections",
    currentPage: 1,
    totalPages: 3
  },

  {
    id: "profitLoss",
    name: "Profit & Loss",
    cards: [],
    type: "predefined",
    predefinedType: "profitLoss",
    currentPage: 1,
    totalPages: 1
  },
  {
    id:"balanceSheet",
    name:"Balance Sheet",
    cards:[],
    type:"predefined",
    predefinedType:"balanceSheet",
    currentPage:1,
    totalPages:1
  },
  {
    id: "cashflow",
    name: "Cashflow",
    cards: [],
    type: "predefined",
    predefinedType: "cashflow",
    currentPage: 1,
    totalPages: 2
  }
 
 
 
]

export function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const [refreshKey, setRefreshKey] = useState(0);
  const { refreshFeatures } = useFeatureAccess();
  
  const [state, setState] = useState<DashboardState>(() => {
    const savedState = localStorage.getItem("dashboardState")
    const defaultState = {
      dashboards: [
        ...PREDEFINED_DASHBOARDS,
        {
          id: "default",
          name: "Default Dashboard",
          type: "custom" as const,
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
      currentDashboardId: "overview",
      isEditing: false,
    }
    
    if (savedState) {
      const parsed = JSON.parse(savedState)
      const customDashboards = parsed.dashboards.filter((d: Dashboard) => d.type === "custom" || !d.type)
      
      return {
        ...parsed,
        dashboards: [...PREDEFINED_DASHBOARDS, ...customDashboards]
      }
    }
    
    return defaultState
  })

  const [theme, setTheme] = useState("light");
  const [currentDate, setCurrentDate] = useState(new Date())
  const [isNewDashboardModalOpen, setIsNewDashboardModalOpen] = useState(false)

  const userEmail = getUserEmailFromToken();
  const userRole = getUserRoleFromToken();

  useEffect(() => {
    if (location.pathname === '/dashboard' && location.state?.fromAdmin) {
      navigate('/dashboard', { replace: true, state: {} });
    }
  }, [location, navigate]);

  useEffect(() => {
    const customDashboards = state.dashboards.filter(d => d.type === "custom" || !d.type)
    const stateToSave = {
      ...state,
      dashboards: [...PREDEFINED_DASHBOARDS, ...customDashboards]
    }
    localStorage.setItem("dashboardState", JSON.stringify(stateToSave))
  }, [state])

  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const currentDashboard = state.dashboards.find((d) => d.id === state.currentDashboardId)!

  const handleRefreshDashboard = () => {
    setRefreshKey(prev => prev + 1);
  };

  const handleFeatureRefresh = async () => {
    try {
      await refreshFeatures();
      // Optional: Show a success message
      console.log('Features refreshed successfully');
    } catch (error) {
      console.error('Failed to refresh features:', error);
    }
  };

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
      type: "custom",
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
      isEditing: false,
    }))
  }

  const handleNavigateDashboard = (direction: 'prev' | 'next') => {
    const currentIndex = state.dashboards.findIndex(d => d.id === state.currentDashboardId)
    
    if (currentDashboard?.type === "predefined" && currentDashboard.totalPages && currentDashboard.totalPages > 1) {
      const currentPage = currentDashboard.currentPage || 1
      const totalPages = currentDashboard.totalPages
      
      let newPage = direction === 'next' ? currentPage + 1 : currentPage - 1
      
      if (newPage > totalPages) {
        newPage = totalPages
      }
      if (newPage < 1) {
        newPage = 1
      }
      
      if (newPage !== currentPage) {
        setState((prevState) => ({
          ...prevState,
          dashboards: prevState.dashboards.map((d) =>
            d.id === state.currentDashboardId ? { ...d, currentPage: newPage } : d
          ),
        }))
      }
    } else {
      let newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1
      
      if (newIndex >= state.dashboards.length) {
        newIndex = state.dashboards.length - 1
      }
      if (newIndex < 0) {
        newIndex = 0
      }
      
      if (newIndex !== currentIndex) {
        handleSelectDashboard(state.dashboards[newIndex].id)
      }
    }
  }

  const handleAutoLayout = () => {
    if (!currentDashboard || currentDashboard.type === "predefined") return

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
    if (currentDashboard?.type === "predefined") return
    setState((prevState) => ({ ...prevState, isEditing: !prevState.isEditing }))
  }

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light")
  }

  const gotoAdminPage = () => {
    if (userRole === 'ADMIN' || userRole==='SUPER_ADMIN') {
      navigate('/dashboard/admin', { state: { fromDashboard: true } });
    } else {
      alert('You are not authorized to access this page');
    }
  };

  const renderPredefinedPage = (predefinedType: string, currentPage: number) => {
    switch (predefinedType) {
      case "overview":
        return <OverviewDashboard key={refreshKey} onFeatureRefresh={handleFeatureRefresh} />

      case "payables":
        switch (currentPage) {
          case 1:
            return <PayablesDashboard key={refreshKey} />
          case 2:
            return <PayablesPage2 key={refreshKey} />
          case 3:
            return <PayablesPage3 key={refreshKey} />
          default:
            return <PayablesDashboard key={refreshKey} />
        }

      case "collections":
        switch (currentPage) {
          case 1:
            return <CollectionsPage1 key={refreshKey} />
          case 2:
            return <CollectionsPage2 key={refreshKey} />
          case 3:
            return <CollectionsPage3 key={refreshKey} />
          default:
            return <CollectionsPage1 key={refreshKey} />
        }

      case "sales":
        switch (currentPage) {
          case 1:
            return <SalesPage1 key={refreshKey} />
          case 2:
            return <SalesPage2 key={refreshKey} />
          case 3:
            return <SalesPage3 key={refreshKey} />
          case 4:
            return <SalesPage4 key={refreshKey} />
          case 5:
            return <SalesPage5 key={refreshKey} />
          case 6:
            return <SalesPage6 key={refreshKey} />
          default:
            return <SalesPage1 key={refreshKey} />
        }
      case "profitLoss":
        return <ProfitLossStatement key={refreshKey} />
      case "cashflow":
        switch (currentPage) {
          case 1:
            return <CashflowPage1 key={refreshKey} />
          case 2:
            return <CashflowPage2 key={refreshKey} />
          default:
            return <CashflowPage1 key={refreshKey} />
        }
      case "stock":
        switch (currentPage) {
          case 1:
            return <StockPage1 key={refreshKey} />
          case 2:
            return <StockPage2 key={refreshKey} />
          default:
            return <StockPage1 key={refreshKey} />
        }

      case "receivables":
        switch (currentPage) {
          case 1:
            return <ReceivablesPage1 key={refreshKey} />
          case 2:
            return <ReceivablesPage2 key={refreshKey} />
          case 3:
            return <ReceivablesPage3 key={refreshKey} />
          case 4:
            return <ReceivablesPage4 key={refreshKey} />
          case 5:
            return <ReceivablesPage5 key={refreshKey} />
          default:
            return <ReceivablesPage1 key={refreshKey} />
        }

      case "balanceSheet":
            return <BalanceSheet key={refreshKey} />
      default:
        return (
          <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Dashboard Not Found</h3>
              <p className="text-gray-600">The requested dashboard type "{predefinedType}" is not available.</p>
            </div>
          </div>
        )
    }
  }

  const renderDashboardContent = () => {
    if (currentDashboard?.type === "predefined") {
      const currentPage = currentDashboard.currentPage || 1
      return renderPredefinedPage(currentDashboard.predefinedType!, currentPage)
    }

    return (
      <div className="bg-muted rounded-lg p-4">
        <DashboardCanvas
          cards={currentDashboard?.cards || []}
          isEditing={state.isEditing}
          onUpdateCard={handleUpdateCard}
          onRemoveCard={handleRemoveCard}
        />
      </div>
    )
  }

  const isCustomDashboard = currentDashboard?.type !== "predefined"

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-card/40 to-muted/80 flex flex-col">
      <header className="border-b shadow-md">
        <div className="container mx-auto py-1.5 px-3 sm:px-6 flex flex-wrap justify-between items-center gap-2 text-foreground">
          <div>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight">Welcome, {userEmail}</h1>
            <p className="text-xs sm:text-sm text-muted-foreground">{currentDate.toLocaleString()}</p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            {(userRole === 'ADMIN' || userRole === 'SUPER_ADMIN') && (
              <Button variant="outline" size="sm" onClick={gotoAdminPage} className="text-sm">
                <User className="mr-2 h-4 w-4 gradient-primary rounded-full" />
                Admin Dashboard
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={toggleTheme}>
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-grow container mx-auto py-4 sm:py-6 px-3 sm:px-6">
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex justify-between items-center gap-4 w-full">
            <DashboardList
              dashboards={state.dashboards}
              currentDashboardId={state.currentDashboardId}
              onSelectDashboard={handleSelectDashboard}
              onCreateDashboard={() => setIsNewDashboardModalOpen(true)}
              onNavigateDashboard={handleNavigateDashboard}
              currentDashboard={currentDashboard}
            />

          </div>
          {isCustomDashboard && (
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
          )}
        </div>

        {renderDashboardContent()}
      </main>

      <DashboardModal
        isOpen={isNewDashboardModalOpen}
        onClose={() => setIsNewDashboardModalOpen(false)}
        onCreateDashboard={handleCreateDashboard}
      />
    </div>
  )
}