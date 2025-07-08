import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Edit, Plus, ArrowLeft, Trash2, X, AlignJustifyIcon } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import Pagination from "@/components/common/pagination";
import { Checkbox } from "@/components/ui/checkbox";
import ConfirmationDialog from "@/components/common/confirmation-dialog";
import { useParams, useNavigate } from 'react-router-dom';

interface CustomExpression {
  id: string;
  name: string;
  formula: string;
  table1: string;
  column1: string;
  operation: string;
  table2: string;
  column2: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface UserData {
  userId: string;
  userName: string;
  email: string;
  roles: Array<{
    roleId: string;
    roleName: string;
    policies: Array<{
      policyId: string;
      policyName: string;
      tableAccess: string[];
    }>;
  }>;
  tableAccess: string[];
}

interface TableColumn {
  column_name: string;
  data_type: string;
}

const CustomExpressions: React.FC = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [view, setView] = useState<'list' | 'configure'>(!userId ? 'list' : 'configure');
  const [users, setUsers] = useState<UserData[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [expressions, setExpressions] = useState<CustomExpression[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedExpressions, setSelectedExpressions] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showExpressionForm, setShowExpressionForm] = useState(false);
  const [editingExpression, setEditingExpression] = useState<CustomExpression | null>(null);
  
  // Expression form state
  const [expressionForm, setExpressionForm] = useState({
    name: '',
    table1: '',
    column1: '',
    operation: '+',
    table2: '',
    column2: ''
  });
  
  // Available columns for selected tables
  const [table1Columns, setTable1Columns] = useState<TableColumn[]>([]);
  const [table2Columns, setTable2Columns] = useState<TableColumn[]>([]);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const limit = 10;

  // Load expressions from localStorage
  const loadExpressionsFromStorage = () => {
    const stored = localStorage.getItem('customExpressions');
    return stored ? JSON.parse(stored) : [];
  };

  // Save expressions to localStorage
  const saveExpressionsToStorage = (expressions: CustomExpression[]) => {
    localStorage.setItem('customExpressions', JSON.stringify(expressions));
  };

  useEffect(() => {
    if (view === 'list') {
      fetchUsersWithRoles();
    }
    setExpressions(loadExpressionsFromStorage());
    
    // If userId is provided, fetch that specific user and switch to configure view
    if (userId && users.length > 0) {
      const user = users.find(u => u.userId === userId);
      if (user) {
        setSelectedUser(user);
        setView('configure');
      }
    }
  }, [currentPage, userId, users.length]);

  const fetchUsersWithRoles = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      
      // Fetch users with roles and policies
      const usersResponse = await fetch(
        `${API_BASE_URL}/role-management/users?limit=${limit}&offset=${(currentPage - 1) * limit}`,
        {
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      
      const usersData = await usersResponse.json();
      
      // Process users with their roles and extract table access
      const usersWithTableAccess: UserData[] = usersData.data.users.map((user: any) => {
        const tableAccessSet = new Set<string>();
        
        // Extract table access from all policies across all roles
        user.roles.forEach((role: any) => {
          role.policies.forEach((policy: any) => {
            if (policy.tableAccess && Array.isArray(policy.tableAccess)) {
              policy.tableAccess.forEach((table: string) => {
                tableAccessSet.add(table);
              });
            }
          });
        });
        
        return {
          userId: user.userId,
          userName: user.email.split("@")[0],
          email: user.email,
          roles: user.roles.map((role: any) => ({
            roleId: role.roleId,
            roleName: role.roleName.replace(/^role_/, ''),
            policies: role.policies || []
          })),
          tableAccess: Array.from(tableAccessSet)
        };
      });
      
      setUsers(usersWithTableAccess);
      setTotalPages(Math.ceil(usersData.data.totalCount / limit));
      
      // If userId is in URL, find and set the user
      if (userId) {
        const specificUser = usersWithTableAccess.find(u => u.userId === userId);
        if (specificUser) {
          setSelectedUser(specificUser);
          setView('configure');
        }
      }
    } catch (error) {
      console.error("Error fetching users with roles:", error);
      toast.error("Failed to fetch users and roles");
    } finally {
      setLoading(false);
    }
  };

  const fetchTableColumns = async (tableName: string): Promise<TableColumn[]> => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_BASE_URL}/queryDB/tables/${encodeURIComponent(tableName)}/columns`,
        {
          headers: {
            Authorization: `${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error(`Error fetching columns for table ${tableName}:`, error);
      return [];
    }
  };

  const handleConfigureExpressions = (user: UserData) => {
    console.log("Configuring expressions for user:", user);
    setSelectedUser(user);
    navigate(`/dashboard/admin/custom-expressions/${user.userId}`);
    setView('configure');
    setShowExpressionForm(false);
    setIsEditing(false);
    setSelectedExpressions([]);
  };

  const handleBackToList = () => {
    navigate('/dashboard/admin/custom-expressions');
    setView('list');
    setSelectedUser(null);
    setShowExpressionForm(false);
    setEditingExpression(null);
    setIsEditing(false);
    resetExpressionForm();
  };

  const resetExpressionForm = () => {
    setExpressionForm({
      name: '',
      table1: '',
      column1: '',
      operation: '+',
      table2: '',
      column2: ''
    });
    setTable1Columns([]);
    setTable2Columns([]);
  };

  const handleCreateExpression = () => {
    setShowExpressionForm(true);
    setEditingExpression(null);
    resetExpressionForm();
  };

  const handleEditExpression = (expression: CustomExpression) => {
    setEditingExpression(expression);
    setExpressionForm({
      name: expression.name,
      table1: expression.table1,
      column1: expression.column1,
      operation: expression.operation,
      table2: expression.table2,
      column2: expression.column2
    });
    setShowExpressionForm(true);
    
    // Load columns for both tables
    if (expression.table1) {
      fetchTableColumns(expression.table1).then(setTable1Columns);
    }
    if (expression.table2) {
      fetchTableColumns(expression.table2).then(setTable2Columns);
    }
  };

  const handleSaveExpression = () => {
    if (!expressionForm.name || !expressionForm.table1 || !expressionForm.column1 || 
        !expressionForm.table2 || !expressionForm.column2 || !selectedUser) {
      toast.error("Please fill in all required fields");
      return;
    }

    const formula = `${expressionForm.table1}.${expressionForm.column1} ${expressionForm.operation} ${expressionForm.table2}.${expressionForm.column2}`;
    
    const currentExpressions = loadExpressionsFromStorage();
    
    if (editingExpression) {
      // Update existing expression
      const updatedExpressions = currentExpressions.map((expr: CustomExpression) =>
        expr.id === editingExpression.id
          ? {
              ...expr,
              name: expressionForm.name,
              formula,
              table1: expressionForm.table1,
              column1: expressionForm.column1,
              operation: expressionForm.operation,
              table2: expressionForm.table2,
              column2: expressionForm.column2,
              updatedAt: new Date().toISOString()
            }
          : expr
      );
      
      saveExpressionsToStorage(updatedExpressions);
      setExpressions(updatedExpressions);
      toast.success("Expression updated successfully");
    } else {
      // Create new expression
      const newExpression: CustomExpression = {
        id: Date.now().toString(),
        name: expressionForm.name,
        formula,
        table1: expressionForm.table1,
        column1: expressionForm.column1,
        operation: expressionForm.operation,
        table2: expressionForm.table2,
        column2: expressionForm.column2,
        userId: selectedUser.userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const updatedExpressions = [...currentExpressions, newExpression];
      saveExpressionsToStorage(updatedExpressions);
      setExpressions(updatedExpressions);
      toast.success("Expression created successfully");
    }
    
    setShowExpressionForm(false);
    setEditingExpression(null);
    resetExpressionForm();
  };

  const handleDeleteExpression = (expressionId: string) => {
    setSelectedExpressions([expressionId]);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    const currentExpressions = loadExpressionsFromStorage();
    const updatedExpressions = currentExpressions.filter((expr: CustomExpression) => 
      !selectedExpressions.includes(expr.id)
    );
    
    saveExpressionsToStorage(updatedExpressions);
    setExpressions(updatedExpressions);
    setSelectedExpressions([]);
    setShowDeleteConfirm(false);
    
    toast.success(`${selectedExpressions.length} expression(s) deleted successfully`);
  };

  const handleTable1Change = async (tableName: string) => {
    setExpressionForm({ ...expressionForm, table1: tableName, column1: '' });
    if (tableName) {
      const columns = await fetchTableColumns(tableName);
      setTable1Columns(columns);
    } else {
      setTable1Columns([]);
    }
  };

  const handleTable2Change = async (tableName: string) => {
    setExpressionForm({ ...expressionForm, table2: tableName, column2: '' });
    if (tableName) {
      const columns = await fetchTableColumns(tableName);
      setTable2Columns(columns);
    } else {
      setTable2Columns([]);
    }
  };

  const toggleEditMode = () => {
    setIsEditing(!isEditing);
    if (!isEditing) {
      setSelectedExpressions([]);
    }
  };

  const filteredUsers = users.filter(user =>
    user.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const userExpressions = selectedUser 
    ? expressions.filter(expr => expr.userId === selectedUser.userId)
    : [];

  const availableTables = selectedUser ? selectedUser.tableAccess : [];

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="space-y-6">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {view === 'list' ? (
        <>
          {/* Compact Header */}
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Custom Expressions</h1>
            <div className="flex items-center gap-2 w-96">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {/* Compact Users Table */}
          <div className="bg-white rounded-lg border shadow-sm">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">User</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Roles</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Table Access</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Expressions</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => {
                  const userExpressionsCount = expressions.filter(expr => expr.userId === user.userId).length;
                  
                  return (
                    <tr key={user.userId} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div>
                          <div className="font-medium text-gray-900">{user.userName}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {user.roles.slice(0, 3).map((role) => (
                            <span
                              key={role.roleId}
                              className="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-md"
                            >
                              {role.roleName}
                            </span>
                          ))}
                          {user.roles.length > 3 && (
                            <span className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-md">
                              +{user.roles.length - 3} more
                            </span>
                          )}
                          {user.roles.length === 0 && (
                            <span className="text-sm text-gray-400">No roles</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {user.tableAccess.slice(0, 2).map((table) => (
                            <span
                              key={table}
                              className="inline-flex px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-md"
                            >
                              {table}
                            </span>
                          ))}
                          {user.tableAccess.length > 2 && (
                            <span className="inline-flex px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-md">
                              +{user.tableAccess.length - 2} more
                            </span>
                          )}
                          {user.tableAccess.length === 0 && (
                            <span className="text-sm text-gray-400">No access</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold bg-purple-100 text-purple-800 rounded-full">
                          {userExpressionsCount}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleConfigureExpressions(user)}
                          className="text-sm"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Configure
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex justify-center">
            <Pagination totalPages={totalPages} initialPage={currentPage} onPageChange={setCurrentPage} />
          </div>
        </>
      ) : (
        <>
          {/* Configure Expressions View */}
          <div className="space-y-6">
            {/* Compact Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button variant="outline" onClick={handleBackToList} size="sm">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
                <div>
                  <h1 className="text-xl font-bold">Custom Expressions</h1>
                  <p className="text-sm text-gray-600">
                    {selectedUser?.userName} ({selectedUser?.email})
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {!showExpressionForm && (
                  <>
                    {isEditing ? (
                      <>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={selectedExpressions.length === 0}
                          onClick={() => setShowDeleteConfirm(true)}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete ({selectedExpressions.length})
                        </Button>
                        <Button variant="outline" size="sm" onClick={toggleEditMode}>
                          <X className="h-4 w-4 mr-1" />
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="outline" size="sm" onClick={toggleEditMode}>
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button 
                          size="sm"
                          onClick={handleCreateExpression}
                          disabled={availableTables.length === 0}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Create Expression
                        </Button>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* User Info Card */}
            <div className="bg-white p-4 rounded-lg border">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">User Roles</h3>
                  <div className="flex flex-wrap gap-1">
                    {selectedUser?.roles.map((role) => (
                      <span
                        key={role.roleId}
                        className="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-md"
                      >
                        {role.roleName}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Accessible Tables ({availableTables.length})</h3>
                  <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                    {availableTables.map((table) => (
                      <span
                        key={table}
                        className="inline-flex px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-md"
                      >
                        {table}
                      </span>
                    ))}
                    {availableTables.length === 0 && (
                      <span className="text-sm text-gray-400">No table access assigned</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {availableTables.length === 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-yellow-800 text-sm">
                  This user doesn't have access to any tables. Please assign roles with table access first.
                </p>
              </div>
            )}

            {showExpressionForm ? (
              /* Compact Expression Form */
              <div className="bg-white p-6 rounded-lg border">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold">
                    {editingExpression ? 'Edit Expression' : 'Create Expression'}
                  </h2>
                  <Button variant="outline" size="sm" onClick={() => {
                    setShowExpressionForm(false);
                    setEditingExpression(null);
                    resetExpressionForm();
                  }}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="lg:col-span-2">
                    <label className="block text-sm font-medium mb-1">Expression Name</label>
                    <Input
                      value={expressionForm.name}
                      onChange={(e) => setExpressionForm({ ...expressionForm, name: e.target.value })}
                      placeholder="Enter expression name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">First Table</label>
                    <select
                      value={expressionForm.table1}
                      onChange={(e) => handleTable1Change(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="">Select table</option>
                      {availableTables.map((table) => (
                        <option key={table} value={table}>{table}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">First Column</label>
                    <select
                      value={expressionForm.column1}
                      onChange={(e) => setExpressionForm({ ...expressionForm, column1: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-md text-sm"
                      disabled={!expressionForm.table1}
                    >
                      <option value="">Select column</option>
                      {table1Columns.map((column) => (
                        <option key={column.column_name} value={column.column_name}>
                          {column.column_name} ({column.data_type})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Operation</label>
                    <select
                      value={expressionForm.operation}
                      onChange={(e) => setExpressionForm({ ...expressionForm, operation: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="+">+ (Addition)</option>
                      <option value="-">- (Subtraction)</option>
                      <option value="*">* (Multiplication)</option>
                      <option value="/">/ (Division)</option>
                      <option value="%">% (Modulo)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Second Table</label>
                    <select
                      value={expressionForm.table2}
                      onChange={(e) => handleTable2Change(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md text-sm"
                    >
                      <option value="">Select table</option>
                      {availableTables.map((table) => (
                        <option key={table} value={table}>{table}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Second Column</label>
                    <select
                      value={expressionForm.column2}
                      onChange={(e) => setExpressionForm({ ...expressionForm, column2: e.target.value })}
                      className="w-full p-2 border border-gray-300 rounded-md text-sm"
                      disabled={!expressionForm.table2}
                    >
                      <option value="">Select column</option>
                      {table2Columns.map((column) => (
                        <option key={column.column_name} value={column.column_name}>
                          {column.column_name} ({column.data_type})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {expressionForm.table1 && expressionForm.column1 && expressionForm.table2 && expressionForm.column2 && (
                    <div className="lg:col-span-2">
                      <label className="block text-sm font-medium mb-1">Formula Preview</label>
                      <div className="p-3 bg-gray-50 rounded-md font-mono text-sm border">
                        {expressionForm.table1}.{expressionForm.column1} {expressionForm.operation} {expressionForm.table2}.{expressionForm.column2}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2 mt-6">
                  <Button onClick={handleSaveExpression} size="sm">
                    {editingExpression ? 'Update' : 'Create'} Expression
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => {
                    setShowExpressionForm(false);
                    setEditingExpression(null);
                    resetExpressionForm();
                  }}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              /* Compact Expressions List */
              <div className="bg-white rounded-lg border">
                <div className="p-4 border-b">
                  <h3 className="font-medium">Expressions ({userExpressions.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        {isEditing && (
                          <th className="px-4 py-2 text-left">
                            <Checkbox
                              checked={selectedExpressions.length === userExpressions.length && userExpressions.length > 0}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedExpressions(userExpressions.map(expr => expr.id));
                                } else {
                                  setSelectedExpressions([]);
                                }
                              }}
                            />
                          </th>
                        )}
                        <th className="px-4 py-2 text-left text-sm font-medium">Name</th>
                        <th className="px-4 py-2 text-left text-sm font-medium">Formula</th>
                        <th className="px-4 py-2 text-left text-sm font-medium">Created</th>
                        <th className="px-4 py-2 text-left text-sm font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {userExpressions.map((expression) => (
                        <tr key={expression.id} className={`hover:bg-gray-50 ${selectedExpressions.includes(expression.id) ? "bg-blue-50" : ""}`}>
                          {isEditing && (
                            <td className="px-4 py-2">
                              <Checkbox
                                checked={selectedExpressions.includes(expression.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setSelectedExpressions([...selectedExpressions, expression.id]);
                                  } else {
                                    setSelectedExpressions(selectedExpressions.filter(id => id !== expression.id));
                                  }
                                }}
                              />
                            </td>
                          )}
                          <td className="px-4 py-2 font-medium text-sm">{expression.name}</td>
                          <td className="px-4 py-2">
                            <code className="bg-gray-100 px-2 py-1 rounded text-xs">{expression.formula}</code>
                          </td>
                          <td className="px-4 py-2 text-sm text-gray-500">
                            {new Date(expression.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-2">
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditExpression(expression)}
                                className="h-8 w-8 p-0"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              {isEditing && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
                                  onClick={() => handleDeleteExpression(expression.id)}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {userExpressions.length === 0 && (
                        <tr>
                          <td colSpan={isEditing ? 5 : 4} className="px-4 py-8 text-center text-gray-500">
                            No expressions found. Click "Create Expression" to get started.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        onConfirm={confirmDelete}
        itemCount={selectedExpressions.length}
        itemType="expression"
      />
    </div>
  );
};

export default CustomExpressions;