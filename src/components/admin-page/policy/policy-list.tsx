import { Search, Edit, Trash2, X, Check, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import axios from "axios";
import type { Policy } from "@/types/adminTypes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/admin-page/policy/popover";
import { toast } from "react-toastify";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Role {
  guid: string;
  name: string;
}

interface PolicyListProps {
  policies: Policy[];
  onEdit: (policy: Policy) => void;
  onCreate: () => void;
  onDelete: (guids: string[]) => void;
}

export default function PolicyList({
  policies,
  onEdit,
  onCreate,
  onDelete,
}: PolicyListProps) {
  const [search, setSearch] = useState("");
  const [selectedPolicies, setSelectedPolicies] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<{
    [policyGuid: string]: string[];
  }>({});
  const [assigningRoles, setAssigningRoles] = useState(false);

  const API_BASE_URL = "http://localhost:5000";
  const getAuthHeaders = () => ({
    Authorization: ` ${localStorage.getItem("token")}`,
  });

  const fetchRoles = async () => {
    try {
      setLoadingRoles(true);
      const response = await axios.get(
        `${API_BASE_URL}/role-management/list-roles?limit=100&offset=0`,
        {
          headers: getAuthHeaders(),
        }
      );
      setRoles(
        response.data.data.roles.map((role: any) => ({
          guid: role.roleId,
          name: role.roleName,
        }))
      );
      console.log("Roles:", response.data.data.roles);
      setLoadingRoles(false);
    } catch (error) {
      console.error("Error fetching roles:", error);
      toast.error("Failed to load roles");
      setLoadingRoles(false);
    }
  };

  useEffect(() => {
    if (isEditMode) {
      fetchRoles();
    }
  }, [isEditMode]);

  const filteredPolicies = policies.filter((policy) =>
    policy.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectPolicy = (guid: string) => {
    if (selectedPolicies.includes(guid)) {
      setSelectedPolicies(selectedPolicies.filter((id) => id !== guid));
    } else {
      setSelectedPolicies([...selectedPolicies, guid]);
    }
  };

  const handleSelectAll = () => {
    if (selectedPolicies.length === filteredPolicies.length) {
      setSelectedPolicies([]);
    } else {
      setSelectedPolicies(
        filteredPolicies.map((policy) => policy.guid || "").filter(Boolean)
      );
    }
  };

  const handleDelete = () => {
    if (selectedPolicies.length > 0) {
      setShowDeleteConfirm(true);
    }
  };

  const confirmDelete = () => {
    onDelete(selectedPolicies);
    setShowDeleteConfirm(false);
    setSelectedPolicies([]);
    setIsEditMode(false);
  };

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
    if (!isEditMode) {
      setSelectedPolicies([]);
      setSelectedRoles({});
    }
  };

  const toggleRoleSelection = (policyGuid: string, roleGuid: string) => {
    setSelectedRoles((prev) => {
      const currentSelected = prev[policyGuid] || [];

      if (currentSelected.includes(roleGuid)) {
        return {
          ...prev,
          [policyGuid]: currentSelected.filter((id) => id !== roleGuid),
        };
      } else {
        return {
          ...prev,
          [policyGuid]: [...currentSelected, roleGuid],
        };
      }
    });
  };

  const assignRolesToPolicy = async (policyGuid: string) => {
    const roleIds = selectedRoles[policyGuid];
    if (!roleIds || roleIds.length === 0) {
      toast.error("Please select at least one role");
      return;
    }

    try {
      setAssigningRoles(true);
      await axios.post(
        `${API_BASE_URL}/policy/assign`,
        {
          policyId: [policyGuid],
          roleId: roleIds,
        },
        {
          headers: getAuthHeaders(),
        }
      );

      toast.success("Roles assigned successfully");
      // Reset selection for this policy
      setSelectedRoles((prev) => ({
        ...prev,
        [policyGuid]: [],
      }));
      setAssigningRoles(false);
    } catch (error) {
      console.error("Error assigning roles:", error);
      toast.error("Failed to assign roles to policy");
      setAssigningRoles(false);
    }
  };

  return (
    <div className="space-y-6 p-4 bg-white">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-2">
          <Button variant="outline" size="icon">
            <Search className="h-4 w-4" />
          </Button>
          <Input
            placeholder="Search Policy"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="flex gap-2">
          {isEditMode ? (
            <>
              <Button
                variant="destructive"
                disabled={selectedPolicies.length === 0}
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Selected ({selectedPolicies.length})
              </Button>
              <Button variant="secondary" onClick={toggleEditMode}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={toggleEditMode}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button onClick={onCreate}>Create Policy</Button>
            </>
          )}
        </div>
      </div>

      <div className="rounded-md border overflow-x-auto bg-white">
        <table className="w-full min-w-max">
          <thead>
            <tr className="border-b bg-gray-200">
              {isEditMode && (
                <th className="p-4 w-10">
                  <Checkbox
                    checked={
                      selectedPolicies.length === filteredPolicies.length &&
                      filteredPolicies.length > 0
                    }
                    onCheckedChange={handleSelectAll}
                  />
                </th>
              )}
              <th className="p-4 text-left font-medium">Policy Name</th>
              <th className="p-4 text-left font-medium">Assigned Roles</th>
              <th className="p-4 text-left font-medium">Modules Included</th>
              <th className="p-4 text-left font-medium">Modified</th>
              <th className="p-4 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPolicies.map((policy) => (
              <tr
                key={policy.guid}
                className={`border-b ${
                  selectedPolicies.includes(policy.guid || "")
                    ? "bg-blue-50"
                    : ""
                }`}
              >
                {isEditMode && (
                  <td className="p-4 text-center">
                    <Checkbox
                      checked={selectedPolicies.includes(policy.guid || "")}
                      onCheckedChange={() =>
                        handleSelectPolicy(policy.guid || "")
                      }
                    />
                  </td>
                )}
                <td className="p-4">{policy.name}</td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1 items-center">
                    {policy.assignedRoles.map((role) => (
                      <span
                        key={role}
                        className="rounded bg-gray-300 px-2 py-1 text-xs"
                      >
                        {role}
                      </span>
                    ))}

                    {isEditMode && policy.guid && (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 rounded-full"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-60" align="start">
                          <div className="space-y-2">
                            <h4 className="font-medium">Assign Roles</h4>
                            {loadingRoles ? (
                              <div className="text-center py-2 text-sm text-muted-foreground">
                                Loading roles...
                              </div>
                            ) : (
                              <div className="max-h-48 overflow-y-auto">
                                {roles.length > 0 ? (
                                  <div className="space-y-2">
                                    {roles.map((role) => (
                                      <div
                                        key={role.guid}
                                        className="flex items-center space-x-2"
                                      >
                                        <Checkbox
                                          id={`role-${policy.guid}-${role.guid}`}
                                          checked={(
                                            selectedRoles[policy.guid || ""] ||
                                            []
                                          ).includes(role.guid)}
                                          onCheckedChange={() =>
                                            toggleRoleSelection(
                                              policy.guid || "",
                                              role.guid
                                            )
                                          }
                                        />
                                        <label
                                          htmlFor={`role-${policy.guid}-${role.guid}`}
                                          className="text-sm"
                                        >
                                          {role.name}
                                        </label>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="text-center py-2 text-sm text-muted-foreground">
                                    No roles available
                                  </div>
                                )}
                              </div>
                            )}
                            <div className="pt-2 border-t mt-2">
                              <Button
                                size="sm"
                                className="w-full"
                                onClick={() =>
                                  assignRolesToPolicy(policy.guid || "")
                                }
                                disabled={
                                  assigningRoles ||
                                  !(selectedRoles[policy.guid || ""] || [])
                                    .length
                                }
                              >
                                {assigningRoles
                                  ? "Assigning..."
                                  : "Assign Selected Roles"}
                              </Button>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>
                    )}
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {policy.modulesIncluded.map((module) => (
                      <span
                        key={module}
                        className="rounded bg-gray-300 px-2 py-1 text-xs"
                      >
                        {module}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4 text-muted-foreground">{policy.modified}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onEdit(policy)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => {
                        setSelectedPolicies([policy.guid || ""]);
                        setShowDeleteConfirm(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredPolicies.length === 0 && (
              <tr>
                <td
                  colSpan={isEditMode ? 6 : 5}
                  className="p-8 text-center text-muted-foreground"
                >
                  No policies found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isEditMode && (
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            onClick={handleSelectAll}
            disabled={filteredPolicies.length === 0}
          >
            {selectedPolicies.length === filteredPolicies.length &&
            filteredPolicies.length > 0
              ? "Deselect all"
              : "Select all"}
          </Button>
          <div className="text-sm text-muted-foreground">
            {selectedPolicies.length} of {filteredPolicies.length} policies
            selected
          </div>
        </div>
      )}

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedPolicies.length}{" "}
              {selectedPolicies.length === 1 ? "policy" : "policies"}? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
