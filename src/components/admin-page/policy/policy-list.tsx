import { Search, Edit } from "lucide-react"
import { useState } from "react"
import type { Policy } from "@/types/adminTypes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"

interface PolicyListProps {
  policies: Policy[]
  onEdit: (policy: Policy) => void
  onCreate: () => void
  onDelete: (guids: string[]) => void
}

export default function PolicyList({ policies, onEdit, onCreate, onDelete }: PolicyListProps) {
  const [search, setSearch] = useState("")
  const [selectedPolicies, setSelectedPolicies] = useState<string[]>([])

  const filteredPolicies = policies.filter((policy) => policy.name.toLowerCase().includes(search.toLowerCase()))

  const handleSelectPolicy = (guid: string) => {
    if (selectedPolicies.includes(guid)) {
      setSelectedPolicies(selectedPolicies.filter(id => id !== guid))
    } else {
      setSelectedPolicies([...selectedPolicies, guid])
    }
  }

  const handleSelectAll = () => {
    if (selectedPolicies.length === filteredPolicies.length) {
      setSelectedPolicies([])
    } else {
      setSelectedPolicies(filteredPolicies.map(policy => policy.guid || ''))
    }
  }

  const handleDelete = () => {
    if (selectedPolicies.length > 0) {
      onDelete(selectedPolicies)
    }
  }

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
          <Button 
            variant="outline" 
            disabled={selectedPolicies.length !== 1}
            onClick={() => {
              const selectedPolicy = policies.find(p => p.guid === selectedPolicies[0])
              if (selectedPolicy) onEdit(selectedPolicy)
            }}
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button onClick={onCreate}>Create Policy</Button>
        </div>
      </div>

      <div className="rounded-md border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="p-4">
                <Checkbox 
                  checked={selectedPolicies.length === filteredPolicies.length && filteredPolicies.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </th>
              <th className="p-4 text-left font-medium">Policy Name</th>
              <th className="p-4 text-left font-medium">Assigned Roles</th>
              <th className="p-4 text-left font-medium">Modules Included</th>
              <th className="p-4 text-left font-medium">Modified</th>
              <th className="p-4 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPolicies.map((policy) => (
              <tr key={policy.guid} className="border-b">
                <td className="p-4 text-center">
                  <Checkbox 
                    checked={selectedPolicies.includes(policy.guid || '')}
                    onCheckedChange={() => handleSelectPolicy(policy.guid || '')}
                  />
                </td>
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
                <td className="p-4">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => onEdit(policy)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={handleSelectAll}
        >
          {selectedPolicies.length === filteredPolicies.length ? "Deselect all" : "Select all"}
        </Button>
        <Button 
          variant="destructive" 
          disabled={selectedPolicies.length === 0}
          onClick={handleDelete}
        >
          Delete
        </Button>
      </div>
    </div>
  )
}