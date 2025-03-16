import { Button } from "@/components/ui/button";
import { AlignJustifyIcon, Search, Edit, UserPlus } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

const UserManagementPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showRolePopup, setShowRolePopup] = useState(false);
  const [newRole, setNewRole] = useState({ name: "", description: "" });
  const [expandedRoles, setExpandedRoles] = useState({});
  const [expandedPolicies, setExpandedPolicies] = useState({});
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [filterBy, setFilterBy] = useState("name");
  const [selectedUsers, setSelectedUsers] = useState([]);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/role-management/list-user-access-details?limit=10&offset=0",
          {
            method: "GET",
            headers: {
              Authorization: `${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }

        const responseData = await response.json();
        const mappedUsers = responseData.data.users.map((user) => ({
          userId: user.userId,
          name: user.email.split("@")[0],
          email: user.email,
          roles: user.roles.map((role) => ({
            roleId: role.roleId,
            roleName: role.roleName,
          })),
          policies: user.roles.flatMap((role) => role.policies),
        }));
        setUsersData(mappedUsers);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [token]);

  const filteredUsers = usersData.filter((user) => {
    if (filterBy === "name") {
      return user.name.toLowerCase().includes(searchTerm.toLowerCase());
    } else if (filterBy === "email") {
      return user.email.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });

  const handleRemoveRole = async (userId, roleId) => {
    try {
      const response = await fetch(
        "http://localhost:5000/role-management/remove-role",
        {
          method: "POST",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
            roleIds: [roleId],
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to remove role");
      setUsersData(
        usersData.map((user) =>
          user.userId === userId
            ? {
                ...user,
                roles: user.roles.filter((role) => role.roleId !== roleId),
              }
            : user
        )
      );
    } catch (error) {
      setError(error.message);
    }
  };

  const handleCreateAndAssignRole = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/role-management/create-and-assign",
        {
          method: "POST",
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: newRole.name,
            description: newRole.description,
            userId: selectedUser.userId,
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to create and assign role");
      const { roleId, roleName } = await response.json();
      setUsersData(
        usersData.map((user) =>
          user.userId === selectedUser.userId
            ? {
                ...user,
                roles: [...user.roles, { roleId, roleName }],
              }
            : user
        )
      );
      setShowRolePopup(false);
      setNewRole({ name: "", description: "" });
    } catch (error) {
      setError(error.message);
    }
  };

  const toggleExpandRoles = (userId) => {
    setExpandedRoles((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const toggleExpandPolicies = (userId) => {
    setExpandedPolicies((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const handleSelectAll = () => {
    if (isEditing) {
      setSelectedUsers(filteredUsers.map((user) => user.userId));
    }
  };

  const handleDelete = () => {
    if (isEditing && selectedUsers.length > 0) {
      setUsersData(
        usersData.filter((user) => !selectedUsers.includes(user.userId))
      );
      setSelectedUsers([]);
    }
  };

  const handleSave = () => {
    setIsEditing(false);
    // Add any save logic here if needed
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4">Error: {error}</div>;

  return (
    <div className="space-y-4">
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
            placeholder={`Search by ${filterBy.charAt(0).toUpperCase() + filterBy.slice(1)}`}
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
              <Button variant="default" onClick={handleSave} className="h-9">
                Save
              </Button>
              <Button
                variant="outline"
                onClick={handleSelectAll}
                className="h-9"
              >
                Select all
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-destructive h-9"
              >
                Delete
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="bg-blue-500 text-white w-32 items-center h-9"
                onClick={() => setIsEditing(true)}
              >
                <Edit className="h-4 w-4 mr-2 text-white" />
                Edit
              </Button>
              <Button onClick={() => setShowRolePopup(true)} className="h-9">
                <UserPlus className="h-4 w-4 mr-2" />
                Create Role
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
                        setSelectedUsers(filteredUsers.map((user) => user.userId));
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

              return (
                <tr
                  key={user.userId}
                  className={`hover:bg-gray-50 ${selectedUsers.includes(user.userId) ? "bg-blue-100" : ""}`}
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
                  <td className="py-2 px-4 border-b border-gray-200 w-1/3">
                    <div className="flex flex-wrap items-baseline">
                      {visibleRoles.map((role) => (
                        <span
                          key={role.roleId}
                          className="inline-block bg-gray-200 rounded-md px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2 flex items-center"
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
                          className="bg-green-500 text-white rounded-sm px-1 w-fit h-6 flex items-center justify-center text-sm ml-2"
                          onClick={() => {
                            setSelectedUser(user);
                            setShowRolePopup(true);
                          }}
                          aria-label="Add Role"
                        >
                          Assign +
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200 w-1/3">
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
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {showRolePopup && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-4 rounded shadow-lg">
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
                className="bg-gray-300 p-2 rounded"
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
    </div>
  );
};

export default UserManagementPage;