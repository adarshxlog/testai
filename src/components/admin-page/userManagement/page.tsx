import React, { useEffect, useState } from "react";

const UserManagementPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("");
  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showRolePopup, setShowRolePopup] = useState(false);
  const [newRole, setNewRole] = useState({ name: "", description: "" });
  const [expandedRoles, setExpandedRoles] = useState({});
  const [expandedPolicies, setExpandedPolicies] = useState({});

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
        const mappedUsers = responseData.data.users.map((user: any) => ({
          userId: user.userId,
          name: user.email.split("@")[0],
          email: user.email,
          roles: user.roles.map((role: any) => ({
            roleId: role.roleId,
            roleName: role.roleName,
          })),
          policies: user.roles.flatMap((role: any) => role.policies),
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
    const searchTermLower = searchTerm.toLowerCase();
    const matchesSearchTerm =
      user.name.toLowerCase().includes(searchTermLower) ||
      user.email.toLowerCase().includes(searchTermLower) ||
      user.roles.some((role: any) =>
        role.roleName.toLowerCase().includes(searchTermLower)
      ) ||
      user.policies.some((policy: any) =>
        policy.policyName.toLowerCase().includes(searchTermLower)
      );

    if (filter === "roles") {
      return matchesSearchTerm && user.roles.length > 0;
    } else if (filter === "policies") {
      return matchesSearchTerm && user.policies.length > 0;
    } else {
      return matchesSearchTerm;
    }
  });

  const handleRemoveRole = async (userId: string, roleId: string) => {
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
                roles: user.roles.filter((role: any) => role.roleId !== roleId),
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
            ? { ...user, roles: [...user.roles, { roleId, roleName }] }
            : user
        )
      );
      setShowRolePopup(false);
      setNewRole({ name: "", description: "" });
    } catch (error) {
      setError(error.message);
    }
  };

  const toggleExpandRoles = (userId: string) => {
    setExpandedRoles((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const toggleExpandPolicies = (userId: string) => {
    setExpandedPolicies((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4">Error: {error}</div>;

  return (
    <div className="p-4">
      <div className="flex items-center mb-4 space-x-2">
        <select
          className="border p-2 rounded shadow"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Filter</option>
          <option value="roles">Roles</option>
          <option value="policies">Policies</option>
        </select>
        <input
          type="text"
          placeholder="Search User"
          className="border p-2 flex-1 rounded shadow"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button
          className="bg-blue-500 text-white p-2 rounded shadow"
          onClick={() => setIsEditMode(!isEditMode)}
        >
          {isEditMode ? "Save" : "✎ Edit"}
        </button>
        <button
          className="bg-gray-300 text-gray-600 p-2 rounded shadow"
          onClick={() => {
            /* Add user logic */
          }}
        >
          👤 Add user
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow">
          <thead>
            <tr className="bg-gray-100">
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
              const isPoliciesExpanded = expandedPolicies[user.userId];
              const visibleRoles =
                isRolesExpanded || !isEditMode
                  ? user.roles
                  : user.roles.slice(0, 4);
              const visiblePolicies =
                isPoliciesExpanded || !isEditMode
                  ? user.policies
                  : user.policies.slice(0, 4);

              return (
                <tr key={user.userId} className="hover:bg-gray-50">
                  <td className="py-2 px-4 border-b border-gray-200">
                    {user.name}
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    {user.email}
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    <div className="flex flex-wrap">
                      {visibleRoles.map((role: any) => (
                        <span
                          key={role.roleId}
                          className="bg-gray-100 rounded-md px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2 flex items-center"
                        >
                          {role.roleName}
                          {isEditMode && (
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
                      {!isEditMode && user.roles.length > 4 && (
                        <button
                          className="bg-gray-300 text-gray-600 rounded-full w-6 h-6 flex items-center justify-center text-sm"
                          onClick={() => toggleExpandRoles(user.userId)}
                        >
                          {isRolesExpanded ? "−" : "+"}
                        </button>
                      )}
                      {isEditMode && (
                        <button
                          className="bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                          onClick={() => {
                            setSelectedUser(user);
                            setShowRolePopup(true);
                          }}
                        >
                          +
                        </button>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    <div className="flex flex-wrap">
                      {visiblePolicies.map((policy: any, idx: number) => (
                        <span
                          key={`${user.userId}-policy-${idx}`}
                          className="inline-block bg-gray-100 rounded-md px-4 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2"
                        >
                          {policy.policyName}
                        </span>
                      ))}
                      {!isEditMode && user.policies.length > 4 && (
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
            <input
              type="text"
              placeholder="Role Name"
              value={newRole.name}
              onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
              className="border p-2 mb-2 w-full"
            />
            <input
              type="text"
              placeholder="Description"
              value={newRole.description}
              onChange={(e) =>
                setNewRole({ ...newRole, description: e.target.value })
              }
              className="border p-2 mb-2 w-full"
            />
            <div className="flex justify-end space-x-2">
              <button
                className="bg-blue-500 text-white p-2 rounded"
                onClick={handleCreateAndAssignRole}
                disabled={!newRole.name || !newRole.description}
              >
                Add
              </button>
              <button
                className="bg-gray-300 p-2 rounded"
                onClick={() => {
                  setShowRolePopup(false);
                  setNewRole({ name: "", description: "" });
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementPage;
