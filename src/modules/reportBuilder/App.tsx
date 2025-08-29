// @ts-nocheck
import React, { useState, useMemo } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Filter } from 'lucide-react';
import Utilitybar from './Utilitybar';
import Canvas from './Canvas';
import CanvasPivotTable from './CanvasPivotTable';
import ExportModal from './exportReports/ExportModal';
import LoadReportModal from './reportLoader/LoadReportModal';
import SaveReportModal from './reportLoader/SaveReportModal';
import SlicerPanel from './components/SlicerPanel';
import ChartCustomizationPanel from './components/ChartCustomizationPanel';
import './styles/App.css';

function App() {
  const [showExportModal, setShowExportModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [pages, setPages] = useState([
    { id: 1, elements: [], canvasSize: { width: 1200, height: 800 } }
  ]);
  const [currentPageId, setCurrentPageId] = useState(1);
  const [showPivotTable, setShowPivotTable] = useState(false);
  const [pivotTableData, setPivotTableData] = useState(null);
  const [currentReportId, setCurrentReportId] = useState(null);
  const [currentReportName, setCurrentReportName] = useState('');
  const [showSlicerPanel, setShowSlicerPanel] = useState(false);
  const [filteredData, setFilteredData] = useState(null);
  const [allData, setAllData] = useState(null);
  const [showCustomizePanel, setShowCustomizePanel] = useState(false);
  const [selectedElement, setSelectedElement] = useState(null);


  const handleExport = () => {
    setShowExportModal(true);
  };

  const handleElementAdd = (element) => {
    // Check if pivot table is being added
    if (element.type === 'pivotTable') {
      setShowPivotTable(true);
      return;
    }

    setPages(prevPages =>
      prevPages.map(page =>
        page.id === currentPageId
          ? {
            ...page,
            elements: [
              ...page.elements,
              {
                ...element,
                id: Date.now(),
                position: { x: 0, y: 0 },
                size: { width: 600, height: 500 },
                axisInfo: { xAxis: [], yAxis: [] } // Initialize with empty arrays
              }
            ]
          }
        : page
      )
    );
  };

  const handlePageAdd = () => {
    const newPageId = Math.max(...pages.map(page => page.id)) + 1;
    setPages([...pages, { id: newPageId, elements: [], canvasSize: { width: 1200, height: 800 } }]);
    setCurrentPageId(newPageId);
  };

  const handlePageChange = (pageId) => {
    setCurrentPageId(pageId);
  };

  const handlePageRemove = (pageId) => {
    if (pages.length > 1) {
      setPages(prevPages => prevPages.filter(page => page.id !== pageId));
      setCurrentPageId(prev => prev === pageId ? Math.min(...pages.map(p => p.id).filter(id => id !== pageId)) : prev);
    }
  };

  const handleCanvasResize = (pageId, newSize) => {
    setPages(prevPages =>
      prevPages.map(page =>
        page.id === pageId ? { ...page, canvasSize: newSize } : page
      )
    );
  };

  const handleElementsUpdate = (pageId, newElements) => {
    setPages(prevPages =>
      prevPages.map(page =>
        page.id === pageId ? { ...page, elements: newElements } : page
      )
    );
  };

  const handleSaveReport = () => {
    setShowSaveModal(true);
  };

  const handleNewReport = () => {
    // Clear current report data and start fresh
    setPages([{ id: 1, elements: [], canvasSize: { width: 1200, height: 800 } }]);
    setCurrentPageId(1);
    setCurrentReportId(null);
    setCurrentReportName('');
  };

  const handleLoadReport = () => {
    setShowLoadModal(true);
  };

  const onReportSaved = (savedReport) => {
    console.log('Report saved:', savedReport);
    // Track the saved report ID and name for future updates
    if (savedReport && savedReport.data) {
      setCurrentReportId(savedReport.data.id);
      setCurrentReportName(savedReport.data.name);
      console.log('Set current report ID:', savedReport.data.id, 'name:', savedReport.data.name);
    } else if (savedReport && savedReport.id) {
      // Handle case where the response structure might be different
      setCurrentReportId(savedReport.id);
      setCurrentReportName(savedReport.name || '');
      console.log('Set current report ID (alt):', savedReport.id, 'name:', savedReport.name);
    }
  };

  const onReportLoaded = (loadedReport) => {
    console.log("onReportLoaded received:", loadedReport)
    console.log("loadedReport.guid:", loadedReport?.guid)
    console.log("loadedReport.id:", loadedReport?.id)
    
    if (loadedReport && loadedReport.pages && loadedReport.currentPageId) {
      // Replace the current pages with the loaded report pages
      setPages(loadedReport.pages);

      // Track the loaded report ID and name for future updates
      if (loadedReport.id) {
        setCurrentReportId(loadedReport.id);
        setCurrentReportName(loadedReport.name || '');
        console.log('Set current report ID from load:', loadedReport.id, 'name:', loadedReport.name);
      }

    } else {
      console.error('Invalid report data structure:', loadedReport);
      // You might want to show an error message to the user here
    }
  };

  const handlePivotTableDataUpdate = (data) => {
    setPivotTableData(data);
  };

  const handleBackToCanvas = () => {
    setShowPivotTable(false);
    setPivotTableData(null);
  };

  // Slicer functionality
  const handleSlicerFiltersChange = (filteredData, allFilters) => {
    setFilteredData(filteredData);
    console.log('Slicer filters applied:', allFilters);
  };

  const handleDataUpdate = (data) => {
    setAllData(data);
    setFilteredData(data); // Initially, filtered data is the same as all data
  };

  const handleElementSelect = (element) => {
    setSelectedElement(element);
  };

  const handleCustomizationChange = (customizations) => {
    if (selectedElement) {
      setPages(prevPages =>
        prevPages.map(page =>
          page.id === currentPageId
            ? {
              ...page,
              elements: page.elements.map(el =>
                el.id === selectedElement.id
                  ? { 
                      ...el, 
                      customizations,
                      // Also update the element title for backward compatibility
                      title: customizations?.title?.text || el.title
                    }
                  : el
              )
            }
            : page
        )
      );
    }
  };

  // Get current data for slicers (either filtered or all data)
  const currentDataForSlicers = useMemo(() => {
    return filteredData || allData || [];
  }, [filteredData, allData]);

  // Check if there's any data available for filtering
  const hasDataForSlicers = currentDataForSlicers.length > 0;

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="app">
        <div className={`main-content ${showSlicerPanel || showCustomizePanel ? 'with-slicer' : ''}`}>
          <div className="canvas-container">
            {/* Slicer Panel */}
            {showSlicerPanel && (
              <div className="slicer-panel-container">
                {hasDataForSlicers ? (
                  <SlicerPanel
                    data={currentDataForSlicers}
                    onFiltersChange={handleSlicerFiltersChange}
                    isVisible={showSlicerPanel}
                    onToggleVisibility={() => setShowSlicerPanel(false)}
                  />
                ) : (
                  <div className="h-full flex items-center justify-center p-8">
                    <div className="text-center text-gray-500">
                      <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <h3 className="text-lg font-medium mb-2">No Data Available</h3>
                      <p className="text-sm mb-4">
                        To use slicers, first add data to any chart on the canvas.
                      </p>
                      <button
                        onClick={() => setShowSlicerPanel(false)}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      >
                        Close Slicers
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Chart Customization Panel */}
            {showCustomizePanel && (
              <div className="customize-panel-container">
                <ChartCustomizationPanel
                  selectedElement={selectedElement}
                  onCustomizationChange={handleCustomizationChange}
                  isVisible={showCustomizePanel}
                  onToggleVisibility={() => setShowCustomizePanel(false)}
                />
              </div>
            )}
            {showPivotTable ? (
              <div className="w-full h-full relative">
                <button
                  onClick={handleBackToCanvas}
                  className="absolute top-4 left-4 z-10 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                >
                  ← Back to Canvas
                </button>
                <CanvasPivotTable 
                  data={pivotTableData} 
                  onUpdate={() => {}}
                  elementId="pivot-table-main"
                />
              </div>
            ) : (
              pages.map(page => (
                              <Canvas
                key={page.id}
                elements={page.elements}
                setElements={(newElements) => handleElementsUpdate(page.id, newElements)}
                canvasSize={page.canvasSize}
                pageId={page.id}
                isActive={page.id === currentPageId}
                filteredData={filteredData}
                onDataUpdate={handleDataUpdate}
                onElementSelect={handleElementSelect}
                selectedElement={selectedElement}
              />
              ))
            )}
          </div>
          <Utilitybar
            onElementAdd={handleElementAdd}
            pages={pages}
            currentPageId={currentPageId}
            onPageAdd={handlePageAdd}
            onPageChange={handlePageChange}
            onPageRemove={handlePageRemove}
            onCanvasResize={handleCanvasResize}
            onExport={handleExport}
            onSave={handleSaveReport}
            onLoad={handleLoadReport}
            onNew={handleNewReport}
            onPivotTableDataUpdate={handlePivotTableDataUpdate}
            showPivotTable={showPivotTable}
            showSlicerPanel={showSlicerPanel}
            onToggleSlicerPanel={() => setShowSlicerPanel(!showSlicerPanel)}
            filteredData={filteredData}
            onDataUpdate={handleDataUpdate}
            selectedElement={selectedElement}
            showCustomizePanel={showCustomizePanel}
            onToggleCustomizePanel={() => setShowCustomizePanel(!showCustomizePanel)}
          />
          

        </div>
        {showExportModal && (
          <ExportModal
            onClose={() => setShowExportModal(false)}
            pages={pages}
          />
        )}
        {showLoadModal && (
          <LoadReportModal
            onClose={() => setShowLoadModal(false)}
            onLoad={onReportLoaded}
          />
        )}
        {showSaveModal && (
          <SaveReportModal
            onClose={() => setShowSaveModal(false)}
            onSave={onReportSaved}
            reportData={{ pages, currentPageId }}
            currentReportId={currentReportId}
            currentReportName={currentReportName}
          />
        )}
      </div>
    </DndProvider>
  );
}

export default App;
