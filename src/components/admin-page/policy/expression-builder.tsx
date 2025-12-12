// @ts-nocheck
import { useState, useEffect, useMemo } from "react";
import { Trash2, ChevronDown, X, Check } from "lucide-react";
import axios from "axios";
import type { ExpressionRule, ColumnInfo } from "@/types/adminTypes";
import { toast } from "react-toastify";

// Custom Button Component
const CustomButton = ({ children, onClick, className, ...props }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    {...props}
  >
    {children}
  </button>
);

// Custom Input Component
const CustomInput = ({ value, onChange, placeholder, className, ...props }) => (
  <input
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
    {...props}
  />
);

// Custom Select Component
const CustomSelect = ({ value, onChange, options, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative w-56">
      <CustomButton
        onClick={() => setIsOpen(!isOpen)}
        className="w-full justify-between flex items-center"
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
      </CustomButton>
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Custom Dropdown Component for Values
const CustomDropdown = ({
  availableValues,
  selectedValues,
  onSelect,
  placeholder,
  isMultiSelect,
}) => {
  const [search, setSearch] = useState("");
  const filteredValues = useMemo(() => {
    return availableValues.filter((value) =>
      value.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, availableValues]);

  return (
    <div className="w-full p-2">
      <CustomInput
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={placeholder}
        className="mb-2"
      />
      {filteredValues.length === 0 ? (
        <div className="py-6 text-center text-sm text-gray-500">
          No values found
        </div>
      ) : (
        <div className="max-h-64 overflow-auto">
          {filteredValues.map((value) => (
            <div
              key={value}
              className="flex items-center gap-2 p-2 cursor-pointer hover:bg-gray-100"
              onClick={() => onSelect(value)}
            >
              {isMultiSelect && (
                <div
                  className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
                    selectedValues.includes(value)
                      ? "bg-blue-500 border-blue-500"
                      : "border-gray-300"
                  }`}
                >
                  {selectedValues.includes(value) && (
                    <Check className="h-3 w-3 text-white" />
                  )}
                </div>
              )}
              <span>{value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function ExpressionBuilder({
  rules,
  onAddRule,
  onRemoveRule,
  onUpdateRule,
  selectedTable,
}) {
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [columnValues, setColumnValues] = useState<Record<string, string[]>>({});
  const [loadingValues, setLoadingValues] = useState<Record<string, boolean>>({});
  const [openDropdown, setOpenDropdown] = useState<Record<string, boolean>>({});

  const filteredRules = rules.filter((rule) => rule.tableName === selectedTable);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const getAuthHeaders = () => ({
    Authorization: ` ${localStorage.getItem("token")}`,
  });

  useEffect(() => {
    if (selectedTable) {
      fetchColumns(selectedTable);
    }
  }, [selectedTable]);

  const fetchColumns = async (tableName) => {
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

  const fetchColumnValues = async (tableName, columnName) => {
    const key = `${tableName}.${columnName}`;
    if (loadingValues[key] || (columnValues[key] && columnValues[key].length > 0)) {
      return;
    }

    try {
      setLoadingValues((prev) => ({ ...prev, [key]: true }));
      // Encode the column name to handle special characters like slashes
      const encodedColumnName = encodeURIComponent(columnName);
      const encodedTableName = encodeURIComponent(tableName);
      const response = await axios.get(
        `${API_BASE_URL}/queryDB/tables/${encodedTableName}/columns/${encodedColumnName}/distinct`,
        { headers: getAuthHeaders() }
      );
      const data = Array.isArray(response.data.data) ? response.data.data : [];
      setColumnValues((prev) => ({ ...prev, [key]: data }));
      setLoadingValues((prev) => ({ ...prev, [key]: false }));
    } catch (error) {
      console.error("Error fetching distinct column values:", error);
      toast.error(`Failed to fetch distinct values for column: ${columnName}`);
      setLoadingValues((prev) => ({ ...prev, [key]: false }));
      setColumnValues((prev) => ({ ...prev, [key]: [] }));
    }
  };

  const expressionOptions = [
    { value: "IN", label: "IN" },
    { value: "BETWEEN", label: "BETWEEN" },
    { value: "GTE", label: "Greater than or equal" },
    { value: "LTE", label: "Less than or equal" },
    { value: "LT", label: "Less than" },
    { value: "GT", label: "Greater than" },
    { value: "=", label: "Equals" },
    { value: "LIKE", label: "Like" },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Expression Builder</h3>
        <div className="flex gap-2 items-center">
          {selectedTable && (
            <span className="text-sm text-gray-500">
              Table: <span className="font-medium">{selectedTable}</span>
            </span>
          )}
          <CustomButton onClick={onAddRule} disabled={!selectedTable}>
            + Add rule
          </CustomButton>
        </div>
      </div>

      {/* No Table Selected */}
      {!selectedTable && (
        <div className="p-4 border border-dashed rounded-md text-center text-gray-500">
          Please select a table from the modules tree to build expressions
        </div>
      )}

      {/* Loading Columns */}
      {loading && <div className="text-center py-4">Loading columns...</div>}

      {/* No Rules */}
      {selectedTable && filteredRules.length === 0 && !loading && (
        <div className="p-4 border border-dashed rounded-md text-center text-gray-500">
          No rules defined for this table. Click '+ Add rule' to create one.
        </div>
      )}

      {/* Rules List */}
      {filteredRules.map((rule, index) => {
        const originalIndex = rules.findIndex(
          (r) =>
            r.tableName === rule.tableName &&
            r.columnName === rule.columnName &&
            r.expression === rule.expression &&
            r.value === rule.value
        );
        const columnKey = `${rule.tableName}.${rule.columnName}`;
        const availableValues = columnValues[columnKey] || [];
        const isLoadingValues =
          loadingValues[columnKey] === true || columnValues[columnKey] === undefined;
        const selectedValues =
          rule.expression === "IN"
            ? ((rule.value as string) || "").split(",").filter(Boolean)
            : [];

        return (
          <div
            key={originalIndex}
            className="grid grid-cols-[1fr,1fr,1fr,auto] items-start gap-4 p-3 border rounded-lg"
          >
            {/* Column Selection */}
            <div className="space-y-2">
              <label className="text-sm text-gray-500">Column name</label>
              <CustomSelect
                value={rule.columnName}
                onChange={(value) => {
                  onUpdateRule(originalIndex, { ...rule, columnName: value, value: "" });
                  fetchColumnValues(rule.tableName, value);
                }}
                options={columns.map((col) => ({
                  value: col.column_name,
                  label: `${col.column_name} (${col.data_type})`,
                }))}
                placeholder="Select column"
              />
            </div>

            {/* Expression Selection */}
            <div className="space-y-2">
              <label className="text-sm text-gray-500">Expression</label>
              <CustomSelect
                value={rule.expression}
                onChange={(value) =>
                  onUpdateRule(originalIndex, { ...rule, expression: value, value: "" })
                }
                options={expressionOptions}
                placeholder="Select operator"
              />
            </div>

            {/* Value Input */}
            <div className="space-y-2">
              <label className="text-sm text-gray-500">Value</label>
              {rule.expression === "IN" ? (
                <div className="flex flex-col gap-2">
                  <div className="relative">
                    <CustomButton
                      onClick={() => {
                        setOpenDropdown((prev) => ({
                          ...prev,
                          [`${originalIndex}-in`]: !prev[`${originalIndex}-in`],
                        }));
                        if (rule.columnName && !columnValues[columnKey]) {
                          fetchColumnValues(rule.tableName, rule.columnName);
                        }
                      }}
                      className="w-48 flex justify-between"
                    >
                      <span className="truncate">
                        {selectedValues.length > 0
                          ? `${selectedValues.length} selected`
                          : "Select values"}
                      </span>
                      <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                    </CustomButton>
                    {openDropdown[`${originalIndex}-in`] && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                        {isLoadingValues ? (
                          <div className="py-6 text-center text-sm text-gray-500">
                            Loading values...
                          </div>
                        ) : (
                          <CustomDropdown
                            availableValues={availableValues}
                            selectedValues={selectedValues}
                            onSelect={(value) => {
                              const newSelectedValues = selectedValues.includes(value)
                                ? selectedValues.filter((v) => v !== value)
                                : [...selectedValues, value];
                              onUpdateRule(originalIndex, {
                                ...rule,
                                value: newSelectedValues.join(","),
                              });
                            }}
                            placeholder="Search values..."
                            isMultiSelect={true}
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Selected Values as Badges */}
                  {selectedValues.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {selectedValues.map((value, i) => (
                        <div
                          key={i}
                          className="flex items-center bg-gray-200 text-gray-700 px-2 py-1 rounded-md text-sm"
                        >
                          {value}
                          <button
                            onClick={() => {
                              const newValues = selectedValues.filter((_, idx) => idx !== i);
                              onUpdateRule(originalIndex, {
                                ...rule,
                                value: newValues.join(","),
                              });
                            }}
                            className="ml-1 focus:outline-none"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <CustomInput
                    value={rule.value as string}
                    onChange={(e) =>
                      onUpdateRule(originalIndex, { ...rule, value: e.target.value })
                    }
                    placeholder="Or enter comma-separated values"
                  />
                </div>
              ) : rule.expression === "BETWEEN" ? (
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <CustomInput
                      value={(rule.value as string)?.split(",")[0] || ""}
                      onChange={(e) => {
                        const currentValues = (rule.value as string)?.split(",");
                        const newValue = `${e.target.value},${currentValues?.[1] || ""}`;
                        onUpdateRule(originalIndex, { ...rule, value: newValue });
                      }}
                      placeholder="Min value"
                    />
                    <CustomButton
                      onClick={() => {
                        setOpenDropdown((prev) => ({
                          ...prev,
                          [`${originalIndex}-min`]: !prev[`${originalIndex}-min`],
                        }));
                        if (rule.columnName && !columnValues[columnKey]) {
                          fetchColumnValues(rule.tableName, rule.columnName);
                        }
                      }}
                      className="absolute right-0 top-0 h-full px-2"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </CustomButton>
                    {openDropdown[`${originalIndex}-min`] && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                        {isLoadingValues ? (
                          <div className="py-6 text-center text-sm text-gray-500">
                            Loading values...
                          </div>
                        ) : (
                          <CustomDropdown
                            availableValues={availableValues}
                            selectedValues={[]}
                            onSelect={(value) => {
                              const currentValues = (rule.value as string)?.split(",");
                              const newValue = `${value},${currentValues?.[1] || ""}`;
                              onUpdateRule(originalIndex, { ...rule, value: newValue });
                              setOpenDropdown((prev) => ({
                                ...prev,
                                [`${originalIndex}-min`]: false,
                              }));
                            }}
                            placeholder="Search min value..."
                            isMultiSelect={false}
                          />
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 relative">
                    <CustomInput
                      value={(rule.value as string)?.split(",")[1] || ""}
                      onChange={(e) => {
                        const currentValues = (rule.value as string)?.split(",");
                        const newValue = `${currentValues?.[0] || ""},${e.target.value}`;
                        onUpdateRule(originalIndex, { ...rule, value: newValue });
                      }}
                      placeholder="Max value"
                    />
                    <CustomButton
                      onClick={() => {
                        setOpenDropdown((prev) => ({
                          ...prev,
                          [`${originalIndex}-max`]: !prev[`${originalIndex}-max`],
                        }));
                        if (rule.columnName && !columnValues[columnKey]) {
                          fetchColumnValues(rule.tableName, rule.columnName);
                        }
                      }}
                      className="absolute right-0 top-0 h-full px-2"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </CustomButton>
                    {openDropdown[`${originalIndex}-max`] && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                        {isLoadingValues ? (
                          <div className="py-6 text-center text-sm text-gray-500">
                            Loading values...
                          </div>
                        ) : (
                          <CustomDropdown
                            availableValues={availableValues}
                            selectedValues={[]}
                            onSelect={(value) => {
                              const currentValues = (rule.value as string)?.split(",");
                              const newValue = `${currentValues?.[0] || ""},${value}`;
                              onUpdateRule(originalIndex, { ...rule, value: newValue });
                              setOpenDropdown((prev) => ({
                                ...prev,
                                [`${originalIndex}-max`]: false,
                              }));
                            }}
                            placeholder="Search max value..."
                            isMultiSelect={false}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <CustomInput
                    value={rule.value as string}
                    onChange={(e) =>
                      onUpdateRule(originalIndex, { ...rule, value: e.target.value })
                    }
                    placeholder="Enter value"
                  />
                  <CustomButton
                    onClick={() => {
                      setOpenDropdown((prev) => ({
                        ...prev,
                        [`${originalIndex}-single`]: !prev[`${originalIndex}-single`],
                      }));
                      if (rule.columnName && !columnValues[columnKey]) {
                        fetchColumnValues(rule.tableName, rule.columnName);
                      }
                    }}
                    className="absolute right-0 top-0 h-full px-2"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </CustomButton>
                  {openDropdown[`${originalIndex}-single`] && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                      {isLoadingValues ? (
                        <div className="py-6 text-center text-sm text-gray-500">
                          Loading values...
                        </div>
                      ) : (
                        <CustomDropdown
                          availableValues={availableValues}
                          selectedValues={[]}
                          onSelect={(value) => {
                            onUpdateRule(originalIndex, { ...rule, value });
                            setOpenDropdown((prev) => ({
                              ...prev,
                              [`${originalIndex}-single`]: false,
                            }));
                          }}
                          placeholder="Search values..."
                          isMultiSelect={false}
                        />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Remove Rule Button */}
            <CustomButton
              onClick={() => onRemoveRule(originalIndex)}
              className="mt-8 p-2"
            >
              <Trash2 className="h-4 w-4" />
            </CustomButton>
          </div>
        );
      })}
    </div>
  );
}