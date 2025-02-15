"use client"

import { useState } from "react"
import type { Role } from "@/types/adminTypes"
import RoleList from "@/components/admin-page/roles/role-list"

const INITIAL_ROLES: Role[] = [
  {
    name: "Admin",
    assignedPolicies: ["Sales Data", "Access Policy", "Modify Roles", "Manage Users"],
  },
  {
    name: "Sales Person",
    assignedPolicies: ["View Customer Data", "Manage Leads", "Create Sales Orders"],
  },
  {
    name: "Regional Head/SBU Head",
    assignedPolicies: ["Manage Regional Sales", "Approve Deals", "Oversee Team Performance"],
  },
  {
    name: "SBU",
    assignedPolicies: ["Sales Data", "Access Policy", "Modify Roles", "Manage Users"],
  },
]

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES)

  const handleSaveRoles = (updatedRoles: Role[]) => {
    setRoles(updatedRoles)
  }

  return (
    <div>
      <RoleList roles={roles} onSave={handleSaveRoles} />
    </div>
  )
}

