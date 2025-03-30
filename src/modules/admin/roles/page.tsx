import { useState, useEffect } from "react"
import { Search, X, Plus, Info, Edit, UserPlus, AlignJustifyIcon, Trash2 } from "lucide-react"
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
  const [selectedPolicyIds, setSelectedPolicyIds] = useState<string[]>([])
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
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
        setError(null) // Don't set error state
        toast.error("No authentication token found")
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

        if (!rolesResponse.ok) {
          toast.error("Failed to fetch roles")
          return
        }
        if (!policiesResponse.ok) {
          toast.error("Failed to fetch policies")
          return
        }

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
        setError(null) // Don't set error state
        toast.error(err instanceof Error ? err.message : "Failed to fetch data. Please try again later")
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
    if (selectedRoles.length === filteredRoles.length) {
      setSelectedRoles([]);
    } else {
      setSelectedRoles(filteredRoles.map((role) => role.roleId));
    }
  };

  const handleRoleSelection = (roleId: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedRoles([...selectedRoles, roleId]);
    } else {
      setSelectedRoles(selectedRoles.filter((id) => id !== roleId));
    }
  };

  const toggleEditMode = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setSelectedRoles([]);
    }
  };

  const handleDeleteSingleRole = async (roleId: string) => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Authentication required. Please log in.");
      return;
    }
  
    try {
      const response = await fetch(`${API_BASE_URL}/role-management/delete-role/${roleId}`, {
        method: "DELETE",
        headers: {
          Authorization: `${token}`,
          "Content-Type": "application/json",
        },
      });
  
      const data = await response.json();
      if (!response.ok) {
        toast.error(data.message || `Failed to delete role ${roleId}`);
        return;
      }
  
      console.log(`Role ${roleId} deleted successfully`);
  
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
  
      if (!rolesResponse.ok) {
        toast.error("Failed to fetch roles after deletion");
        return;
      }
  
      const rolesData = await rolesResponse.json();
      setRoles(rolesData.data.roles);
  
      toast.success("Role deleted successfully");
    } catch (err: any) {
      console.error(err);
      const errorMessage =
        err.message || "Failed to delete role. Please try again.";
      toast.error(errorMessage);
    }
  };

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
          // Use toast instead of throwing error
          toast.error(data.message || `Failed to delete role ${guid}`);
          return null;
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
      if (!rolesResponse.ok) {
        toast.error("Failed to fetch roles after deletion");
        return;
      }
      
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
        toast.error("No authentication token found")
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

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          toast.error(data.message || "Failed to create role");
          return;
        }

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
        if (!rolesResponse.ok) {
          toast.error("Failed to fetch roles after creation");
          return;
        }
        
        const rolesData = await rolesResponse.json()
        setRoles(rolesData.data.roles)
        console.log("Role created and roles refetched:", rolesData.data.roles)

        setNewRole({ roleName: "", description: "", policyIds: [] })
        setShowCreateDialog(false)
        toast.success("New role created successfully")
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create role. Please try again later.")
      }
    } else {
      toast.error("Please provide a role name and select at least one policy.")
    }
  }

  // Add handler for policy assignment
  const handleAssignPolicy = async () => {
    if (!selectedRole || selectedPolicyIds.length === 0) {
      toast.error("Please select at least one policy to assign.")
      return
    }

    const token = localStorage.getItem("token")
    if (!token) {
      toast.error("No authentication token found")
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
          policyIds: selectedPolicyIds,
          roleId: selectedRole.roleId,
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        toast.error(data.message || "Failed to assign policy");
        return;
      }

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

      if (!rolesResponse.ok) {
        toast.error("Failed to fetch roles after policy assignment");
        return;
      }
      
      const rolesData = await rolesResponse.json()
      setRoles(rolesData.data.roles)
      
      setShowAssignPolicyDialog(false)
      setSelectedRole(null)
      setSelectedPolicyIds([])
      
      toast.success("Policies assigned successfully")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to assign policy. Please try again later.")
    }
  }

  // Filter out already assigned policies for the selected role
  const getUnassignedPolicies = () => {
    if (!selectedRole) return availablePolicies;
    
    const assignedPolicyIds = selectedRole.policies.map(p => p.policyId);
    return availablePolicies.filter(p => !assignedPolicyIds.includes(p.guid));
  }

  // Add this function with the other handlers

  // Handle policy deassignment
  const handleDeassignPolicy = async (roleId: string, policyId: string) => {
    const token = localStorage.getItem("token")
    if (!token) {
      toast.error("No authentication token found")
      return
    }
  
    try {
      const response = await fetch(`${API_BASE_URL}/policy/deassign`, {
        method: "POST",
        headers: {
          Authorization: `${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          policyIds: [policyId],
          roleId: roleId,
        }),
      })
  
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        toast.error(data.message || "Failed to deassign policy");
        return;
      }
  
      // Refetch roles after policy deassignment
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
  
      if (!rolesResponse.ok) {
        toast.error("Failed to fetch roles after policy deassignment");
        return;
      }
      
      const rolesData = await rolesResponse.json()
      setRoles(rolesData.data.roles)
      
      toast.success("Policy removed successfully")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to remove policy. Please try again later.")
    }
  }

  // Loading and error states
  if (isLoading) {
    return <div className="flex items-center justify-center p-8">Loading...</div>
  }

  // Remove or update this condition since we're using toast for errors
  if (error) {
    return <div className="p-8">
      <p>Something went wrong. Please try refreshing the page.</p>
      <Button 
        onClick={() => window.location.reload()} 
        className="mt-4"
        variant="outline"
      >
        Refresh Page
      </Button>
    </div>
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
              {/* <Button variant="outline" onClick={handleSelectAll}>
                Select All
              </Button> */}
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-destructive"
                disabled={selectedRoles.length === 0}
              >
                Delete Selected ({selectedRoles.length})
              </Button>
              <Button variant="outline" onClick={toggleEditMode}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="bg-blue-500 text-white w-32 items-center" onClick={toggleEditMode}>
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
              {isEditing && (
                <th className="p-4 w-10">
                  <Checkbox
                    checked={
                      selectedRoles.length === filteredRoles.length &&
                      filteredRoles.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                  />
                </th>
              )}
              <th className="p-4 text-left font-medium">Role Name</th>
              <th className="p-4 text-left font-medium">Assigned Policies</th>
              <th className="p-4 text-left font-medium">Role Description</th>
              {isEditing && (
                <th className="p-4 text-center font-medium">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {filteredRoles.map((role) => (
              <tr
                key={role.roleId}
                className={`border-b ${
                  selectedRoles.includes(role.roleId) ? "bg-blue-50" : ""
                }`}
              >
                {isEditing && (
                  <td className="p-4 text-center">
                    <Checkbox
                      checked={selectedRoles.includes(role.roleId)}
                      onCheckedChange={(checked) =>
                        handleRoleSelection(role.roleId, checked)
                      }
                    />
                  </td>
                )}
                <td className="p-4">{role.roleName.split("role_")[1]}</td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {role.policies.map((policy) => (
                      <div
                      key={policy.policyId}
                      className=" bg-gray-200 rounded-md px-3 py-1 text-sm font-semibold text-gray-700 flex items-center"
                      >
                      {policy.policyName}
                      {isEditing && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 ml-1 p-0 hover:bg-red-300 rounded-full"
                          onClick={() => handleDeassignPolicy(role.roleId, policy.policyId)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      )}
                      </div>
                    ))}
                    {isEditing && (
                      <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 items-center rounded-full  text-xs  my-auto text-gray-900 hover:bg-cyan-100 "
                      onClick={() => {
                        setSelectedRole(role);
                        setSelectedPolicyIds([]);
                        setShowAssignPolicyDialog(true);
                      }}
                      >
                      <Plus className=" h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </td>
                <td className="p-4 w-72">{role.description}</td>
                {isEditing && (
                  <td className="p-4 text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 p-0 text-red-600 rounded-full"
                      onClick={() => handleDeleteSingleRole(role.roleId)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                )}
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
              <label className="text-sm font-medium">Role Description:</label>
              <Input
                value={newRole.description}
                onChange={(e) =>
                  setNewRole({ ...newRole, description: e.target.value })
                }
                placeholder="Add Description"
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
            <DialogTitle>Assign Policies to Role</DialogTitle>
            <DialogDescription>
              {selectedRole && `Assign policies to ${selectedRole.roleName}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Policies:</label>
              <div className="border rounded p-2 max-h-[200px] overflow-y-auto">
                {getUnassignedPolicies().map((policy) => (
                  <div key={policy.guid} className="flex items-center space-x-2 py-1">
                    <Checkbox
                      id={`assign-${policy.guid}`}
                      checked={selectedPolicyIds.includes(policy.guid)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedPolicyIds([...selectedPolicyIds, policy.guid]);
                        } else {
                          setSelectedPolicyIds(selectedPolicyIds.filter(id => id !== policy.guid));
                        }
                      }}
                    />
                    <label
                      htmlFor={`assign-${policy.guid}`}
                      className="text-sm cursor-pointer"
                    >
                      {policy.name}
                    </label>
                  </div>
                ))}
              </div>
              {getUnassignedPolicies().length === 0 && (
                <p className="text-sm text-muted-foreground">No unassigned policies available</p>
              )}
              <div className="text-xs text-muted-foreground pt-1">
                Selected: {selectedPolicyIds.length} policies
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAssignPolicyDialog(false);
                  setSelectedRole(null);
                  setSelectedPolicyIds([]);
                }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleAssignPolicy}
                disabled={selectedPolicyIds.length === 0}
              >
                Assign Policies
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}