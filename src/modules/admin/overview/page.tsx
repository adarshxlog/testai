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
import { useState } from "react"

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

  const users = [...new Set(userLogs.map((log) => log.user))]
  const filteredUsers = users.filter((user) =>
    user.toLowerCase().includes(searchTerm.toLowerCase())
  )
  const userActivities = selectedUser
    ? userLogs.filter((log) => log.user === selectedUser)
    : []

  const stats = [
    { title: "Number of Users", value: "1,239", icon: Users },
    { title: "Number of Tables", value: "13", icon: Database },
    { title: "Number of Modules", value: "6", icon: Boxes },
    { title: "Number of Roles", value: "29", icon: Shield },
    { title: "Number of Policies", value: "31", icon: BookOpen },
    {
      title: "Period",
      value: "03 Jan 2025 - 03 Feb 2025",
      icon: Calendar,
      className: "col-span-2",
    },
  ]

  const quickActions = [
    { label: "Add User", icon: Plus },
    { label: "Search Policies", icon: Search },
  ]

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Overview</h1>
        <div className="flex gap-2">
          {quickActions.map((action) => (
            <Button key={action.label} variant="outline" className="gap-2">
              <action.icon className="h-4 w-4" />
              {action.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title} className={stat.className}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
        <Card>
          <CardHeader>
            <CardTitle>Search User Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Search user..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="mb-4"
            />
            <div className=" overflow-y-auto space-y-2 pr-2 max-h-20 grid gap-4 md:grid-cols-1 lg:grid-cols-2">
              {filteredUsers.map((user) => (
                <Dialog key={user}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => setSelectedUser(user)}
                    >
                      {user}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{user}&apos;s Activity</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {userActivities.map((log, i) => (
                        <div key={i} className="border p-4 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">
                              {log.action.charAt(0).toUpperCase() +
                                log.action.slice(1)}
                            </span>
                            <time className="text-sm text-muted-foreground">
                              {log.timestamp}
                            </time>
                          </div>
                          <p className="text-sm">{log.details}</p>
                          <div className="text-xs text-muted-foreground">
                            IP: {log.ipAddress} | Browser: {log.userAgent}
                          </div>
                        </div>
                      ))}
                    </div>
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}