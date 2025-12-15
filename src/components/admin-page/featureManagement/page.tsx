"use client"

import { useState, useEffect } from "react"
import type { AxiosError } from "axios"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Shield, ShieldAlert, ShieldCheck, UserCheck, Clock, Search, Edit, UserPlus, X, Trash2, Plus, AlignJustifyIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { toast, ToastContainer } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css'
import Pagination from "@/components/common/pagination"
import { featureManagementAPI } from "@/services/featureManagement.api"
import { triggerFeatureRefresh } from "@/utils/featureRefresh"

interface Feature {
  id: string;
  name: string;
  status: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  lastUpdated: string;
  features: Feature[];
}

const FeatureManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([])
  const [allFeatures, setAllFeatures] = useState([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isEditing, setIsEditing] = useState(false)
  const [showFilterPopup, setShowFilterPopup] = useState(false)
  const [filterBy, setFilterBy] = useState("email")
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [totalPages, setTotalPages] = useState(1)
  const [totalUsers, setTotalUsers] = useState(0)

  const itemsPerPage = 10;

  useEffect(() => {
    fetchUsers();
    fetchAllFeatures();
  }, [currentPage, searchQuery, filterBy]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await featureManagementAPI.getUsersWithFeatures({
        limit: itemsPerPage,
        offset: (currentPage - 1) * itemsPerPage,
        search: searchQuery,
        filterBy: filterBy,
      });

      if (response.status === 200) {
        setUsers(response.data.users);
        setTotalUsers(response.data.total);
        setTotalPages(Math.ceil(response.data.total / itemsPerPage));
      }
    } catch (error) {
      toast.error("Failed to fetch users");
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllFeatures = async () => {
    try {
      const response = await featureManagementAPI.getAllFeatures();
      if (response.status === 200) {
        setAllFeatures(response.data);
      }
    } catch (error) {
      console.error("Error fetching features:", error);
    }
  };

  const handleAccessClick = (user: User) => {
    setSelectedUser(user)
    setIsDialogOpen(true)
  }

  const handleToggleFeature = async (featureId: string) => {
    if (!selectedUser) return;

    try {
      const feature = selectedUser.features.find(f => f.id === featureId);
      const newStatus = feature?.status === "active" ? false : true;

      await featureManagementAPI.updateUserFeature({
        userId: selectedUser.id,
        featureId: featureId,
        isEnabled: newStatus,
      });

      // Update local state
      const updatedUser = {
        ...selectedUser,
        features: selectedUser.features.map((f) =>
          f.id === featureId
            ? { ...f, status: newStatus ? "active" : "inactive" }
            : f,
        ),
      };
      
      setSelectedUser(updatedUser);
      
      // Update users list
      setUsers(users.map(u => u.id === selectedUser.id ? updatedUser : u));
      
      // Trigger feature refresh for all users
      triggerFeatureRefresh();
      
      toast.success(`Feature ${newStatus ? 'enabled' : 'disabled'} successfully`);
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      const serverMessage =
        axiosError?.response?.data?.message || axiosError.message;
      toast.error(serverMessage || "You do not have access to this feature");
      console.error("Error updating feature:", error);
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid date";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const toggleEditMode = () => {
    setIsEditing(!isEditing)
    if (!isEditing) {
      setSelectedUsers([]);
    }
  }

  const handleDelete = () => {
    if (selectedUsers.length > 0) {
      setShowDeleteConfirm(true)
    }
  }

  const confirmDelete = async () => {
    try {
      await featureManagementAPI.deleteUsers(selectedUsers);
      toast.success(`${selectedUsers.length} user(s) deleted successfully`)
      setSelectedUsers([])
      setShowDeleteConfirm(false)
      setIsEditing(false)
      
      // Trigger feature refresh for all users
      triggerFeatureRefresh();
      
      fetchUsers(); // Refresh the list
    } catch (error) {
      toast.error("Failed to delete users")
      console.error(error)
    }
  }

  const handleDeleteSingleUser = (userId: string) => {
    setSelectedUsers([userId])
    setShowDeleteConfirm(true)
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  }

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
              <div className="absolute top-full left-0 bg-white p-2 rounded shadow z-10 mt-1 border">
                <label className="block mb-1 text-sm font-medium">Filter by:</label>
                <div className="flex flex-col gap-1">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={filterBy === "name"}
                      onChange={() => setFilterBy("name")}
                    />
                    Name
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={filterBy === "email"}
                      onChange={() => setFilterBy("email")}
                    />
                    Email
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={filterBy === "role"}
                      onChange={() => setFilterBy("role")}
                    />
                    Role
                  </label>
                </div>
              </div>
            )}
          </div>
          <Input
            placeholder={`Search by ${filterBy.charAt(0).toUpperCase() + filterBy.slice(1)}`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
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
              <Button
                variant="default"
                className="bg-green-600 text-white"
                onClick={() => {
                  // TODO: Add your save logic here
                  setIsEditing(false);
                  setSelectedUsers([]);
                  // Optionally show a toast: toast.success("Changes saved!");
                }}
              >
                Save
              </Button>
              <Button
                variant="secondary"
                onClick={toggleEditMode}
              >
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

      {loading ? (
        <div className="flex justify-center items-center py-8">
          <div className="text-lg">Loading...</div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg shadow">
            <thead>
              <tr className="bg-gray-100">
                {isEditing && (
                  <th className="py-2 px-4 border-b border-gray-200 text-left">
                    <input
                      type="checkbox"
                      checked={
                        selectedUsers.length === users.length &&
                        users.length > 0
                      }
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedUsers(users.map((user) => user.id))
                        } else {
                          setSelectedUsers([])
                        }
                      }}
                    />
                  </th>
                )}
                <th className="py-2 px-4 border-b border-gray-200 text-left">User</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Role</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Last Updated</th>
                <th className="py-2 px-4 border-b border-gray-200 text-left">Features</th>
                {isEditing && <th className="p-4 text-left font-medium">Actions</th>}
                {!isEditing && <th className="text-right py-3 px-4 font-medium text-gray-600">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className={`border-b border-gray-100 hover:bg-gray-50 ${
                  selectedUsers.includes(user.id) ? "bg-blue-100" : ""
                }`}>
                  {isEditing && (
                    <td className="py-2 px-4 border-b border-gray-200">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedUsers([...selectedUsers, user.id])
                          } else {
                            setSelectedUsers(
                              selectedUsers.filter((id) => id !== user.id)
                            )
                          }
                        }}
                      />
                    </td>
                  )}
                  <td className="py-2 px-4 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src="/placeholder.svg" alt={user.name} />
                        <AvatarFallback>
                          {user.name.charAt(0)}
                          {user.name.split(" ")[1]?.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    <Badge
                      // variant={
                      //   user.role === "ADMIN" ? "destructive" : 
                      //   user.role === "USER" ? "default" : "secondary"
                      // }
                      className={`${
                        user.role === "ADMIN" ? "bg-[#62c1e5]/30 text-black hover:bg-[#62c1e5]/40 " :
                        user.role === "USER" ? "bg-violet-200 text-black hover:bg-violet-300" :
                        "bg-purple-100 text-red-500"
                      } inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium`}
                    >
                      {user.role}
                    </Badge>
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    <div className="flex items-center gap-1.5 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      {/* {formatDate(user.lastUpdated)} */}
                      {user.lastUpdated == null ? "Never" : formatDate(user.lastUpdated)}
                    </div>
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200 w-1/3">
                    <div className="flex flex-wrap items-baseline">
                      {user.features.filter(feature => feature.status === "active").length > 0 ? (
                        user.features
                          .filter(feature => feature.status === "active")
                          .map((feature) => (
                            <span
                              key={feature.id}
                              className="inline-block rounded-md px-3 py-1 text-sm font-semibold mr-2 mb-2 bg-green-100 text-green-700"
                            >
                              {feature.name}
                              <ShieldCheck className="h-3 w-3 inline ml-1 text-green-500" />
                            </span>
                          ))
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-gray-500 border-gray-300 hover:bg-gray-50"
                          onClick={() => handleAccessClick(user)}
                        >
                          No features, Click Assign
                        </Button>
                      )}
                    </div>
                  </td>
                  {isEditing && (
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleAccessClick(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => handleDeleteSingleUser(user.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  )}
                  {!isEditing && (
                    <td className="py-4 px-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-purple-200 text-purple-700 hover:bg-purple-50 hover:text-purple-800"
                        onClick={() => handleAccessClick(user)}
                      >
                        Access
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Component */}
      <div className="mt-4">
        <Pagination
          totalPages={totalPages}
          initialPage={currentPage}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Access Management Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-purple-600" />
              {selectedUser?.name} - Feature Access Management
            </DialogTitle>
            <DialogDescription>
              Manage feature access for this user. Changes are applied immediately.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {selectedUser?.features.map((feature) => (
              <div
                key={feature.id}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50"
              >
                <div className="flex items-center gap-2">
                  {feature.status === "active" ? (
                    <ShieldCheck className="h-5 w-5 text-green-500" />
                  ) : (
                    <ShieldAlert className="h-5 w-5 text-gray-400" />
                  )}
                  <span className="font-medium">{feature.name}</span>
                </div>
                <Button
                  variant={feature.status === "active" ? "destructive" : "outline"}
                  size="sm"
                  onClick={() => handleToggleFeature(feature.id)}
                >
                  {feature.status === "active" ? "Revoke Access" : "Grant Access"}
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Delete</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedUsers.length} selected user(s)? This action cannot be undone.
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
  )
}

export default FeatureManagement;