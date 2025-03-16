import { useState, useEffect } from "react";
import { Search, X, Plus, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

// Define interfaces based on API responses
interface Policy {
  policyId: string;
  policyName: string;
  allowedModules: string[];
  tableAccess: any[];
}

interface Role {
  roleId: string;
  roleName: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  policies: Policy[];
}

interface AvailablePolicy {
  guid: string;
  name: string;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [search, setSearch] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showAssignPolicyDialog, setShowAssignPolicyDialog] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedPolicyId, setSelectedPolicyId] = useState<string>("");
  const [newRole, setNewRole] = useState({
    roleName: "",
    description: "",
    policyIds: [] as string[],
  });
  const [availablePolicies, setAvailablePolicies] = useState<AvailablePolicy[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedRoles, setExpandedRoles] = useState<string[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No authentication token found");
        setIsLoading(false);
        return;
      }

      try {
        const [rolesResponse, policiesResponse] = await Promise.all([
          fetch(
            "http://localhost:5000/role-management/list-roles?limit=10&offset=0",
            {
              method: "GET",
              headers: {
                Authorization: `${token}`,
                "Content-Type": "application/json",
              },
            }
          ),
          fetch("http://localhost:5000/policy?limit=10&offset=0", {
            method: "GET",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
          }),
        ]);

        if (!rolesResponse.ok) throw new Error("Failed to fetch roles");
        if (!policiesResponse.ok) throw new Error("Failed to fetch policies");

        const rolesData = await rolesResponse.json();
        const policiesData = await policiesResponse.json();

        setRoles(rolesData.data.roles);
        setAvailablePolicies(
          policiesData.data.policies.map((p: any) => ({
            guid: p.guid,
            name: p.name,
          }))
        );

        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch data");
        toast({
          title: "Error",
          description: "Failed to fetch data. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredRoles = roles.filter((role) =>
    role.roleName.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    setIsEditing(false);
    setSelectedRoles([]);
    toast({
      title: "Success",
      description: "Roles updated successfully",
    });
  };

  const handleSelectAll = () => {
    if (selectedRoles.length === roles.length) {
      setSelectedRoles([]);
    } else {
      setSelectedRoles(roles.map((role) => role.roleId));
    }
  };

  const handleDelete = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No authentication token found");
      toast({
        title: "Error",
        description: "Authentication required. Please log in.",
        variant: "destructive",
      });
      return;
    }

    try {
      const deletePromises = selectedRoles.map((guid) =>
        fetch(`http://localhost:5000/role-management/delete-role/${guid}`, {
          method: "DELETE",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
        }).then((response) => {
          if (!response.ok) {
            throw new Error(`Failed to delete role ${guid}`);
          }
          return guid;
        })
      );

      await Promise.all(deletePromises);

      const rolesResponse = await fetch(
        "http://localhost:5000/role-management/list-roles?limit=10&offset=0",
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
      toast({
        title: "Success",
        description: "Selected roles deleted successfully",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete roles");
      toast({
        title: "Error",
        description: "Failed to delete some roles. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleCreateRole = async () => {
    if (newRole.roleName && newRole.policyIds.length > 0) {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No authentication token found");
        return;
      }

      try {
        const response = await fetch(
          "http://localhost:5000/role-management/create-with-policies",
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
        );

        if (!response.ok) throw new Error("Failed to create role");

        const rolesResponse = await fetch(
          "http://localhost:5000/role-management/list-roles?limit=10&offset=0",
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

        setNewRole({ roleName: "", description: "", policyIds: [] });
        setShowCreateDialog(false);
        toast({
          title: "Success",
          description: "New role created successfully",
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create role");
        toast({
          title: "Error",
          description: "Failed to create role. Please try again later.",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Error",
        description:
          "Please provide a role name and select at least one policy.",
        variant: "destructive",
      });
    }
  };

  const handleAssignPolicy = async () => {
    if (!selectedRole || !selectedPolicyId) {
      toast({
        title: "Error",
        description: "Please select a policy to assign.",
        variant: "destructive",
      });
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("No authentication token found");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/policy/assign", {
        method: "POST",
        headers: {
          Authorization: `${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          policyId: selectedPolicyId,
          roleId: selectedRole.roleId,
        }),
      });

      if (!response.ok) throw new Error("Failed to assign policy");

      const rolesResponse = await fetch(
        "http://localhost:5000/role-management/list-roles?limit=10&offset=0",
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

      setShowAssignPolicyDialog(false);
      setSelectedRole(null);
      setSelectedPolicyId("");

      toast({
        title: "Success",
        description: "Policy assigned successfully",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to assign policy");
      toast({
        title: "Error",
        description: "Failed to assign policy. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getUnassignedPolicies = () => {
    if (!selectedRole) return availablePolicies;

    const assignedPolicyIds = selectedRole.policies.map((p) => p.policyId);
    return availablePolicies.filter((p) => !assignedPolicyIds.includes(p.guid));
  };

  const toggleExpandRole = (roleId: string) => {
    setExpandedRoles((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId]
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">Loading...</div>
    );
  }

  if (error) {
    return <div className="text-destructive p-8">{error}</div>;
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
              <Button
              variant="outline"
              onClick={() => setIsEditing(true)}
              className="bg-blue-500 text-white"
              >
              <span className="mr-2">Edit</span>
              <Info className="h-4 w-4" />
              </Button>
              <Button onClick={() => setShowCreateDialog(true)}>
              <span className="mr-2">Create Role</span>
              <Plus className="h-4 w-4" />
              </Button>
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
                          setSelectedRoles([...selectedRoles, role.roleId]);
                        } else {
                          setSelectedRoles(
                            selectedRoles.filter((id) => id !== role.roleId)
                          );
                        }
                      }}
                      className="mr-2"
                    />
                  )}
                  {role.roleName}
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {role.policies
                      .slice(
                        0,
                        expandedRoles.includes(role.roleId)
                          ? role.policies.length
                          : 4
                      )
                      .map((policy) => (
                        <div
                          key={policy.policyId}
                          className="flex items-center rounded bg-gray-300 px-3 py-2 text-sm"
                        >
                          {policy.policyName}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 ml-2"
                          >
                            <Info className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    {role.policies.length > 4 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 rounded-full px-2 text-xs"
                        onClick={() => toggleExpandRole(role.roleId)}
                      >
                        {expandedRoles.includes(role.roleId) ? "-" : "+"}
                      </Button>
                    )}
                    {isEditing && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 rounded-full px-2 text-xs"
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
                  <div
                    key={policy.guid}
                    className="flex items-center space-x-2 py-1"
                  >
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
                            policyIds: newRole.policyIds.filter(
                              (id) => id !== policy.guid
                            ),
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
                <p className="text-sm text-muted-foreground">
                  No policies available
                </p>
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

      <Dialog
        open={showAssignPolicyDialog}
        onOpenChange={setShowAssignPolicyDialog}
      >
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
  );
}
