import { Trash2 } from "lucide-react"
import type { ExpressionRule } from "@/types/adminTypes"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

interface ExpressionBuilderProps {
  rules: ExpressionRule[]
  onAddRule: () => void
  onRemoveRule: (index: number) => void
  onUpdateRule: (index: number, rule: ExpressionRule) => void
}

export default function ExpressionBuilder({ rules, onAddRule, onRemoveRule, onUpdateRule }: ExpressionBuilderProps) {
  // These could be fetched from an API as well
  const columnOptions = ['salesPerson', 'location', 'user_id', 'Region']
  const expressionOptions = [
    { value: 'IN', label: 'IN' },
    { value: 'BETWEEN', label: 'BETWEEN' },
    { value: 'GTE', label: 'Greater than or equal' },
    { value: 'LT', label: 'Less than' },
    { value: 'GT', label: 'Greater than' },
    { value: '=', label: 'Equals' }
  ]
  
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
                <SelectValue placeholder="Select column" />
              </SelectTrigger>
              <SelectContent>
                {columnOptions.map(column => (
                  <SelectItem key={column} value={column}>{column}</SelectItem>
                ))}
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
                <SelectValue placeholder="Select operator" />
              </SelectTrigger>
              <SelectContent>
                {expressionOptions.map(op => (
                  <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-muted-foreground">Value</label>
            {rule.expression === 'IN' ? (
              <Input 
                value={rule.value as string} 
                onChange={(e) => onUpdateRule(index, { ...rule, value: e.target.value })}
                placeholder="Comma-separated values"
              />
            ) : (
              <Input 
                value={rule.value as string} 
                onChange={(e) => onUpdateRule(index, { ...rule, value: e.target.value })}
                placeholder="Enter value"
              />
            )}
          </div>

          <Button variant="ghost" size="icon" className="mt-8" onClick={() => onRemoveRule(index)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  )
}