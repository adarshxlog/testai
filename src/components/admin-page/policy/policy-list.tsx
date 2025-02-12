"use client"

import { Search } from "lucide-react"
import { useState } from "react"
import type { Policy } from "@/types/adminTypes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface PolicyListProps {
  policies: Policy[]
  onEdit: (policy: Policy) => void
  onCreate: () => void
}

export default function PolicyList({ policies, onEdit, onCreate }: PolicyListProps) {
  const [search, setSearch] = useState("")

  const filteredPolicies = policies.filter((policy) => policy.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-2">
          <Button variant="outline" size="icon">
            <Search className="h-4 w-4" />
          </Button>
          <Input
            placeholder="Search Policy"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => onEdit(policies[0])}>
            Edit
          </Button>
          <Button onClick={onCreate}>Create Policy</Button>
        </div>
      </div>

      <div className="rounded-md border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="p-4 text-left font-medium">Policy Name</th>
              <th className="p-4 text-left font-medium">Assigned Roles</th>
              <th className="p-4 text-left font-medium">Modules Included</th>
              <th className="p-4 text-left font-medium">Modified</th>
            </tr>
          </thead>
          <tbody>
            {filteredPolicies.map((policy) => (
              <tr key={policy.name} className="border-b">
                <td className="p-4">{policy.name}</td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {policy.assignedRoles.map((role) => (
                      <span key={role} className="rounded-full bg-muted px-2 py-1 text-xs">
                        {role}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {policy.modulesIncluded.map((module) => (
                      <span key={module} className="rounded-full bg-muted px-2 py-1 text-xs">
                        {module}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4 text-muted-foreground">{policy.modified}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

