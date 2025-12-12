// @ts-nocheck
import { useState, useEffect } from "react"
import { Search, Trash2, Save, CheckSquare, ArrowLeft } from "lucide-react"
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
  onCancel?: () => void  // Add this prop
  modules: Module[]
}

export default function PolicyForm({ mode, initialData, onSave, onCancel, modules }: PolicyFormProps) {
  const [name, setName] = useState(initialData?.name ?? "")
  const [rules, setRules] = useState<ExpressionRule[]>(initialData?.rules ?? [])
  const [selectedModule, setSelectedModule] = useState<string>("")
  const [selectedTable, setSelectedTable] = useState<string>("")
  const [selectedTables, setSelectedTables] = useState<string[]>([])
  const [selectionType, setSelectionType] = useState<"apply" | "expression">("apply")
  const [showExpressionBuilder, setShowExpressionBuilder] = useState(false)
  const [selectedModules, setSelectedModules] = useState<string[]>(initialData?.selectedModules ?? [])
  const [moduleSearch, setModuleSearch] = useState("")
  const [configuredTables, setConfiguredTables] = useState<string[]>([])

  // Initialize expression builder if there are initial rules
  useEffect(() => {
    if (initialData?.rules && initialData.rules.length > 0) {
      setSelectionType("expression")
      setShowExpressionBuilder(true)
      
      // Extract the unique table names from the rules
      const tables = [...new Set(initialData.rules.map(rule => rule.tableName))];
      setConfiguredTables(tables);
      
      // Set the selected table to the first one from the rules
      if (tables.length > 0) {
        setSelectedTable(tables[0]);
        
        // Try to find and select the module containing this table
        const moduleWithTable = modules.find(module => 
          module.tables.includes(tables[0])
        );
        
        if (moduleWithTable) {
          setSelectedModule(moduleWithTable.name);
        }
      }
    }
  }, [initialData, modules])

  // Update selectedModules when initialData changes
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
    if (!selectedTable) return;

    // Add a new rule for the currently selected table
    const newRule: ExpressionRule = {
      columnName: "",
      expression: "IN",
      value: "",
      tableName: selectedTable
    };

    setRules([...rules, newRule]);

    // Add to configured tables if not already there
    if (!configuredTables.includes(selectedTable)) {
      setConfiguredTables([...configuredTables, selectedTable]);
    }
  }

  const handleToggleTableSelection = (table: string, isSelected: boolean) => {
    if (isSelected) {
      setSelectedTables([...selectedTables, table]);
    } else {
      setSelectedTables(selectedTables.filter(t => t !== table));
    }
  }

  const handleApplyRulesToSelectedTables = () => {
    if (selectedTables.length === 0) {
      alert("Please select at least one table using the checkboxes");
      return;
    }

    // Get rules from the current selected table (template)
    const templateRules = rules.filter(rule => rule.tableName === selectedTable);

    if (templateRules.length === 0) {
      alert("Please create at least one rule for the current table first");
      return;
    }

    // Create new rules for all selected tables (excluding the template table)
    const newRules: ExpressionRule[] = [];
    const tablesToApply = selectedTables.filter(t => t !== selectedTable);

    for (const table of tablesToApply) {
      // Check if this table already has rules
      const existingTableRules = rules.filter(r => r.tableName === table);

      if (existingTableRules.length === 0) {
        // Copy template rules to this table
        for (const templateRule of templateRules) {
          newRules.push({
            ...templateRule,
            tableName: table
          });
        }
      }
    }

    if (newRules.length > 0) {
      setRules([...rules, ...newRules]);

      // Update configured tables
      const newConfiguredTables = [...new Set([...configuredTables, ...tablesToApply])];
      setConfiguredTables(newConfiguredTables);
    }

    // Clear the selection after applying
    setSelectedTables([]);
  }

  const handleRemoveRule = (index: number) => {
    const ruleToRemove = rules[index];
    const updatedRules = rules.filter((_, i) => i !== index);
    setRules(updatedRules);
    
    // If we've removed all rules for a table, update configuredTables
    const tableStillHasRules = updatedRules.some(rule => rule.tableName === ruleToRemove.tableName);
    if (!tableStillHasRules) {
      setConfiguredTables(configuredTables.filter(table => table !== ruleToRemove.tableName));
    }
  }

  const handleUpdateRule = (index: number, rule: ExpressionRule) => {
    setRules(rules.map((r, i) => (i === index ? rule : r)))
  }

  const handleSelectTable = (module: string, table: string) => {
    setSelectedModule(module)
    setSelectedTable(table)
    
    // When selecting a new table, automatically switch to expression mode
    setSelectionType("expression")
    setShowExpressionBuilder(true)
  }

  const handleSelectionTypeChange = (value: "apply" | "expression") => {
    setSelectionType(value)
    setShowExpressionBuilder(value === "expression")
    
    // If switching to "apply", clear any rules for the current table
    if (value === "apply" && selectedTable) {
      setRules(rules.filter(rule => rule.tableName !== selectedTable));
      setConfiguredTables(configuredTables.filter(table => table !== selectedTable));
    }
  }

  const handleModuleToggle = (moduleGuid: string, isChecked: boolean) => {
    if (isChecked) {
      setSelectedModules([...selectedModules, moduleGuid])
    } else {
      setSelectedModules(selectedModules.filter(id => id !== moduleGuid))
      
      // When deselecting a module, remove any rules for tables in that module
      const module = modules.find(m => m.guid === moduleGuid);
      if (module) {
        const moduleTables = module.tables;
        setRules(rules.filter(rule => !moduleTables.includes(rule.tableName)));
        setConfiguredTables(configuredTables.filter(table => !moduleTables.includes(table)));
      }
    }
  }

  const handleSelectAllModules = () => {
    const allModuleGuids = modules.map(module => module.guid)
    setSelectedModules(allModuleGuids)
  }

  const handleDeselectAllModules = () => {
    setSelectedModules([])
    // Clear all rules when deselecting all modules
    setRules([])
    setConfiguredTables([])
  }

  const filteredModules = modules.filter(module => 
    module.name.toLowerCase().includes(moduleSearch.toLowerCase())
  )

  const handleSavePolicy = () => {
    if (selectedModules.length === 0) {
      alert("Please select at least one module")
      return
    }
    
    // Check if any rules are incomplete
    const incompleteRules = rules.filter(rule => 
      !rule.columnName || !rule.expression || rule.value === undefined || rule.value === ""
    );
    
    if (incompleteRules.length > 0) {
      alert("Please complete all expression rules before saving");
      return;
    }
    
    onSave({ 
      name, 
      rules, 
      selectedModuleGuids: selectedModules 
    });
  }

  return (
    <div className="space-y-8">
      {/* Add Back/Cancel button in header */}
      <div className="flex items-center justify-between">
        <div className="flex justify-between w-full">
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold">{mode === "create" ? "Create New Policy" : "Edit Policy"}</h2>
            <p className="text-muted-foreground">Configure access rules for your policy</p>
          </div>
          <div className="flex gap-4 pt-4">
            <Button 
              className="flex ml-auto w-32"
              onClick={handleSavePolicy}
              disabled={selectedModules.length === 0}
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
            {onCancel && (
              <Button 
                variant="outline"
                className="w-32"
                onClick={onCancel}
              >
                <ArrowLeft className="h-5 w-5" />
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2 flex items-baseline gap-2">
          <label className="text-md font-medium">Policy Name:</label>
          <Input value={name} className="w-96" onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="grid grid-cols-[350px,1fr] gap-8 ">
          <div className="space-y-4 border-r pr-8">
            <h3 className="font-medium">Modules and Tables</h3>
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
              selectedTables={selectedTables}
              onSelectModule={handleModuleToggle}
              onSelectTable={handleSelectTable}
              onToggleTableSelection={handleToggleTableSelection}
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
                    <div className="flex flex-col space-y-1">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="apply" id="apply" />
                        <Label htmlFor="apply">
                          Apply Module '{selectedModule}' to policy 'New Policy'
                        </Label>
                      </div>
                      <span className="text-sm text-muted-foreground px-6">
                        Clicking 'Save' will assign the module '{selectedModule}' Expression to the policy 'New Policy'. You may edit this later, if required.
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="expression" id="expression" />
                      <Label htmlFor="expression">Configure with Expression Builder</Label>
                    </div>
                  </RadioGroup>

                  <div className="text-sm mt-4">
                    <div className="text-muted-foreground">
                      Selected table: {selectedTable ? <span className="text-blue-500 font-medium">{selectedTable}</span> : "None"}
                    </div>

                    {selectedTables.length > 0 && (
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-sm font-medium text-blue-700">
                              Tables selected for rule application: {selectedTables.length}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {selectedTables.map(table => (
                                <span
                                  key={table}
                                  className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700"
                                >
                                  {table}
                                </span>
                              ))}
                            </div>
                          </div>
                          <Button
                            size="sm"
                            onClick={handleApplyRulesToSelectedTables}
                            disabled={!selectedTable || rules.filter(r => r.tableName === selectedTable).length === 0}
                          >
                            <CheckSquare className="h-4 w-4 mr-1" />
                            Apply Rules to Selected
                          </Button>
                        </div>
                        <p className="text-xs text-blue-600 mt-2">
                          Create rules for "{selectedTable}" then click "Apply Rules to Selected" to copy them to all checked tables.
                        </p>
                      </div>
                    )}

                    {configuredTables.length > 0 && (
                      <div className="mt-2">
                        <div className="text-muted-foreground">Tables with configured rules:</div>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {configuredTables.map(table => (
                            <span
                              key={table}
                              className={`text-xs px-2 py-1 rounded-full ${
                                table === selectedTable ? 'bg-blue-100 text-blue-700' : 'bg-muted'
                              } cursor-pointer hover:bg-blue-50`}
                              onClick={() => {
                                const moduleWithTable = modules.find(
                                  module => module.tables.includes(table)
                                );
                                if (moduleWithTable) {
                                  setSelectedModule(moduleWithTable.name);
                                  setSelectedTable(table);
                                  setSelectionType("expression");
                                  setShowExpressionBuilder(true);
                                }
                              }}
                            >
                              {table}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {showExpressionBuilder && selectedModules.length != 0 ? (
              <ExpressionBuilder
                rules={rules}
                onAddRule={handleAddRule}
                onRemoveRule={handleRemoveRule}
                onUpdateRule={handleUpdateRule}
                selectedTable={selectedTable}
              />
            ) : null}
            
            {/* <div className="flex gap-4 pt-4">
              <Button 
                className="flex ml-auto w-32"
                onClick={handleSavePolicy}
                disabled={selectedModules.length === 0}
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              {onCancel && (
                <Button 
                  variant="outline"
                  className="w-32"
                  onClick={onCancel}
                >
                  Cancel
                </Button>
              )}
            </div> */}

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