import {
  Users,
  Database,
  Boxes,
  Shield,
  BookOpen,
  Calendar,
  Plus,
  Search,
  Edit,
  Trash2,
  UserPlus,
  UserMinus,
  Lock,
  Key,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"
import axios from "axios"

const getActionIcon = (action) => {
  switch (action) {
    case "created":
      return <Plus className="h-4 w-4" />
    case "modified":
      return <Edit className="h-4 w-4" />
    case "deleted":
      return <Trash2 className="h-4 w-4" />
    case "added":
      return <UserPlus className="h-4 w-4" />
    case "removed":
      return <UserMinus className="h-4 w-4" />
    case "locked":
      return <Lock className="h-4 w-4" />
    case "permission_changed":
      return <Key className="h-4 w-4" />
    default:
      return <Edit className="h-4 w-4" />
  }
}

const getActionColor = (action) => {
  switch (action) {
    case "created":
      return "bg-green-500/10 text-green-500"
    case "modified":
      return "bg-blue-500/10 text-blue-500"
    case "deleted":
      return "bg-red-500/10 text-red-500"
    case "added":
      return "bg-green-500/10 text-green-500"
    case "removed":
      return "bg-orange-500/10 text-orange-500"
    case "locked":
      return "bg-red-500/10 text-red-500"
    case "permission_changed":
      return "bg-purple-500/10 text-purple-500"
    default:
      return "bg-gray-500/10 text-gray-500"
  }
}

export default function Overview() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const userLogs = [
    {
      user: "John Doe",
      action: "modified",
      target: "Sales Policy",
      details: "Updated access permissions for North America region",
      timestamp: "2025-02-15 14:23:45",
      ipAddress: "192.168.1.100",
      userAgent: "Chrome/120.0.0.0",
    },
    {
      user: "Jane Smith",
      action: "created",
      target: "Regional Manager Role",
      details: "Created new role with sales management permissions",
      timestamp: "2025-02-15 14:15:30",
      ipAddress: "192.168.1.101",
      userAgent: "Firefox/121.0",
    },
    {
      user: "Mike Johnson",
      action: "permission_changed",
      target: "User Permissions",
      details: "Modified access levels for sales team",
      timestamp: "2025-02-15 13:45:22",
      ipAddress: "192.168.1.102",
      userAgent: "Safari/17.2",
    },
    {
      user: "Sarah Wilson",
      action: "added",
      target: "Sales Team",
      details: "Added 3 new members to sales team",
      timestamp: "2025-02-15 13:30:15",
      ipAddress: "192.168.1.103",
      userAgent: "Edge/120.0.0.0",
    },
    {
      user: "Alex Brown",
      action: "locked",
      target: "User Account",
      details: "Account locked due to multiple failed login attempts",
      timestamp: "2025-02-15 13:15:00",
      ipAddress: "192.168.1.104",
      userAgent: "Chrome/120.0.0.0",
    },
    {
      user: "Emily Davis",
      action: "deleted",
      target: "Temporary Policy",
      details: "Removed expired temporary access policy",
      timestamp: "2025-02-15 13:00:45",
      ipAddress: "192.168.1.105",
      userAgent: "Firefox/121.0",
    },
  ]

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedUser, setSelectedUser] = useState(null)
  const [statsData, setStatsData] = useState({
    users: 0,
    tables: 0,
    modules: 0,
    roles: 0,
    policies: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOverviewData = async () => {
      try {
        const token = localStorage.getItem("token") // Assuming token is stored in localStorage
        const response = await axios.get(`${API_BASE_URL}/overview`, {
          headers: { 
            "accept": "*/*", 
            Authorization: `${token}` 
          },
        })
        
        if (response.data && response.data.status === 200) {
          setStatsData(response.data.data)
        }
        setLoading(false)
      } catch (error) {
        console.error("Failed to fetch overview data:", error)
        setLoading(false)
      }
    }

    fetchOverviewData()
  }, [])

  const users = [...new Set(userLogs.map((log) => log.user))]
  const filteredUsers = users.filter((user) =>
    user.toLowerCase().includes(searchTerm.toLowerCase())
  )
  const userActivities = selectedUser
    ? userLogs.filter((log) => log.user === selectedUser)
    : []

  const stats = [
    { title: "Number of Users", value: statsData.users.toString(), icon: Users },
    { title: "Number of Tables", value: statsData.tables.toString(), icon: Database },
    { title: "Number of Modules", value: statsData.modules.toString(), icon: Boxes },
    { title: "Number of Roles", value: statsData.roles.toString(), icon: Shield },
    { title: "Number of Policies", value: statsData.policies.toString(), icon: BookOpen },
    // {
    //   title: "Period",
    //   value: "03 Jan 2025 - 03 Feb 2025",
    //   icon: Calendar,
    // },
  ]

  // const quickActions = [
  //   { label: "Add User", icon: Plus },
  //   { label: "Search Policies", icon: Search },
  // ]

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold ml-5">Overview</h1>
        {/* <div className="flex gap-2">
          {quickActions.map((action) => (
            <Button key={action.label} variant="outline" className="gap-2">
              <action.icon className="h-4 w-4" />
              {action.label}
            </Button>
          ))}
        </div> */}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          <p>Loading stats...</p>
        ) : (
          stats.map((stat) => (
            <Card key={stat.title} className="h-48 p-6">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}