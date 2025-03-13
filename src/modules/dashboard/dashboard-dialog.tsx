// @ts-nocheck
import * as React from "react"
import { Plus } from "lucide-react"
import { Button } from "../../components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"

interface DashboardDialogProps {
  onSave: (name: string) => void
}

export function DashboardDialog({ onSave }: DashboardDialogProps) {
  const [name, setName] = React.useState("")

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="mr-2 h-4 w-4" />
          New Dashboard
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Dashboard</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Dashboard Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="My Dashboard" />
          </div>
        </div>
        <Button onClick={() => onSave(name)}>Create Dashboard</Button>
      </DialogContent>
    </Dialog>
  )
}

