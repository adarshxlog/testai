// @ts-nocheck
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Pagination from '@/components/common/pagination'; 
import { Edit, Trash2, X, Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import ConfirmationDialog from "@/components/common/confirmation-dialog";
import { fetchOverviewStats } from "@/utils/fetchOverviewStats";

interface ModuleTable {
  guid: string;
  module: string;
  tables: string[];
}

interface ModuleApiResponse {
  message: string;
  status: number;
  data: {
    modules: ModuleTable[];  // Changed from moduleTables to modules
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
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const limit = 10;

  const addModuleRef = useRef<HTMLDivElement>(null);
  const addTablesRef = useRef<HTMLDivElement>(null);

  // Fetch all tables once on mount
  useEffect(() => {
    fetchAllTables();
  }, []);

  // Fetch module tables whenever currentPage changes
  useEffect(() => {
    const offset = (currentPage - 1) * limit;
    fetchModuleTables(offset);
  }, [currentPage]);

  // Fetch stats on mount
  useEffect(() => {
    const getOverviewStats = async () => {
      const stats = await fetchOverviewStats(API_BASE_URL);
      if (stats && stats.modules) {
        setTotalPages(Math.max(1, Math.ceil(stats.modules / limit)));
      }
    };
    
    getOverviewStats();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Close Add Module modal when clicking outside
      if (
        showAddModuleModal &&
        addModuleRef.current && 
        !addModuleRef.current.contains(event.target as Node)
      ) {
        setShowAddModuleModal(false);
      }
      
      // Close Add Tables popup when clicking outside
      if (
        showAddTablesPopup &&
        addTablesRef.current && 
        !addTablesRef.current.contains(event.target as Node)
      ) {
        setShowAddTablesPopup(false);
      }
    };
  
    // Add the event listener when either modal is open
    if (showAddModuleModal || showAddTablesPopup) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    // Cleanup function
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAddModuleModal, showAddTablesPopup]);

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
      
      // Fix: Access 'modules' instead of 'moduleTables'
      setModuleTablesData(response.data.data.modules);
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
      setSelectedModules(prevSelected => prevSelected.filter(id => id !== guid));
      const offset = (currentPage - 1) * limit;
      fetchModuleTables(offset);
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : "An unknown error occurred";
      toast.error(errorMessage);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedModules.length > 0) {
      setShowDeleteConfirm(true);
    }
  };

  const confirmDelete = async () => {
    try {
      // Delete all selected modules
      await Promise.all(
        selectedModules.map(guid => 
          axios.delete(`${API_BASE_URL}/module-registry/${guid}`, {
            headers: { 
              "accept": "*/*", 
              Authorization: ` ${localStorage.getItem("token")}` 
            },
          })
        )
      );
      
      toast.success(`Successfully deleted ${selectedModules.length} module(s)`);
      setSelectedModules([]);
      setShowDeleteConfirm(false);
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
    if (!isEditMode) {
      setSelectedModules([]);
    }
  };

  const handleSelectModule = (guid: string) => {
    if (selectedModules.includes(guid)) {
      setSelectedModules(selectedModules.filter(id => id !== guid));
    } else {
      setSelectedModules([...selectedModules, guid]);
    }
  };

  const handleSelectAll = () => {
    if (selectedModules.length === moduleTablesData.length) {
      setSelectedModules([]);
    } else {
      setSelectedModules(moduleTablesData.map(module => module.guid));
    }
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

  const filteredTables = allTables.filter((table) =>
    table.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-4">Loading module tables...</div>;

  return (
    <div className="p-4">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Modules and Tables</h1>
        <div className="flex gap-2">
          {isEditMode ? (
            <>
              <Button 
                variant="destructive"
                disabled={selectedModules.length === 0}
                onClick={handleDeleteSelected}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete Selected ({selectedModules.length})
              </Button>
              <Button 
                variant="secondary" 
                onClick={handleEditToggle}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button 
                variant="secondary" 
                onClick={handleEditToggle}
                className="bg-blue-500 w-32 text-white"
              >
                <Edit className="h-4 w-4 mr-2 text-white" />
                Edit
              </Button>
              <Button onClick={handleAddModule}>
                <Plus className="h-4 w-4 mr-2" />
                Add Module
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="overflow-x-auto border rounded-md">
        <table className="min-w-full bg-white">
          <thead>
            <tr className="border-b bg-muted/50">
              {isEditMode && (
                <th className="py-2 px-4 w-10">
                  <Checkbox 
                    checked={selectedModules.length === moduleTablesData.length && moduleTablesData.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </th>
              )}
              <th className="py-2 px-4 text-left font-medium">Modules</th>
              <th className="py-2 px-4 text-left font-medium">Tables</th>
              {isEditMode && (
                <th className="py-2 px-4 text-left font-medium">Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {moduleTablesData.map((item) => (
              <tr 
                key={item.guid} 
                className={`border-b ${selectedModules.includes(item.guid) ? 'bg-blue-50' : ''}`}
              >
                {isEditMode && (
                  <td className="py-2 px-4 text-center">
                    <Checkbox 
                      checked={selectedModules.includes(item.guid)}
                      onCheckedChange={() => handleSelectModule(item.guid)}
                    />
                  </td>
                )}
                <td className="py-2 px-4">
                  {formatModuleName(item.module)}
                </td>
                <td className="py-2 px-4">
                  <div className="flex flex-wrap gap-1">
                    {item.tables.map((table, idx) => (
                      <span
                        key={idx}
                        className="inline-block bg-gray-200 rounded-md px-2 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2"
                      >
                        {table}
                      </span>
                    ))}
                    {isEditMode && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 rounded-full"
                        onClick={() => handleAddTables(item)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </td>
                {isEditMode && (
                  <td className="py-2 px-4">
                    <div className="flex gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleAddTables(item)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-red-500 hover:text-red-700"
                        onClick={() => {
                          setSelectedModules([item.guid]);
                          setShowDeleteConfirm(true);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {moduleTablesData.length === 0 && (
              <tr>
                <td colSpan={isEditMode ? 4 : 2} className="py-8 px-4 text-center text-muted-foreground">
                  No modules found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isEditMode && moduleTablesData.length > 0 && (
        <div className="flex justify-between items-center mt-4">
          <Button 
            variant="outline" 
            onClick={handleSelectAll}
          >
            {selectedModules.length === moduleTablesData.length 
              ? "Deselect all" 
              : "Select all"}
          </Button>
          <div className="text-sm text-muted-foreground">
            {selectedModules.length} of {moduleTablesData.length} modules selected
          </div>
        </div>
      )}
      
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
          <div ref={addModuleRef} className="bg-white p-6 rounded shadow-lg w-1/3">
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
          <div ref={addTablesRef} className="bg-white p-6 rounded shadow-lg w-1/3">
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

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
          open={showDeleteConfirm}
          onOpenChange={setShowDeleteConfirm}
          onConfirm={confirmDelete}
          itemCount={selectedModules.length}
          itemType="module"
        />
    </div>
  );
};

export default TablesPage;