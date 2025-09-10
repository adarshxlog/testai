import { Link, useLocation, useNavigate } from "react-router-dom"

const navItems = [
  { name: "Overview", path: "/dashboard/admin" },
  { name: "Tables", path: "/dashboard/admin/tables" },
  { name: "User Management", path: "/dashboard/admin/users" },
  { name: "Roles Management", path: "/dashboard/admin/roles" },
  { name: "Policy Management", path: "/dashboard/admin/policies" },
  { name: "Feature Management", path: "/dashboard/admin/features" },
  // { name: "Expression Builder", path: "/dashboard/admin/expressions" },
  { name: "Custom Expressions", path: "/dashboard/admin/custom-expressions" },
]

export default function Nav() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav className="border-b px-4">
      <div className="flex space-x-4">
      {navItems.map((item) => (
        <Link
        key={item.path}
        to={item.path}
        className={`py-4 ${
          location.pathname === item.path
          ? "border-b-2 border-blue-500 font-medium text-primary"
          : "text-muted-foreground hover:text-foreground"
        }`}
        onClick={() => navigate(item.path)}
        >
        {item.name}
        </Link>
      ))}
      </div>
    </nav>
  )
}

