// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useDrop, DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

const QuickChartDropZoneComponent = ({ onDataSelect, chartType, axisInfo }) => {
  const [xAxis, setXAxis] = useState([]);
  const [yAxis, setYAxis] = useState([]);
  const [droppedData, setDroppedData] = useState(null);
  const [showAggregationModal, setShowAggregationModal] = useState(false);
  const [currentAxisConfig, setCurrentAxisConfig] = useState(null);
  const [orderBy, setOrderBy] = useState({ column: '', direction: 'asc' });
  const [stackBy, setStackBy] = useState([]);
  
  // Add these state variables for the modal
  const [tempGrouping, setTempGrouping] = useState('none');
  const [tempAggregation, setTempAggregation] = useState('');

  useEffect(() => {
    if (axisInfo) {
      setXAxis(axisInfo.xAxis || []);
      setYAxis(axisInfo.yAxis || []);
    }
  }, [axisInfo]);

  const isPieChart = ['pie', 'halfPie', 'hollowPie'].includes(chartType);

  // Analyze column data type and characteristics
  const analyzeColumn = useCallback((columnData, columnPath) => {
    if (!columnData || columnData.length === 0) {
      return { type: 'unknown', uniqueRatio: 0, uniqueCount: 0, dataType: 'unknown' };
    }

    const column = columnPath.split('.').pop();
    const values = columnData.map(item => item[column]).filter(v => v !== null && v !== undefined);
    const uniqueValues = [...new Set(values)];
    const uniqueRatio = uniqueValues.length / values.length;

    // Check if numeric
    const numericValues = values.filter(v => !isNaN(Number(v)) && v !== '');
    const isNumeric = numericValues.length > values.length * 0.8;

    // Check if date
    const dateValues = values.filter(v => {
      const date = new Date(v);
      return !isNaN(date.getTime()) && v.toString().match(/\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}/);
    });
    const isDate = dateValues.length > values.length * 0.5;

    // Determine data type
    let dataType = 'categorical';
    if (isDate) dataType = 'date';
    else if (isNumeric && uniqueRatio > 0.5) dataType = 'continuous';
    else if (isNumeric && uniqueRatio <= 0.5) dataType = 'discrete_numeric';

    return {
      type: dataType,
      uniqueRatio,
      uniqueCount: uniqueValues.length,
      dataType: isDate ? 'date' : (isNumeric ? 'numeric' : 'categorical'),
      sampleValues: uniqueValues.slice(0, 5)
    };
  }, []);

  // Generate grouping options based on column type - only for X-axis
  const getGroupingOptions = useCallback((columnAnalysis, columnPath) => {
    const baseOptions = [
      { value: 'none', label: 'No Grouping (Show All Values)', description: 'Display all individual values' }
    ];

    switch (columnAnalysis.type) {
      case 'date':
        return [
          ...baseOptions,
          { value: 'day', label: 'Group by Day', description: 'Group data by individual days' },
          { value: 'week', label: 'Group by Week (Sat-Sun)', description: 'Group data by weekly periods' },
          { value: 'month', label: 'Group by Month', description: 'Group data by months' },
          { value: 'quarter', label: 'Group by Quarter', description: 'Group data by quarters' },
          { value: 'year', label: 'Group by Year', description: 'Group data by years' }
        ];

      case 'categorical':
        return [
          ...baseOptions,
          { value: 'group', label: 'Group by Category', description: `Group by unique ${columnPath.split('.').pop()} values` }
        ];

      case 'discrete_numeric':
      case 'continuous':
        { const options = [...baseOptions];
        if (columnAnalysis.uniqueCount <= 50) {
          options.push({ 
            value: 'group', 
            label: 'Group by Value', 
            description: `Group by unique values (${columnAnalysis.uniqueCount} unique values)` 
          });
        }
        if (columnAnalysis.type === 'continuous') {
          options.push(
            { value: 'range_5', label: 'Group into 5 Ranges', description: 'Create 5 equal ranges' },
            { value: 'range_10', label: 'Group into 10 Ranges', description: 'Create 10 equal ranges' }
          );
        }
        return options; }

      default:
        return baseOptions;
    }
  }, []);

  // Generate aggregation options - for Y-axis only
  const getAggregationOptions = useCallback((columnAnalysis) => {
    if (columnAnalysis?.dataType === 'numeric') {
      return [
        { value: 'sum', label: 'SUM', description: 'Sum of all values' },
        { value: 'avg', label: 'AVERAGE', description: 'Average of all values' },
        { value: 'count', label: 'COUNT', description: 'Count of records' },
        { value: 'min', label: 'MIN', description: 'Minimum value' },
        { value: 'max', label: 'MAX', description: 'Maximum value' },
        { value: 'distinct', label: 'COUNT DISTINCT', description: 'Count of unique values' }
      ];
    } else {
      return [
        { value: 'count', label: 'COUNT', description: 'Count of records' },
        { value: 'distinct', label: 'COUNT DISTINCT', description: 'Count of unique values' }
      ];
    }
  }, []);

  const [{ isOverX }, dropX] = useDrop(() => ({
    accept: 'column',
    drop: (item) => {
      const analysis = analyzeColumn(item.data, item.columnPath);
      const newXAxis = [...xAxis];
      if (isPieChart && newXAxis.length >= 1) {
      return;
      }
     
      // REMOVED: if (!newXAxis.some(x => x.path === item.columnPath)) {
      // Now allows multiple columns to be dropped
      const axisConfig = {
        path: item.columnPath,
        columnName: item.columnName,
        data: item.data,
        analysis,
        grouping: analysis.type === 'categorical' ? 'group' : 'none',
        aggregation: null
      };
      
      newXAxis.push(axisConfig);
      
      setXAxis(newXAxis);
      setDroppedData(item.data);
      
      // Set the temporary state for the modal
      setTempGrouping(axisConfig.grouping);
      setTempAggregation(axisConfig.aggregation || '');
      
      // Show configuration modal for X-axis grouping
      setCurrentAxisConfig({ ...axisConfig, axis: 'x', index: newXAxis.length - 1 });
      setShowAggregationModal(true);
      // REMOVED: }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }), [xAxis, analyzeColumn]);

  const [{ isOverY }, dropY] = useDrop(() => ({
    accept: 'column',
    drop: (item) => {
      const analysis = analyzeColumn(item.data, item.columnPath);
      const newYAxis = [...yAxis];
      
      // REMOVED: if (!newYAxis.some(y => y.path === item.columnPath)) {
      // Now allows multiple columns to be dropped
      const axisConfig = {
        path: item.columnPath,
        columnName: item.columnName,
        data: item.data,
        analysis,
        grouping: 'none',
        aggregation: analysis.dataType === 'numeric' ? 'sum' : 'count'
      };

      if (isPieChart) {
      axisConfig.aggregation = analysis.dataType === 'numeric' ? 'sum' : 'count';
     }

      
      newYAxis.push(axisConfig);
      setYAxis(newYAxis);
      setDroppedData(item.data);
      
      // For Y-axis, only show modal for aggregation configuration
      // For numeric data, we can proceed with default aggregation
      // For non-numeric data, we might want to show options
      if (analysis.dataType !== 'numeric') {
        // Set the temporary state for the modal
        setTempGrouping(axisConfig.grouping);
        setTempAggregation(axisConfig.aggregation || '');
        
        setCurrentAxisConfig({ ...axisConfig, axis: 'y', index: newYAxis.length - 1 });
        setShowAggregationModal(true);
      }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }), [yAxis, analyzeColumn]);

  // Add after YAxisDisplay
  const [{ isOverStack }, dropStack] = useDrop(() => ({
    accept: 'column',
    drop: (item) => {
      if (!stackBy.some(s => s.path === item.columnPath)) {
        const analysis = analyzeColumn(item.data, item.columnPath);
        const axisConfig = {
          path: item.columnPath,
          columnName: item.columnName,
          data: item.data,
          analysis,
          grouping: 'none',
          aggregation: null
        };
        setStackBy([...stackBy, axisConfig]);
        setDroppedData(item.data);
      }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }), [stackBy, analyzeColumn]);

  const removeAxis = useCallback((axis, index) => {
    if (axis === 'x') {
      const newXAxis = [...xAxis];
      newXAxis.splice(index, 1);
      setXAxis(newXAxis);
    } else {
      const newYAxis = [...yAxis];
      newYAxis.splice(index, 1);
      setYAxis(newYAxis);
    }
  }, [xAxis, yAxis]);

  const removeStackBy = useCallback((index) => {
    const newStackBy = [...stackBy];
    newStackBy.splice(index, 1);
    setStackBy(newStackBy);
  }, [stackBy]);

  const handleConfigurationSave = useCallback((config) => {
    const { axis, index } = currentAxisConfig;
    
    if (axis === 'x') {
      const newXAxis = [...xAxis];
      newXAxis[index] = { ...newXAxis[index], ...config };
      setXAxis(newXAxis);
    } else {
      const newYAxis = [...yAxis];
      newYAxis[index] = { ...newYAxis[index], ...config };
      setYAxis(newYAxis);
    }
    
    closeAggregationModal();
  }, [currentAxisConfig, xAxis, yAxis]);

  const openConfigModal = useCallback((item, axis, index) => {
    setTempGrouping(isPieChart ? 'none' : (item.grouping || 'none'));
    setTempAggregation(item.aggregation || '');
    setCurrentAxisConfig({ ...item, axis, index });
    setShowAggregationModal(true);
  }, []);

  const closeAggregationModal = useCallback(() => {
    setShowAggregationModal(false);
    setCurrentAxisConfig(null);
    setTempGrouping('none');
    setTempAggregation('');
  }, []);

  const handleDisplayGraph = useCallback(() => {
    if (!droppedData) {
      console.error("No data available");
      return;
    }
    if (isPieChart && (!xAxis.length || !yAxis.length)) {
      console.error("Pie chart requires both X and Y axis");
      return;
    }
    if (!isPieChart && (!xAxis.length || !yAxis.length)) {
      console.error("Chart requires both X and Y axis");
      return;
    }

    // Check if X-axis has grouping and Y-axis is numeric - require aggregation
    const needsAggregation = xAxis.some(x => x.grouping !== 'none') && 
                           yAxis.some(y => y.analysis.dataType === 'numeric');
    
    if (needsAggregation && yAxis.some(y => !y.aggregation)) {
      alert('Please configure aggregation for numeric Y-axis columns when using grouping on X-axis.');
      return;
    }

    console.log("Sending data to chart:", {
      data: droppedData,
      dataLength: droppedData.length,
      sampleData: droppedData.slice(0, 3),
      xAxis: xAxis.map(x => ({ 
        path: x.path, 
        grouping: x.grouping,
        aggregation: x.aggregation,
        analysis: x.analysis,
        columnName: x.columnName
      })),
      yAxis: yAxis.map(y => ({ 
        path: y.path, 
        grouping: y.grouping,
        aggregation: y.aggregation,
        analysis: y.analysis,
        columnName: y.columnName
      })),
      stackBy,
      orderBy
    });

    onDataSelect(droppedData, { 
      xAxis: xAxis.map(x => ({ 
        path: x.path, 
        grouping: x.grouping,
        aggregation: x.aggregation,
        analysis: x.analysis,
        columnName: x.columnName // <-- add this
      })),
      yAxis: yAxis.map(y => ({ 
        path: y.path, 
        grouping: y.grouping,
        aggregation: y.aggregation,
        analysis: y.analysis,
        columnName: y.columnName // <-- add this
      })),
      stackBy,
      orderBy
    });
  }, [droppedData, isPieChart, xAxis, yAxis, orderBy, onDataSelect]);

  const XAxisDisplay = useMemo(() => (
    <div 
      ref={dropX}
      className={`p-4 border-2 border-dashed ${isOverX ? "border-blue-400 bg-blue-50" : "border-gray-300"} rounded-lg min-h-[120px]`}
    >
      <h3 className="font-medium text-gray-700 mb-2">{isPieChart ? 'Categories / Groups' : 'X-Axis (Categories/Groups)'}</h3>
      <div className="min-h-[80px] flex flex-wrap gap-2">
        {xAxis.map((item, index) => (
          <div key={`x-${index}-${item.path}`} className="bg-white border border-gray-300 rounded p-2 text-sm relative">
            <div className="flex items-center justify-between">
              <span className="font-medium">{item.columnName}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeAxis('x', index);
                }}
                className="ml-2 text-red-500 hover:text-red-700 font-bold cursor-pointer z-10"
                style={{ pointerEvents: 'auto' }}
              >
                ×
              </button>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {item.analysis.dataType}
              {item.grouping !== 'none' && ` • Group: ${item.grouping}`}
              {item.aggregation && ` • Agg: ${item.aggregation.toUpperCase()}`}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openConfigModal(item, 'x', index);
              }}
              className="text-xs text-blue-600 hover:text-blue-800 mt-1 cursor-pointer z-10"
              style={{ pointerEvents: 'auto' }}
            >
              Configure
            </button>
          </div>
        ))}
        {xAxis.length === 0 && (
          <div className="text-gray-400 text-sm flex items-center justify-center w-full h-full min-h-[60px] border-2 border-dashed border-gray-200 rounded">
            Drop columns here
          </div>
        )}
      </div>
    </div>
  ), [xAxis, isOverX, dropX, removeAxis, openConfigModal]);

  const YAxisDisplay = useMemo(() => (
    <div 
      ref={dropY}
      className={`p-4 border-2 border-dashed ${isOverY ? "border-green-400 bg-green-50" : "border-gray-300"} rounded-lg min-h-[120px]`}
    >
      <h3 className="font-medium text-gray-700 mb-2">{isPieChart ? 'Values / Measures' : 'Y-Axis (Values/Measures)'}</h3>
      <div className="min-h-[80px] flex flex-wrap gap-2">
        {yAxis.map((item, index) => (
          <div key={`y-${index}-${item.path}`} className="bg-white border border-gray-300 rounded p-2 text-sm relative">
            <div className="flex items-center justify-between">
              <span className="font-medium">{item.columnName}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeAxis('y', index);
                }}
                className="ml-2 text-red-500 hover:text-red-700 font-bold cursor-pointer z-10"
                style={{ pointerEvents: 'auto' }}
              >
                ×
              </button>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {item.analysis.dataType}
              {item.aggregation && ` • Agg: ${item.aggregation.toUpperCase()}`}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                openConfigModal(item, 'y', index);
              }}
              className="text-xs text-blue-600 hover:text-blue-800 mt-1 cursor-pointer z-10"
              style={{ pointerEvents: 'auto' }}
            >
              Configure
            </button>
          </div>
        ))}
        {yAxis.length === 0 && (
          <div className="text-gray-400 text-sm flex items-center justify-center w-full h-full min-h-[60px] border-2 border-dashed border-gray-200 rounded">
            Drop columns here
          </div>
        )}
      </div>
    </div>
  ), [yAxis, isOverY, dropY, removeAxis, openConfigModal]);

  // Stack By drop zone UI
  const StackByDisplay = useMemo(() => (
    <div
      ref={dropStack}
      className={`p-4 border-2 border-dashed ${isOverStack ? "border-purple-400 bg-purple-50" : "border-gray-300"} rounded-lg min-h-[80px] mt-4`}
    >
      <h3 className="font-medium text-gray-700 mb-2">Stack By (Series/Groups)</h3>
      <div className="min-h-[40px] flex flex-wrap gap-2">
        {stackBy.length === 0 && (
          <div className="text-gray-400 text-sm flex items-center justify-center w-full h-full min-h-[40px] border-2 border-dashed border-gray-200 rounded">
            Drop columns here to stack by their values
          </div>
        )}
        {stackBy.map((item, index) => (
          <div key={`stack-${index}-${item.path}`} className="bg-white border border-gray-300 rounded p-2 text-sm relative">
            <div className="flex items-center justify-between">
              <span className="font-medium">{item.columnName}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeStackBy(index);
                }}
                className="ml-2 text-red-500 hover:text-red-700 font-bold cursor-pointer z-10"
                style={{ pointerEvents: 'auto' }}
              >
                ×
              </button>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {item.analysis.dataType}
            </div>
          </div>
        ))}
      </div>
    </div>
  ), [stackBy, isOverStack, dropStack, removeStackBy]);

  return (
    <div className="p-6 bg-gray-50 rounded-lg h-full overflow-auto">
      <h2 className="text-xl font-semibold mb-4">Quick Chart Builder</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {XAxisDisplay}
        {YAxisDisplay}
      </div>

      {/* Only show Stack By for stackedColumn */}
      {chartType === 'stackedColumn' && StackByDisplay}

    {!isPieChart && (
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Order Results By
        </label>
        <div className="flex gap-2">
          <select
            value={orderBy.column}
            onChange={(e) => setOrderBy({ ...orderBy, column: e.target.value })}
            className="flex-1 p-2 border border-gray-300 rounded"
          >
            <option value="">No ordering</option>
            {[...xAxis, ...yAxis].map(item => (
              <option key={item.path} value={item.path}>
                {item.columnName}
              </option>
            ))}
          </select>
          <select
            value={orderBy.direction}
            onChange={(e) => setOrderBy({ ...orderBy, direction: e.target.value })}
            className="p-2 border border-gray-300 rounded"
            disabled={!orderBy.column}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>
      </div>
    )}
   <div className={isPieChart ? "mt-48" : "mt-4"}>
    <button
    onClick={handleDisplayGraph}
    disabled={!droppedData || !xAxis.length || !yAxis.length}
    className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors shadow-md"
     >
     Generate Chart
    </button>
   </div>
      {/* Modal rendered conditionally like ChartDropZone */}
      {showAggregationModal && currentAxisConfig && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              Configure {currentAxisConfig.axis.toUpperCase()}-Axis: {currentAxisConfig.columnName}
            </h3>
            
            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">
                Data Type: <span className="font-medium">{currentAxisConfig.analysis.dataType}</span>
                {currentAxisConfig.analysis.uniqueCount && (
                  <span> • {currentAxisConfig.analysis.uniqueCount} unique values</span>
                )}
              </div>
              {currentAxisConfig.analysis.sampleValues && (
                <div className="text-xs text-gray-500">
                  Sample values: {currentAxisConfig.analysis.sampleValues.join(', ')}
                </div>
              )}
            </div>

            {/* Only show grouping strategy for X-axis */}
            {currentAxisConfig.axis === 'x' && !isPieChart && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Grouping Strategy
                </label>
                <select
                  value={tempGrouping}
                  onChange={(e) => setTempGrouping(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {getGroupingOptions(currentAxisConfig.analysis, currentAxisConfig.path).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div className="text-xs text-gray-500 mt-1">
                  {getGroupingOptions(currentAxisConfig.analysis, currentAxisConfig.path).find(o => o.value === tempGrouping)?.description}
                </div>
              </div>
            )}

            {/* Show aggregation for Y-axis or when X-axis grouping requires it */}
            {((currentAxisConfig.axis === 'x' && tempGrouping !== 'none' && 
               yAxis.some(y => y.analysis?.dataType === 'numeric')) ||
              (currentAxisConfig.axis === 'y')) && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Aggregation Method
                  {currentAxisConfig.axis === 'y' || (currentAxisConfig.axis === 'x' && tempGrouping !== 'none') ? (
                    <span className="text-red-500"> *</span>
                  ) : null}
                </label>
                <select
                  value={tempAggregation || ''}
                  onChange={(e) => setTempAggregation(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">Select aggregation...</option>
                  {getAggregationOptions(currentAxisConfig.analysis).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <div className="text-xs text-gray-500 mt-1">
                  {getAggregationOptions(currentAxisConfig.analysis).find(o => o.value === tempAggregation)?.description}
                </div>
              </div>
            )}

            {/* Information about automatic aggregation */}
            {currentAxisConfig.axis === 'x' && tempGrouping !== 'none' && yAxis.some(y => y.analysis?.dataType === 'numeric') && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4">
                <div className="text-sm text-blue-800">
                  <strong>Automatic Aggregation:</strong> Since you're grouping the X-axis and have numeric data on the Y-axis, 
                  aggregation will be applied to the Y-axis automatically.
                </div>
              </div>
            )}

            {/* Information for Y-axis */}
            {currentAxisConfig.axis === 'y' && (
              <div className="bg-green-50 border border-green-200 rounded p-3 mb-4">
                <div className="text-sm text-green-800">
                  <strong>Y-Axis Configuration:</strong> Y-axis values represent measurements and will be aggregated when multiple data points exist for the same X-axis category.
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={closeAggregationModal}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleConfigurationSave({ 
                  grouping: currentAxisConfig.axis === 'x' ? tempGrouping : 'none',
                  aggregation: tempAggregation 
                })}
                disabled={(currentAxisConfig.axis === 'y' || (currentAxisConfig.axis === 'x' && tempGrouping !== 'none' && yAxis.some(y => y.analysis?.dataType === 'numeric'))) && !tempAggregation}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const QuickChartDropZone = (props) => {
  return (
    <DndProvider backend={HTML5Backend}>
      <QuickChartDropZoneComponent {...props} />
    </DndProvider>
  );
};

export default QuickChartDropZone;