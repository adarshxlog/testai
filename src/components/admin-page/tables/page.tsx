// @ts-nocheck
import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Pagination from '@/components/common/pagination'; // Assuming Pagination component is available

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
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const [moduleTablesData, setModuleTablesData] = useState<ModuleTable[]>([]);
  const [allTables, setAllTables] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isEditMode, setIsEditMode] = useState<boolean>(false);
  const [showAddModuleModal, setShowAddModuleModal] = useState<boolean>(false);
  const [showAddTablesPopup, setShowAddTablesPopup] = useState<boolean>(false);
  const [currentModule, setCurrentModule] = useState<ModuleTable | null>(null);
  const [newModuleName, setNewModuleName] = useState<string>("");
  const [selectedTables, setSelectedTables] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  // Fetch all tables once on mount
  useEffect(() => {
    fetchAllTables();
  }, []);

  // Fetch module tables whenever currentPage changes
  useEffect(() => {
    const offset = (currentPage - 1) * limit;
    fetchModuleTables(offset);
  }, [currentPage]);

  const fetchModuleTables = async (offset: number) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found");

      const response = await axios.get<ModuleApiResponse>(
        `${API_BASE_URL}/module-registry?limit=${limit}&offset=${offset}`,
        {
          headers: { "accept": "*/*", Authorization: ` ${token}` },
        }
      );
      setModuleTablesData(response.data.data.moduleTables);
      const total = response.data.data.total;
      setTotalPages(Math.ceil(total / limit));
      // toast.success(response.data.message);
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllTables = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found");

      const response = await axios.get<TablesApiResponse>(
        `${API_BASE_URL}/queryDB/tables`,
        {
          headers: { "accept": "*/*", Authorization: ` ${token}` },
        }
      );
      setAllTables(response.data.data);
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      toast.error(errorMessage);
    }
  };

  const handleDeleteModule = async (guid: string) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Authentication token not found");

      await axios.delete(`${API_BASE_URL}/module-registry/${guid}`, {
        headers: { "accept": "*/*", Authorization: ` ${token}` },
      });
      toast.success("Module deleted successfully");
      const offset = (currentPage - 1) * limit;
      fetchModuleTables(offset);
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      toast.error(errorMessage);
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
      const response = await axios.post(`${API_BASE_URL}/module-registry`, payload, {
        headers: { "accept": "*/*", Authorization: ` ${token}` },
      });
      console.log("POST response:", response.data);
      toast.success(response.data.message);
      setShowAddModuleModal(false);
      const offset = (currentPage - 1) * limit;
      fetchModuleTables(offset);
    } catch (err: any) {
      console.error("POST Error:", err.response ? err.response.data : err.message);
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      toast.error(err.response.data.message || errorMessage);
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

      // console.log("Sending PUT payload for GUID:", currentModule.guid, payload);
      const response = await axios.put(
        `${API_BASE_URL}/module-registry/${currentModule.guid}`,
        payload,
        {
          headers: { "accept": "*/*", Authorization: ` ${token}` },
        }
      );
      toast.success(response.data);
      console.log("PUT response:", response.data);
      setShowAddTablesPopup(false);
      setCurrentModule(null);
      const offset = (currentPage - 1) * limit;
      fetchModuleTables(offset);
    } catch (err: any) {
      console.error("PUT Error for GUID:", currentModule.guid, err.response ? err.response.data : err.message);
      // const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      toast.error(err.response.data.message || "An unknown error occurred");
    }
  };

  const handleSaveEdit = () => {
    setIsEditMode(false);
    toast.success("Settings saved successfully");
  };

  const filteredTables = allTables.filter((table) =>
    table.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-4">Loading module tables...</div>;

  return (
    <div className="p-4">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Modules and Tables</h1>
        <div className="flex space-x-2">
          {!isEditMode && <button
            className="bg-blue-500 text-white px-4 py-2 rounded flex items-center"
            onClick={handleEditToggle}
          >
            <span className="mr-2">Edit</span>
            <i className="fas fa-edit"></i>
          </button>
          }
          {isEditMode && (
            <>
              <button
                className="bg-gray-300 text-black px-4 py-2 rounded flex items-center"
                onClick={handleAddModule}
              >
                <span className="mr-2">+ Add Module</span>
                <i className="fas fa-plus"></i>
              </button>
              <button
                className="bg-black text-white px-4 py-2 rounded flex items-center"
                onClick={handleSaveEdit}
              >
                <span className="mr-2">Save</span>
                <i className="fas fa-save"></i>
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
                <th className="py-2 px-4 border-b border-gray-200 text-left">Actions</th>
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
                      className="inline-block bg-gray-200 rounded-md px-2 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2"
                    >
                      {table}
                    </span>
                  ))}
                  {isEditMode && (
                    <button
                      className="text-blue-500 hover:underline ml-2"
                      onClick={() => handleAddTables(item)}
                    >
                      +
                    </button>
                  )}
                </td>
                {isEditMode && (
                  <td className="py-2 px-4 border-b border-gray-200">
                    <button
                      className="text-red-500 hover:underline"
                      onClick={() => handleDeleteModule(item.guid)}
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
        />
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