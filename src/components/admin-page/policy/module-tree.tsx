import { useState } from "react"
import { ChevronRight, Plus, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Module } from "@/types/adminTypes"
import { Checkbox } from "@/components/ui/checkbox"

interface ModuleTreeProps {
  modules: Module[]
  selectedModules: string[]
  selectedTables: string[]
  onSelectModule: (moduleGuid: string, isSelected: boolean) => void
  onSelectTable: (module: string, table: string) => void
  onToggleTableSelection: (table: string, isSelected: boolean) => void
}

export default function ModuleTree({
  modules,
  selectedModules,
  selectedTables = [],
  onSelectModule,
  onSelectTable,
  onToggleTableSelection
}: ModuleTreeProps) {
  const [expandedModules, setExpandedModules] = useState<string[]>([])

  const toggleModule = (moduleName: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleName) ? prev.filter((name) => name !== moduleName) : [...prev, moduleName],
    )
  }

  return (
    <div className="space-y-1 max-h-96 overflow-y-auto ">
      {modules.map((module) => (
        <div key={module.guid} className="space-y-1 px-2 bg-white rounded-md border border-slate-200">
          <div className="flex items-center justify-between">
            <button
              onClick={() => toggleModule(module.name)}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent text-left"
            >
              <ChevronRight
                className={cn(
                  "h-4 w-4 transition-transform",
                  expandedModules.includes(module.name) && "rotate-90"
                )}
              />
              <span>{module.name}</span>
            </button>

            <Checkbox
              checked={selectedModules.includes(module.guid)}
              onCheckedChange={(checked) => onSelectModule(module.guid, checked === true)}
              className="ml-2"
            />
          </div>

          {expandedModules.includes(module.name) && (
            <div className="pl-6 space-y-1 border-l ml-3">
              {module.tables.map((table) => (
                <div
                  key={table}
                  className="w-full flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-accent"
                >
                  <button
                    onClick={() => onSelectTable(module.name, table)}
                    className="flex-1 text-left"
                  >
                    <span className={cn(
                      selectedTables.includes(table) && "text-blue-600 font-medium"
                    )}>{table}</span>
                  </button>
                  <Checkbox
                    checked={selectedTables.includes(table)}
                    onCheckedChange={(checked) => onToggleTableSelection(table, checked === true)}
                    className="ml-2"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}