// @ts-nocheck
import React, { useState, useMemo, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import _ from "lodash";
import { HiOutlineTable, HiOutlineChartBar } from "react-icons/hi";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

const ItemTypes = {
  FIELD: "field",
};

const CanvasPivotTable = ({ data, onUpdate, elementId, customizations }) => {
  // Field analysis for automatic detection
  const analyzeFields = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return { numeric: [], categorical: [], date: [], text: [] };
    }

    const fields = Object.keys(data[0]);
    const analysis = { numeric: [], categorical: [], date: [], text: [] };

    fields.forEach((field) => {
      const values = data.map((item) => item[field]).filter((v) => v != null);
      if (values.length === 0) return;

      const uniqueValues = [...new Set(values)];
      const uniqueRatio = uniqueValues.length / values.length;

      // Check if numeric
      const numericValues = values.filter((v) => !isNaN(Number(v)) && v !== "");
      if (numericValues.length > values.length * 0.8) {
        analysis.numeric.push(field);
        return;
      }

      // Check if date
      const dateValues = values.filter((v) => {
        const date = new Date(v);
        return (
          !isNaN(date.getTime()) &&
          v.toString().match(/\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}/)
        );
      });
      if (dateValues.length > values.length * 0.5) {
        analysis.date.push(field);
        return;
      }

      // Check if categorical (low unique ratio)
      if (uniqueRatio < 0.5 && uniqueValues.length < 20) {
        analysis.categorical.push(field);
      } else {
        analysis.text.push(field);
      }
    });

    return analysis;
  }, [data]);

  // Auto-suggest initial configuration based on data analysis
  const getInitialConfig = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return {
        rows: [],
        cols: [],
        vals: [],
        aggregator: "sum",
        renderer: "barchart",
        unusedFields: [],
        showChart: true,
        filters: {},
        pivotLimits: { visibleRows: 0, visibleCols: 0 },
      };
    }

    const { numeric, categorical } = analyzeFields;
    const availableFields = Object.keys(data[0]);

    return {
      rows: categorical.slice(0, 1),
      cols: categorical.slice(1, 2),
      vals: numeric.slice(0, 1),
      aggregator: "sum",
      renderer: "barchart",
      unusedFields: availableFields.filter(
        (field) =>
          !categorical.slice(0, 1).includes(field) &&
          !categorical.slice(1, 2).includes(field) &&
          !numeric.slice(0, 1).includes(field)
      ),
      showChart: true,
      filters: {},
      pivotLimits: { visibleRows: 0, visibleCols: 0 },
    };
  }, [data, analyzeFields]);

  const [config, setConfig] = useState(getInitialConfig);
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null);
  const [pivotPeriod, setPivotPeriod] = useState('None');
  const [pivotDateRange, setPivotDateRange] = useState({ start: null, end: null });

  // Sync pivot visible row/col limits from external customizations
  useEffect(() => {
    if (customizations && customizations.pivotLimits) {
      setConfig((prev) => ({
        ...prev,
        pivotLimits: {
          visibleRows: Number(customizations.pivotLimits.visibleRows) || 0,
          visibleCols: Number(customizations.pivotLimits.visibleCols) || 0,
        },
      }));
    }
  }, [customizations?.pivotLimits?.visibleRows, customizations?.pivotLimits?.visibleCols]);

  // Update config when data changes
  useEffect(() => {
    setConfig(getInitialConfig);
  }, [getInitialConfig]);

  const availableFields =
    data && Array.isArray(data) && data.length > 0 ? Object.keys(data[0]) : [];
  const aggregators = [
    "sum",
    "average",
    "maximum",
    "minimum",
    "list unique values",
    "count unique values",
  ];
  const renderers = ["table", "barchart", "linechart", "heatmap"];

  // Drag and drop handlers
  const handleDragStart = (e, field, source) => {
    // console.log("Drag Start:", { field, source });
    setDraggedItem({ field, source });
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", field);
    e.target.style.opacity = "0.5";
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = "1";
    setDraggedItem(null);
    setDragOverTarget(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDragEnter = (e, target) => {
    e.preventDefault();
    setDragOverTarget(target);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverTarget(null);
    }
  };

  const handleDrop = (e, target) => {
    e.preventDefault();
    if (!draggedItem) return;

    const { field, source } = draggedItem;
    if (source === target) return;

    setConfig((prevConfig) => {
      const newConfig = { ...prevConfig };

      // Remove field from source
      if (Array.isArray(newConfig[source])) {
        newConfig[source] = newConfig[source].filter((f) => f !== field);
      }

      // Add field to target (rows, cols, vals, or unusedFields)
      if (Array.isArray(newConfig[target])) {
        // Prevent duplicates
        if (!newConfig[target].includes(field)) {
          newConfig[target] = [...newConfig[target], field];
        }
      }

      // Update unused fields
      const usedFields = [
        ...newConfig.rows,
        ...newConfig.cols,
        ...newConfig.vals,
      ];
      newConfig.unusedFields = availableFields.filter(
        (f) => !usedFields.includes(f)
      );

      // Update parent with new config
      if (onUpdate) {
        onUpdate(elementId, { pivotConfig: newConfig });
      }

      return newConfig;
    });

    setDraggedItem(null);
    setDragOverTarget(null);
  };

  const removeField = (field, source) => {
    setConfig((prevConfig) => {
      const newConfig = { ...prevConfig };
      newConfig[source] = newConfig[source].filter((f) => f !== field);
      if (!newConfig.unusedFields.includes(field)) {
        newConfig.unusedFields = [...newConfig.unusedFields, field];
      }
      if (onUpdate) {
        onUpdate(elementId, { pivotConfig: newConfig });
      }
      return newConfig;
    });
  };

  // Enhanced pivot data calculation
  const pivotData = useMemo(() => {
    if (
      !data ||
      !Array.isArray(data) ||
      data.length === 0 ||
      (!config.rows.length && !config.cols.length)
    ) {
      return { table: [], chartData: [], summary: {} };
    }

    // Apply filters
    let filteredData = data;
    Object.entries(config.filters).forEach(([field, filterValue]) => {
      if (filterValue && filterValue !== "All") {
        filteredData = filteredData.filter(
          (item) => item[field] === filterValue
        );
      }
    });

    const grouped = _.groupBy(filteredData, (item) => {
      const rowKey = config.rows.map((r) => item[r] || "N/A").join(" - ");
      const colKey = config.cols.map((c) => item[c] || "N/A").join(" - ");
      return `${rowKey}|${colKey}`;
    });

    const aggregateValue = (values, field, aggregator) => {
      const nums = values.map((v) => Number(v[field])).filter((n) => !isNaN(n));
      const allVals = values.map((v) => v[field]);
      switch (aggregator) {
        case "sum":
          return _.sum(nums);
        case "average":
          return nums.length ? _.mean(nums) : 0;
        case "maximum":
          return nums.length ? _.max(nums) : null;
        case "minimum":
          return nums.length ? _.min(nums) : null;
        case "list unique values":
          return [...new Set(allVals)].join(", ");
        case "count unique values":
          return new Set(allVals).size;
        default:
          return _.sum(nums);
      }
    };

    const pivotTable = [];
    const chartData = [];
    let summary = {};

    // Compute unique row/col keys and apply visible row/col limits
    const groupKeys = Object.keys(grouped);
    const uniqueRowKeys = Array.from(new Set(groupKeys.map(k => k.split('|')[0])));
    const uniqueColKeys = Array.from(new Set(groupKeys.map(k => k.split('|')[1])));
    const maxRows = Number(config?.pivotLimits?.visibleRows) || 0;
    const maxCols = Number(config?.pivotLimits?.visibleCols) || 0;
    const rowsToUse = maxRows > 0 ? uniqueRowKeys.slice(0, maxRows) : uniqueRowKeys;
    const colsToUse = maxCols > 0 ? uniqueColKeys.slice(0, maxCols) : uniqueColKeys;

    rowsToUse.forEach((rowKey) => {
      colsToUse.forEach((colKey) => {
        const key = `${rowKey}|${colKey}`;
        const values = grouped[key] || [];
        if (!values.length) return;
      const aggregatedValues = {};

      config.vals.forEach((val) => {
        const aggValue = aggregateValue(values, val, config.aggregator);
        aggregatedValues[val] = aggValue;

        // Update summary
        if (!summary[val])
          summary[val] = { total: 0, count: 0, min: Infinity, max: -Infinity };
        summary[val].total += aggValue;
        summary[val].count += 1;
        summary[val].min = Math.min(summary[val].min, aggValue);
        summary[val].max = Math.max(summary[val].max, aggValue);
      });

        pivotTable.push({
          rowKey: rowKey || "Total",
          colKey: colKey || "Total",
          ...aggregatedValues,
          recordCount: values.length,
        });

      // Prepare chart data
      const chartLabel =
        config.rows.length && config.cols.length
          ? `${rowKey} - ${colKey}`
          : rowKey || colKey || "Total";

      chartData.push({
        name: chartLabel,
        rowKey,
        colKey,
        ...aggregatedValues,
        value: config.vals.length > 0 ? aggregatedValues[config.vals[0]] : 0,
      });
      });
    });

    return { table: pivotTable, chartData, summary };
  }, [data, config]);

  const getUniqueValues = (field) => {
    if (!data || !Array.isArray(data) || data.length === 0) return [];
    return [...new Set(data.map((item) => item[field]))].sort();
  };

  // DraggableField component
  const DraggableField = ({ field, source, onRemove }) => {
    const [{ isDragging }, drag] = useDrag(() => ({
      type: ItemTypes.FIELD,
      item: { field, source },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }));

    return (
      <span
        ref={drag}
        className={`inline-flex items-center gap-1 px-2 py-1 bg-gray-100 border border-gray-300 text-gray-700 rounded text-xs cursor-move transition-colors ${
          isDragging ? "opacity-50" : ""
        }`}
        title={field}
      >
        {field}
        <button
          onClick={() => onRemove(field, source)}
          className="ml-1 text-gray-400 hover:text-gray-700 font-bold text-xs"
        >
          ×
        </button>
      </span>
    );
  };

  // FieldBox component
  const FieldBox = ({ title, fields, target, className = "", onRemove }) => {
    const [{ isOver }, drop] = useDrop(() => ({
      accept: ItemTypes.FIELD,
      drop: (item) => {
        if (item.source !== target) {
          handleFieldMove(item.field, item.source, target);
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
      }),
    }));

    const handleFieldMove = (field, source, target) => {
      setConfig((prevConfig) => {
        const newConfig = { ...prevConfig };

        // Remove field from source
        if (Array.isArray(newConfig[source])) {
          newConfig[source] = newConfig[source].filter((f) => f !== field);
        }

        // Add field to target
        if (
          Array.isArray(newConfig[target]) &&
          !newConfig[target].includes(field)
        ) {
          newConfig[target] = [...newConfig[target], field];
        }

        // Update unused fields
        const usedFields = [
          ...newConfig.rows,
          ...newConfig.cols,
          ...newConfig.vals,
        ];
        newConfig.unusedFields = availableFields.filter(
          (f) => !usedFields.includes(f)
        );

        // Update parent with new config
        if (onUpdate) {
          onUpdate(elementId, { pivotConfig: newConfig });
        }

        return newConfig;
      });
    };

    return (
      <div
        ref={drop}
        className={`border border-gray-300 rounded bg-white p-2 min-h-[60px] transition-colors ${className} ${
          isOver ? "border-indigo-400 bg-indigo-50" : ""
        }`}
      >
        {title && (
          <div className="text-xs text-gray-500 mb-1 font-medium">{title}</div>
        )}
        <div className="flex flex-wrap gap-1">
          {fields.map((field) => (
            <DraggableField
              key={field}
              field={field}
              source={target}
              onRemove={onRemove}
            />
          ))}
        </div>
      </div>
    );
  };

  // FilterDropdown component
  const FilterDropdown = ({ field }) => (
    <div className="relative">
      <select
        value={config.filters[field] || "All"}
        onChange={(e) =>
          setConfig({
            ...config,
            filters: { ...config.filters, [field]: e.target.value },
          })
        }
        className="bg-white border border-gray-300 text-gray-700 text-sm rounded px-2 py-1 pr-6 appearance-none cursor-pointer hover:bg-gray-100"
      >
        <option value="All">All {field}</option>
        {getUniqueValues(field).map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
      <div className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">
        ▼
      </div>
    </div>
  );

  // ShowModeToggle component
  const ShowModeToggle = ({ showChart, setShowChart }) => (
    <div className="flex items-center justify-center gap-0 my-4">
      <button
        type="button"
        className={`flex items-center gap-1 px-4 py-2 rounded-l-lg border border-gray-300 text-sm font-medium transition
          ${
            !showChart
              ? "bg-green-100 text-green-700 border-green-400 shadow"
              : "bg-white text-gray-700"
          }
          hover:bg-green-50`}
        onClick={() => setShowChart(false)}
      >
        <HiOutlineTable className="text-lg" />
        Table
      </button>
      <button
        type="button"
        className={`flex items-center gap-1 px-4 py-2 rounded-r-lg border border-gray-300 text-sm font-medium transition
          ${
            showChart
              ? "bg-blue-100 text-blue-700 border-blue-400 shadow"
              : "bg-white text-gray-700"
          }
          hover:bg-blue-50`}
        onClick={() => setShowChart(true)}
      >
        <HiOutlineChartBar className="text-lg" />
        Chart
      </button>
    </div>
  );

  // Render chart function
  const renderChart = () => {
    // Build a date-like sequence for bucketing when a row or column is a date
    let baseData = pivotData.chartData.slice(0, 500);
    if (pivotPeriod !== 'None') {
      const parse = (s) => {
        const d = new Date(s);
        return isNaN(d.getTime()) ? null : d;
      };
      // Try to infer a date from rowKey or colKey
      baseData = baseData.map(r => {
        const d = parse(r.rowKey) || parse(r.colKey);
        return { ...r, __date: d };
      }).filter(r => r.__date);

      const keyFor = (d) => {
        if (pivotPeriod === 'Weekly') {
          const dt = new Date(d);
          const day = dt.getDay();
          const diff = dt.getDate() - day + (day === 0 ? -6 : 1);
          dt.setDate(diff);
          return `Week of ${dt.toISOString().slice(0,10)}`;
        }
        if (pivotPeriod === 'Monthly') {
          const yr = d.getFullYear();
          const mo = String(d.getMonth()+1).padStart(2,'0');
          return `${yr}-${mo}`;
        }
        // Daily
        return d.toISOString().slice(0,10);
      };

      const grouped = {};
      baseData.forEach(row => {
        const key = keyFor(row.__date);
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(row);
      });

      const labels = Object.keys(grouped);
      const first = pivotData.chartData[0] || {};
      const valueKeys = Object.keys(first).filter(k => k !== 'name' && k !== 'value' && k !== 'rowKey' && k !== 'colKey');
      const agg = (arr, key) => arr.reduce((sum, r) => sum + (Number(r[key]) || 0), 0);
      baseData = labels.map(label => {
        const rows = grouped[label];
        const obj = { name: label };
        valueKeys.forEach(k => obj[k] = agg(rows, k));
        return obj;
      });
    }

    const chartData = baseData;
    const colors = [
      "#63b3ed",
      "#68d391",
      "#f6ad55",
      "#fc8181",
      "#b794f6",
      "#4fd1c7",
    ];

    switch (config.renderer) {
      case "linechart":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={10}
                tick={{ fill: "#a0aec0" }}
              />
              <YAxis tick={{ fill: "#a0aec0" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#2d3748",
                  border: "1px solid #4a5568",
                  borderRadius: "4px",
                  color: "#e2e8f0",
                }}
              />
              <Legend />
              {config.vals.map((val, idx) => (
                <Line
                  key={val}
                  type="monotone"
                  dataKey={val}
                  stroke={colors[idx % colors.length]}
                  strokeWidth={2}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case "heatmap":
        return (
          <div className="overflow-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-200 px-3 py-2 text-left text-gray-700 text-sm">
                    Label
                  </th>
                  {config.vals.map((val) => (
                    <th
                      key={val}
                      className="border border-gray-200 px-3 py-2 text-left text-gray-700 text-sm"
                    >
                      {val}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chartData.map((row, idx) => (
                  <tr key={idx}>
                    <td className="border border-gray-200 px-3 py-2 text-gray-700 text-sm">
                      {row.name}
                    </td>
                    {config.vals.map((val, vIdx) => {
                      const value = Number(row[val]);
                      const max = Math.max(
                        ...chartData.map((r) => Number(r[val]) || 0)
                      );
                      const min = Math.min(
                        ...chartData.map((r) => Number(r[val]) || 0)
                      );
                      const percent =
                        max !== min ? (value - min) / (max - min) : 0.5;
                      const bg = `rgba(99,179,237,${0.2 + percent * 0.6})`;
                      return (
                        <td
                          key={val}
                          className="border border-gray-200 px-3 py-2 text-right text-gray-700 text-sm"
                          style={{ background: bg }}
                        >
                          {typeof value === "number" && !isNaN(value)
                            ? value
                            : row[val]}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "barchart":
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={10}
                tick={{ fill: "#a0aec0" }}
              />
              <YAxis tick={{ fill: "#a0aec0" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#2d3748",
                  border: "1px solid #4a5568",
                  borderRadius: "4px",
                  color: "#e2e8f0",
                }}
              />
              <Legend />
              {config.vals.map((val, idx) => (
                <Bar
                  key={val}
                  dataKey={val}
                  fill={colors[idx % colors.length]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );
      case "table":
        return (
          <div className="overflow-auto h-full">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-200 px-3 py-2 text-left text-gray-700 text-sm">
                    Name
                  </th>
                  {config.vals.map((val) => (
                    <th
                      key={val}
                      className="border border-gray-200 px-3 py-2 text-left text-gray-700 text-sm"
                    >
                      {val}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chartData.map((row, idx) => (
                  <tr
                    key={idx}
                    className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}
                  >
                    <td className="border border-gray-200 px-3 py-2 text-gray-700 text-sm">
                      {row.name}
                    </td>
                    {config.vals.map((val) => (
                      <td
                        key={val}
                        className="border border-gray-200 px-3 py-2 text-right text-gray-700 text-sm"
                      >
                        {typeof row[val] === "number"
                          ? row[val].toLocaleString()
                          : row[val]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      default:
        return (
          <div className="text-gray-400 text-center py-8">
            Select a visualization type to display the data
          </div>
        );
    }
  };

  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 border border-gray-300 rounded-lg shadow-sm">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">No Data Available</h2>
          <p className="text-gray-400">
            Please select a table from the sidebar to populate the pivot table.
          </p>
        </div>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div
        className="w-full h-full bg-[#fafbfc] text-gray-700 overflow-hidden rounded-lg shadow border border-gray-200"
        style={{ pointerEvents: "auto" }}
      >
        <div className="h-full flex flex-col p-6">
          <h1 className="text-xl font-semibold text-gray-800 mb-4 text-left tracking-tight">
            Pivot Table
          </h1>

          {/* Field Type Legend */}
          <div className="mb-4 p-3 bg-white border border-gray-200 rounded-lg shadow-sm flex flex-wrap items-center gap-4">
            <div className="text-xs text-gray-500 font-semibold">
              Field Types:
            </div>
            <div className="flex flex-wrap gap-3 text-xs">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-blue-200 border border-blue-400 rounded"></div>
                <span className="text-gray-700">Numeric</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-200 border border-green-400 rounded"></div>
                <span className="text-gray-700">Categorical</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-purple-200 border border-purple-400 rounded"></div>
                <span className="text-gray-700">Date</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-gray-200 border border-gray-400 rounded"></div>
                <span className="text-gray-700">Text</span>
              </div>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
            {/* Left Panel */}
            <div className="lg:col-span-3 space-y-4 overflow-y-auto">
              {/* Visualization Selector */}
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-semibold">
                  Visualization
                </label>
                <select
                  value={config.renderer}
                  onChange={(e) =>
                    setConfig({ ...config, renderer: e.target.value })
                  }
                  className="w-full bg-white border border-gray-200 text-gray-700 text-sm rounded-lg px-3 py-2 cursor-pointer hover:bg-gray-50 transition"
                >
                  {renderers.map((renderer) => (
                    <option key={renderer} value={renderer}>
                      {renderer.charAt(0).toUpperCase() + renderer.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Aggregator Selector */}
              <div>
                <label className="block text-xs text-gray-500 mb-1 font-semibold">
                  Aggregation
                </label>
                <select
                  value={config.aggregator}
                  onChange={(e) =>
                    setConfig({ ...config, aggregator: e.target.value })
                  }
                  className="w-full bg-white border border-gray-200 text-gray-700 text-sm rounded-lg px-3 py-2 cursor-pointer hover:bg-gray-50 transition"
                >
                  {aggregators.map((agg) => (
                    <option key={agg} value={agg}>
                      {agg.charAt(0).toUpperCase() + agg.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Values */}
              <FieldBox
                title="Values"
                fields={config.vals}
                target="vals"
                className="bg-white"
                onRemove={removeField}
              />

              {/* Rows */}
              <FieldBox
                title="Rows"
                fields={config.rows}
                target="rows"
                className="bg-white"
                onRemove={removeField}
              />

              {/* Unused Fields */}
              <FieldBox
                title="Available Fields"
                fields={config.unusedFields}
                target="unusedFields"
                className="bg-white"
                onRemove={removeField}
              />
            </div>

            {/* Right Panel */}
            <div className="lg:col-span-9 overflow-hidden">
              {/* Filter Bar */}
              <div className="flex gap-2 mb-4 flex-wrap">
                {analyzeFields.categorical
                  .concat(analyzeFields.text.slice(0, 2))
                  .map((field) => (
                    <FilterDropdown key={field} field={field} />
                  ))}
              </div>

              {/* Columns */}
              <div className="mb-4">
                <FieldBox
                  title="Columns"
                  fields={config.cols}
                  target="cols"
                  className="bg-white"
                  onRemove={removeField}
                />
              </div>

              {/* Chart/Toggle Section */}
              <div className="mb-4">
                {/* Table/Chart Toggle */}
                <ShowModeToggle
                  showChart={config.showChart}
                  setShowChart={(showChart) =>
                    setConfig({ ...config, showChart })
                  }
                />

                {/* Chart or Table */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 h-96 overflow-hidden">
                  {/* Pivot Table */}
                  {!config.showChart && (
                    <div
                      className="bg-white rounded-lg shadow-md p-4 border border-gray-200 relative transition-shadow xl:col-span-12"
                      style={{
                        boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
                        borderRadius: "8px",
                        height: "calc(100vh - 300px)", // Adjust the height dynamically
                        minHeight: "400px",
                      }}
                    >
                      <h3 className="text-lg font-medium mb-4 text-gray-700">
                        Pivot Table
                      </h3>
                      {pivotData.table.length > 0 ? (
                        <div
                          className="overflow-auto"
                          style={{ height: "calc(100% - 60px)" }}
                        >
                          <table className="min-w-full border-collapse table-fixed">
                            <thead className="sticky top-0 bg-gray-100 z-10">
                              <tr>
                                {config.rows.length > 0 && (
                                  <th className="border border-gray-200 px-3 py-2 text-left text-gray-700 text-sm">
                                    Rows
                                  </th>
                                )}
                                {config.cols.length > 0 && (
                                  <th className="border border-gray-200 px-3 py-2 text-left text-gray-700 text-sm">
                                    Columns
                                  </th>
                                )}
                                {config.vals.map((val) => (
                                  <th
                                    key={val}
                                    className="border border-gray-200 px-3 py-2 text-left text-gray-700 text-sm"
                                  >
                                    {config.aggregator} of {val}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {(config?.pivotLimits?.visibleRows && config.pivotLimits.visibleRows > 0
                                ? pivotData.table.slice(0, config.pivotLimits.visibleRows)
                                : pivotData.table.slice(0, 100)
                              ).map((row, idx) => (
                                <tr
                                  key={idx}
                                  className={
                                    idx % 2 === 0 ? "bg-white" : "bg-gray-50"
                                  }
                                >
                                  {config.rows.length > 0 && (
                                    <td className="border border-gray-200 px-3 py-2 text-gray-700 text-sm whitespace-nowrap">
                                      {row.rowKey}
                                    </td>
                                  )}
                                  {config.cols.length > 0 && (
                                    <td className="border border-gray-200 px-3 py-2 text-gray-700 text-sm whitespace-nowrap">
                                      {config?.pivotLimits?.visibleCols && config.pivotLimits.visibleCols > 0
                                        ? String(row.colKey).split(',').slice(0, config.pivotLimits.visibleCols).join(',')
                                        : row.colKey}
                                    </td>
                                  )}
                                  {config.vals.map((val) => (
                                    <td
                                      key={val}
                                      className="border border-gray-200 px-3 py-2 text-right text-gray-700 text-sm"
                                    >
                                      {typeof row[val] === "number"
                                        ? row[val].toLocaleString()
                                        : row[val]}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {pivotData.table.length > 100 && (
                            <div className="mt-2 text-sm text-gray-400 p-2">
                              Showing first 100 of {pivotData.table.length} rows
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-gray-400 text-center py-8">
                          Drag fields to rows, columns, or values to generate
                          pivot table
                        </div>
                      )}
                    </div>
                  )}

                  {/* Chart */}
                  {config.showChart && (
                    <div
                      className="bg-white rounded-lg shadow-md p-6 overflow-visible border border-gray-200 relative transition-shadow xl:col-span-12 h-[350px]"
                      style={{
                        // Also apply at this wrapper level so it isn't clipped by inner nodes
                        filter: customizations?.shadow?.enabled
                          ? `drop-shadow(0 ${customizations.shadow.offset || 4}px ${customizations.shadow.blur || 16}px ${customizations.shadow.color || 'rgba(0,0,0,0.25)'})`
                          : 'none',
                        borderRadius: "8px",
                      }}
                    >
                      {/* Header Section */}
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-800">
                          Chart Visualization
                        </h3>
                        <div className="flex items-center gap-2">
                          <select
                            value={pivotPeriod}
                            onChange={(e) => setPivotPeriod(e.target.value)}
                            className="appearance-none bg-white border border-gray-200 rounded-md py-1 pl-3 pr-8 text-sm"
                          >
                            <option value="None">Daily</option>
                            <option value="Weekly">Weekly</option>
                            <option value="Monthly">Monthly</option>
                          </select>
                        </div>
                      </div>

                      {/* Chart Container */}
                      {pivotData.chartData.length > 0 ? (
                        <div className="w-full h-[350px] bg-gray-50 rounded-lg p-4">
                          <ResponsiveContainer width="100%" height="100%">
                            {renderChart()}
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <div className="text-gray-400 text-center py-8 h-96 flex items-center justify-center">
                          Configure pivot table to see chart visualization
                        </div>
                      )}

                      {/* Footer Section */}
                      <div className="mt-4 text-sm text-gray-500">
                        <p>
                          Tip: Use the dropdowns on the left to customize the
                          chart type and aggregation method.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DndProvider>
  );
};

export default CanvasPivotTable;
