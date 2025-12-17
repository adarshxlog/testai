import React, { useState, useRef, useContext, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChatContext } from "@/contexts/ChatContext";
import { 
  LayoutDashboard, 
  Bot, 
  FileSpreadsheet, 
  Menu as MenuIcon, 
  ChevronLeft,
  MessageSquarePlus,
  Upload,
  User,
  X,
  Settings,
  LogOut,
  MoreVertical,
  Trash2,
  Edit as EditIcon,
  SaveIcon,
  Shield,
  Mail
} from 'lucide-react';
import { useFeatureAccess } from '@/contexts/FeatureAccessContext';
import { userProfileAPI, UserProfile, UpdateProfileData } from '@/services/userProfile.api';
import { toast } from 'react-toastify';
import { Button } from '@/components/ui/button';

const Sidebar = () => {
  const navigate = useNavigate();
  const { 
    chats, 
    currentChatId, 
    createNewChat,  
    setCurrentChatId,
    deleteChat: deleteChatFromContext,
    updateChatTitle
  } = useContext(ChatContext);
  const { hasFeatureAccess, userFeatures, refreshFeatures } = useFeatureAccess();
  const [collapsed, setCollapsed] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedDataSource, setSelectedDataSource] = useState('Zoho Data');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploadControllers, setUploadControllers] = useState({});
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const profileModalRef = useRef(null);
  const fileInputRef = useRef(null);
  const location = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    guid: '',
    email: '',
    fullName: '',
    phone: '',
    department: '',
    role: '',
    isActive: false,
    createdAt: '',
    passwordUpdatedAt: ''
  });
  const [editedProfile, setEditedProfile] = useState<UpdateProfileData>({});
  const [loading, setLoading] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailForm, setEmailForm] = useState({
    email: '',
    currentPassword: ''
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isRenamingChat, setIsRenamingChat] = useState<string | null>(null);
  const [newChatTitle, setNewChatTitle] = useState<string>("");
  const chatMenuRef = useRef<HTMLDivElement>(null);
  const [isCreatingChat, setIsCreatingChat] = useState(false);

  // Load user profile on component mount
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const response = await userProfileAPI.getUserProfile();
        setUserProfile(response.data);
        setEditedProfile({
          fullName: response.data.fullName,
          phone: response.data.phone,
          department: response.data.department
        });
        setEmailForm(prev => ({ ...prev, email: response.data.email }));
      } catch (error) {
        console.error('Failed to load user profile:', error);
        toast.error('Failed to load user profile');
      }
    };

    loadUserProfile();
  }, []);

  // Refresh features when component mounts or when returning from admin panel
  useEffect(() => {
    if (location.pathname.includes('/admin')) {
      // If coming from admin panel, refresh features
      const timer = setTimeout(() => {
        refreshFeatures();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, refreshFeatures]);

  const handleNewChat = async () => {
    try {
      setIsCreatingChat(true); // Add loading state
      const newChat = await createNewChat();
      console.log('Successfully created new chat:', newChat.guid);
    } catch (error) {
      console.error('Failed to create new chat:', error);
      toast.error('Failed to create new chat. Please try again.');
    } finally {
      setIsCreatingChat(false);
    }
  };

  const handleSelectChat = (chatId: string) => {
    setCurrentChatId(chatId);
  };

  const handleDeleteChat = async (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    try {
      await deleteChatFromContext(chatId);
      setOpenMenuId(null);
    } catch (error) {
      console.error('Failed to delete chat:', error);
    }
  };

  const handleFileUpload = async (files) => {
    const allowedTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];

    // Convert FileList to an Array
    const fileArr = Array.from(files);
    setUploading(true);

    // Start parallel uploads
    const uploadPromises = fileArr.map((file) => uploadFile(file));
    await Promise.all(uploadPromises);
    setUploading(false);
  };

  const uploadFile = async (file) => {
    if (!['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'].includes(file.type)) {
      alert(`File ${file.name} is not a supported format`);
      return;
    }

    // Set initial progress to 0 for this file
    setUploadProgress(prev => ({
      ...prev,
      [file.name]: 0
    }));

    const formData = new FormData();
    formData.append('file', file);
    formData.append('dataSource', selectedDataSource);

    try {
      // Create an AbortController for this file upload
      const controller = new AbortController();
      setUploadControllers(prev => ({ ...prev, [file.name]: controller }));

      const response = await fetch('https://www.mocky.io/v2/5cc8019d300000980a055e76', {
        method: 'POST',
        body: formData,
        signal: controller.signal
      });

      if (response.ok) {
        setUploadProgress(prev => ({
          ...prev,
          [file.name]: 100
        }));
        // Remove the controller once complete
        setUploadControllers(prev => {
          const updated = { ...prev };
          delete updated[file.name];
          return updated;
        });
        // Clear progress for the file after a short delay
        setTimeout(() => {
          setUploadProgress(prev => {
            const newProgress = { ...prev };
            delete newProgress[file.name];
            return newProgress;
          });
        }, 2000);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log(`Upload cancelled for ${file.name}`);
      } else {
        console.error('Upload failed:', error);
        alert(`Failed to upload ${file.name}`);
      }
      // On error or abort, remove file progress and controller if any.
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[file.name];
        return newProgress;
      });
      setUploadControllers(prev => {
        const updated = { ...prev };
        delete updated[file.name];
        return updated;
      });
    }
  };

  const handleCancelFileUpload = (fileName) => {
    if (uploadControllers[fileName]) {
      uploadControllers[fileName].abort();
      // The abort will trigger removal of progress in the catch block of uploadFile.
      // But we ensure UI updates immediately:
      setUploadProgress(prev => {
        const newProgress = { ...prev };
        delete newProgress[fileName];
        return newProgress;
      });
      setUploadControllers(prev => {
        const updated = { ...prev };
        delete updated[fileName];
        return updated;
      });
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    handleFileUpload(files);
  };

  const handleProfileClick = () => {
    setIsProfileOpen(!isProfileOpen);
  };

  const handleViewProfile = (e) => {
    e.preventDefault();
    setShowProfileModal(true);
    setIsProfileOpen(false); // Close the dropdown
  };

  const userLogOut = () => {
    localStorage.clear();
    window.location.href = '/login'
  }
  
  const handleClickOutside = (e) => {
    if (!e.target.closest('.profile-menu')) {
      setIsProfileOpen(false);
    }
  };

  useEffect(() => {
    if (isProfileOpen) {
      document.addEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isProfileOpen]);

  useEffect(() => {
    const handleClickOutsideModal = (e) => {
      if (profileModalRef.current && !profileModalRef.current.contains(e.target)) {
        setShowProfileModal(false);
      }
    };

    if (showProfileModal) {
      document.addEventListener('mousedown', handleClickOutsideModal);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutsideModal);
    };
  }, [showProfileModal]);

  const handleEditProfile = async () => {
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    // Save profile
    setLoading(true);
    try {
      const response = await userProfileAPI.updateUserProfile(editedProfile);
      setUserProfile(response.data);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailUpdate = async () => {
    if (!emailForm.email || !emailForm.currentPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await userProfileAPI.updateUserEmail(emailForm);
      
      // Update token in localStorage
      localStorage.setItem('token', response.data.accessToken);
      
      setUserProfile(prev => ({ ...prev, email: response.data.email }));
      setShowEmailModal(false);
      setEmailForm({ email: response.data.email, currentPassword: '' });
      toast.success('Email updated successfully');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update email');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      toast.error('Please enter your password');
      return;
    }

    setLoading(true);
    try {
      await userProfileAPI.deleteUserAccount(deletePassword);
      
      // Clear auth data and redirect to login
      localStorage.clear();
      toast.success('Account deleted successfully');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete account');
    } finally {
      setLoading(false);
      setShowDeleteConfirm(false);
      setDeletePassword('');
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short'
    });
  };

  const toggleChatMenu = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation(); // Prevent triggering chat selection
    
    if (openMenuId === chatId) {
      setOpenMenuId(null);
    } else {
      setOpenMenuId(chatId);
    }
  };

  const handleStartRenameChat = (e: React.MouseEvent, chatId: string, currentTitle: string) => {
    e.stopPropagation(); // Prevent triggering chat selection
    setIsRenamingChat(chatId);
    setNewChatTitle(currentTitle);
    setOpenMenuId(null);
  };

  const handleRenameChat = async (e: React.FormEvent, chatId: string) => {
    e.preventDefault();
    
    if (newChatTitle.trim()) {
      try {
        await updateChatTitle(chatId, newChatTitle);
        setIsRenamingChat(null);
        setNewChatTitle("");
      } catch (error) {
        console.error('Failed to rename chat:', error);
      }
    }
  };

  const handleCancelRename = () => {
    setIsRenamingChat(null);
    setNewChatTitle("");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        openMenuId && 
        chatMenuRef.current && 
        !chatMenuRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [openMenuId]);

  // Memoize navigation items to prevent unnecessary re-renders
  const navigationItems = React.useMemo(() => [
    { 
      path: '/dashboard', 
      icon: LayoutDashboard, 
      label: 'Dashboards',
      requiresAccess: true 
    },
    { 
      path: '/chatbot', 
      icon: Bot, 
      label: 'Chatbot',
      requiresAccess: true 
    },
    { 
      path: '/reportdesigner', 
      icon: FileSpreadsheet, 
      label: 'Report Builder',
      requiresAccess: true 
    },
  ].filter(item => !item.requiresAccess || hasFeatureAccess(item.path)), [userFeatures, hasFeatureAccess]);

  const handleProfileChange = (field: keyof UpdateProfileData, value: string) => {
    setEditedProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div
      className={`h-screen flex flex-col bg-card text-foreground border-r border-border transition-all duration-300 ease-in-out
        ${collapsed ? "w-16" : "w-60"}`}
    >
      {/* Header */}
      <div className="flex items-center justify-center p-4 border-b border-border">
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            collapsed ? "w-1" : "w-36"
          }`}
        >
          <h1 className="text-xl font-semibold whitespace-nowrap text-[#20a7db]">
            Dashboard
          </h1>
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="px-2 py-2 rounded-lg hover:bg-muted transition-all text-muted-foreground"
        >
          {collapsed ? <MenuIcon size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3">
        <div className={`${collapsed ? "p-1" : "p-2"}`}>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className={`flex items-center w-full rounded-lg border border-border bg-muted/70 text-foreground transition-all group ${
              collapsed ? "justify-center p-2" : "p-2"
            } mb-2`}
          >
            <Upload
              size={20}
              className={`min-w-[20px] ${collapsed ? "ml-2" : ""}`}
            />
            <span
              className={`ml-3 transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap
              ${
                collapsed ? "w-0 opacity-0" : "w-32 opacity-100 font-semibold"
              }`}
            >
              Upload
            </span>
          </button>

          {navigationItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Button
                key={item.path}
                asChild
                variant={isActive ? "default" : "ghost"}
                className={`w-full mb-1 flex items-center rounded-lg transition-all duration-300
                  ${
                    collapsed
                      ? "justify-center px-0 py-2"
                      : "justify-start px-3 py-2"
                  }
                  ${
                    isActive
                      ? "gradient-primary shadow-lg shadow-primary/25"
                      : "hover-gradient-primary"
                  }`}
              >
                <Link to={item.path} className="flex items-center w-full gap-3">
                  <item.icon
                    size={20}
                    className={`min-w-[20px] text-current ${
                      isActive ? "text-white" : ""
                    }`}
                  />
                  {collapsed ? null : (
                    <span
                      className={`transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap
                    ${
                      isActive
                        ? "text-white"
                        : "flex-1 text-sm font-medium"
                    }`}
                    >
                      {item.label}
                    </span>
                  )}
                </Link>
              </Button>
            );
          })}
        </div>

        {/* Recent Chats - Updated to use database chats */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden
          ${
            !collapsed && location.pathname === "/chatbot"
              ? "max-h-[500px]"
              : "max-h-0"
          }`}
        >
          <div className="p-4 border-t border-border">
            <button
              onClick={handleNewChat}
              disabled={isCreatingChat}
              className={`flex items-center w-full mb-4 gradient-primary text-sm rounded-lg hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                collapsed ? "justify-center p-2" : "p-2"
              }`}
            >
              <MessageSquarePlus
                size={20}
                className={`min-w-[20px] ${collapsed ? "ml-1" : ""}`}
              />
              <span
                className={`ml-2 whitespace-nowrap ${
                  collapsed ? "hidden" : ""
                }`}
              >
                {isCreatingChat ? "Creating..." : "New Chat"}
              </span>
            </button>

            <h2 className="mb-2 font-semibold text-foreground">Recent Chats</h2>
            <div className="space-y-1 h-[300px] overflow-y-auto">
              {chats.map((chat) => (
                <div
                  key={chat.guid}
                  className={`flex items-center justify-between w-full p-2 rounded-lg transition-all text-muted-foreground
                    ${
                      currentChatId === chat.guid
                        ? "bg-muted text-foreground"
                        : "hover:bg-muted/70"
                    }`}
                >
                  {isRenamingChat === chat.guid ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newChatTitle.trim()) {
                          handleRenameChat(e, chat.guid);
                        }
                      }}
                      className="flex-1 flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="text"
                        value={newChatTitle}
                        onChange={(e) => setNewChatTitle(e.target.value)}
                        className="flex-1 p-1 text-sm border w-40 border-border rounded-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            handleCancelRename();
                          }
                        }}
                      />
                      <button
                        type="submit"
                        className="text-primary-foreground bg-primary p-1 rounded-md focus:outline-none flex items-center justify-center"
                        disabled={!newChatTitle.trim()}
                      >
                        <SaveIcon size={16} />
                      </button>
                    </form>
                  ) : (
                    <button
                      onClick={() => handleSelectChat(chat.guid)}
                      className="flex-1 text-left truncate"
                    >
                      {chat.title}
                    </button>
                  )}

                  <div className="relative">
                    <button
                      onClick={(e) => toggleChatMenu(e, chat.guid)}
                      className="p-1 rounded-md hover:bg-muted transition-all text-muted-foreground"
                    >
                      <MoreVertical size={16} />
                    </button>

                    {openMenuId === chat.guid && (
                      <div
                        ref={chatMenuRef}
                        className="absolute right-0 mt-1 w-32 bg-card border border-border rounded-md shadow-lg z-10"
                      >
                        <button
                          onClick={(e) =>
                            handleStartRenameChat(e, chat.guid, chat.title)
                          }
                          className="flex items-center w-full px-3 py-2 text-left text-sm text-foreground hover:bg-muted transition-all"
                        >
                          <EditIcon size={14} className="mr-2" />
                          Rename
                        </button>
                        <button
                          onClick={(e) => handleDeleteChat(e, chat.guid)}
                          className="flex items-center w-full px-3 py-2 text-left text-sm text-destructive hover:bg-muted transition-all"
                        >
                          <Trash2 size={14} className="mr-2" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modified User Profile Section */}
      <div className="relative p-4 border-t border-border">
        <button
          className={`profile-menu flex items-center w-full rounded-lg bg-muted border border-border transition-all ${
            collapsed ? "justify-center p-3" : "p-2"
          }`}
          onClick={handleProfileClick}
        >
          <div
            className={`flex items-center justify-center w-8 h-8 gradient-primary rounded-full min-w-[32px] ${
              collapsed ? "ml-2" : ""
            }`}
          >
            <User size={16} />
          </div>
          <div
            className={`ml-3 transition-all duration-300 ease-in-out overflow-hidden
            ${collapsed ? "w-0 opacity-0" : "w-32 opacity-100"}`}
          >
            <div className="font-medium whitespace-nowrap text-foreground">
              {userProfile.fullName || "User"}
            </div>
            <div className="text-sm text-muted-foreground whitespace-nowrap">
              {userProfile.role}
            </div>
          </div>
        </button>

        {/* Profile Dropdown Menu */}
        {isProfileOpen && !collapsed && (
          <div className="absolute bottom-full left-8 mb-2 w-48 bg-card rounded-lg shadow-lg border border-border py-1">
            <button
              className="w-full px-4 py-2 text-left text-foreground hover:bg-muted flex items-center transition-all"
              onClick={handleViewProfile}
            >
              <User size={16} className="mr-2" />
              View Profile
            </button>
            <div className="border-t border-border my-1"></div>
            <button
              className="w-full px-4 py-2 text-left text-destructive hover:bg-muted flex items-center transition-all"
              onClick={userLogOut}
            >
              <LogOut size={16} className="mr-2" />
              Log Out
            </button>
          </div>
        )}
      </div>

      {/* Enhanced Profile Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity">
          <div
            ref={profileModalRef}
            className="w-full max-w-4xl bg-white rounded-lg shadow-2xl overflow-hidden"
          >
            <div className="flex flex-col lg:flex-row">
              {/* Left side with user info and avatar */}
              <div className="bg-gradient-to-r from-[#62c1e5] to-[#2ec0f5] p-8 lg:w-1/3">
                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    if (isEditing) setIsEditing(false);
                  }}
                  className="absolute right-4 top-4 p-1 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors lg:hidden"
                >
                  <X size={18} />
                </button>

                <div className="flex flex-col items-center justify-center h-full">
                  <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center mb-5 ring-4 ring-white/30 shadow-lg">
                    <User size={48} className="text-[#1c96c5]" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {userProfile.fullName || "User"}
                  </h3>
                  <p className="text-white/90 text-sm mb-1">
                    {userProfile.email}
                  </p>
                  <div className="flex items-center text-white/90 text-xs">
                    <Shield size={12} className="ml-1" />
                    {userProfile.role}
                  </div>

                  <button
                    onClick={handleEditProfile}
                    disabled={loading}
                    className="mt-6 px-6 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm font-medium transition-colors flex items-center disabled:opacity-50"
                  >
                    {loading ? (
                      "Saving..."
                    ) : !isEditing ? (
                      <>
                        <EditIcon size={16} className="mr-2" />
                        Edit Profile
                      </>
                    ) : (
                      <>
                        <SaveIcon size={16} className="mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right side with details */}
              <div className="p-8 lg:w-2/3 relative">
                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    if (isEditing) setIsEditing(false);
                  }}
                  className="absolute right-6 top-6 p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition-colors hidden lg:block"
                >
                  <X size={20} />
                </button>

                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  User Profile
                  {isEditing && (
                    <span className="ml-2 text-sm font-medium text-[#20a7db]">
                      (Editing)
                    </span>
                  )}
                </h2>

                <div className="space-y-8">
                  {/* Account Details */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center">
                      <span className="w-1 h-6 bg-[#20a7db] rounded-full mr-2.5"></span>
                      Account Details
                    </h4>
                    <div className="bg-gray-50 rounded-xl p-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">
                            Full Name
                          </p>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedProfile.fullName || ""}
                              onChange={(e) =>
                                handleProfileChange("fullName", e.target.value)
                              }
                              placeholder="Enter your full name"
                              className="w-full p-2 border border-gray-300 rounded-md text-gray-800 font-medium focus:ring-2 focus:ring-[#20a7db] focus:border-[#20a7db] outline-none transition-all"
                            />
                          ) : (
                            <p className="font-medium text-gray-800">
                              {userProfile.fullName || "Not set"}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Role</p>
                          <p className="font-medium text-gray-800">
                            {userProfile.role}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">
                            Department
                          </p>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedProfile.department || ""}
                              onChange={(e) =>
                                handleProfileChange(
                                  "department",
                                  e.target.value
                                )
                              }
                              placeholder="Enter your department"
                              className="w-full p-2 border border-gray-300 rounded-md text-gray-800 font-medium focus:ring-2 focus:ring-[#20a7db] focus:border-[#20a7db] outline-none transition-all"
                            />
                          ) : (
                            <p className="font-medium text-gray-800">
                              {userProfile.department || "Not set"}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">
                            Member Since
                          </p>
                          <p className="font-medium text-gray-800">
                            {formatDate(userProfile.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center">
                      <span className="w-1 h-6 bg-[#20a7db] rounded-full mr-2.5"></span>
                      Contact Information
                    </h4>
                    <div className="bg-gray-50 rounded-xl p-5">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-xs text-gray-500">Email</p>
                            <button
                              onClick={() => setShowEmailModal(true)}
                              className="text-xs text-[#20a7db] hover:text-[#1c96c5] flex items-center"
                            >
                              <Mail size={12} className="mr-1" />
                              Change
                            </button>
                          </div>
                          <p className="font-medium text-gray-800">
                            {userProfile.email}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Phone</p>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedProfile.phone || ""}
                              onChange={(e) =>
                                handleProfileChange("phone", e.target.value)
                              }
                              placeholder="Enter your phone number"
                              className="w-full p-2 border border-gray-300 rounded-md text-gray-800 font-medium focus:ring-2 focus:ring-[#20a7db] focus:border-[#20a7db] outline-none transition-all"
                            />
                          ) : (
                            <p className="font-medium text-gray-800">
                              {userProfile.phone || "Not set"}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Account Actions */}
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center">
                      <span className="w-1 h-6 bg-red-500 rounded-full mr-2.5"></span>
                      Account Actions
                    </h4>
                    <div className="bg-red-50 rounded-xl p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-800">
                            Delete Account
                          </p>
                          <p className="text-sm text-gray-600">
                            Permanently delete your account and all data
                          </p>
                        </div>
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
                          disabled={userProfile.role === "ADMIN"}
                          className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
                        >
                          Delete Account
                        </button>
                      </div>
                      {userProfile.role === "ADMIN" && (
                        <p className="text-xs text-gray-500 mt-2">
                          Admin accounts cannot be deleted
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-8 flex justify-end space-x-3">
                  {isEditing && (
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setEditedProfile({
                          fullName: userProfile.fullName,
                          phone: userProfile.phone,
                          department: userProfile.department,
                        });
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Update Modal */}
      {showEmailModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Update Email Address
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Email Address
                </label>
                <input
                  type="email"
                  value={emailForm.email}
                  onChange={(e) =>
                    setEmailForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#20a7db] focus:border-[#20a7db] outline-none"
                  placeholder="Enter new email address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  value={emailForm.currentPassword}
                  onChange={(e) =>
                    setEmailForm((prev) => ({
                      ...prev,
                      currentPassword: e.target.value,
                    }))
                  }
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#20a7db] focus:border-[#20a7db] outline-none"
                  placeholder="Enter current password"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowEmailModal(false);
                  setEmailForm({
                    email: userProfile.email,
                    currentPassword: "",
                  });
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleEmailUpdate}
                disabled={loading}
                className="px-4 py-2 bg-[#20a7db] hover:bg-[#1c96c5] disabled:bg-[#62c1e5] text-white rounded-lg transition-colors"
              >
                {loading ? "Updating..." : "Update Email"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black bg-opacity-50">
          <div className="w-full max-w-md bg-white rounded-lg shadow-xl p-6">
            <h3 className="text-lg font-bold text-red-600 mb-4">
              Delete Account
            </h3>
            <p className="text-gray-600 mb-4">
              This action cannot be undone. All your data will be permanently
              deleted.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Enter your password to confirm
              </label>
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                placeholder="Enter your password"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeletePassword("");
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={loading}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg transition-colors"
              >
                {loading ? "Deleting..." : "Delete Account"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsUploadModalOpen(false);
            }
          }}
        >
          <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-xl">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                Upload Files
              </h2>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex items-center mb-4">
              <span className="mr-2 text-gray-700">Upload to:</span>
              <select
                value={selectedDataSource}
                onChange={(e) => setSelectedDataSource(e.target.value)}
                className="p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#20a7db] focus:border-[#20a7db] outline-none transition-all"
              >
                <option value="Zoho Data">Zoho Data</option>
                <option value="Ainsyt Data">Ainsyt Data</option>
              </select>
            </div>

            <div
              className="relative p-8 text-center border-2 border-dashed border-gray-300 rounded-lg transition-colors hover:border-[#62c1e5] cursor-pointer bg-gray-50"
              onClick={handleUploadClick}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => handleFileUpload(e.target.files)}
                className="hidden"
                multiple
                accept=".xlsx,.xls,.csv"
              />
              <Upload size={24} className="mx-auto mb-4 text-[#20a7db]" />
              <p className="mb-2 font-medium text-gray-700">
                Click or drag files here to upload
              </p>
              <p className="text-sm text-gray-500">
                Supports Excel (.xlsx, .xls) and CSV (.csv)
              </p>
            </div>

            {/* Upload Progress */}
            {Object.entries(uploadProgress).length > 0 && (
              <div className="mt-4 space-y-2">
                {Object.entries(uploadProgress).map(
                  ([fileName, progress]: [string, string]) => (
                    <div
                      key={fileName}
                      className="flex items-center justify-between"
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <div className="text-sm font-semibold text-gray-700">
                            {fileName}
                          </div>
                          <div className="text-sm text-gray-600">
                            {progress}%
                          </div>
                        </div>
                        <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
                          <div
                            style={{ width: `${progress}%` }}
                            className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#20a7db] transition-all duration-300"
                          />
                        </div>
                      </div>
                      {/* Individual cancel button for this file */}
                      <button
                        onClick={() => handleCancelFileUpload(fileName)}
                        className="ml-2 p-1 rounded-full hover:bg-gray-200 transition-colors"
                      >
                        <X size={16} className="text-gray-600" />
                      </button>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;