import { useState } from "react";
import { ChevronRight, Plus, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Module } from "@/types/adminTypes";
import { Checkbox } from "@/components/ui/checkbox";

interface ModuleTreeProps {
  modules: Module[];
  selectedModules: string[];
  onSelectModule: (moduleGuid: string, isSelected: boolean) => void;
  onSelectTable: (module: string, table: string) => void;
}

export default function ModuleTree({
  modules,
  selectedModules,
  onSelectModule,
  onSelectTable,
}: ModuleTreeProps) {
  const [expandedModules, setExpandedModules] = useState<string[]>([]);

  const toggleModule = (moduleName: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleName)
        ? prev.filter((name) => name !== moduleName)
        : [...prev, moduleName]
    );
  };

  return (
    <div className="space-y-2 max-h-96 overflow-y-auto p-4 bg-white shadow-md rounded-md">
      {modules.map((module) => (
        <div key={module.guid} className="space-y-1">
          <div className="flex items-center justify-between">
            <button
              onClick={() => toggleModule(module.name)}
              className="flex items-center gap-2 rounded-md px-3 py-2 hover:bg-gray-100 text-left transition-colors duration-200"
            >
              <ChevronRight
                className={cn(
                  "h-5 w-5 transition-transform duration-200",
                  expandedModules.includes(module.name) && "rotate-90"
                )}
              />
              <span className="font-medium">{module.name}</span>
            </button>

            <Checkbox
              checked={selectedModules.includes(module.guid)}
              onCheckedChange={(checked) =>
                onSelectModule(module.guid, checked === true)
              }
              className="ml-2"
            />
          </div>

          {expandedModules.includes(module.name) && (
            <div className="pl-8 space-y-1 border-l-2 border-gray-200 ml-3">
              {module.tables.map((table) => (
                <button
                  key={table}
                  onClick={() => onSelectTable(module.name, table)}
                  className="w-full flex items-center justify-between rounded-md px-3 py-2 text-left hover:bg-gray-100 transition-colors duration-200"
                >
                  <span>{table}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
