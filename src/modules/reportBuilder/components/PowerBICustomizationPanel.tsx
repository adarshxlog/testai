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
    
    // Color & Theme
    backgroundColor: '#ffffff',
    titleColor: '#000000',
    axisColor: '#000000',
    legend: { visible: true, position: 'top', color: '#000000' },
    transparency: 1,
    border: { radius: 0, color: '#000000', width: 1, visible: false },
    shadow: { enabled: false, color: '#000000', blur: 4, offset: 2 },
    dataColors: { primary: '#9694FF', secondary: '#FCC737', accent: '#A8CD89' },
    tooltip: { backgroundColor: '#000000', transparency: 0.8 },
    
    // Value Display
    dataLabels: { visible: false, fontSize: 12, color: '#000000', position: 'top' },
    fontSizes: { axis: 12, labels: 12, title: 16 },
    labelDensity: 100,
    sorting: { field: 'none', direction: 'asc' },
    valueFormat: { units: 'auto', decimals: 0 },
    
    // Interactivity
    drillThrough: { enabled: false },
    slicerSync: true,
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
      backgroundColor: '#ffffff',
      dataColors: {
        primary: '#9694FF',
        secondary: '#FCC737',
        accent: '#A8CD89'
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
        position: 'top'
      },
      fontSizes: {
        axis: 12,
        labels: 12,
        title: 16
      },
      valueFormat: {
        units: 'auto',
        decimals: 0
      },
      tooltip: {
        backgroundColor: '#000000',
        transparency: 0.8
      },
      tooltipText: '',
      drillThrough: {
        enabled: false
      },
      slicerSync: true,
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
                  label="Primary Color"
                />
                <ExcelColorPicker
                  value={customizations.dataColors.secondary}
                  onChange={(color) => updateCustomization('dataColors.secondary', color)}
                  label="Secondary Color"
                />
                <ExcelColorPicker
                  value={customizations.dataColors.accent}
                  onChange={(color) => updateCustomization('dataColors.accent', color)}
                  label="Accent Color"
                />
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

            {/* Value Format */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Value Format</h3>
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

            {/* Slicer Sync */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Slicer Sync</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="slicer-sync"
                  checked={customizations.slicerSync}
                  onChange={(e) => updateCustomization('slicerSync', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="slicer-sync" className="text-sm text-gray-700">Sync across dashboards</label>
              </div>
            </div>

            {/* Drill-through */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-800">Drill-through</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="drill-through"
                  checked={customizations.drillThrough.enabled}
                  onChange={(e) => updateCustomization('drillThrough.enabled', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="drill-through" className="text-sm text-gray-700">Enable drill-through</label>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PowerBICustomizationPanel;