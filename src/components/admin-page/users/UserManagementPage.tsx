import React, { useState } from "react";

const initialUsersData = [
  {
    name: "John Doe",
    email: "john.doe@companyxyz.in",
    roles: ["Sales Person", "Admin", "Finance"],
    policies: ["Sales Data", "Access Policy", "Modify Roles", "Manage Users"],
  },
  {
    name: "Jane Smith",
    email: "jane.smith@companyxyz.in",
    roles: ["Finance", "SPA1", "SPCA2"],
    policies: ["View Customer Data", "Manage Leads", "Create Sales Orders"],
  },
  {
    name: "Alice Johnson",
    email: "alice.johnson@companyxyz.in",
    roles: ["Sales Person"],
    policies: ["Manage Regional Sales", "Approve Deals"],
  },
  {
    name: "Bob Brown",
    email: "bob.brown@companyxyz.in",
    roles: ["Admin"],
    policies: ["Oversee Team Performance", "Manage Users"],
  },
  {
    name: "Charlie Davis",
    email: "charlie.davis@companyxyz.in",
    roles: ["Finance", "Admin"],
    policies: ["Sales Data", "Access Policy"],
  },
 
];

const UserManagementPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [usersData, setUsersData] = useState(initialUsersData);

  const filteredUsers = usersData.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4">
      <div className="flex items-center mb-4 space-x-2">
        <button className="bg-gray-200 p-2 rounded shadow">☰ Filter</button>
        <input
          type="text"
          placeholder="Search User"
          className="border p-2 flex-1 rounded shadow"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="bg-blue-500 text-white p-2 rounded shadow">
          ✎ Edit
        </button>
        <button className="bg-gray-300 text-gray-600 p-2 rounded shadow">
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
            {filteredUsers.map((user, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b border-gray-200">
                  {user.name}
                </td>
                <td className="py-2 px-4 border-b border-gray-200">
                  {user.email}
                </td>
                <td className="py-2 px-4 border-b border-gray-200">
                  {user.roles.map((role, idx) => (
                    <span
                      key={idx}
                      className="inline-block bg-gray-100 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2"
                    >
                      {role}
                    </span>
                  ))}
                </td>
                <td className="py-2 px-4 border-b border-gray-200">
                  {user.policies.map((policy, idx) => (
                    <span
                      key={idx}
                      className="inline-block bg-gray-100 rounded-md px-4 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2"
                    >
                      {policy}
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="flex justify-between items-center mt-4">
        <button className="text-gray-600 hover:text-gray-800">
          ← Previous
        </button>
        <div className="flex space-x-2">
          <button className="text-gray-600 hover:text-gray-800">1</button>
          <button className="text-gray-600 hover:text-gray-800">2</button>
          <button className="text-gray-600 hover:text-gray-800">3</button>
          <span className="text-gray-600">...</span>
          <button className="text-gray-600 hover:text-gray-800">67</button>
          <button className="text-gray-600 hover:text-gray-800">68</button>
        </div>
        <button className="text-gray-600 hover:text-gray-800">Next →</button>
      </footer>
    </div>
  );
};

export default UserManagementPage;
