import { useState, useEffect } from "react";
import { Trash2 } from "lucide-react";
import axios from "axios";
import type { ExpressionRule, ColumnInfo } from "@/types/adminTypes";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";

interface ExpressionBuilderProps {
  rules: ExpressionRule[];
  onAddRule: () => void;
  onRemoveRule: (index: number) => void;
  onUpdateRule: (index: number, rule: ExpressionRule) => void;
  selectedTable: string;
}

export default function ExpressionBuilder({
  rules,
  onAddRule,
  onRemoveRule,
  onUpdateRule,
  selectedTable,
}: ExpressionBuilderProps) {
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [loading, setLoading] = useState(false);

  // Only show rules for the currently selected table
  const filteredRules = rules.filter(
    (rule) => rule.tableName === selectedTable
  );

  const API_BASE_URL = "http://localhost:5000";
  const getAuthHeaders = () => ({
    Authorization: ` ${localStorage.getItem("token")}`,
  });

  // Fetch columns when table is selected
  useEffect(() => {
    if (selectedTable) {
      fetchColumns(selectedTable);
    }
  }, [selectedTable]);

  const fetchColumns = async (tableName: string) => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${API_BASE_URL}/queryDB/tables/${tableName}/columns-with-types`,
        { headers: getAuthHeaders() }
      );

      setColumns(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching columns:", error);
      toast.error(`Failed to fetch columns for table: ${tableName}`);
      setLoading(false);
    }
  };

  const expressionOptions = [
    { value: "IN", label: "IN" },
    { value: "BETWEEN", label: "BETWEEN" },
    { value: "GTE", label: "Greater than or equal" },
    { value: "LT", label: "Less than" },
    { value: "GT", label: "Greater than" },
    { value: "=", label: "Equals" },
    { value: "LIKE", label: "Like" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Expression Builder</h3>
        <div className="flex gap-2 items-center">
          {selectedTable && (
            <span className="text-sm text-muted-foreground">
              Table: <span className="font-medium">{selectedTable}</span>
            </span>
          )}
          <Button
            variant="secondary"
            onClick={onAddRule}
            disabled={!selectedTable}
          >
            + Add rule
          </Button>
        </div>
      </div>

      {!selectedTable && (
        <div className="p-4 border border-dashed rounded-md text-center text-muted-foreground">
          Please select a table from the modules tree to build expressions
        </div>
      )}

      {loading && <div className="text-center py-4">Loading columns...</div>}

      {selectedTable && filteredRules.length === 0 && !loading && (
        <div className="p-4 border border-dashed rounded-md text-center text-muted-foreground">
          No rules defined for this table. Click '+ Add rule' to create one.
        </div>
      )}

      {filteredRules.map((rule, index) => {
        // Find the actual index in the original rules array
        const originalIndex = rules.findIndex(
          (r) =>
            r.tableName === rule.tableName &&
            r.columnName === rule.columnName &&
            r.expression === rule.expression &&
            r.value === rule.value
        );

        return (
          <div
            key={originalIndex}
            className="grid grid-cols-[1fr,1fr,1fr,auto] items-start gap-4 p-4 border rounded-lg bg-white shadow-sm"
          >
            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">
                Column name
              </label>
              <Select
                value={rule.columnName}
                onValueChange={(value) =>
                  onUpdateRule(originalIndex, { ...rule, columnName: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select column" />
                </SelectTrigger>
                <SelectContent>
                  {columns.map((col) => (
                    <SelectItem key={col.column_name} value={col.column_name}>
                      <div>
                        <span>{col.column_name}</span>
                        <span className="text-xs text-muted-foreground ml-2">
                          ({col.data_type})
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {rule.columnName && (
                <div className="text-xs text-muted-foreground mt-1">
                  Type:{" "}
                  {
                    columns.find((col) => col.column_name === rule.columnName)
                      ?.data_type
                  }
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">
                Expression
              </label>
              <Select
                value={rule.expression}
                onValueChange={(value) =>
                  onUpdateRule(originalIndex, { ...rule, expression: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select operator" />
                </SelectTrigger>
                <SelectContent>
                  {expressionOptions.map((op) => (
                    <SelectItem key={op.value} value={op.value}>
                      {op.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">Value</label>
              {rule.expression === "IN" ? (
                <Input
                  value={rule.value as string}
                  onChange={(e) =>
                    onUpdateRule(originalIndex, {
                      ...rule,
                      value: e.target.value,
                    })
                  }
                  placeholder="Comma-separated values"
                />
              ) : rule.expression === "BETWEEN" ? (
                <Input
                  value={rule.value as string}
                  onChange={(e) =>
                    onUpdateRule(originalIndex, {
                      ...rule,
                      value: e.target.value,
                    })
                  }
                  placeholder="min, max"
                />
              ) : (
                <Input
                  value={rule.value as string}
                  onChange={(e) =>
                    onUpdateRule(originalIndex, {
                      ...rule,
                      value: e.target.value,
                    })
                  }
                  placeholder="Enter value"
                />
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="mt-8"
              onClick={() => onRemoveRule(originalIndex)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
