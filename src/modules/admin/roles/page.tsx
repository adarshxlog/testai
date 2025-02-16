"use client"

import { useState, useEffect } from "react"
import { Search, X, Plus, Info } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/use-toast"

interface Filter {
  value: string | string[]
  column: string
  operator: string
}

interface TableAccess {
  [key: string]: {
    filters: Filter[]
  }
}

interface Policy {
  policyName: string
  allowedModules: string[]
  tableAccess: TableAccess
}

interface Role {
  roleId: string
  roleName: string
  policies: Policy[]
}

interface User {
  userId: string
  email: string
  systemRole: string
  isActive: boolean
  roles: Role[]
}

interface ApiResponse {
  message: string
  status: number
  data: {
    users: User[]
    total: number
    offset: string
    limit: string
  }
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([])
  const [search, setSearch] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newRole, setNewRole] = useState({ roleName: "", policies: [] as Policy[] })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchRoles()
  }, [])

  const fetchRoles = async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      setError('No authentication token found')
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch(
        'http://localhost:5000/role-management/list-user-access-details?limit=10&offset=0',
        {
          method: 'GET',
          headers: {
            'Authorization': `${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      if (!response.ok) {
        throw new Error('Failed to fetch roles')
      }

      const data: ApiResponse = await response.json()
      
      // Extract unique roles from all users
      const allRoles = data.data.users.flatMap(user => user.roles)
      const uniqueRoles = Array.from(
        new Map(allRoles.map(role => [role.roleId, role])).values()
      )
      
      setRoles(uniqueRoles)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch roles')
      toast({
        title: "Error",
        description: "Failed to fetch roles. Please try again later.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filteredRoles = roles.filter((role) => 
    role.roleName.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = async () => {
    // Implement save functionality here
    setIsEditing(false)
    setSelectedRoles([])
    toast({
      title: "Success",
      description: "Roles updated successfully",
    })
  }

  const handleSelectAll = () => {
    if (selectedRoles.length === roles.length) {
      setSelectedRoles([])
    } else {
      setSelectedRoles(roles.map((role) => role.roleId))
    }
  }

  const handleDelete = async () => {
    // Implement delete functionality here
    setRoles(roles.filter((role) => !selectedRoles.includes(role.roleId)))
    setSelectedRoles([])
    toast({
      title: "Success",
      description: "Selected roles deleted successfully",
    })
  }

  const handleCreateRole = async () => {
    if (newRole.roleName) {
      // Implement role creation API call here
      const newRoleObj: Role = {
        roleId: crypto.randomUUID(),
        roleName: newRole.roleName,
        policies: newRole.policies,
      }
      setRoles([...roles, newRoleObj])
      setNewRole({ roleName: "", policies: [] })
      setShowCreateDialog(false)
      toast({
        title: "Success",
        description: "New role created successfully",
      })
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center p-8">Loading...</div>
  }

  if (error) {
    return <div className="text-destructive p-8">{error}</div>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-2">
          <Button variant="outline" size="icon">
            <Search className="h-4 w-4" />
          </Button>
          <Input
            placeholder="Search Roles"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button variant="default" onClick={handleSave}>
                Save
              </Button>
              <Button variant="outline" onClick={handleSelectAll}>
                Select all
              </Button>
              <Button variant="outline" onClick={handleDelete} className="text-destructive">
                Delete
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setIsEditing(true)}>
                Edit
              </Button>
              <Button onClick={() => setShowCreateDialog(true)}>Create Role</Button>
            </>
          )}
        </div>
      </div>

      <div className="rounded-md border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="p-4 text-left font-medium">Role Name</th>
              <th className="p-4 text-left font-medium">Assigned Policies</th>
            </tr>
          </thead>
          <tbody>
            {filteredRoles.map((role) => (
              <tr key={role.roleId} className="border-b">
                <td className="p-4">
                  {isEditing && (
                    <Checkbox
                      checked={selectedRoles.includes(role.roleId)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedRoles([...selectedRoles, role.roleId])
                        } else {
                          setSelectedRoles(selectedRoles.filter((id) => id !== role.roleId))
                        }
                      }}
                      className="mr-2"
                    />
                  )}
                  {role.roleName}
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {role.policies.map((policy) => (
                      <div key={policy.policyName} className="flex items-center rounded-full bg-muted px-2 py-1 text-xs">
                        {policy.policyName}
                        <Button variant="ghost" size="icon" className="h-6 w-6 ml-1">
                          <Info className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Role</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Role Name:</label>
              <Input
                value={newRole.roleName}
                onChange={(e) => setNewRole({ ...newRole, roleName: e.target.value })}
                placeholder="New Role"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Policy:</label>
              <Select
                value={newRole.policies[0]?.policyName || ""}
                onValueChange={(value) => 
                  setNewRole({ 
                    ...newRole, 
                    policies: [{ 
                      policyName: value,
                      allowedModules: [],
                      tableAccess: {}
                    }] 
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select policy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales_inventory">Sales Inventory</SelectItem>
                  <SelectItem value="sales_inventorymgmt">Sales Inventory Management</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateRole}>Create Role</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}