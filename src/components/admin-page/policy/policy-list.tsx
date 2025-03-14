import { Search, Edit, Trash2 } from "lucide-react"
import { useState } from "react"
import type { Policy } from "@/types/adminTypes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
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

interface PolicyListProps {
  policies: Policy[]
  onEdit: (policy: Policy) => void
  onCreate: () => void
  onDelete: (guids: string[]) => void
}

export default function PolicyList({ policies, onEdit, onCreate, onDelete }: PolicyListProps) {
  const [search, setSearch] = useState("")
  const [selectedPolicies, setSelectedPolicies] = useState<string[]>([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const filteredPolicies = policies.filter((policy) => 
    policy.name.toLowerCase().includes(search.toLowerCase())
  )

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
      setSelectedPolicies(filteredPolicies.map(policy => policy.guid || '').filter(Boolean))
    }
  }

  const handleDelete = () => {
    if (selectedPolicies.length > 0) {
      setShowDeleteConfirm(true)
    }
  }

  const confirmDelete = () => {
    onDelete(selectedPolicies)
    setShowDeleteConfirm(false)
    setSelectedPolicies([])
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
          <Button 
            variant="destructive"
            disabled={selectedPolicies.length === 0}
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Selected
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
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => onEdit(policy)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="text-red-500 hover:text-red-700"
                      onClick={() => {
                        setSelectedPolicies([policy.guid || '']);
                        setShowDeleteConfirm(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredPolicies.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  No policies found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      <div className="flex justify-between">
        <Button 
          variant="outline" 
          onClick={handleSelectAll}
          disabled={filteredPolicies.length === 0}
        >
          {selectedPolicies.length === filteredPolicies.length && filteredPolicies.length > 0 
            ? "Deselect all" 
            : "Select all"}
        </Button>
        <Button 
          variant="destructive" 
          disabled={selectedPolicies.length === 0}
          onClick={handleDelete}
        >
          Delete Selected ({selectedPolicies.length})
        </Button>
      </div>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedPolicies.length} {selectedPolicies.length === 1 ? 'policy' : 'policies'}?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}