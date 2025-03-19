import { useState, useEffect } from "react"
import { Search, X, Plus, Info, Edit, UserPlus, AlignJustifyIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css'
import Pagination from "@/components/common/pagination" // <-- Ensure you have this component available

// Define interfaces based on API responses
interface Policy {
  policyId: string
  policyName: string
  allowedModules: string[]
  tableAccess: any[]
}

interface Role {
  roleId: string
  roleName: string
  description: string
  createdAt: string
  updatedAt: string
  policies: Policy[]
}

interface AvailablePolicy {
  guid: string
  name: string
}

export default function RolesPage() {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [roles, setRoles] = useState<Role[]>([])
  const [search, setSearch] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  // Add new state for policy assignment
  const [showAssignPolicyDialog, setShowAssignPolicyDialog] = useState(false)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>("")
  const [newRole, setNewRole] = useState({
    roleName: "",
    description: "",
    policyIds: [] as string[],
  })
  const [availablePolicies, setAvailablePolicies] = useState<AvailablePolicy[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const limit = 10  // limit equals total per page

  // Fetch roles and policies on mount and on page change
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      const token = localStorage.getItem("token")
      if (!token) {
        setError("No authentication token found")
        setIsLoading(false)
        return
      }

      try {
        const offset = (currentPage - 1) * limit
        const [rolesResponse, policiesResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/role-management/list-roles?limit=${limit}&offset=${offset}`, {
            method: "GET",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
          }),
          fetch(`${API_BASE_URL}/policy?limit=10&offset=0`, {
            method: "GET",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
          }),
        ])

        if (!rolesResponse.ok) throw new Error("Failed to fetch roles")
        if (!policiesResponse.ok) throw new Error("Failed to fetch policies")

        const rolesData = await rolesResponse.json()
        const policiesData = await policiesResponse.json()

        console.log("Roles fetched:", rolesData.data.roles)
        console.log("Policies fetched:", policiesData.data.policies)

        setRoles(rolesData.data.roles)
        setAvailablePolicies(
          policiesData.data.policies.map((p: any) => ({
            guid: p.guid,
            name: p.name,
          }))
        )

        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch data")
        toast.error("Failed to fetch data. Please try again later")
      } finally {
        setIsLoading(false)
      }
    }
    loadData()
  }, [currentPage])

  // Filter roles based on search input
  const filteredRoles = roles.filter((role) =>
    role.roleName.toLowerCase().includes(search.toLowerCase())
  )

  // Handlers for editing and deleting roles
  const handleSave = async () => {
    setIsEditing(false)
    setSelectedRoles([])
    toast.success("Roles updated successfully")
  }

  const handleSelectAll = () => {
    if (selectedRoles.length === roles.length) {
      setSelectedRoles([])
    } else {
      setSelectedRoles(roles.map((role) => role.roleId))
    }
  }

  const handleDelete = async () => {
    const token = localStorage.getItem("token")
    if (!token) {
      toast.error("Authentication required. Please log in.")
      return
    }
  
    try {
      const deletePromises = selectedRoles.map(async (guid) => {
        const response = await fetch(`${API_BASE_URL}/role-management/delete-role/${guid}`, {
          method: "DELETE",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        if (!response.ok) {
          // Throw error using message from response JSON if available
          throw new Error(data.message || `Failed to delete role ${guid}`);
        }
        console.log(`Role ${guid} deleted successfully`);
        return guid;
      });
  
      await Promise.all(deletePromises);
  
      // Refetch the updated list of roles
      const rolesResponse = await fetch(
        `${API_BASE_URL}/role-management/list-roles?limit=${limit}&offset=${(currentPage - 1) * limit}`,
        {
          method: "GET",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      if (!rolesResponse.ok) throw new Error("Failed to fetch roles");
      const rolesData = await rolesResponse.json();
      setRoles(rolesData.data.roles);
  
      setSelectedRoles([]);
      toast.success("Selected roles deleted successfully");
    } catch (err: any) {
      console.error(err);
      const errorMessage =
        err.message || "Failed to delete roles. Please try again.";
      toast.error(errorMessage);
    }
  }

  // Handle role creation
  const handleCreateRole = async () => {
    if (
      newRole.roleName &&
      newRole.policyIds.length > 0
    ) {
      const token = localStorage.getItem("token")
      if (!token) {
        setError("No authentication token found")
        return
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/role-management/create-with-policies`,
          {
            method: "POST",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: newRole.roleName,
              description: newRole.description,
              policyIds: newRole.policyIds,
            }),
          }
        )

        if (!response.ok) throw new Error("Failed to create role")

        // Refetch roles after creation
        const rolesResponse = await fetch(
          `${API_BASE_URL}/role-management/list-roles?limit=${limit}&offset=${(currentPage - 1) * limit}`,
          {
            method: "GET",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
          }
        )
        if (!rolesResponse.ok) throw new Error("Failed to fetch roles")
        const rolesData = await rolesResponse.json()
        setRoles(rolesData.data.roles)
        console.log("Role created and roles refetched:", rolesData.data.roles)

        setNewRole({ roleName: "", description: "", policyIds: [] })
        setShowCreateDialog(false)
        toast.success("New role created successfully")
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create role")
        toast.error("Failed to create role. Please try again later.")
      }
    } else {
      toast.error("Please provide a role name and select at least one policy.")
    }
  }

  // Add handler for policy assignment
  const handleAssignPolicy = async () => {
    if (!selectedRole || !selectedPolicyId) {
      toast.error("Please select a policy to assign.")
      return
    }

    const token = localStorage.getItem("token")
    if (!token) {
      setError("No authentication token found")
      return
    }

    try {
      const response = await fetch(`${API_BASE_URL}/policy/assign`, {
        method: "POST",
        headers: {
          Authorization: `${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          policyId: selectedPolicyId,
          roleId: selectedRole.roleId,
        }),
      })

      if (!response.ok) throw new Error("Failed to assign policy")

      // Refetch roles after policy assignment
      const rolesResponse = await fetch(
        `${API_BASE_URL}/role-management/list-roles?limit=${limit}&offset=${(currentPage - 1) * limit}`,
        {
          method: "GET",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
        }
      )

      if (!rolesResponse.ok) throw new Error("Failed to fetch roles")
      const rolesData = await rolesResponse.json()
      setRoles(rolesData.data.roles)
      
      setShowAssignPolicyDialog(false)
      setSelectedRole(null)
      setSelectedPolicyId("")
      
      toast.success("Policy assigned successfully")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign policy")
      toast.error("Failed to assign policy. Please try again later.")
    }
  }

  // Filter out already assigned policies for the selected role
  const getUnassignedPolicies = () => {
    if (!selectedRole) return availablePolicies;
    
    const assignedPolicyIds = selectedRole.policies.map(p => p.policyId);
    return availablePolicies.filter(p => !assignedPolicyIds.includes(p.guid));
  }

  // Loading and error states
  if (isLoading) {
    return <div className="flex items-center justify-center p-8">Loading...</div>
  }

  if (error) {
    return <div className="text-destructive p-8">{error}</div>
  }

  // Render UI
  return (
    <div className="space-y-4">
      <ToastContainer position="top-right" autoClose={3000} />
      {/* Search and Action Buttons */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-0 border rounded-lg max-w-xl">
          <Button className=""><AlignJustifyIcon/>Filter</Button>
          <Input
            placeholder="Search Roles"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className=" border-0"
          />
          <Button variant="outline" size="icon">
            <Search className="h-4 w-4" />
          </Button>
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
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-destructive"
              >
                Delete
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="bg-blue-500 text-white w-32 items-center" onClick={() => setIsEditing(true)}>
                <Edit className="h-4 w-4 mr-2 text-white" />
                Edit
              </Button>
              <Button onClick={() => setShowCreateDialog(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Create Role
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Roles Table */}
      <div className="rounded-md border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="p-4 text-left font-medium">Role Name</th>
              <th className="p-4 text-left font-medium">Assigned Policies</th>
              <th className="p-4 text-left font-medium">Role Description</th>
            </tr>
          </thead>
          <tbody>
            {filteredRoles.map((role) => (
              <tr key={role.roleId} className="border-b">
                <td className="p-3">
                  {isEditing && (
                    <Checkbox
                      checked={selectedRoles.includes(role.roleId)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedRoles([...selectedRoles, role.roleId])
                        } else {
                          setSelectedRoles(
                            selectedRoles.filter((id) => id !== role.roleId)
                          )
                        }
                      }}
                      className="mr-2"
                    />
                  )}
                  {role.roleName.split("role_")[1]}
                </td>
                <td className="px-3">
                    <div className="flex flex-wrap gap-1">
                    {role.policies.map((policy) => (
                      <div
                      key={policy.policyId}
                      className="inline-block bg-gray-200 rounded-md px-3 py-1 text-sm font-semibold text-gray-700 "
                      >
                      {policy.policyName}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-3 w-fit"
                      >
                        {/* <Info className="h-3 w-3" /> */}
                      </Button>
                      </div>
                    ))}
                    {isEditing && (
                      <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-3 rounded-full px-2 text-xs"
                      onClick={() => {
                        setSelectedRole(role);
                        setShowAssignPolicyDialog(true);
                      }}
                      >
                      <Plus className="mr-1 h-3 w-3" />
                      </Button>
                    )}
                    </div>
                </td>
                <td className="p-3 w-72">
                  {role.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Component */}
      <div className="flex justify-center pt-4">
        <Pagination 
          totalPages={10} 
          initialPage={currentPage} 
          onPageChange={setCurrentPage} 
        />
      </div>

      {/* Create Role Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Role</DialogTitle>
            <DialogDescription>
              Create a new role with selected policies.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Role Name:</label>
              <Input
                value={newRole.roleName}
                onChange={(e) =>
                  setNewRole({ ...newRole, roleName: e.target.value })
                }
                placeholder="New Role"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Policies:</label>
              <div className="border rounded p-2 max-h-[200px] overflow-y-auto">
                {availablePolicies.map((policy) => (
                  <div key={policy.guid} className="flex items-center space-x-2 py-1">
                    <Checkbox
                      id={policy.guid}
                      checked={newRole.policyIds.includes(policy.guid)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setNewRole({
                            ...newRole,
                            policyIds: [...newRole.policyIds, policy.guid],
                          });
                        } else {
                          setNewRole({
                            ...newRole,
                            policyIds: newRole.policyIds.filter(id => id !== policy.guid),
                          });
                        }
                      }}
                    />
                    <label
                      htmlFor={policy.guid}
                      className="text-sm cursor-pointer"
                    >
                      {policy.name}
                    </label>
                  </div>
                ))}
              </div>
              {availablePolicies.length === 0 && (
                <p className="text-sm text-muted-foreground">No policies available</p>
              )}
              <div className="text-xs text-muted-foreground pt-1">
                Selected: {newRole.policyIds.length} policies
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateDialog(false);
                  setNewRole({ roleName: "", description: "", policyIds: [] });
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateRole}>Create Role</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Assign Policy Dialog */}
      <Dialog open={showAssignPolicyDialog} onOpenChange={setShowAssignPolicyDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Policy to Role</DialogTitle>
            <DialogDescription>
              {selectedRole && `Assign a policy to ${selectedRole.roleName}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Policy:</label>
              <Select
                value={selectedPolicyId}
                onValueChange={setSelectedPolicyId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select policy" />
                </SelectTrigger>
                <SelectContent>
                  {getUnassignedPolicies().map((policy) => (
                    <SelectItem key={policy.guid} value={policy.guid}>
                      {policy.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAssignPolicyDialog(false);
                  setSelectedRole(null);
                  setSelectedPolicyId("");
                }}
              >
                Cancel
              </Button>
              <Button onClick={handleAssignPolicy}>Assign Policy</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}