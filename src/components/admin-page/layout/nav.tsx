import { Link, useLocation, useNavigate } from "react-router-dom";

const navItems = [
  { name: "Overview", path: "/dashboard/admin" },
  { name: "Tables", path: "/dashboard/admin/tables" },
  { name: "User Management", path: "/dashboard/admin/users" },
  { name: "Roles Management", path: "/dashboard/admin/roles" },
  { name: "Policy Management", path: "/dashboard/admin/policies" },
];

export default function Nav() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <nav className="border-b px-4 bg-white shadow-md">
      <div className="flex space-x-4">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`py-4 px-2 rounded-md transition-all duration-200 ${
              location.pathname === item.path
                ? "border-b-2 border-blue-500 font-medium text-primary bg-gray-100"
                : "text-muted-foreground hover:text-foreground hover:bg-gray-50"
            }`}
            onClick={() => navigate(item.path)}
          >
            {item.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
