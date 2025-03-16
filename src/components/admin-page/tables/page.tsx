import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaEdit, FaTrash } from "react-icons/fa"; // Import the delete icon

interface ModuleTable {
  guid: string;
  module: string;
  tables: string[];
}

interface ModuleApiResponse {
  message: string;
  status: number;
  data: {
    moduleTables: ModuleTable[];
    limit: string;
    offset: string;
    total: number;
  };
}

interface TablesApiResponse {
  message: string;
  status: number;
  data: string[];
}

const TablesPage: React.FC = () => {
  const [moduleTablesData, setModuleTablesData] = useState<ModuleTable[]>([]);
  const [allTables, setAllTables] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [showAddModuleModal, setShowAddModuleModal] = useState<boolean>(false);
  const [showAddTablesPopup, setShowAddTablesPopup] = useState<boolean>(false);
  const [currentModule, setCurrentModule] = useState<ModuleTable | null>(null);
  const [newModuleName, setNewModuleName] = useState<string>("");
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    fetchModuleTables();
    fetchAllTables();
  }, []);

  const fetchModuleTables = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found");

      const response = await axios.get<ModuleApiResponse>(
        "http://localhost:5000/module-registry?limit=10&offset=0",
        {
          headers: { accept: "*/*", Authorization: ` ${token}` },
        }
      );
      setModuleTablesData(response.data.data.moduleTables);
      setLoading(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
      setLoading(false);
    }
  };

  const fetchAllTables = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found");

      const response = await axios.get<TablesApiResponse>(
        "http://localhost:5000/queryDB/tables",
        {
          headers: { accept: "*/*", Authorization: ` ${token}` },
        }
      );
      setAllTables(response.data.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
    }
  };

  const formatModuleName = (moduleName: string): string => {
    return moduleName
      .replace(/([A-Z])/g, " $1")
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ")
      .trim();
  };

  const handleEditToggle = () => {
    setIsEditMode(!isEditMode);
  };

  const handleAddModule = () => {
    setShowAddModuleModal(true);
    setNewModuleName("");
    setSelectedTables([]);
    setSearchTerm("");
  };

  const handleAddTables = (module: ModuleTable) => {
    setCurrentModule(module);
    setShowAddTablesPopup(true);
    setSelectedTables(module.tables);
    setSearchTerm("");
  };

  const handleSaveModule = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found");

      const payload = {
        module: newModuleName.toLowerCase().replace(/\s/g, ""),
        tables: selectedTables,
      };

      console.log("Sending POST payload:", payload);
      const response = await axios.post(
        "http://localhost:5000/module-registry",
        payload,
        {
          headers: { accept: "*/*", Authorization: ` ${token}` },
        }
      );
      console.log("POST response:", response.data);
      setShowAddModuleModal(false);
      fetchModuleTables();
    } catch (err) {
      console.error(
        "POST Error:",
        err.response ? err.response.data : err.message
      );
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
    }
  };

  const handleUpdateTables = async () => {
    if (!currentModule) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found");

      const payload = {
        module: currentModule.module,
        tables: selectedTables,
      };

      console.log("Sending PUT payload for GUID:", currentModule.guid, payload);
      const response = await axios.put(
        `http://localhost:5000/module-registry/${currentModule.guid}`,
        payload,
        {
          headers: { accept: "*/*", Authorization: ` ${token}` },
        }
      );
      console.log("PUT response:", response.data);
      setShowAddTablesPopup(false);
      setCurrentModule(null);
      fetchModuleTables();
    } catch (err) {
      console.error(
        "PUT Error for GUID:",
        currentModule.guid,
        err.response ? err.response.data : err.message
      );
      setError(
        err instanceof Error ? err.message : "An unknown error occurred"
      );
    }
  };

  const filteredTables = allTables.filter((table) =>
    table.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-4">Loading module tables...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Modules and Tables</h1>
        <div className="flex space-x-2">
          <button
            className="bg-blue-500 text-white px-6 py-2 rounded flex items-center"
            onClick={handleEditToggle}
          >
            <FaEdit className="mr-2" /> Edit
          </button>
          {isEditMode && (
            <>
              <button
                className="bg-gray-300 text-black px-4 py-2 rounded"
                onClick={handleAddModule}
              >
                + Add Module
              </button>
              <button className="bg-black text-white px-4 py-2 rounded">
                Save
              </button>
            </>
          )}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Modules
              </th>
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Tables
              </th>
              {isEditMode && (
                <th className="py-2 px-4 border-b border-gray-200 text-left"></th>
              )}
            </tr>
          </thead>
          <tbody>
            {moduleTablesData.map((item) => (
              <tr key={item.guid} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b border-gray-200">
                  {formatModuleName(item.module)}
                </td>
                <td className="py-2 px-4 border-b border-gray-200">
                  {item.tables.map((table, idx) => (
                    <span
                      key={idx}
                      className="inline-block bg-gray-200 rounded-md px-2 py-1 text-sm font-semibold text-gray-600 mr-2 mb-2"
                    >
                      {table}
                    </span>
                  ))}
                </td>
                {isEditMode && (
                  <td className="py-2 px-4 border-b border-gray-200">
                    <button
                      className="text-blue-500 hover:underline"
                      onClick={() => handleAddTables(item)}
                    >
                      +
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Module Modal */}
      {showAddModuleModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-lg w-1/3">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Add Module</h2>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowAddModuleModal(false)}
              >
                ×
              </button>
            </div>
            <div>
              <label className="block mb-2">Module Name:</label>
              <input
                type="text"
                value={newModuleName}
                onChange={(e) => setNewModuleName(e.target.value)}
                className="w-full p-2 border rounded mb-4"
                placeholder="New Module"
              />
              <label className="block mb-2">Search Tables:</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border rounded mb-4"
                placeholder="Search tables..."
              />
              <div className="max-h-40 overflow-y-auto border rounded p-2 mb-4">
                {filteredTables.map((table, idx) => (
                  <label key={idx} className="flex items-center mb-2">
                    <input
                      type="checkbox"
                      checked={selectedTables.includes(table)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTables([...selectedTables, table]);
                        } else {
                          setSelectedTables(
                            selectedTables.filter((t) => t !== table)
                          );
                        }
                      }}
                      className="mr-2"
                    />
                    {table}
                  </label>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  className="bg-gray-300 text-black px-4 py-2 rounded mr-2"
                  onClick={() => setShowAddModuleModal(false)}
                >
                  Cancel
                </button>
                <button
                  className="bg-black text-white px-4 py-2 rounded"
                  onClick={handleSaveModule}
                >
                  Add Module
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Tables Popup */}
      {showAddTablesPopup && currentModule && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded shadow-lg w-1/3">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                Add Tables to {formatModuleName(currentModule.module)}
              </h2>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setShowAddTablesPopup(false)}
              >
                ×
              </button>
            </div>
            <div>
              <label className="block mb-2">Search Tables:</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 border rounded mb-4"
                placeholder="Search tables..."
              />
              <div className="max-h-40 overflow-y-auto border rounded p-2 mb-4">
                {filteredTables.map((table, idx) => (
                  <label key={idx} className="flex items-center mb-2">
                    <input
                      type="checkbox"
                      checked={selectedTables.includes(table)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTables([...selectedTables, table]);
                        } else {
                          setSelectedTables(
                            selectedTables.filter((t) => t !== table)
                          );
                        }
                      }}
                      className="mr-2"
                    />
                    {table}
                  </label>
                ))}
              </div>
              <div className="flex justify-end">
                <button
                  className="bg-gray-300 text-black px-4 py-2 rounded mr-2"
                  onClick={() => setShowAddTablesPopup(false)}
                >
                  Cancel
                </button>
                <button
                  className="bg-black text-white px-4 py-2 rounded"
                  onClick={handleUpdateTables}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TablesPage;
