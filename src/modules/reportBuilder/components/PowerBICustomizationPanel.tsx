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
    invertRange: false,
    dynamicAxisRange: { enabled: false, paddingPercent: 10 },
    maxHeight: 0,
    axisVisibility: { xAxis: true, yAxis: true },
    
    // Color & Theme
    backgroundColor: '#ffffff',
    titleColor: '#000000',
    axisColor: '#000000',
    legend: { visible: true, position: 'top', color: '#000000' },
    transparency: 1,
    border: { radius: 0, color: '#000000', width: 1, visible: false },
    shadow: { enabled: false, color: '#000000', blur: 4, offset: 2 },
    dataColors: { primary: '#9694FF' },
    dataColorMap: {},
    tooltip: { backgroundColor: '#000000', transparency: 0.8 },
    
    // Value Display
    dataLabels: { visible: false, fontSize: 12, color: '#000000', position: 'top' },
    fontSizes: { axis: 12, labels: 12, title: 16 },
    labelDensity: 'medium',
    sorting: { field: 'none', direction: 'asc' },
    valueFormat: { units: 'auto', decimals: 0 },
    
    // Interactivity
    drillThrough: { enabled: false },
    slicerSync: true,
    tooltipText: '',
    altText: '',
    responsiveScaling: true,
    concatLabels: { enabled: false, columns: [], separator: ' - ' },
    smallMultiples: { enabled: false, groupBy: '' },
    pivotLimits: { visibleRows: 0, visibleCols: 0 }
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
      invertRange: false,
      dynamicAxisRange: { enabled: false, paddingPercent: 10 },
      maxHeight: 0,
      axisVisibility: {
        xAxis: true,
        yAxis: true
      },
      backgroundColor: '#ffffff',
      dataColors: {
        primary: '#9694FF'
      },
      dataColorMap: {},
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
      altText: '',
      responsiveScaling: true,
      concatLabels: { enabled: false, columns: [], separator: ' - ' },
      smallMultiples: { enabled: false, groupBy: '' },
      pivotLimits: { visibleRows: 0, visibleCols: 0 }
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

            {/* Scale & Axis Range */}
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
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="invert-range"
                  checked={customizations.invertRange}
                  onChange={(e) => updateCustomization('invertRange', e.target.checked)}
                  className="rounded"
                />
                <label htmlFor="invert-range" className="text-sm text-gray-700">Invert range (smallest on top)</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="dynamic-axis"
                  checked={customizations.dynamicAxisRange?.enabled}
                  onChange={(e) => updateCustomization('dynamicAxisRange', { ...customizations.dynamicAxisRange, enabled: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="dynamic-axis" className="text-sm text-gray-700">Dynamic axis range</label>
              </div>
              {customizations.dynamicAxisRange?.enabled && (
                <div className="flex items-center gap-2">
                  <label className="text-sm text-gray-700">Padding %</label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={customizations.dynamicAxisRange.paddingPercent}
                    onChange={(e) => updateCustomization('dynamicAxisRange', { ...customizations.dynamicAxisRange, paddingPercent: Number(e.target.value) })}
                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                  />
                </div>
              )}
              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-700">Max area height (px):</label>
                <input
                  type="number"
                  min={0}
                  value={customizations.maxHeight || 0}
                  onChange={(e) => updateCustomization('maxHeight', Number(e.target.value))}
                  className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                  placeholder="e.g., 300"
                />
              </div>

              {/* Concatenate Labels */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-800">Concatenate Labels</h4>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="concat-labels"
                    checked={customizations.concatLabels?.enabled}
                    onChange={(e) => updateCustomization('concatLabels.enabled', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="concat-labels" className="text-sm text-gray-700">Enable</label>
                </div>
                {customizations.concatLabels?.enabled && (
                  <>
                    <div className="text-xs text-gray-600">Select fields to combine</div>
                    <div className="flex flex-wrap gap-2">
                      {(() => {
                        const x = selectedElement?.axisInfo?.xAxis || [];
                        const y = selectedElement?.axisInfo?.yAxis || [];
                        const sample = (selectedElement?.data || selectedElement?.chartData?.rawData || [])[0] || {};
                        const extra = Object.keys(sample);
                        const fields = [...x, ...y].map((c: any) => c?.columnName || (typeof c === 'string' ? c : c?.path?.split('.')?.pop())).filter(Boolean);
                        const uniq = Array.from(new Set([...fields, ...extra]));
                        return uniq;
                      })().map((name: any) => {
                        const checked = (customizations.concatLabels.columns || []).includes(name);
                        return (
                          <label key={name} className={`px-2 py-1 border rounded text-xs cursor-pointer ${checked ? 'bg-blue-100 border-blue-300' : 'bg-white border-gray-300'}`}>
                            <input
                              type="checkbox"
                              className="mr-1"
                              checked={checked}
                              onChange={(e) => {
                                const set = new Set(customizations.concatLabels.columns || []);
                                if (e.target.checked) set.add(name); else set.delete(name);
                                updateCustomization('concatLabels.columns', Array.from(set));
                              }}
                            />
                            {name}
                          </label>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-700">Separator</label>
                      <input
                        type="text"
                        value={customizations.concatLabels.separator}
                        onChange={(e) => updateCustomization('concatLabels.separator', e.target.value)}
                        className="w-28 px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Small Multiples */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-gray-800">Small Multiples</h4>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="small-multiples"
                    checked={customizations.smallMultiples?.enabled}
                    onChange={(e) => updateCustomization('smallMultiples.enabled', e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="small-multiples" className="text-sm text-gray-700">Enable</label>
                </div>
                {customizations.smallMultiples?.enabled && (
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-gray-700">Group by</label>
                    <select
                      value={customizations.smallMultiples.groupBy || ''}
                      onChange={(e) => updateCustomization('smallMultiples.groupBy', e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded text-sm"
                    >
                      <option value="">Select field</option>
                      {(() => {
                        const sample = (selectedElement?.chartData?.rawData || selectedElement?.data || [])[0] || {};
                        const keys = Object.keys(sample).filter(k => typeof (sample as any)[k] !== 'number');
                        return keys.map(k => (<option key={k} value={k}>{k}</option>));
                      })()}
                    </select>
                  </div>
                )}
              </div>

              {/* Pivot visible rows/cols (pivot only) */}
              {selectedElement?.type === 'pivotTable' && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-gray-800">Rows & Columns Setup</h4>
                  <div className="flex items-center gap-3">
                    <label className="text-sm text-gray-700">Visible rows</label>
                    <input
                      type="number"
                      min={0}
                      value={customizations.pivotLimits?.visibleRows || 0}
                      onChange={(e) => updateCustomization('pivotLimits.visibleRows', Number(e.target.value))}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                    <label className="text-sm text-gray-700">Visible cols</label>
                    <input
                      type="number"
                      min={0}
                      value={customizations.pivotLimits?.visibleCols || 0}
                      onChange={(e) => updateCustomization('pivotLimits.visibleCols', Number(e.target.value))}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>
              )}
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
                    {/* Shadow */}
                    <div className="flex items-center gap-2 mt-2">
                      <input type="checkbox" id="shadow-enabled" checked={customizations.shadow?.enabled} onChange={(e) => updateCustomization('shadow.enabled', e.target.checked)} className="rounded"/>
                      <label htmlFor="shadow-enabled" className="text-sm text-gray-700">Drop shadow</label>
                    </div>
                    {customizations.shadow?.enabled && (
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-gray-700">Blur</label>
                        <input type="number" value={customizations.shadow.blur} onChange={(e) => updateCustomization('shadow.blur', Number(e.target.value))} className="w-16 px-2 py-1 border rounded text-sm"/>
                        <label className="text-sm text-gray-700">Offset</label>
                        <input type="number" value={customizations.shadow.offset} onChange={(e) => updateCustomization('shadow.offset', Number(e.target.value))} className="w-16 px-2 py-1 border rounded text-sm"/>
                        <input type="color" value={customizations.shadow.color} onChange={(e) => updateCustomization('shadow.color', e.target.value)} className="w-8 h-6"/>
                      </div>
                    )}
                    {/* Border */}
                    <div className="flex items-center gap-2 mt-2">
                      <label className="text-sm text-gray-700">Border width</label>
                      <input type="number" value={customizations.border.width} onChange={(e) => updateCustomization('border.width', Number(e.target.value))} className="w-16 px-2 py-1 border rounded text-sm"/>
                      <input type="color" value={customizations.border.color} onChange={(e) => updateCustomization('border.color', e.target.value)} className="w-8 h-6"/>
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
                {/* Mapping */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-gray-700">Category Color Mapping</h4>
                  <div className="space-y-2">
                    {Object.entries(customizations.dataColorMap || {}).map(([key, color]) => (
                      <div key={key as string} className="flex items-center gap-2">
                        <span className="text-xs w-24 truncate" title={key as string}>{key as string}</span>
                        <input type="color" value={color as string} onChange={(e) => {
                          const next: any = { ...(customizations.dataColorMap || {}) };
                          next[key as string] = e.target.value;
                          updateCustomization('dataColorMap', next);
                        }} className="w-8 h-6" />
                        <button
                          className="text-xs text-red-600"
                          onClick={() => {
                            const next: any = { ...(customizations.dataColorMap || {}) };
                            delete next[key as string];
                            updateCustomization('dataColorMap', next);
                          }}
                        >Remove</button>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input id="ccm-key" placeholder="Category (exact label)" className="px-2 py-1 border rounded text-xs flex-1" />
                    <input id="ccm-color" type="color" className="w-8 h-6" />
                    <button className="text-xs px-2 py-1 border rounded" onClick={() => {
                      const keyEl = document.getElementById('ccm-key') as HTMLInputElement;
                      const colorEl = document.getElementById('ccm-color') as HTMLInputElement;
                      if (!keyEl?.value) return;
                      const next: any = { ...(customizations.dataColorMap || {}) };
                      next[keyEl.value] = colorEl?.value || '#ff9900';
                      updateCustomization('dataColorMap', next);
                      // Also push the applied color to existing dataset color immediately (fallback for single-series)
                      if (!customizations.dataColors?.primary) {
                        updateCustomization('dataColors.primary', colorEl?.value || '#ff9900');
                      }
                      keyEl.value = '';
                    }}>Add</button>
                  </div>
                </div>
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

          </div>
        )}
      </div>
    </div>
  );
};

export default PowerBICustomizationPanel;