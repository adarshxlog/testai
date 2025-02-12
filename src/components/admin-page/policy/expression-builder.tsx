"use client"

import { Trash2 } from "lucide-react"
import type { ExpressionRule } from "@/types/adminTypes"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface ExpressionBuilderProps {
  rules: ExpressionRule[]
  onAddRule: () => void
  onRemoveRule: (index: number) => void
  onUpdateRule: (index: number, rule: ExpressionRule) => void
}

export default function ExpressionBuilder({ rules, onAddRule, onRemoveRule, onUpdateRule }: ExpressionBuilderProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Expression Builder</h3>
        <Button variant="secondary" onClick={onAddRule}>
          + Add rule
        </Button>
      </div>

      {rules.map((rule, index) => (
        <div key={index} className="grid grid-cols-[1fr,1fr,1fr,auto] items-start gap-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Column name</label>
            <Select
              value={rule.columnName}
              onValueChange={(value) => onUpdateRule(index, { ...rule, columnName: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Sales Person">Sales Person</SelectItem>
                <SelectItem value="user_id">user_id</SelectItem>
                <SelectItem value="Region">Region</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Expression</label>
            <Select
              value={rule.expression}
              onValueChange={(value) => onUpdateRule(index, { ...rule, expression: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="IN">IN</SelectItem>
                <SelectItem value="BETWEEN">BETWEEN</SelectItem>
                <SelectItem value="GTE">GTE</SelectItem>
                <SelectItem value="LT">LT</SelectItem>
                <SelectItem value="GT">GT</SelectItem>
                <SelectItem value="=">=</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Value</label>
            <Select value={rule.value as string} onValueChange={(value) => onUpdateRule(index, { ...rule, value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SP1, SP2, SP3">SP1, SP2, SP3</SelectItem>
                <SelectItem value="North America">North America</SelectItem>
                <SelectItem value="user_id1234">user_id1234</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button variant="ghost" size="icon" className="mt-8" onClick={() => onRemoveRule(index)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  )
}

