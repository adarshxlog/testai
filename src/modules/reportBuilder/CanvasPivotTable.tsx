import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area, ScatterChart, Scatter, Cell, PieChart, Pie } from 'recharts';
import _ from 'lodash';

const CanvasPivotTable = ({ data, onUpdate, elementId }) => {
  // Field analysis for automatic detection
  const analyzeFields = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      return { numeric: [], categorical: [], date: [], text: [] };
    }

    const fields = Object.keys(data[0]);
    const analysis = { numeric: [], categorical: [], date: [], text: [] };

    fields.forEach(field => {
      const values = data.map(item => item[field]).filter(v => v != null);
      if (values.length === 0) return;

      const uniqueValues = [...new Set(values)];
      const uniqueRatio = uniqueValues.length / values.length;

      // Check if numeric
      const numericValues = values.filter(v => !isNaN(Number(v)) && v !== '');
      if (numericValues.length > values.length * 0.8) {
        analysis.numeric.push(field);
        return;
      }

      // Check if date
      const dateValues = values.filter(v => {
        const date = new Date(v);
        return !isNaN(date.getTime()) && v.toString().match(/\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}/);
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
        aggregator: 'Sum',
        renderer: 'Grouped Column Chart',
        unusedFields: [],
        showChart: true,
        filters: {}
      };
    }

    const { numeric, categorical } = analyzeFields;
    const availableFields = Object.keys(data[0]);
    
    return {
      rows: categorical.slice(0, 1),
      cols: categorical.slice(1, 2),
      vals: numeric.slice(0, 1),
      aggregator: 'Sum',
      renderer: 'Grouped Column Chart',
      unusedFields: availableFields.filter(field => 
        !categorical.slice(0, 1).includes(field) && 
        !categorical.slice(1, 2).includes(field) && 
        !numeric.slice(0, 1).includes(field)
      ),
      showChart: true,
      filters: {}
    };
  }, [data, analyzeFields]);

  const [config, setConfig] = useState(getInitialConfig);

  // Update config when data changes
  useEffect(() => {
    setConfig(getInitialConfig);
  }, [getInitialConfig]);

  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null);

  const availableFields = data && Array.isArray(data) && data.length > 0 ? Object.keys(data[0]) : [];
  const aggregators = ['Sum', 'Average', 'Count', 'Min', 'Max', 'Median', 'StdDev'];
  const renderers = [
    'Table',
    'Grouped Column Chart',
    'Stacked Bar Chart',
    'Line Chart',
    'Area Chart',
    'Scatter Chart',
    'Pie Chart'
  ];

  // Drag and drop handlers
  const handleDragStart = (e, field, source) => {
    setDraggedItem({ field, source });
    e.dataTransfer.effectAllowed = 'move';
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    setDraggedItem(null);
    setDragOverTarget(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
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
    setDragOverTarget(null);
    
    if (!draggedItem) return;

    const { field, source } = draggedItem;
    
    if (source === target) return;
    
    const newConfig = { ...config };
    
    // Remove field from source
    if (Array.isArray(newConfig[source])) {
      newConfig[source] = newConfig[source].filter(f => f !== field);
    }

    // Add field to target
    if (Array.isArray(newConfig[target])) {
      if (!newConfig[target].includes(field)) {
        newConfig[target] = [...newConfig[target], field];
      }
    }

    // Update unused fields
    const usedFields = [
      ...newConfig.rows,
      ...newConfig.cols,
      ...newConfig.vals
    ];
    newConfig.unusedFields = availableFields.filter(f => !usedFields.includes(f));

    setConfig(newConfig);
    setDraggedItem(null);
    
    // Update parent with new config
    if (onUpdate) {
      onUpdate(elementId, { pivotConfig: newConfig });
    }
  };

  const removeField = (field, source) => {
    const newConfig = { ...config };
    newConfig[source] = newConfig[source].filter(f => f !== field);
    if (!newConfig.unusedFields.includes(field)) {
      newConfig.unusedFields = [...newConfig.unusedFields, field];
    }
    setConfig(newConfig);
    if (onUpdate) {
      onUpdate(elementId, { pivotConfig: newConfig });
    }
  };

  // Enhanced pivot data calculation
  const pivotData = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0 || (!config.rows.length && !config.cols.length)) {
      return { table: [], chartData: [], summary: {} };
    }

    // Apply filters
    let filteredData = data;
    Object.entries(config.filters).forEach(([field, filterValue]) => {
      if (filterValue && filterValue !== 'All') {
        filteredData = filteredData.filter(item => item[field] === filterValue);
      }
    });

    const grouped = _.groupBy(filteredData, (item) => {
      const rowKey = config.rows.map(r => item[r] || 'N/A').join(' - ');
      const colKey = config.cols.map(c => item[c] || 'N/A').join(' - ');
      return `${rowKey}|${colKey}`;
    });

    const aggregateValue = (values, field, aggregator) => {
      const nums = values.map(v => Number(v[field])).filter(n => !isNaN(n));
      if (nums.length === 0) return 0;
      
      switch (aggregator) {
        case 'Sum': return _.sum(nums);
        case 'Average': return _.mean(nums);
        case 'Count': return values.length;
        case 'Min': return _.min(nums);
        case 'Max': return _.max(nums);
        case 'Median': return nums.sort((a, b) => a - b)[Math.floor(nums.length / 2)];
        case 'StdDev': 
          const mean = _.mean(nums);
          return Math.sqrt(_.mean(nums.map(n => Math.pow(n - mean, 2))));
        default: return _.sum(nums);
      }
    };

    const pivotTable = [];
    const chartData = [];
    let summary = {};

    Object.entries(grouped).forEach(([key, values]) => {
      const [rowKey, colKey] = key.split('|');
      const aggregatedValues = {};
      
      config.vals.forEach(val => {
        const aggValue = aggregateValue(values, val, config.aggregator);
        aggregatedValues[val] = aggValue;
        
        // Update summary
        if (!summary[val]) summary[val] = { total: 0, count: 0, min: Infinity, max: -Infinity };
        summary[val].total += aggValue;
        summary[val].count += 1;
        summary[val].min = Math.min(summary[val].min, aggValue);
        summary[val].max = Math.max(summary[val].max, aggValue);
      });

      pivotTable.push({
        rowKey: rowKey || 'Total',
        colKey: colKey || 'Total',
        ...aggregatedValues,
        recordCount: values.length
      });

      // Prepare chart data
      const chartLabel = config.rows.length && config.cols.length 
        ? `${rowKey} - ${colKey}` 
        : rowKey || colKey || 'Total';
      
      chartData.push({
        name: chartLabel,
        ...aggregatedValues,
        value: config.vals.length > 0 ? aggregatedValues[config.vals[0]] : 0
      });
    });

    return { table: pivotTable, chartData, summary };
  }, [data, config]);

  const getUniqueValues = (field) => {
    if (!data || !Array.isArray(data) || data.length === 0) return [];
    return [...new Set(data.map(item => item[field]))].sort();
  };

  const getFieldType = (field) => {
    if (analyzeFields.numeric.includes(field)) return 'numeric';
    if (analyzeFields.categorical.includes(field)) return 'categorical';
    if (analyzeFields.date.includes(field)) return 'date';
    return 'text';
  };

  const FieldBox = ({ title, fields, target, className = "" }) => (
    <div 
      className={`border border-gray-600 rounded p-2 min-h-[60px] transition-colors ${className} ${
        dragOverTarget === target ? 'border-blue-400 bg-gray-700' : ''
      }`}
      onDragOver={handleDragOver}
      onDragEnter={(e) => handleDragEnter(e, target)}
      onDragLeave={handleDragLeave}
      onDrop={(e) => handleDrop(e, target)}
    >
      {title && <div className="text-xs text-gray-400 mb-1 font-medium">{title}</div>}
      <div className="flex flex-wrap gap-1">
        {fields.map((field) => {
          const fieldType = getFieldType(field);
          const typeColor = {
            numeric: 'bg-blue-600 hover:bg-blue-500',
            categorical: 'bg-green-600 hover:bg-green-500',
            date: 'bg-purple-600 hover:bg-purple-500',
            text: 'bg-gray-600 hover:bg-gray-500'
          };
          
          return (
            <span
              key={field}
              draggable
              onDragStart={(e) => handleDragStart(e, field, target)}
              onDragEnd={handleDragEnd}
              className={`inline-flex items-center gap-1 px-2 py-1 ${typeColor[fieldType]} text-white rounded text-xs cursor-move transition-colors`}
              title={`${field} (${fieldType})`}
            >
              {field}
              <button
                onClick={() => removeField(field, target)}
                className="ml-1 text-gray-200 hover:text-white font-bold text-xs"
              >
                ×
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );

  const FilterDropdown = ({ field }) => (
    <div className="relative">
      <select 
        value={config.filters[field] || 'All'}
        onChange={(e) => setConfig({
          ...config,
          filters: { ...config.filters, [field]: e.target.value }
        })}
        className="bg-gray-700 border border-gray-600 text-gray-200 text-sm rounded px-2 py-1 pr-6 appearance-none cursor-pointer hover:bg-gray-600"
      >
        <option value="All">All {field}</option>
        {getUniqueValues(field).map(value => (
          <option key={value} value={value}>{value}</option>
        ))}
      </select>
      <div className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs">▼</div>
    </div>
  );

  const renderChart = () => {
    const chartData = pivotData.chartData.slice(0, 20);
    const colors = ['#63b3ed', '#68d391', '#f6ad55', '#fc8181', '#b794f6', '#4fd1c7'];

    switch (config.renderer) {
      case 'Line Chart':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} fontSize={10} tick={{ fill: '#a0aec0' }} />
              <YAxis tick={{ fill: '#a0aec0' }} />
              <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '4px', color: '#e2e8f0' }} />
              <Legend />
              {config.vals.map((val, idx) => (
                <Line key={val} type="monotone" dataKey={val} stroke={colors[idx % colors.length]} strokeWidth={2} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'Area Chart':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} fontSize={10} tick={{ fill: '#a0aec0' }} />
              <YAxis tick={{ fill: '#a0aec0' }} />
              <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '4px', color: '#e2e8f0' }} />
              <Legend />
              {config.vals.map((val, idx) => (
                <Area key={val} type="monotone" dataKey={val} stackId="1" stroke={colors[idx % colors.length]} fill={colors[idx % colors.length]} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'Scatter Chart':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis dataKey="name" tick={{ fill: '#a0aec0' }} />
              <YAxis tick={{ fill: '#a0aec0' }} />
              <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '4px', color: '#e2e8f0' }} />
              <Legend />
              <Scatter dataKey="value" fill="#63b3ed" />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case 'Pie Chart':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData.slice(0, 8)}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={120}
                fill="#63b3ed"
                label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {chartData.slice(0, 8).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '4px', color: '#e2e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'Stacked Bar Chart':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} fontSize={10} tick={{ fill: '#a0aec0' }} />
              <YAxis tick={{ fill: '#a0aec0' }} />
              <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '4px', color: '#e2e8f0' }} />
              <Legend />
              {config.vals.map((val, idx) => (
                <Bar key={val} dataKey={val} stackId="a" fill={colors[idx % colors.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      default: // Grouped Column Chart
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} fontSize={10} tick={{ fill: '#a0aec0' }} />
              <YAxis tick={{ fill: '#a0aec0' }} />
              <Tooltip contentStyle={{ backgroundColor: '#2d3748', border: '1px solid #4a5568', borderRadius: '4px', color: '#e2e8f0' }} />
              <Legend />
              {config.vals.map((val, idx) => (
                <Bar key={val} dataKey={val} fill={colors[idx % colors.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );
    }
  };

  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-900 text-gray-200">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">No Data Available</h2>
          <p className="text-gray-400">Please select a table from the sidebar to populate the pivot table.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gray-50 text-gray-400 overflow-hidden">
      <div className="h-full flex flex-col p-4">
        <h1 className="text-2xl font-light text-gray-700 mb-4 text-center">Pivot Table Analysis</h1>
        
        {/* Field Type Legend */}
        <div className="mb-4 p-3 bg-gray-800 border border-gray-700 rounded">
          <div className="text-sm text-gray-700 mb-2">Field Types:</div>
          <div className="flex flex-wrap gap-3 text-xs">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-blue-600 rounded"></div>
              <span>Numeric ({analyzeFields.numeric.length})</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-600 rounded"></div>
              <span>Categorical ({analyzeFields.categorical.length})</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-purple-600 rounded"></div>
              <span>Date ({analyzeFields.date.length})</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-gray-600 rounded"></div>
              <span>Text ({analyzeFields.text.length})</span>
            </div>
          </div>
        </div>
        
        <div className="flex-1 grid grid-cols-12 gap-4 overflow-hidden">
          {/* Left Panel */}
          <div className="col-span-3 space-y-4 overflow-y-auto">
            {/* Renderer */}
            <div>
              <label className="block text-sm text-gray-700 mb-1">Visualization</label>
              <select
                value={config.renderer}
                onChange={(e) => setConfig({ ...config, renderer: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 text-gray-200 text-sm rounded px-3 py-2 cursor-pointer hover:bg-gray-600"
              >
                {renderers.map(renderer => (
                  <option key={renderer} value={renderer}>{renderer}</option>
                ))}
              </select>
            </div>

            {/* Aggregator */}
            <div>
              <label className="block text-sm text-gray-700 mb-1">Aggregation</label>
              <select
                value={config.aggregator}
                onChange={(e) => setConfig({ ...config, aggregator: e.target.value })}
                className="w-full bg-gray-700 border border-gray-600 text-gray-200 text-sm rounded px-3 py-2 cursor-pointer hover:bg-gray-600"
              >
                {aggregators.map(agg => (
                  <option key={agg} value={agg}>{agg}</option>
                ))}
              </select>
            </div>

            {/* Values */}
            <FieldBox title="Values (Numeric Fields)" fields={config.vals} target="vals" className="bg-gray-800" />

            {/* Rows */}
            <FieldBox title="Rows (Group By)" fields={config.rows} target="rows" className="bg-gray-800" />

            {/* Unused Fields */}
            <FieldBox title="Available Fields" fields={config.unusedFields} target="unusedFields" className="bg-gray-800" />

            {/* Show Chart Toggle */}
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={config.showChart}
                onChange={(e) => setConfig({ ...config, showChart: e.target.checked })}
                className="rounded bg-gray-700 border-gray-600 text-blue-600 focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-gray-600">Show Chart</span>
            </label>
          </div>

          {/* Right Panel */}
          <div className="col-span-9 overflow-hidden">
            {/* Filter Bar */}
            <div className="flex gap-2 mb-4 flex-wrap">
              {analyzeFields.categorical.concat(analyzeFields.text.slice(0, 2)).map(field => (
                <FilterDropdown key={field} field={field} />
              ))}
            </div>

            {/* Columns */}
            <div className="mb-4">
              <FieldBox title="Columns (Cross-tab)" fields={config.cols} target="cols" className="bg-gray-800" />
            </div>

            {/* Results */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 h-96 overflow-hidden">
              {/* Pivot Table */}
              <div className="bg-gray-800 border border-gray-700 rounded p-4 overflow-hidden">
                <h3 className="text-lg font-medium mb-4 text-gray-600">Pivot Table</h3>
                
                {pivotData.table.length > 0 ? (
                  <div className="overflow-auto h-full">
                    <table className="min-w-full border-collapse">
                      <thead>
                        <tr className="bg-gray-700">
                          {config.rows.length > 0 && <th className="border border-gray-600 px-3 py-2 text-left text-gray-300 text-sm">Rows</th>}
                          {config.cols.length > 0 && <th className="border border-gray-600 px-3 py-2 text-left text-gray-300 text-sm">Columns</th>}
                          {config.vals.map(val => (
                            <th key={val} className="border border-gray-600 px-3 py-2 text-left text-gray-300 text-sm">
                              {config.aggregator} of {val}
                            </th>
                          ))}
                          <th className="border border-gray-600 px-3 py-2 text-left text-gray-300 text-sm">Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pivotData.table.slice(0, 20).map((row, idx) => (
                          <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-800' : 'bg-gray-750'}>
                            {config.rows.length > 0 && (
                              <td className="border border-gray-600 px-3 py-2 text-gray-300 text-sm">{row.rowKey}</td>
                            )}
                            {config.cols.length > 0 && (
                              <td className="border border-gray-600 px-3 py-2 text-gray-300 text-sm">{row.colKey}</td>
                            )}
                            {config.vals.map(val => (
                              <td key={val} className="border border-gray-600 px-3 py-2 text-right text-gray-300 text-sm">
                                {typeof row[val] === 'number' ? row[val].toLocaleString() : row[val]}
                              </td>
                            ))}
                            <td className="border border-gray-600 px-3 py-2 text-right text-gray-300 text-sm">
                              {row.recordCount}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    
                    {pivotData.table.length > 20 && (
                      <div className="mt-2 text-sm text-gray-600">
                        Showing first 20 of {pivotData.table.length} rows
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-gray-600 text-center py-8">
                    Drag fields to rows, columns, or values to generate pivot table
                  </div>
                )}
              </div>

              {/* Chart */}
              {config.showChart && (
                <div className="bg-gray-800 border border-gray-700 rounded p-4 overflow-hidden">
                  <h3 className="text-lg font-medium mb-4 text-gray-300">Chart Visualization</h3>
                  
                  {pivotData.chartData.length > 0 ? (
                    renderChart()
                  ) : (
                    <div className="text-gray-500 text-center py-8 h-96 flex items-center justify-center">
                      Configure pivot table to see chart visualization
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CanvasPivotTable;