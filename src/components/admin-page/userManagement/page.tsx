import { Button } from "@/components/ui/button";
import {
  AlignJustifyIcon,
  Search,
  Edit,
  UserPlus,
  X,
  Trash2,
  Plus,
} from "lucide-react";
import React, { useEffect, useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Pagination from "@/components/common/pagination";
import { Checkbox } from "@/components/ui/checkbox";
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

import { fetchOverviewStats } from "@/utils/fetchOverviewStats";
import { featureManagementAPI } from "@/services/featureManagement.api";
import { useNavigate } from "react-router-dom";

const UserManagementPage: React.FC = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showRolePopup, setShowRolePopup] = useState(false);
  const [showAssignPopup, setShowAssignPopup] = useState(false);
  const [newRole, setNewRole] = useState({ name: "", description: "" });
  const [availableRoles, setAvailableRoles] = useState([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState([]);
  const [isFetchingRoles, setIsFetchingRoles] = useState(false);
  const [expandedRoles, setExpandedRoles] = useState({});
  const [expandedPolicies, setExpandedPolicies] = useState({});
  const [expandedFeatures, setExpandedFeatures] = useState({});
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [filterBy, setFilterBy] = useState("name");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const token = localStorage.getItem("token");

  // Add refs for the popup dialogs
  const createRoleRef = useRef<HTMLDivElement>(null);
  const assignRolesRef = useRef<HTMLDivElement>(null);

  // Fetch user data with features
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const limit = 10;
        const offset = (currentPage - 1) * limit;
        const response = await fetch(
          `${API_BASE_URL}/role-management/users?limit=${limit}&offset=${offset}`,
          {
            method: "GET",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        if (!response.ok) toast.error("Failed to fetch user data");
        const responseData = await response.json();
        console.log(responseData);

        // Fetch features for each user
        const usersWithFeatures = await Promise.all(
          responseData.data.users.map(async (user) => {
            try {
              const featuresResponse =
                await featureManagementAPI.getUserFeatures(user.userId);
              const userFeatures =
                featuresResponse.status === 200 ? featuresResponse.data : [];

              return {
                userId: user.userId,
                name: user.email.split("@")[0],
                email: user.email,
                roles: user.roles
                  .filter((role) => role.roleName !== "UNKNOWN_OR_DELETED_ROLE")
                  .map((role) => ({
                    roleId: role.roleId,
                    roleName: role.roleName,
                    policies: role.policies || [],
                  })),
                policies: user.roles
                  .filter((role) => role.roleName !== "UNKNOWN_OR_DELETED_ROLE")
                  .flatMap((role) => role.policies || []),
                features: userFeatures || [],
              };
            } catch (error) {
              console.error(
                `Error fetching features for user ${user.userId}:`,
                error
              );
              return {
                userId: user.userId,
                name: user.email.split("@")[0],
                email: user.email,
                roles: user.roles
                  .filter((role) => role.roleName !== "UNKNOWN_OR_DELETED_ROLE")
                  .map((role) => ({
                    roleId: role.roleId,
                    roleName: role.roleName,
                    policies: role.policies || [],
                  })),
                policies: user.roles
                  .filter((role) => role.roleName !== "UNKNOWN_OR_DELETED_ROLE")
                  .flatMap((role) => role.policies || []),
                features: [],
              };
            }
          })
        );

        setUsersData(usersWithFeatures);
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [token, currentPage]);

  // Fetch available roles when assign popup opens
  useEffect(() => {
    if (showAssignPopup) {
      const fetchRoles = async () => {
        setIsFetchingRoles(true);
        try {
          const response = await fetch(
            `${API_BASE_URL}/role-management/list-roles?limit=1000&offset=0`,
            {
              method: "GET",
              headers: {
                Authorization: `${token}`,
                "Content-Type": "application/json",
              },
            }
          );
          if (!response.ok) throw new Error("Failed to fetch roles");
          const data = await response.json();
          setAvailableRoles(data.data.roles);
        } catch (error) {
          setError(error.message);
        } finally {
          setIsFetchingRoles(false);
        }
      };
      fetchRoles();
    }
  }, [showAssignPopup, token]);

  // Fetch stats on mount
  useEffect(() => {
    const getOverviewStats = async () => {
      const stats = await fetchOverviewStats(API_BASE_URL);
      if (stats && stats.users) {
        setTotalPages(Math.max(1, Math.ceil(stats.users / limit)));
      }
    };

    getOverviewStats();
  }, []);

  const filteredUsers = usersData.filter((user) => {
    if (filterBy === "name") {
      return user.name.toLowerCase().includes(searchTerm.toLowerCase());
    } else if (filterBy === "email") {
      return user.email.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });

  // Handle feature click - redirect to feature management
  const handleFeatureClick = (userId) => {
    navigate("/dashboard/admin/features", {
      state: {
        selectedUserId: userId,
        fromUserManagement: true,
      },
    });
  };

  // Handle removing a role
  const handleRemoveRole = async (userId, roleId) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/role-management/remove-role`,
        {
          method: "PUT",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ userId, roleIds: [roleId] }),
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to remove role");
      }
      await response.json();
      toast.success("Role removed successfully.");
      setUsersData(
        usersData.map((user) =>
          user.userId === userId
            ? {
                ...user,
                roles: user.roles.filter((role) => role.roleId !== roleId),
                policies: user.policies.filter(
                  (policy) =>
                    !user.roles
                      .find((r) => r.roleId === roleId)
                      ?.policies.includes(policy)
                ),
              }
            : user
        )
      );
    } catch (error) {
      toast.error(error.message || "Error removing role");
      setError(error.message);
    }
  };

  const handleCreateAndAssignRole = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/role-management/create-and-assign`,
        {
          method: "POST",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: newRole.name,
            description: newRole.description,
            userId: selectedUser?.userId,
          }),
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to create and assign role"
        );
      }
      const { roleId, roleName } = await response.json();
      toast.success(`Role "${roleName}" created and assigned successfully.`);
      setUsersData(
        usersData.map((user) =>
          user.userId === selectedUser?.userId
            ? {
                ...user,
                roles: [...user.roles, { roleId, roleName, policies: [] }],
              }
            : user
        )
      );
      setShowRolePopup(false);
      setNewRole({ name: "", description: "" });
    } catch (error) {
      toast.error(error.message || "Error creating and assigning role");
      setError(error.message);
    }
  };

  const handleAssignRoles = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/role-management/assign-role-to-user`,
        {
          method: "POST",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: selectedUser.userId,
            roleIds: selectedRoleIds,
          }),
        }
      );
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to assign roles");
      }
      await response.json();
      toast.success("Roles assigned successfully.");
      const newRoles = availableRoles
        .filter((role) => selectedRoleIds.includes(role.roleId))
        .map((role) => ({
          roleId: role.roleId,
          roleName: role.roleName,
          policies: role.policies || [],
        }));
      setUsersData(
        usersData.map((user) =>
          user.userId === selectedUser.userId
            ? {
                ...user,
                roles: [...user.roles, ...newRoles],
                policies: [
                  ...user.policies,
                  ...newRoles.flatMap((r) => r.policies),
                ],
              }
            : user
        )
      );
      setShowAssignPopup(false);
      setSelectedRoleIds([]);
    } catch (error) {
      toast.error(error.message || "Error assigning roles");
      setError(error.message);
    }
  };

  // Handle checkbox changes for role selection
  const handleRoleChange = (roleId, checked) => {
    if (checked) {
      setSelectedRoleIds([...selectedRoleIds, roleId]);
    } else {
      setSelectedRoleIds(selectedRoleIds.filter((id) => id !== roleId));
    }
  };

  const toggleExpandRoles = (userId) => {
    setExpandedRoles((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  const toggleExpandPolicies = (userId) => {
    setExpandedPolicies((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  const toggleExpandFeatures = (userId) => {
    setExpandedFeatures((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  const handleSelectAll = () => {
    if (isEditing) {
      setSelectedUsers(filteredUsers.map((user) => user.userId));
    }
  };

  // Modify the handleDelete function to show confirmation dialog
  const handleDelete = () => {
    if (selectedUsers.length > 0) {
      setShowDeleteConfirm(true);
    }
  };

  // Add a confirmDelete function
  const confirmDelete = async () => {
    try {
      if (selectedUsers.length === 1) {
        // Single user - use deactivate endpoint
        const response = await fetch(
          `${API_BASE_URL}/role-management/deactivate-user/${selectedUsers[0]}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to deactivate user");
        }
      } else {
        // Multiple users - use bulk delete endpoint
        const response = await fetch(
          `${API_BASE_URL}/role-management/delete-users`,
          {
            method: "DELETE",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ userIds: selectedUsers }),
          }
        );
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to delete users");
        }
      }
      
      // Update local state only after successful API call
      setUsersData(
        usersData.filter((user) => !selectedUsers.includes(user.userId))
      );
      setSelectedUsers([]);
      setShowDeleteConfirm(false);
      setIsEditing(false);
      toast.success(`${selectedUsers.length} user(s) ${selectedUsers.length === 1 ? 'deactivated' : 'deleted'} successfully`);
    } catch (error) {
      toast.error(error.message || "Failed to delete users");
      console.error(error);
    }
  };

  // Modify the toggleEditMode function
  const toggleEditMode = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setSelectedUsers([]);
    }
  };

  // Function to handle individual user delete
  const handleDeleteSingleUser = (userId) => {
    setSelectedUsers([userId]);
    setShowDeleteConfirm(true);
  };

  const handleSave = () => {
    setIsEditing(false);
    toast.success("Settings saved successfully");
  };

  // Add this useEffect for handling clicks outside of both popups
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Close Create Role popup when clicking outside
      if (
        showRolePopup &&
        createRoleRef.current &&
        !createRoleRef.current.contains(event.target as Node)
      ) {
        setShowRolePopup(false);
        setNewRole({ name: "", description: "" });
      }

      // Close Assign Roles popup when clicking outside
      if (
        showAssignPopup &&
        assignRolesRef.current &&
        !assignRolesRef.current.contains(event.target as Node)
      ) {
        setShowAssignPopup(false);
      }
    };

    // Add the event listener when either popup is open
    if (showRolePopup || showAssignPopup) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    // Cleanup function
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showRolePopup, showAssignPopup]);

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4">Error: {error}</div>;

  return (
    <div className="space-y-4">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-0 border rounded-lg max-w-xl">
          <div className="relative">
            <Button
              className="h-9 bg-black text-white rounded-r-none"
              onClick={() => setShowFilterPopup(!showFilterPopup)}
            >
              <AlignJustifyIcon className="h-4 w-4 mr-2" /> Filter
            </Button>
            {showFilterPopup && (
              <div className="absolute top-full left-0 bg-white p-2 rounded shadow z-10 mt-1">
                <label className="block mb-1 text-sm font-medium">
                  Filter by:
                </label>
                <div className="flex flex-col gap-1">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filterBy === "name"}
                      onChange={() => setFilterBy("name")}
                    />
                    Name
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filterBy === "email"}
                      onChange={() => setFilterBy("email")}
                    />
                    Email
                  </label>
                </div>
              </div>
            )}
          </div>
          <Input
            placeholder={`Search by ${
              filterBy.charAt(0).toUpperCase() + filterBy.slice(1)
            }`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-0 h-9 flex-1"
          />
          <Button variant="outline" size="icon" className="h-9 w-9">
            <Search className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button
                variant="destructive"
                disabled={selectedUsers.length === 0}
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Selected ({selectedUsers.length})
              </Button>
              <Button variant="secondary" onClick={toggleEditMode}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="bg-blue-500 text-white w-32 items-center h-9"
                onClick={toggleEditMode}
              >
                <Edit className="h-4 w-4 mr-2 text-white" />
                Edit
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow">
          <thead>
            <tr className="bg-gray-100">
              {isEditing && (
                <th className="py-2 px-4 border-b border-gray-200 text-left">
                  <input
                    type="checkbox"
                    checked={
                      selectedUsers.length === filteredUsers.length &&
                      filteredUsers.length > 0
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedUsers(
                          filteredUsers.map((user) => user.userId)
                        );
                      } else {
                        setSelectedUsers([]);
                      }
                    }}
                  />
                </th>
              )}
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Name
              </th>
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Email
              </th>
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Roles
              </th>
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Policies
              </th>
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Features
              </th>
              {isEditing && (
                <th className="p-4 text-left font-medium">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => {
              const isRolesExpanded = expandedRoles[user.userId];
              const visibleRoles = isRolesExpanded
                ? user.roles
                : user.roles.slice(0, 5);
              const isPoliciesExpanded = expandedPolicies[user.userId];
              const visiblePolicies = isPoliciesExpanded
                ? user.policies
                : user.policies.slice(0, 5);
              const isFeaturesExpanded = expandedFeatures[user.userId];
              const visibleFeatures = isFeaturesExpanded
                ? Array.isArray(user.features)
                  ? user.features
                  : []
                : Array.isArray(user.features)
                ? user.features.slice(0, 5)
                : [];

              return (
                <tr
                  key={user.userId}
                  className={`hover:bg-gray-50 ${
                    selectedUsers.includes(user.userId) ? "bg-blue-100" : ""
                  }`}
                >
                  {isEditing && (
                    <td className="py-2 px-4 border-b border-gray-200">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.userId)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers([...selectedUsers, user.userId]);
                          } else {
                            setSelectedUsers(
                              selectedUsers.filter((id) => id !== user.userId)
                            );
                          }
                        }}
                      />
                    </td>
                  )}
                  <td className="py-2 px-4 border-b border-gray-200">
                    {user.name}
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    {user.email}
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200 w-1/4">
                    <div className="flex flex-wrap items-baseline">
                      {visibleRoles.map((role) => (
                        <span
                          key={role.roleId}
                          className="inline-block bg-gray-200 rounded-md px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2 items-center"
                        >
                          {role.roleName.replace(/^role_/, "")}
                          {isEditing && (
                            <button
                              className="ml-2 text-red-500 hover:text-red-700"
                              onClick={() =>
                                handleRemoveRole(user.userId, role.roleId)
                              }
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))}
                      {user.roles.length > 5 && (
                        <button
                          className="bg-gray-300 text-gray-600 rounded-full w-6 h-6 flex items-center justify-center text-sm mr-2"
                          onClick={() => toggleExpandRoles(user.userId)}
                        >
                          {isRolesExpanded ? "−" : "+"}
                        </button>
                      )}
                      {isEditing && (
                        <button
                          className=" text-black hover:bg-slate-200 rounded-full w-8 h-6 flex items-center justify-center text-sm"
                          onClick={() => {
                            setSelectedUser(user);
                            setSelectedRoleIds([]);
                            setShowAssignPopup(true);
                          }}
                          aria-label="Assign Roles"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200 w-1/4">
                    <div className="flex flex-wrap items-baseline">
                      {visiblePolicies.map((policy, idx) => (
                        <span
                          key={`${user.userId}-policy-${idx}`}
                          className="inline-block bg-gray-100 rounded-md px-4 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2"
                        >
                          {policy.policyName}
                        </span>
                      ))}
                      {user.policies.length > 5 && (
                        <button
                          className="bg-gray-300 text-gray-600 rounded-full w-6 h-6 flex items-center justify-center text-sm"
                          onClick={() => toggleExpandPolicies(user.userId)}
                        >
                          {isPoliciesExpanded ? "−" : "+"}
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200 w-1/4">
                    <div className="flex flex-wrap items-baseline">
                      {visibleFeatures.map((feature, idx) => (
                        <span
                          key={`${user.userId}-feature-${idx}`}
                          className="inline-block bg-blue-100 rounded-md px-3 py-1 text-sm font-semibold text-blue-700 mr-2 mb-2 cursor-pointer hover:bg-blue-200 transition-colors"
                          onClick={() => handleFeatureClick(user.userId)}
                          title="Click to manage features"
                        >
                          {feature.displayName || feature.name}
                        </span>
                      ))}
                      {Array.isArray(user.features) &&
                        user.features.length > 5 && (
                          <button
                            className="bg-gray-300 text-gray-600 rounded-full w-6 h-6 flex items-center justify-center text-sm mr-2"
                            onClick={() => toggleExpandFeatures(user.userId)}
                          >
                            {isFeaturesExpanded ? "−" : "+"}
                          </button>
                        )}
                      {(!Array.isArray(user.features) ||
                        user.features.length === 0) && (
                        <span
                          className="text-gray-500 text-sm cursor-pointer hover:text-blue-600"
                          onClick={() => handleFeatureClick(user.userId)}
                        >
                          No features assigned - Click to manage
                        </span>
                      )}
                    </div>
                  </td>
                  {isEditing && (
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedUser(user);
                            setSelectedRoleIds([]);
                            setShowAssignPopup(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => handleDeleteSingleUser(user.userId)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Component */}
      <div className="mt-4">
        <Pagination
          totalPages={totalPages}
          initialPage={currentPage}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Create Role Popup */}
      {showRolePopup && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-sm bg-black/30 z-50">
          <div
            ref={createRoleRef}
            className="bg-white p-4 rounded-lg shadow-xl max-w-md w-full"
          >
            <h3 className="text-lg mb-2">Create New Role</h3>
            <Input
              type="text"
              placeholder="Role Name"
              value={newRole.name}
              onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
              className="border p-2 mb-2 w-full"
            />
            <Input
              type="text"
              placeholder="Description"
              value={newRole.description}
              onChange={(e) =>
                setNewRole({ ...newRole, description: e.target.value })
              }
              className="border p-2 mb-2 w-full"
            />
            <div className="flex justify-end space-x-2">
              <Button
                className="bg-blue-500 text-white p-2 rounded"
                onClick={handleCreateAndAssignRole}
                disabled={!newRole.name || !newRole.description}
              >
                Add
              </Button>
              <Button
                className="bg-gray-800 p-2 rounded"
                onClick={() => {
                  setShowRolePopup(false);
                  setNewRole({ name: "", description: "" });
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Roles Popup */}
      {showAssignPopup && selectedUser && (
        <div className="fixed -inset-7 flex items-center justify-center backdrop-blur-sm bg-black/30 z-50">
          <div
            ref={assignRolesRef}
            className="bg-white p-4 rounded-lg shadow-xl max-w-md w-full"
          >
            <h3 className="text-lg mb-2">
              Assign Roles to {selectedUser.name}
            </h3>
            {isFetchingRoles ? (
              <div>Loading roles...</div>
            ) : availableRoles.length === 0 ? (
              <div>No roles available</div>
            ) : (
              <div className="max-h-60 overflow-y-auto">
                {availableRoles.map((role) => {
                  const isAlreadyAssigned = selectedUser.roles.some(
                    (r) => r.roleId === role.roleId
                  );
                  return (
                    <div key={role.roleId} className="flex items-center mb-2">
                      <input
                        type="checkbox"
                        checked={selectedRoleIds.includes(role.roleId)}
                        onChange={(e) =>
                          handleRoleChange(role.roleId, e.target.checked)
                        }
                        className="mr-2"
                        disabled={isAlreadyAssigned}
                      />
                      <span
                        className={isAlreadyAssigned ? "text-gray-500" : ""}
                      >
                        {role.roleName}
                      </span>
                      {isAlreadyAssigned && (
                        <span className="text-gray-500 ml-2">
                          (Already assigned)
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="flex justify-end space-x-2 mt-4">
              <Button
                className="bg-[#62c1e5] text-white p-2 rounded"
                onClick={handleAssignRoles}
                disabled={selectedRoleIds.length === 0 || isFetchingRoles}
              >
                Assign
              </Button>
              <Button
                className="bg-gray-800 p-2 rounded"
                onClick={() => setShowAssignPopup(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to {selectedUsers.length === 1 ? 'deactivate' : 'delete'} {selectedUsers.length} selected
              user(s)? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UserManagementPage;
