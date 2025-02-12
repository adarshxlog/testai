"use client"

import { useState } from "react"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Module } from "@/types/adminTypes"

interface ModuleTreeProps {
  modules: Module[]
  onSelectTable: (module: string, table: string) => void
}

export default function ModuleTree({ modules, onSelectTable }: ModuleTreeProps) {
  const [expandedModules, setExpandedModules] = useState<string[]>([])

  const toggleModule = (moduleName: string) => {
    setExpandedModules((prev) =>
      prev.includes(moduleName) ? prev.filter((name) => name !== moduleName) : [...prev, moduleName],
    )
  }

  return (
    <div className="space-y-1">
      {modules.map((module) => (
        <div key={module.name}>
          <button
            onClick={() => toggleModule(module.name)}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
          >
            <ChevronRight
              className={cn("h-4 w-4 transition-transform", expandedModules.includes(module.name) && "rotate-90")}
            />
            <span>{module.name}</span>
          </button>

          {expandedModules.includes(module.name) && (
            <div className="ml-6 space-y-1">
              {module.tables.map((table) => (
                <button
                  key={table}
                  onClick={() => onSelectTable(module.name, table)}
                  className="w-full rounded-md px-2 py-1.5 text-left hover:bg-accent"
                >
                  {table}
                </button>
              ))}
              {module.submodules?.map((submodule) => (
                <div key={submodule.name}>
                  <button
                    onClick={() => toggleModule(submodule.name)}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 hover:bg-accent"
                  >
                    <ChevronRight
                      className={cn(
                        "h-4 w-4 transition-transform",
                        expandedModules.includes(submodule.name) && "rotate-90",
                      )}
                    />
                    <span>{submodule.name}</span>
                  </button>
                  {expandedModules.includes(submodule.name) && (
                    <div className="ml-6 space-y-1">
                      {submodule.tables.map((table) => (
                        <button
                          key={table}
                          onClick={() => onSelectTable(submodule.name, table)}
                          className="w-full rounded-md px-2 py-1.5 text-left hover:bg-accent"
                        >
                          {table}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

