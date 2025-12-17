import { useState } from "react";
import { Plus, Minus, LucideIcon } from "lucide-react";

export interface DrillDownColumn {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  render?: (
    value: any,
    item: any,
    isExpanded?: boolean,
    cellState?: any
  ) => React.ReactNode;
  className?: string;
  icon?: LucideIcon;
  drillable?: boolean;
}

export interface DrillDownItem {
  id: string | number;
  [key: string]: any;
  children?: DrillDownItem[];
}

export interface DrillDownTableProps {
  data: DrillDownItem[];
  columns: DrillDownColumn[];
  title: string;
  icon?: LucideIcon;
  colorTheme?: "blue" | "green" | "purple" | "red" | "indigo";
  maxHeight?: string;
  maxItems?: number;
  maxChildItems?: number;
  emptyMessage?: string;
  emptyIcon?: LucideIcon;
  formatNumber?: (num: number) => string;
  onRowClick?: (item: DrillDownItem) => void;
  enableCellDrillDown?: boolean;
  onExpansionChange?: (expandedItems: Set<string | number>) => void;
}

const colorThemes = {
  blue: {
    header: "from-[#20a7db] to-[#1c96c5]",
    hover: "hover:bg-[#62c1e5]/10",
    button: "border-[#62c1e5] hover:bg-[#62c1e5]/20",
    icon: "text-[#20a7db]",
    badge: "bg-[#62c1e5]/20 text-[#1c96c5]",
  },
  green: {
    header: "from-green-600 to-green-700",
    hover: "hover:bg-green-50",
    button: "border-green-300 hover:bg-green-100",
    icon: "text-green-600",
    badge: "bg-green-100 text-green-800",
  },
  purple: {
    header: "from-purple-600 to-purple-700",
    hover: "hover:bg-purple-50",
    button: "border-purple-300 hover:bg-purple-100",
    icon: "text-purple-600",
    badge: "bg-purple-100 text-purple-800",
  },
  red: {
    header: "from-red-600 to-red-700",
    hover: "hover:bg-red-50",
    button: "border-red-300 hover:bg-red-100",
    icon: "text-red-600",
    badge: "bg-red-100 text-red-800",
  },
  indigo: {
    header: "from-indigo-600 to-indigo-700",
    hover: "hover:bg-indigo-50",
    button: "border-indigo-300 hover:bg-indigo-100",
    icon: "text-indigo-600",
    badge: "bg-indigo-100 text-indigo-800",
  },
};

export default function DrillDownTable({
  data,
  columns,
  title,
  icon: Icon,
  colorTheme = "blue",
  maxHeight = "15rem",
  maxItems = 10,
  maxChildItems = 10,
  emptyMessage = "No data available",
  emptyIcon: EmptyIcon,
  formatNumber = (num: number) => num.toLocaleString(),
  onRowClick,
  enableCellDrillDown = false,
  onExpansionChange,
}: DrillDownTableProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string | number>>(
    new Set()
  );
  const [cellDrilldowns, setCellDrilldowns] = useState<
    Record<string | number, Record<string, boolean>>
  >({});
  const [expandedChildItems, setExpandedChildItems] = useState<Set<string | number>>(
    new Set()
  );
  const theme = colorThemes[colorTheme];

  const toggleItem = (itemId: string | number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
    onExpansionChange?.(newExpanded);
  };

  const toggleCell = (itemId: string | number, columnKey: string) => {
    setCellDrilldowns((prev) => {
      const itemCells = prev[itemId] || {};
      const drillableColumns = columns
        .filter((col) => col.drillable)
        .map((col) => col.key);
      const currentIndex = drillableColumns.indexOf(columnKey);
      const newValue = !itemCells[columnKey];

      const newItemCells = { ...itemCells, [columnKey]: newValue };

      // Cascade hide/show to the right for this row
      for (let i = currentIndex + 1; i < drillableColumns.length; i++) {
        newItemCells[drillableColumns[i]] = newValue;
      }

      return { ...prev, [itemId]: newItemCells };
    });
  };

  const toggleChildExpansion = (itemId: string | number) => {
    const newExpanded = new Set(expandedChildItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedChildItems(newExpanded);
  };

  const renderCellValue = (
    column: DrillDownColumn,
    item: DrillDownItem,
    isExpanded?: boolean,
    cellState?: any
  ) => {
    const value = item[column.key];
    if (column.render) {
      return column.render(value, item, isExpanded, cellState);
    }
    if (
      typeof value === "number" &&
      column.key.toLowerCase().includes("amount")
    ) {
      return formatNumber(value);
    }
    return value;
  };

  const renderRows = () => {
    if (!data.length) {
      return (
        <tr>
          <td
            colSpan={columns.length}
            className="p-8 text-center text-gray-500"
          >
            {EmptyIcon && (
              <EmptyIcon className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            )}
            <p>{emptyMessage}</p>
          </td>
        </tr>
      );
    }

    const rows: React.ReactNode[] = [];

    data.slice(0, maxItems).forEach((item, index) => {
      const isExpanded = expandedItems.has(item.id);
      const hasChildren = item.children && item.children.length > 0;
      const itemCells = cellDrilldowns[item.id] || {};
      const drillableColumns = columns.filter((col) => col.drillable);

      // Parent row
      rows.push(
        <tr
          key={`parent-${item.id}`}
          className={`border-b border-gray-100 ${theme.hover} transition-colors cursor-pointer`}
          onClick={() =>
            enableCellDrillDown ? toggleItem(item.id) : onRowClick?.(item)
          }
        >
          {columns.map((column, colIndex) => {
            return (
              <td
                key={column.key}
                className={`p-3 ${
                  column.align === "right"
                    ? "text-right"
                    : column.align === "center"
                    ? "text-center"
                    : "text-left"
                } ${column.className || ""}`}
              >
                {colIndex === 0 ? (
                  <div className="flex items-center gap-2">
                    {enableCellDrillDown && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleItem(item.id);
                        }}
                        className={`flex items-center justify-center w-4 h-4 rounded border ${theme.button} transition-colors`}
                      >
                        {isExpanded ? (
                          <Minus className={`h-3 w-3 ${theme.icon}`} />
                        ) : (
                          <Plus className={`h-3 w-3 ${theme.icon}`} />
                        )}
                      </button>
                    )}
                    {!enableCellDrillDown && (hasChildren || enableCellDrillDown) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleItem(item.id);
                        }}
                        className={`flex items-center justify-center w-4 h-4 rounded border ${theme.button} transition-colors`}
                      >
                        {isExpanded ? (
                          <Minus className={`h-3 w-3 ${theme.icon}`} />
                        ) : (
                          <Plus className={`h-3 w-3 ${theme.icon}`} />
                        )}
                      </button>
                    )}
                    <span className="font-medium text-gray-800">
                      {renderCellValue(column, item, isExpanded, itemCells)}
                    </span>
                  </div>
                ) : (
                  enableCellDrillDown ? null : (
                    <span>
                      {renderCellValue(column, item, isExpanded, itemCells)}
                    </span>
                  )
                )}
              </td>
            );
          })}
        </tr>
      );

      // Expanded detail row for enableCellDrillDown
      if (enableCellDrillDown && isExpanded) {
        rows.push(
          <tr
            key={`expanded-${item.id}`}
            className={`border-b border-gray-100 bg-gray-50`}
          >
            <td className="p-3">
              <div className="pl-6">
                <span className="text-gray-600 text-sm">└─</span>
              </div>
            </td>
            {columns.slice(1).map((column) => (
              <td
                key={`expanded-${column.key}`}
                className={`p-3 ${
                  column.align === "right"
                    ? "text-right"
                    : column.align === "center"
                    ? "text-center"
                    : "text-left"
                } ${column.className || ""}`}
              >
                <span className="text-gray-600 text-sm">
                  {renderCellValue(column, item, isExpanded, itemCells)}
                </span>
              </td>
            ))}
          </tr>
        );
      }

      // Child rows
      if (isExpanded && hasChildren) {
        const isChildExpanded = expandedChildItems.has(item.id);
        const childrenToShow = isChildExpanded ? item.children! : item.children!.slice(0, maxChildItems);
        const hasMoreChildren = item.children!.length > maxChildItems;
        
        childrenToShow.forEach((child, childIndex) => {
          rows.push(
            <tr
              key={`${item.id}-${childIndex}`}
              className={`border-b border-gray-100 ${theme.hover} transition-colors bg-opacity-25`}
            >
              {columns.map((column, colIndex) => (
                <td
                  key={column.key}
                  className={`p-3 ${
                    column.align === "right"
                      ? "text-right"
                      : column.align === "center"
                      ? "text-center"
                      : "text-left"
                  } ${column.className || ""}`}
                >
                  {colIndex === 0 ? (
                    <div className="pl-8">
                      <span className="text-gray-600 text-xs mr-2">└─</span>
                      <span className="text-gray-600">
                        {renderCellValue(column, child)}
                      </span>
                    </div>
                  ) : (
                    <div className="pl-4">
                      <span className="text-gray-600">
                        {renderCellValue(column, child)}
                      </span>
                    </div>
                  )}
                </td>
              ))}
            </tr>
          );
        });
        
        // Load More button row
        if (hasMoreChildren && !isChildExpanded) {
          rows.push(
            <tr key={`load-more-${item.id}`} className="border-b border-gray-100">
              <td colSpan={columns.length} className="p-2">
                <div className="pl-8">
                  <button
                    onClick={() => toggleChildExpansion(item.id)}
                    className={`text-xs px-3 py-1 rounded border ${theme.button} transition-colors flex items-center gap-1`}
                  >
                    <Plus className={`h-3 w-3 ${theme.icon}`} />
                    Load More ({item.children!.length - maxChildItems} more)
                  </button>
                </div>
              </td>
            </tr>
          );
        }
        
        // Show Less button row
        if (hasMoreChildren && isChildExpanded) {
          rows.push(
            <tr key={`show-less-${item.id}`} className="border-b border-gray-100">
              <td colSpan={columns.length} className="p-2">
                <div className="pl-8">
                  <button
                    onClick={() => toggleChildExpansion(item.id)}
                    className={`text-xs px-3 py-1 rounded border ${theme.button} transition-colors flex items-center gap-1`}
                  >
                    <Minus className={`h-3 w-3 ${theme.icon}`} />
                    Show Less
                  </button>
                </div>
              </td>
            </tr>
          );
        }
      }
    });

    return rows;
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
      <div className={`bg-gradient-to-r ${theme.header} text-white p-3`}>
        <h2 className="text-sm font-semibold flex items-center gap-2">
          {Icon && <Icon className="h-4 w-4" />}
          {title}
        </h2>
      </div>
      <div className={`overflow-auto custom-scrollbar`} style={{ maxHeight }}>
        <table className="w-full text-xs">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100 sticky top-0">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`p-3 font-semibold text-gray-700 ${
                    column.align === "right"
                      ? "text-right"
                      : column.align === "center"
                      ? "text-center"
                      : "text-left"
                  }`}
                >
                  <div className={`flex items-center gap-2 ${
                    column.align === "center" ? "justify-center" : 
                    column.align === "right" ? "justify-end" : "justify-start"
                  }`}>
                    {column.icon && <column.icon className="h-4 w-4" />}
                    <span>{column.label}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{renderRows()}</tbody>
        </table>
      </div>
    </div>
  );
}
