import React, { useState, useRef, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChatContext } from "@/context/ChatContext";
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
  LogOut
} from 'lucide-react';
const Sidebar = () => {
  const { 
    chats, 
    currentChatId, 
    createNewChat, 
    setCurrentChatId,
    deleteChat 
  } = useContext(ChatContext);
  const [collapsed, setCollapsed] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedDataSource, setSelectedDataSource] = useState('Zoho Data');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploadControllers, setUploadControllers] = useState({});
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const fileInputRef = useRef(null);
  const location = useLocation();

  const handleNewChat = () => {
    createNewChat();
  };

  const handleSelectChat = (chatId: string) => {
    setCurrentChatId(chatId);
  };

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation(); // Prevent triggering chat selection
    deleteChat(chatId);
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

  const userLogOut = () => {
    localStorage.clear();
    window.location.href = '/login'
  }
  
  const handleClickOutside = (e) => {
    if (!e.target.closest('.profile-menu')) {
      setIsProfileOpen(false);
    }
  };

  React.useEffect(() => {
    if (isProfileOpen) {
      document.addEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isProfileOpen]);

  const navigationItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboards' },
    { path: '/chatbot', icon: Bot, label: 'Chatbot' },
    { path: '/reportdesigner', icon: FileSpreadsheet, label: 'Report Builder' },
  ];

  return (
    <div 
      className={`h-screen flex flex-col transition-all duration-300 ease-in-out border-r border-gray-200 bg-white
        ${collapsed ? 'w-20' : 'w-64'}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className={`transition-all duration-300 ease-in-out overflow-hidden ${collapsed ? 'w-0' : 'w-36'}`}>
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
            <span className={`ml-3 transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap
              ${collapsed ? 'w-0 opacity-0' : 'w-32 opacity-100 font-extrabold'}`}>
              Upload
            </span>
          </button>

          {navigationItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center w-full p-2 rounded-lg mb-1 transition-all duration-200 group text-gray-600
                ${location.pathname === item.path ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-100'}`}
            >
              <item.icon size={20} className="min-w-[20px]" />
              <span className={`ml-3 transition-all duration-300 ease-in-out overflow-hidden whitespace-nowrap
                ${collapsed ? 'w-0 opacity-0' : 'w-32 opacity-100'}`}>
                {item.label}
              </span>
            </Link>
          ))}
        </div>

        {/* Recent Chats - Only show on chatbot route */}
        <div className={`transition-all duration-300 ease-in-out overflow-hidden
          ${!collapsed && location.pathname === '/chatbot' ? 'max-h-[500px]' : 'max-h-0'}`}>
          <div className="p-4 border-t border-gray-200">
            <button
              onClick={handleNewChat}
              className="flex items-center w-full p-2 mb-4 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <MessageSquarePlus size={20} className="min-w-[20px]" />
              <span className="ml-2 whitespace-nowrap">New Chat</span>
            </button>
            
            <h2 className="mb-2 font-semibold text-gray-700">Recent Chats</h2>
            <div className="space-y-1">
              {chats.map((chat) => (
                <div 
                  key={chat.id}
                  className={`flex items-center justify-between w-full p-2 rounded-lg transition-colors text-gray-600
                    ${currentChatId === chat.id ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
                >
                  <button
                    onClick={() => handleSelectChat(chat.id)}
                    className="flex-1 text-left truncate"
                  >
                    {chat.title}
                  </button>
                  <button
                    onClick={(e) => handleDeleteChat(e, chat.id)}
                    className="p-1 hover:text-red-500"
                  >
                    <X size={16} />
                  </button>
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
          <div className={`ml-3 transition-all duration-300 ease-in-out overflow-hidden
            ${collapsed ? 'w-0 opacity-0' : 'w-32 opacity-100'}`}>
            <div className="font-medium whitespace-nowrap text-gray-700">Project Manager</div>
            <div className="text-sm text-gray-500 whitespace-nowrap">View Profile</div>
          </div>
        </button>

        {/* Profile Dropdown Menu */}
        {isProfileOpen && !collapsed && (
          <div className="absolute bottom-full left-8 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
            <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center">
              <User size={16} className="mr-2" />
              View Profile
            </button>
            <button className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center">
              <Settings size={16} className="mr-2" />
              Settings
            </button>
            <div className="border-t border-gray-200 my-1"></div>
            <button className="w-full px-4 py-2 text-left text-red-600 hover:bg-gray-100 flex items-center" onClick={userLogOut}>
              <LogOut size={16} className="mr-2" />
              Log Out
            </button>
          </div>
        )}
      </div>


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
              <h2 className="text-xl font-semibold text-gray-800">Upload Files</h2>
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
              <p className="mb-2 font-medium text-gray-700">Click or drag files here to upload</p>
              <p className="text-sm text-gray-500">Supports Excel (.xlsx, .xls) and CSV (.csv)</p>
            </div>

            {/* Upload Progress */}
            {Object.entries(uploadProgress).length > 0 && (
              <div className="mt-4 space-y-2">
                {Object.entries(uploadProgress).map(([fileName, progress]:[string,string]) => (
                  <div key={fileName} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-sm font-semibold text-gray-700">{fileName}</div>
                        <div className="text-sm text-gray-600">{progress}%</div>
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
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;