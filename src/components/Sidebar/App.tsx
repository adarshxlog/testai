import React, { useState, useRef, useContext, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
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
  SaveIcon
} from 'lucide-react';
import { useFeatureAccess } from '@/contexts/FeatureAccessContext';

const Sidebar = () => {
  const { 
    chats, 
    currentChatId, 
    createNewChat,  
    setCurrentChatId,
    deleteChat,
    setChats // Add this to the destructured imports
  } = useContext(ChatContext);
  const { hasFeatureAccess } = useFeatureAccess();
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
  const [userProfile, setUserProfile] = useState({
    fullName: "Admin User",
    role: "Administrator",
    department: "IT Administration",
    memberSince: "Jan 2023",
    email: "admin@example.com",
    phone: "+1 (555) 123-4567"
  });
  const [editedProfile, setEditedProfile] = useState({...userProfile});
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isRenamingChat, setIsRenamingChat] = useState<string | null>(null);
  const [newChatTitle, setNewChatTitle] = useState<string>("");
  const chatMenuRef = useRef<HTMLDivElement>(null);

  const handleNewChat = () => {
    createNewChat();
  };

  const handleSelectChat = (chatId: string) => {
    setCurrentChatId(chatId);
  };

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation(); // Prevent triggering chat selection
    deleteChat(chatId);
    setOpenMenuId(null);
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

  const handleEditProfile = () => {
    if (isEditing) {
      // Save changes
      setUserProfile({...editedProfile});
      setIsEditing(false);
    } else {
      // Start editing
      setEditedProfile({...userProfile});
      setIsEditing(true);
    }
  };

  const handleProfileChange = (field, value) => {
    setEditedProfile(prev => ({
      ...prev,
      [field]: value
    }));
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

  const handleRenameChat = (e: React.FormEvent, chatId: string) => {
    e.preventDefault();
    
    if (newChatTitle.trim()) {
      // Update chat title in context
      setChats(prevChats => 
        prevChats.map(chat => 
          chat.id === chatId ? { ...chat, title: newChatTitle } : chat
        )
      );
      
      // Reset renaming state
      setIsRenamingChat(null);
      setNewChatTitle("");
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

  const navigationItems = [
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
  ].filter(item => !item.requiresAccess || hasFeatureAccess(item.path));

  return (
    <div
      className={`h-screen flex flex-col transition-all duration-300 ease-in-out border-r border-gray-200 bg-white
        ${collapsed ? "w-20" : "w-64"}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            collapsed ? "w-0" : "w-36"
          }`}
        >
          <h1 className="text-xl font-semibold whitespace-nowrap">Dashboard</h1>
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="px-3 py-2 rounded-lg hover:bg-gray-100  transition-colors text-gray-600"
        >
          {collapsed ? <MenuIcon size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3">
        <div className="p-2">
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center w-full p-2 mb-2 rounded-lg hover:bg-gray-100 bg-teal-200 transition-colors group text-gray-600"
          >
            <Upload size={20} className="min-w-[20px]" />
            <span
              className={`ml-3 transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap
              ${
                collapsed ? "w-0 opacity-0" : "w-32 opacity-100 font-extrabold"
              }`}
            >
              Upload
            </span>
          </button>

          {navigationItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center w-full p-2 rounded-lg mb-1 transition-all duration-200 group text-gray-600
                ${
                  location.pathname === item.path
                    ? "bg-blue-50 text-blue-600"
                    : "hover:bg-gray-100"
                }`}
            >
              <item.icon size={20} className="min-w-[20px]" />
              <span
                className={`ml-3 transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap
                ${collapsed ? "w-0 opacity-0" : "w-32 opacity-100"}`}
              >
                {item.label}
              </span>
            </Link>
          ))}
        </div>

        {/* Recent Chats - Only show on chatbot route */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden
          ${
            !collapsed && location.pathname === "/chatbot"
              ? "max-h-[500px]"
              : "max-h-0"
          }`}
        >
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleNewChat}
              className="flex items-center w-full p-2 mb-4 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <MessageSquarePlus size={20} className="min-w-[20px]" />
              <span className="ml-2 whitespace-nowrap">New Chat</span>
            </button>

            <h2 className="mb-2 font-semibold text-gray-700">Recent Chats</h2>
            <div className="space-y-1 pb-20">
              {chats.map((chat) => (
                <div
                  key={chat.id}
                  className={`flex items-center justify-between w-full p-2 rounded-lg transition-colors text-gray-600
                    ${
                      currentChatId === chat.id
                        ? "bg-gray-100"
                        : "hover:bg-gray-50"
                    }`}
                >
                  {isRenamingChat === chat.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newChatTitle.trim()) {
                          handleRenameChat(e, chat.id);
                        }
                      }}
                      className="flex-1 flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="text"
                        value={newChatTitle}
                        onChange={(e) => setNewChatTitle(e.target.value)}
                        className="flex-1 p-1 text-sm border w-40 border-gray-300 rounded-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            handleCancelRename();
                          } else if (e.key === "Enter") {
                            e.preventDefault();
                            if (newChatTitle.trim()) {
                              handleRenameChat(e, chat.id);
                            }
                          }
                        }}
                      />
                      <button
                        type="submit"
                        className=" text-white p-1 rounded-md focus:outline-none flex items-center justify-center"
                        disabled={!newChatTitle.trim()}
                      >
                        {/* <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14"></path>
                          <path d="M12 5v14"></path>
                        </svg> */}
                        <SaveIcon size={16} className="text-black" />
                      </button>
                    </form>
                  ) : (
                    <button
                      onClick={() => handleSelectChat(chat.id)}
                      className="flex-1 text-left truncate"
                    >
                      {chat.title}
                    </button>
                  )}

                  <div className="relative">
                    {isRenamingChat !== chat.id && ( // Only show menu button when NOT renaming
                      <button
                        onClick={(e) => toggleChatMenu(e, chat.id)}
                        className="p-1 hover:text-blue-500"
                      >
                        <MoreVertical className='' size={16} />
                      </button>
                    )}

                    {/* Dropdown menu - only show when not renaming */}
                    {openMenuId === chat.id && isRenamingChat !== chat.id && (
                      <div
                        ref={chatMenuRef}
                        className="absolute -right-4 z-10 mt-1 py-1 w-36 bg-white rounded-lg shadow-lg border border-gray-200"
                      >
                        <button
                          onClick={(e) =>
                            handleStartRenameChat(e, chat.id, chat.title)
                          }
                          className="flex items-center w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <EditIcon size={14} className="mr-2" />
                          Rename
                        </button>
                        <button
                          onClick={(e) => handleDeleteChat(e, chat.id)}
                          className="flex items-center w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-gray-100"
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
      <div className="relative p-4 border-t border-gray-200">
        <button
          className="profile-menu flex items-center w-full p-2 rounded-lg hover:bg-gray-100 transition-colors"
          onClick={handleProfileClick}
        >
          <div className="flex items-center justify-center w-8 h-8 bg-gray-200 rounded-full min-w-[32px]">
            <User size={16} className="text-gray-600" />
          </div>
          <div
            className={`ml-3 transition-all duration-300 ease-in-out overflow-hidden
            ${collapsed ? "w-0 opacity-0" : "w-32 opacity-100"}`}
          >
            <div className="font-medium whitespace-nowrap text-gray-700">
              Administrator
            </div>
            <div className="text-sm text-gray-500 whitespace-nowrap">
              View Profile
            </div>
          </div>
        </button>

        {/* Profile Dropdown Menu - Removed Settings button */}
        {isProfileOpen && !collapsed && (
          <div className="absolute bottom-full left-8 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
            <button
              className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center"
              onClick={handleViewProfile}
            >
              <User size={16} className="mr-2" />
              View Profile
            </button>
            <div className="border-t border-gray-200 my-1"></div>
            <button
              className="w-full px-4 py-2 text-left text-red-600 hover:bg-gray-100 flex items-center"
              onClick={userLogOut}
            >
              <LogOut size={16} className="mr-2" />
              Log Out
            </button>
          </div>
        )}
      </div>

      {/* Profile Modal - Enhanced UI with wider landscape layout */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-opacity">
          <div
            ref={profileModalRef}
            className="w-full max-w-3xl bg-white rounded-lg shadow-2xl overflow-hidden"
          >
            <div className="flex flex-col md:flex-row">
              {/* Left side with user info and avatar */}
              <div className="bg-gradient-to-r from-teal-400 to-teal-300 p-8 md:w-1/3">
                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    if (isEditing) setIsEditing(false);
                  }}
                  className="absolute right-4 top-4 p-1 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors md:hidden"
                >
                  <X size={18} />
                </button>

                <div className="flex flex-col items-center justify-center h-full">
                  <div className="w-28 h-28 bg-white rounded-full flex items-center justify-center mb-5 ring-4 ring-white/30 shadow-lg">
                    <User size={48} className="text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {userProfile.role}
                  </h3>
                  <p className="text-blue-100 text-sm">{userProfile.email}</p>

                  {/* Edit button - keep this as it was */}
                  <button
                    onClick={handleEditProfile}
                    className="mt-6 px-6 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white text-sm font-medium transition-colors flex items-center"
                  >
                    {!isEditing && (
                      <>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="mr-2"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Edit Profile
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Right side with details */}
              <div className="p-8 md:w-2/3 relative">
                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    if (isEditing) setIsEditing(false);
                  }}
                  className="absolute right-6 top-6 p-1.5 rounded-full hover:bg-gray-100 text-gray-500 transition-colors hidden md:block"
                >
                  <X size={20} />
                </button>

                <h2 className="text-2xl font-bold text-gray-800 mb-6">
                  User Profile
                  {isEditing && (
                    <span className="ml-2 text-sm font-medium text-blue-600">
                      (Editing)
                    </span>
                  )}
                </h2>

                <div className="space-y-8">
                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center">
                      <span className="w-1 h-6 bg-blue-500 rounded-full mr-2.5"></span>
                      Account Details
                    </h4>
                    <div className="bg-gray-50 rounded-xl p-5">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">
                            Full Name
                          </p>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedProfile.fullName}
                              onChange={(e) =>
                                handleProfileChange("fullName", e.target.value)
                              }
                              className="w-full p-1.5 border border-gray-300 rounded-md text-gray-800 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                          ) : (
                            <p className="font-medium text-gray-800">
                              {userProfile.fullName}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Role</p>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedProfile.role}
                              onChange={(e) =>
                                handleProfileChange("role", e.target.value)
                              }
                              className="w-full p-1.5 border border-gray-300 rounded-md text-gray-800 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                          ) : (
                            <p className="font-medium text-gray-800">
                              {userProfile.role}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">
                            Department
                          </p>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedProfile.department}
                              onChange={(e) =>
                                handleProfileChange(
                                  "department",
                                  e.target.value
                                )
                              }
                              className="w-full p-1.5 border border-gray-300 rounded-md text-gray-800 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                          ) : (
                            <p className="font-medium text-gray-800">
                              {userProfile.department}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">
                            Member Since
                          </p>
                          <p className="font-medium text-gray-800">
                            {userProfile.memberSince}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center">
                      <span className="w-1 h-6 bg-blue-500 rounded-full mr-2.5"></span>
                      Contact Information
                    </h4>
                    <div className="bg-gray-50 rounded-xl p-5">
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Email</p>
                          {isEditing ? (
                            <input
                              type="email"
                              value={editedProfile.email}
                              onChange={(e) =>
                                handleProfileChange("email", e.target.value)
                              }
                              className="w-full p-1.5 border border-gray-300 rounded-md text-gray-800 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                          ) : (
                            <p className="font-medium text-gray-800">
                              {userProfile.email}
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Phone</p>
                          {isEditing ? (
                            <input
                              type="text"
                              value={editedProfile.phone}
                              onChange={(e) =>
                                handleProfileChange("phone", e.target.value)
                              }
                              className="w-full p-1.5 border border-gray-300 rounded-md text-gray-800 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                          ) : (
                            <p className="font-medium text-gray-800">
                              {userProfile.phone}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action buttons - show both Save and Cancel when editing */}
                <div className="mt-4 flex justify-end space-x-3">
                  {isEditing && (
                    <>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setEditedProfile({ ...userProfile }); // Reset to original
                        }}
                        className="px-3 py-1 bg-slate-200 text-slate-900 rounded-lg hover:bg-gray-300 transition-colors shadow-sm font-medium"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleEditProfile}
                        className="px-3 py-1 flex items-center bg-black hover:bg-slate-700 text-white rounded-lg transition-colors shadow-sm font-medium"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="mr-2"
                        >
                          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                          <polyline points="17 21 17 13 7 13 7 21"></polyline>
                          <polyline points="7 3 7 8 15 8"></polyline>
                        </svg>
                        Save
                      </button>
                    </>
                  )}
                </div>
              </div>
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
                className="p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              >
                <option value="Zoho Data">Zoho Data</option>
                <option value="Ainsyt Data">Ainsyt Data</option>
              </select>
            </div>

            <div
              className="relative p-8 text-center border-2 border-dashed border-gray-300 rounded-lg transition-colors hover:border-blue-400 cursor-pointer bg-gray-50"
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
              <Upload size={24} className="mx-auto mb-4 text-blue-500" />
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
                            className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500 transition-all duration-300"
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