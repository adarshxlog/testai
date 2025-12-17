import { useLocation } from "react-router-dom";
import { Users, Shield, Settings, User, FileText, Database, Code } from "lucide-react";
import { useState, useEffect } from "react";
import { getUserRoleFromToken } from "@/utils/jwtUtils";

export default function Sidebar() {
  const location = useLocation();
  const [userRole, setUserRole] = useState<string | null>(null);
  
  useEffect(() => {
    setUserRole(getUserRoleFromToken());
  }, []);

  const navItems = [
    { name: "User Management", href: "/admin/users", icon: Users, roles: ["ADMIN", "SUPER_ADMIN"] },
    { name: "Role Management", href: "/admin/roles", icon: Shield, roles: ["ADMIN", "SUPER_ADMIN"] },
    { name: "Policy Management", href: "/admin/policies", icon: Settings, roles: ["ADMIN", "SUPER_ADMIN"] },
    { name: "Sub-Admin Management", href: "/admin/sub-admins", icon: User, roles: ["SUPER_ADMIN"] }, // Only SUPER_ADMIN
    { name: "Feature Management", href: "/admin/features", icon: FileText, roles: ["ADMIN", "SUPER_ADMIN"] },
    { name: "Module Registry", href: "/admin/modules", icon: Database, roles: ["ADMIN", "SUPER_ADMIN"] },
    { name: "Custom Expressions", href: "/admin/expressions", icon: Code, roles: ["ADMIN", "SUPER_ADMIN"] },

  ];

  const filteredNavItems = navItems.filter(item => 
    item.roles.includes(userRole || '')
  );

  return (
    <div className="w-64 bg-white border-r min-h-screen">
      <div className="p-6">
        <div className="space-y-1">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.name}
              </a>
            );
          })}
        </div>
      </div>
      
      {/* Role indicator */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="bg-gray-100 rounded-lg p-3">
          <div className="text-xs text-gray-500">Current Role</div>
          <div className="text-sm font-medium text-gray-900 capitalize">
            {userRole}
          </div>
        </div>
      </div>
    </div>
  );
}