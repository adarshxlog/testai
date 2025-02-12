"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import type { ExpressionRule, Module } from "@/types/adminTypes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import ExpressionBuilder from "./expression-builder"
import ModuleTree from "./module-tree"

interface PolicyFormProps {
  mode: "create" | "edit"
  initialData?: {
    name: string
    rules: ExpressionRule[]
  }
  onSave: (data: { name: string; rules: ExpressionRule[] }) => void
}

const INITIAL_MODULES: Module[] = [
  {
    name: "Sales",
    tables: ["Target vs Actuals", "Sales"],
    submodules: [
      {
        name: "AR Management",
        tables: ["Invoices", "Payments"],
      },
    ],
  },
  {
    name: "Finance",
    tables: ["Budget", "Expenses"],
    submodules: [
      {
        name: "AR Management",
        tables: ["Receivables"],
      },
    ],
  },
]

export default function PolicyForm({ mode, initialData, onSave }: PolicyFormProps) {
  const [name, setName] = useState(initialData?.name ?? "")
  const [rules, setRules] = useState<ExpressionRule[]>(initialData?.rules ?? [])
  const [roleSearch, setRoleSearch] = useState("")
  const [selectedModule, setSelectedModule] = useState<string>("")
  const [selectedTable, setSelectedTable] = useState<string>("")

  const handleAddRule = () => {
    setRules([...rules, { columnName: "Sales Person", expression: "IN", value: "SP1, SP2, SP3" }])
  }

  const handleRemoveRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index))
  }

  const handleUpdateRule = (index: number, rule: ExpressionRule) => {
    setRules(rules.map((r, i) => (i === index ? rule : r)))
  }

  const handleSelectTable = (module: string, table: string) => {
    setSelectedModule(module)
    setSelectedTable(table)
    // Add logic to update expression builder based on selected table
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold">{mode === "create" ? "Create New Policy" : "Edit Policy"}</h2>
        <p className="text-muted-foreground">Configure access rules for your policy</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Policy Name:</label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="grid grid-cols-[250px,250px,1fr] gap-8">
          <div className="space-y-4">
            <h3 className="font-medium">Roles</h3>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search" value={roleSearch} onChange={(e) => setRoleSearch(e.target.value)} />
            </div>
            <div className="space-y-1">
              {["Sales Person", "Admin", "Sales Admin", "Regional Head/SBU Head", "SBU"]
                .filter((role) => role.toLowerCase().includes(roleSearch.toLowerCase()))
                .map((role) => (
                  <div key={role} className="cursor-pointer rounded-md px-3 py-2 hover:bg-accent">
                    {role}
                  </div>
                ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-medium">Modules and Tables</h3>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search"
                onChange={(e) => {
                  // Implement module/table search
                }}
              />
            </div>
            <ModuleTree modules={INITIAL_MODULES} onSelectTable={handleSelectTable} />
          </div>

          <div className="space-y-6">
            <ExpressionBuilder
              rules={rules}
              onAddRule={handleAddRule}
              onRemoveRule={handleRemoveRule}
              onUpdateRule={handleUpdateRule}
            />
            <Button className="w-full" onClick={() => onSave({ name, rules })}>
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

