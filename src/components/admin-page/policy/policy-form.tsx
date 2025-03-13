import { useState, useEffect } from "react"
import { Search, Trash2, Save, CheckSquare } from "lucide-react"
import type { ExpressionRule, Module } from "@/types/adminTypes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import ExpressionBuilder from "./expression-builder"
import ModuleTree from "./module-tree"

interface PolicyFormProps {
  mode: "create" | "edit"
  initialData?: {
    name: string
    rules: ExpressionRule[]
    selectedModules?: string[]
  }
  onSave: (data: { name: string; rules: ExpressionRule[]; selectedModuleGuids: string[] }) => void
  modules: Module[]
}

export default function PolicyForm({ mode, initialData, onSave, modules }: PolicyFormProps) {
  const [name, setName] = useState(initialData?.name ?? "")
  const [rules, setRules] = useState<ExpressionRule[]>(initialData?.rules ?? [])
  const [selectedModule, setSelectedModule] = useState<string>("")
  const [selectedTable, setSelectedTable] = useState<string>("")
  const [selectionType, setSelectionType] = useState<"apply" | "expression">("apply")
  const [showExpressionBuilder, setShowExpressionBuilder] = useState(false)
  const [selectedModules, setSelectedModules] = useState<string[]>(initialData?.selectedModules ?? [])
  const [moduleSearch, setModuleSearch] = useState("")

  // Initialize expression builder if there are initial rules
  useEffect(() => {
    if (initialData?.rules && initialData.rules.length > 0) {
      setSelectionType("expression")
      setShowExpressionBuilder(true)
    }
  }, [initialData])

  // Add this useEffect to update selectedModules when initialData changes
  useEffect(() => {
    if (initialData?.selectedModules) {
      setSelectedModules(initialData.selectedModules)
    }
  }, [initialData?.selectedModules])

  useEffect(() => {
    if (initialData?.name) {
      setName(initialData.name)
    }
    if (initialData?.rules) {
      setRules(initialData.rules)
    }
  }, [initialData])

  const handleAddRule = () => {
    setRules([...rules, { columnName: "", expression: "IN", value: "" }])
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
  }

  const handleSelectionTypeChange = (value: "apply" | "expression") => {
    setSelectionType(value)
    setShowExpressionBuilder(value === "expression")
  }

  const handleModuleToggle = (moduleGuid: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedModules([...selectedModules, moduleGuid])
    } else {
      setSelectedModules(selectedModules.filter(id => id !== moduleGuid))
    }
  }

  const handleSelectAllModules = () => {
    const allModuleGuids = modules.map(module => module.guid)
    setSelectedModules(allModuleGuids)
  }

  const handleDeselectAllModules = () => {
    setSelectedModules([])
  }

  const filteredModules = modules.filter(module => 
    module.name.toLowerCase().includes(moduleSearch.toLowerCase())
  )

  const handleSavePolicy = () => {
    if (selectedModules.length === 0) {
      alert("Please select at least one module")
      return
    }
    
    onSave({ 
      name, 
      rules, 
      selectedModuleGuids: selectedModules 
    })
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

        <div className="grid grid-cols-[350px,1fr] gap-8">
          <div className="space-y-4">
            <h3 className="font-medium">Modules</h3>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search modules" 
                value={moduleSearch} 
                onChange={(e) => setModuleSearch(e.target.value)} 
              />
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-muted-foreground">
                Selected: {selectedModules.length}
              </span>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleSelectAllModules}
                >
                  Select All
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleDeselectAllModules}
                >
                  Deselect All
                </Button>
              </div>
            </div>
            <ModuleTree 
              modules={filteredModules} 
              selectedModules={selectedModules}
              onSelectModule={handleModuleToggle}
              onSelectTable={handleSelectTable} 
            />
          </div>

          <div className="space-y-6">
            {selectedModule && (
              <div className="space-y-6">
                <div className="p-4 border rounded-md">
                  <h3 className="font-medium mb-4">Configure Rules for Module: {selectedModule}</h3>
                  <RadioGroup
                    value={selectionType}
                    onValueChange={(value: "apply" | "expression") => handleSelectionTypeChange(value)}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="apply" id="apply" />
                      <Label htmlFor="apply">Apply All Tables in Module '{selectedModule}'</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="expression" id="expression" />
                      <Label htmlFor="expression">Configure with Expression Builder</Label>
                    </div>
                  </RadioGroup>

                  <div className="text-sm text-muted-foreground mt-4">
                    Selected table: {selectedTable ? <span className="text-blue-500">{selectedTable}</span> : "None"}
                  </div>
                </div>
              </div>
            )}

            {showExpressionBuilder ? (
              <ExpressionBuilder
                rules={rules}
                onAddRule={handleAddRule}
                onRemoveRule={handleRemoveRule}
                onUpdateRule={handleUpdateRule}
              />
            ) : null}
            
            <div className="flex gap-4 pt-4">
              <Button 
                className="flex-1"
                onClick={handleSavePolicy}
                disabled={selectedModules.length === 0}
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              {mode === "edit" && (
                <>
                  <Button 
                    variant="outline"
                    className="flex-1"
                    onClick={handleSelectAllModules}
                  >
                    <CheckSquare className="h-4 w-4 mr-2" />
                    Select all
                  </Button>
                  <Button 
                    variant="destructive"
                    className="flex-1"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </>
              )}
            </div>

            <div className="p-4 bg-muted rounded-md">
              <p className="text-sm font-medium">Selected Modules Summary:</p>
              <div className="mt-2 text-sm">
                {selectedModules.length > 0 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {selectedModules.map(guid => {
                      const module = modules.find(m => m.guid === guid);
                      return module ? (
                        <li key={guid}>{module.name}</li>
                      ) : null;
                    })}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No modules selected</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}