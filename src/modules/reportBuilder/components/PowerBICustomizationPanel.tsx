// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { X, Palette, BarChart3, Settings, Eye, EyeOff } from 'lucide-react';
import ExcelColorPicker from './ExcelColorPicker';

interface PowerBICustomizationPanelProps {
  selectedElement: any;
  onCustomizationChange: (customizations: any) => void;
  onClose: () => void;
}

const PowerBICustomizationPanel: React.FC<PowerBICustomizationPanelProps> = ({
  selectedElement,
  onCustomizationChange,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState('axis');
  const [customizations, setCustomizations] = useState({
    // Axis & Layout
    title: { text: 'Chart Title', visible: true, fontSize: 16, color: '#000000' },
    axisTitles: {
      xAxis: { text: '', visible: true, fontSize: 12, color: '#000000' },
      yAxis: { text: '', visible: true, fontSize: 12, color: '#000000' }
    },
    gridlines: { visible: true, style: 'solid', color: '#e0e0e0' },
    logarithmicScale: false,
    axisVisibility: { xAxis: true, yAxis: true },
    maxAreaHeight: 300,
    rowsColumnsSetup: { rows: 10, columns: 5 },
    concatenateLabels: false,
    invertRange: false,
    dynamicAxisRange: false,
    smallMultiples: false,
    
    // Color & Theme
    backgroundColor: '#ffffff',
    axisColor: '#000000',
    legend: { visible: true, position: 'top', color: '#000000' },
    transparency: 1,
    border: { radius: 0, color: '#000000', width: 1, visible: false },
    shadow: { enabled: false, color: '#000000', blur: 4, offset: 2 },
    dataColors: { primary: '#9694FF' },
    tooltip: { backgroundColor: '#000000', transparency: 0.8 },
    filterIconToggle: true,
    conditionalFormatting: { 
      enabled: false, 
      rules: [
        { 
          condition: 'less_than', 
          value: 1000, 
          color: '#ff4444', 
          label: 'Low Values' 
        },
        { 
          condition: 'greater_than', 
          value: 5000, 
          color: '#44ff44', 
          label: 'High Values' 
        }
      ]
    },
    
    // Value Display
    dataLabels: { visible: false, fontSize: 12, color: '#000000', position: 'top', formatting: { bold: false, italic: false } },
    fontSizes: { axis: 12, labels: 12, title: 16 },
    labelDensity: 100,
    sorting: { field: 'none', direction: 'asc' },
    valueFormat: { units: 'auto', decimals: 0, numberFormat: 'general' },
    responsiveScaling: true,
    
    // Interactivity
    tooltipText: '',
    altText: ''
  });

  useEffect(() => {
    if (selectedElement?.customizations) {
      setCustomizations(selectedElement.customizations);
    }
  }, [selectedElement]);

  const updateCustomization = (path: string, value: any) => {
    const newCustomizations = { ...customizations };
    const keys = path.split('.');
    let current = newCustomizations;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) current[keys[i]] = {};
      current = current[keys[i]];
    }
    
    current[keys[keys.length - 1]] = value;
    setCustomizations(newCustomizations);
    onCustomizationChange(newCustomizations);
  };

  const resetCustomizations = () => {
    const defaultCustomizations = {
      title: {
        text: 'Chart Title',
        visible: true,
        fontSize: 16,
        color: '#000000'
      },
      axisTitles: {
        xAxis: {
          text: '',
          visible: true,
          fontSize: 12,
          color: '#000000'
        },
        yAxis: {
          text: '',
          visible: true,
          fontSize: 12,
          color: '#000000'
        }
      },
      gridlines: {
        visible: true,
        style: 'solid',
        color: '#e0e0e0'
      },
      logarithmicScale: false,
      axisVisibility: {
        xAxis: true,
        yAxis: true
      },
      maxAreaHeight: 300,
      rowsColumnsSetup: { rows: 10, columns: 5 },
      concatenateLabels: false,
      invertRange: false,
      dynamicAxisRange: false,
      smallMultiples: false,
      backgroundColor: '#ffffff',
      dataColors: {
        primary: '#9694FF'
      },
      legend: {
        visible: true,
        position: 'top',
        color: '#000000'
      },
      transparency: 1,
      dataLabels: {
        visible: false,
        fontSize: 12,
        color: '#000000',
        position: 'top',
        formatting: { bold: false, italic: false }
      },
      fontSizes: {
        axis: 12,
        labels: 12,
        title: 16
      },
      valueFormat: {
        units: 'auto',
        decimals: 0,
        numberFormat: 'general'
      },
      tooltip: {
        backgroundColor: '#000000',
        transparency: 0.8
      },
      tooltipText: '',
      sorting: {
        field: 'none',
        direction: 'asc'
      },
      border: {
        radius: 0,
        color: '#000000',
        width: 1,
        visible: false
      },
      shadow: {
        enabled: false,
        color: '#000000',
        blur: 4,
        offset: 2
      },
      filterIconToggle: true,
      conditionalFormatting: { 
        enabled: false, 
        rules: [
          { 
            condition: 'less_than', 
            value: 1000, 
            color: '#ff4444', 
            label: 'Low Values' 
          },
          { 
            condition: 'greater_than', 
            value: 5000, 
            color: '#44ff44', 
            label: 'High Values' 
          }
        ]
      },
      labelDensity: 100,
      responsiveScaling: true,
      altText: ''
    };
    
    setCustomizations(defaultCustomizations);
    onCustomizationChange(defaultCustomizations);
  };

  const tabs = [
    { id: 'axis', label: 'Axis & Layout', icon: BarChart3 },
    { id: 'colors', label: 'Colors', icon: Palette },
    { id: 'values', label: 'Value Display', icon: Settings },
    { id: 'interactivity', label: 'Interactivity', icon: Settings }
  ];

  return (
    <div className="fixed top-0 right-0 w-96 h-full bg-white border-l border-gray-200 shadow-lg z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <h2 className="text-lg font-semibold text-gray-800">Chart Customization</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={resetCustomizations}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
            title="Reset all customizations to default"
          >
            Reset
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1 px-2 py-3 text-xs font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'axis' && (
          <div className="space-y-6">
            {/* Chart Title */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Chart Title</h3>
              <div className="space-y-2">
                <input
                  type="text"
                  value={customizations.title?.text || 'Chart Title'}
                  onChange={(e) => updateCustomization('title.text', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter chart title"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="title-visible"
                    checked={customizations.title?.visible !== false}
                    onChange={(e) => updateCustomization('title.visible', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="title-visible" className="text-sm text-gray-700">Visible</label>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Font Size:</label>
                  <input
                    type="number"
                    value={customizations.title?.fontSize || 16}
                    onChange={(e) => updateCustomization('title.fontSize', Number(e.target.value))}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    min="8"
                    max="32"
                  />
                </div>
                <ExcelColorPicker
                  value={customizations.title?.color || '#000000'}
                  onChange={(color) => updateCustomization('title.color', color)}
                  label="Title Color"
                />
              </div>
            </div>

            {/* Axis Titles */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gray-800">Axis Titles</h3>
              
              {/* X-Axis Title */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">X-Axis Title</label>
                <input
                  type="text"
                  value={customizations.axisTitles.xAxis.text}
                  onChange={(e) => updateCustomization('axisTitles.xAxis.text', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter X-axis title"
                />
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="x-axis-visible"
                      checked={customizations.axisTitles.xAxis.visible}
                      onChange={(e) => updateCustomization('axisTitles.xAxis.visible', e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor="x-axis-visible" className="text-sm text-gray-700">Visible</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-700">Size:</label>
                    <input
                      type="number"
                      value={customizations.axisTitles.xAxis.fontSize}
                      onChange={(e) => updateCustomization('axisTitles.xAxis.fontSize', Number(e.target.value))}
                      className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                      min="8"
                      max="24"
                    />
                  </div>
                </div>
                <ExcelColorPicker
                  value={customizations.axisTitles.xAxis.color || '#000000'}
                  onChange={(color) => updateCustomization('axisTitles.xAxis.color', color)}
                  label="X-Axis Color"
                />
              </div>

              {/* Y-Axis Title */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Y-Axis Title</label>
                <input
                  type="text"
                  value={customizations.axisTitles.yAxis.text}
                  onChange={(e) => updateCustomization('axisTitles.yAxis.text', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter Y-axis title"
                />
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="y-axis-visible"
                      checked={customizations.axisTitles.yAxis.visible}
                      onChange={(e) => updateCustomization('axisTitles.yAxis.visible', e.target.checked)}
                      className="rounded"
                    />
                    <label htmlFor="y-axis-visible" className="text-sm text-gray-700">Visible</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-700">Size:</label>
                    <input
                      type="number"
                      value={customizations.axisTitles.yAxis.fontSize}
                      onChange={(e) => updateCustomization('axisTitles.yAxis.fontSize', Number(e.target.value))}
                      className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                      min="8"
                      max="24"
                    />
                  </div>
                </div>
                <ExcelColorPicker
                  value={customizations.axisTitles.yAxis.color || '#000000'}
                  onChange={(color) => updateCustomization('axisTitles.yAxis.color', color)}
                  label="Y-Axis Color"
                />
              </div>
            </div>

            {/* Gridlines */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Gridlines</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="gridlines-visible"
                    checked={customizations.gridlines.visible}
                    onChange={(e) => updateCustomization('gridlines.visible', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="gridlines-visible" className="text-sm text-gray-700">Show gridlines</label>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Style:</label>
                  <select
                    value={customizations.gridlines.style}
                    onChange={(e) => updateCustomization('gridlines.style', e.target.value)}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="solid">Solid</option>
                    <option value="dashed">Dashed</option>
                    <option value="dotted">Dotted</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Scale */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Scale</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="logarithmic-scale"
                  checked={customizations.logarithmicScale}
                  onChange={(e) => updateCustomization('logarithmicScale', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="logarithmic-scale" className="text-sm text-gray-700">Logarithmic scale</label>
              </div>
            </div>

            {/* Max Area Height */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Max Area Height</h3>
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700">Height (px):</label>
                <input
                  type="number"
                  value={customizations.maxAreaHeight}
                  onChange={(e) => updateCustomization('maxAreaHeight', Number(e.target.value))}
                  className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  min="100"
                  max="1000"
                />
              </div>
            </div>

            {/* Rows and Columns Setup - Only for Matrix/Pivot Table */}
            {selectedElement?.type === 'pivotTable' && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-800">Rows and Columns Setup</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-700">Rows:</label>
                    <input
                      type="number"
                      value={customizations.rowsColumnsSetup.rows}
                      onChange={(e) => updateCustomization('rowsColumnsSetup.rows', Number(e.target.value))}
                      className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                      min="1"
                      max="50"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-700">Columns:</label>
                    <input
                      type="number"
                      value={customizations.rowsColumnsSetup.columns}
                      onChange={(e) => updateCustomization('rowsColumnsSetup.columns', Number(e.target.value))}
                      className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                      min="1"
                      max="50"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Concatenate Labels - Only for Pivot Table */}
            {selectedElement?.type === 'pivotTable' && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-800">Concatenate Labels</h3>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="concatenate-labels"
                    checked={customizations.concatenateLabels}
                    onChange={(e) => updateCustomization('concatenateLabels', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="concatenate-labels" className="text-sm text-gray-700">Combine different field labels into one to save space</label>
                </div>
                <p className="text-xs text-gray-500">Example: Combine 'Region' and 'Year' to show 'East 2023'</p>
              </div>
            )}

            {/* Invert Range */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Invert Range</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="invert-range"
                  checked={customizations.invertRange}
                  onChange={(e) => updateCustomization('invertRange', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="invert-range" className="text-sm text-gray-700">Flip axis direction</label>
              </div>
              <p className="text-xs text-gray-500">Example: Display smallest value at the top</p>
            </div>

            {/* Dynamic Axis Range */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Dynamic Axis Range</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="dynamic-axis-range"
                  checked={customizations.dynamicAxisRange}
                  onChange={(e) => updateCustomization('dynamicAxisRange', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="dynamic-axis-range" className="text-sm text-gray-700">Limit max & min range of axis based on values</label>
              </div>
              <p className="text-xs text-gray-500">Example: If chart shows sales between 4000-6000, Y-axis sets range from 3500-6500</p>
            </div>

            {/* Small Multiples */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Small Multiples</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="small-multiples"
                  checked={customizations.smallMultiples}
                  onChange={(e) => updateCustomization('smallMultiples', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="small-multiples" className="text-sm text-gray-700">Show mini charts side by side</label>
              </div>
              <p className="text-xs text-gray-500">Example: Show one chart for each product category</p>
            </div>
          </div>
        )}

        {activeTab === 'colors' && (
          <div className="space-y-6">
            {/* Background */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Background</h3>
              <div className="space-y-3">
                <ExcelColorPicker
                  value={customizations.backgroundColor}
                  onChange={(color) => updateCustomization('backgroundColor', color)}
                  label="Background Color"
                />
                <div className="space-y-2">
                  <label className="text-sm text-gray-700">Transparency:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={customizations.transparency}
                      onChange={(e) => updateCustomization('transparency', Number(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm text-gray-600 w-12">{Math.round(customizations.transparency * 100)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Data Colors */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Data Colors</h3>
              <div className="space-y-3">
                <ExcelColorPicker
                  value={customizations.dataColors.primary}
                  onChange={(color) => updateCustomization('dataColors.primary', color)}
                  label="Chart Color"
                />
                <p className="text-xs text-gray-500">Changes the color of chart bars, lines, and data points</p>
              </div>
            </div>

            {/* Axis Colors */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Axis Colors</h3>
              <div className="space-y-3">
                <ExcelColorPicker
                  value={customizations.axisColor || '#000000'}
                  onChange={(color) => updateCustomization('axisColor', color)}
                  label="Axis Color"
                />
                <p className="text-xs text-gray-500">Changes the color of axis lines and tick marks</p>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Legend</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="legend-visible"
                    checked={customizations.legend.visible}
                    onChange={(e) => updateCustomization('legend.visible', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="legend-visible" className="text-sm text-gray-700">Show legend</label>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Position:</label>
                  <select
                    value={customizations.legend.position}
                    onChange={(e) => updateCustomization('legend.position', e.target.value)}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="top">Top</option>
                    <option value="bottom">Bottom</option>
                    <option value="left">Left</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Filter Icon Toggle */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Filter Icon Toggle</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="filter-icon-toggle"
                  checked={customizations.filterIconToggle}
                  onChange={(e) => updateCustomization('filterIconToggle', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="filter-icon-toggle" className="text-sm text-gray-700">Show filter icon</label>
              </div>
              <p className="text-xs text-gray-500">Toggle visibility of filter icon on all visuals</p>
            </div>

            {/* Shadow Effect */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Shadow Effect</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="shadow-enabled"
                    checked={customizations.shadow.enabled}
                    onChange={(e) => updateCustomization('shadow.enabled', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="shadow-enabled" className="text-sm text-gray-700">Enable shadow</label>
                </div>
                {customizations.shadow.enabled && (
                  <div className="space-y-2 pl-6">
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-700">Blur:</label>
                      <input
                        type="range"
                        min="0"
                        max="20"
                        value={customizations.shadow.blur}
                        onChange={(e) => updateCustomization('shadow.blur', Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-sm text-gray-600 w-8">{customizations.shadow.blur}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-700">Offset:</label>
                      <input
                        type="range"
                        min="0"
                        max="20"
                        value={customizations.shadow.offset}
                        onChange={(e) => updateCustomization('shadow.offset', Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-sm text-gray-600 w-8">{customizations.shadow.offset}px</span>
                    </div>
                    <ExcelColorPicker
                      value={customizations.shadow.color}
                      onChange={(color) => updateCustomization('shadow.color', color)}
                      label="Shadow Color"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Border Radius and Color */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Border Radius and Color</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="border-visible"
                    checked={customizations.border.visible}
                    onChange={(e) => updateCustomization('border.visible', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="border-visible" className="text-sm text-gray-700">Show border</label>
                </div>
                {customizations.border.visible && (
                  <div className="space-y-2 pl-6">
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-700">Radius:</label>
                      <input
                        type="range"
                        min="0"
                        max="20"
                        value={customizations.border.radius}
                        onChange={(e) => updateCustomization('border.radius', Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-sm text-gray-600 w-8">{customizations.border.radius}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-700">Width:</label>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={customizations.border.width}
                        onChange={(e) => updateCustomization('border.width', Number(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-sm text-gray-600 w-8">{customizations.border.width}px</span>
                    </div>
                    <ExcelColorPicker
                      value={customizations.border.color}
                      onChange={(color) => updateCustomization('border.color', color)}
                      label="Border Color"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Conditional Formatting */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Conditional Formatting</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="conditional-formatting"
                  checked={customizations.conditionalFormatting.enabled}
                  onChange={(e) => updateCustomization('conditionalFormatting.enabled', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="conditional-formatting" className="text-sm text-gray-700">Enable conditional formatting</label>
              </div>
              <p className="text-xs text-gray-500">Change colors based on values (e.g., Sales &lt; $1000 in red, &gt; $5000 in green)</p>
              
              {customizations.conditionalFormatting.enabled && (
                <div className="space-y-3 mt-4">
                  {customizations.conditionalFormatting.rules.map((rule, index) => (
                    <div key={index} className="p-3 border border-gray-200 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Rule {index + 1}</span>
                        <button
                          onClick={() => {
                            const newRules = customizations.conditionalFormatting.rules.filter((_, i) => i !== index);
                            updateCustomization('conditionalFormatting.rules', newRules);
                          }}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-xs text-gray-600">Condition</label>
                          <select
                            value={rule.condition}
                            onChange={(e) => {
                              const newRules = [...customizations.conditionalFormatting.rules];
                              newRules[index].condition = e.target.value;
                              updateCustomization('conditionalFormatting.rules', newRules);
                            }}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                          >
                            <option value="less_than">Less than</option>
                            <option value="greater_than">Greater than</option>
                            <option value="equal_to">Equal to</option>
                            <option value="between">Between</option>
                          </select>
                        </div>
                        
                        <div>
                          <label className="text-xs text-gray-600">Value</label>
                          <input
                            type="number"
                            value={rule.value}
                            onChange={(e) => {
                              const newRules = [...customizations.conditionalFormatting.rules];
                              newRules[index].value = parseFloat(e.target.value) || 0;
                              updateCustomization('conditionalFormatting.rules', newRules);
                            }}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            placeholder="1000"
                          />
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-600">Color:</label>
                        <input
                          type="color"
                          value={rule.color}
                          onChange={(e) => {
                            const newRules = [...customizations.conditionalFormatting.rules];
                            newRules[index].color = e.target.value;
                            updateCustomization('conditionalFormatting.rules', newRules);
                          }}
                          className="w-8 h-6 border border-gray-300 rounded"
                        />
                        <input
                          type="text"
                          value={rule.color}
                          onChange={(e) => {
                            const newRules = [...customizations.conditionalFormatting.rules];
                            newRules[index].color = e.target.value;
                            updateCustomization('conditionalFormatting.rules', newRules);
                          }}
                          className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                          placeholder="#ff4444"
                        />
                      </div>
                    </div>
                  ))}
                  
                  <button
                    onClick={() => {
                      const newRules = [...customizations.conditionalFormatting.rules, {
                        condition: 'less_than',
                        value: 1000,
                        color: '#ff4444',
                        label: 'New Rule'
                      }];
                      updateCustomization('conditionalFormatting.rules', newRules);
                    }}
                    className="w-full py-2 px-3 border border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:border-gray-400 hover:text-gray-800"
                  >
                    + Add Rule
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'values' && (
          <div className="space-y-6">
            {/* Data Labels */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Data Labels</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="data-labels-visible"
                    checked={customizations.dataLabels.visible}
                    onChange={(e) => updateCustomization('dataLabels.visible', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="data-labels-visible" className="text-sm text-gray-700">Show data labels</label>
                </div>
                {customizations.dataLabels.visible && (
                  <div className="space-y-2 pl-6">
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-700">Position:</label>
                      <select
                        value={customizations.dataLabels.position}
                        onChange={(e) => updateCustomization('dataLabels.position', e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded text-sm"
                      >
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                        <option value="center">Center</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-700">Font Size:</label>
                      <input
                        type="number"
                        value={customizations.dataLabels.fontSize}
                        onChange={(e) => updateCustomization('dataLabels.fontSize', Number(e.target.value))}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                        min="8"
                        max="24"
                      />
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="data-labels-bold"
                          checked={customizations.dataLabels.formatting.bold}
                          onChange={(e) => updateCustomization('dataLabels.formatting.bold', e.target.checked)}
                          className="rounded"
                        />
                        <label htmlFor="data-labels-bold" className="text-sm text-gray-700">Bold</label>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="data-labels-italic"
                          checked={customizations.dataLabels.formatting.italic}
                          onChange={(e) => updateCustomization('dataLabels.formatting.italic', e.target.checked)}
                          className="rounded"
                        />
                        <label htmlFor="data-labels-italic" className="text-sm text-gray-700">Italic</label>
                      </div>
                    </div>
                    <ExcelColorPicker
                      value={customizations.dataLabels.color}
                      onChange={(color) => updateCustomization('dataLabels.color', color)}
                      label="Data Labels Color"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Font Sizes */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Font Sizes</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700 w-20">Axis:</label>
                  <input
                    type="number"
                    value={customizations.fontSizes.axis}
                    onChange={(e) => updateCustomization('fontSizes.axis', Number(e.target.value))}
                    className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                    min="8"
                    max="24"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700 w-20">Labels:</label>
                  <input
                    type="number"
                    value={customizations.fontSizes.labels}
                    onChange={(e) => updateCustomization('fontSizes.labels', Number(e.target.value))}
                    className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                    min="8"
                    max="24"
                  />
                </div>
              </div>
            </div>

            {/* Label Density Control */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Label Density Control</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Density:</label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={customizations.labelDensity}
                    onChange={(e) => updateCustomization('labelDensity', Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-sm text-gray-600 w-12">{customizations.labelDensity}%</span>
                </div>
                <p className="text-xs text-gray-500">Control label quantity (e.g., Show Jan, Jun, Dec instead of all months)</p>
              </div>
            </div>

            {/* Sort by Field / Value */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Sort by Field / Value</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Sort by:</label>
                  <select
                    value={customizations.sorting.field}
                    onChange={(e) => updateCustomization('sorting.field', e.target.value)}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="none">None</option>
                    <option value="value">Value</option>
                    <option value="label">Label</option>
                  </select>
                </div>
                {customizations.sorting.field !== 'none' && (
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-700">Direction:</label>
                    <select
                      value={customizations.sorting.direction}
                      onChange={(e) => updateCustomization('sorting.direction', e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    >
                      <option value="asc">Ascending</option>
                      <option value="desc">Descending</option>
                    </select>
                  </div>
                )}
                <p className="text-xs text-gray-500">Sort visuals by values (e.g., Sort bars by sales)</p>
              </div>
            </div>

            {/* Responsive Visual Scaling */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Responsive Visual Scaling</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="responsive-scaling"
                  checked={customizations.responsiveScaling}
                  onChange={(e) => updateCustomization('responsiveScaling', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="responsive-scaling" className="text-sm text-gray-700">Auto adjust size/layout</label>
              </div>
              <p className="text-xs text-gray-500">Visual shrinks on small screens</p>
            </div>

            {/* Value Format */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Value Format</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Units:</label>
                  <select
                    value={customizations.valueFormat.units}
                    onChange={(e) => updateCustomization('valueFormat.units', e.target.value)}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="auto">Auto</option>
                    <option value="none">None</option>
                    <option value="thousands">Thousands (K)</option>
                    <option value="millions">Millions (M)</option>
                    <option value="billions">Billions (B)</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Decimals:</label>
                  <input
                    type="number"
                    value={customizations.valueFormat.decimals}
                    onChange={(e) => updateCustomization('valueFormat.decimals', Number(e.target.value))}
                    className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                    min="0"
                    max="10"
                  />
                </div>
                <p className="text-xs text-gray-500">Example: 1,234.56 → 1.23K (with 2 decimals)</p>
              </div>
            </div>

            {/* Number Format */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Number Format</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Format:</label>
                  <select
                    value={customizations.valueFormat.numberFormat || 'general'}
                    onChange={(e) => updateCustomization('valueFormat.numberFormat', e.target.value)}
                    className="px-2 py-1 border border-gray-300 rounded text-sm"
                  >
                    <option value="general">General</option>
                    <option value="number">Number</option>
                    <option value="currency">Currency ($)</option>
                    <option value="percentage">Percentage (%)</option>
                    <option value="scientific">Scientific</option>
                  </select>
                </div>
                <p className="text-xs text-gray-500">Example: Currency shows $1,234.56</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'interactivity' && (
          <div className="space-y-6">
            {/* Tooltips */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Tooltips</h3>
              <div className="space-y-3">
                <ExcelColorPicker
                  value={customizations.tooltip.backgroundColor}
                  onChange={(color) => updateCustomization('tooltip.backgroundColor', color)}
                  label="Tooltip Background"
                />
                <div className="space-y-2">
                  <label className="text-sm text-gray-700">Transparency:</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={customizations.tooltip.transparency}
                      onChange={(e) => updateCustomization('tooltip.transparency', Number(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm text-gray-600 w-12">{Math.round(customizations.tooltip.transparency * 100)}%</span>
                  </div>
                </div>
              </div>
            </div>


            {/* Alt Text for Accessibility */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Alt Text for Accessibility</h3>
              <div className="space-y-2">
                <textarea
                  value={customizations.altText}
                  onChange={(e) => updateCustomization('altText', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter alt text for screen readers"
                  rows={3}
                />
                <p className="text-xs text-gray-500">Add screen-reader text (e.g., 'Low Sales Alert' for low values)</p>
              </div>
            </div>

            {/* Tooltip Text */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Tooltip Text</h3>
              <div className="space-y-2">
                <textarea
                  value={customizations.tooltipText}
                  onChange={(e) => updateCustomization('tooltipText', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter custom tooltip text"
                  rows={3}
                />
                <p className="text-xs text-gray-500">Customize tooltip content (e.g., Show 'Sales: $5000, Region: East')</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PowerBICustomizationPanel;