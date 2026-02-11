// @ts-nocheck
import React, { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import Utilitybar from './Utilitybar';
import Canvas from './Canvas';
import CanvasPivotTable from './CanvasPivotTable';
import ExportModal from './exportReports/ExportModal';
import LoadReportModal from './reportLoader/LoadReportModal';
import SaveReportModal from './reportLoader/SaveReportModal';
import SlicerPanel from './components/SlicerPanel';
import PowerBICustomizationPanel from './components/PowerBICustomizationPanel';
import './styles/App.css';

function App() {
  const [showExportModal, setShowExportModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [pages, setPages] = useState([
    { id: 1, elements: [], canvasSize: { width: 1600, height: 1000 } }
  ]);
  const [currentPageId, setCurrentPageId] = useState(1);
  const [showPivotTable, setShowPivotTable] = useState(false);
  const [pivotTableData, setPivotTableData] = useState(null);
  const [showSlicerPanel, setShowSlicerPanel] = useState(false);
  const [showCustomizePanel, setShowCustomizePanel] = useState(false);
  const [selectedElement, setSelectedElement] = useState(null);
  const [filteredData, setFilteredData] = useState<any[] | undefined>(undefined);
  const [globalFilters, setGlobalFilters] = useState<any[]>([]); // Store active filters globally
  const [currentReportId, setCurrentReportId] = useState(null);
  const [currentReportName, setCurrentReportName] = useState('');
  const [currentTableName, setCurrentTableName] = useState('');

  const handleExport = () => {
    setShowExportModal(true);
  };

  const handleToggleSlicerPanel = () => {
    setShowSlicerPanel(prev => !prev);
    if (showCustomizePanel) {
      setShowCustomizePanel(false);
    }
  };

  const handleToggleCustomizePanel = () => {
    setShowCustomizePanel(prev => !prev);
    if (showSlicerPanel) {
      setShowSlicerPanel(false);
    }
  };

  // Hard reset: clears all filters, filteredData, and forces charts back to original data
  const handleResetCharts = () => {
    setFilteredData(undefined);
    setGlobalFilters([]);
    // Clear filteredData and activeFilters from all elements on current page
    setPages(prevPages => prevPages.map(page => (
      page.id === currentPageId
        ? {
            ...page,
            elements: page.elements.map(el => ({
              ...el,
              filteredData: undefined,
              activeFilters: []
            }))
          }
        : page
    )));
    if (selectedElement) {
      setSelectedElement(prev => prev ? { ...prev, filteredData: undefined, activeFilters: [] } : prev);
    }
    // Close slicer panel so the slicers themselves get unmounted/re-initialized
    setShowSlicerPanel(false);
  };

  const handleDataUpdate = (newData, allFilters) => {
    // Store filters globally
    setGlobalFilters(allFilters || []);
    
    // Update filteredData for all charts - use stable reference check
    setFilteredData(prev => {
      // When all filters are cleared, reset to undefined so charts revert to original data
      if (!allFilters || allFilters.length === 0) {
        return undefined;
      }
      if (prev === newData) return prev;
      return newData;
    });
    
    // Apply filtered data to ALL elements on the current page (global filter effect)
    // When filters are cleared, set filteredData to undefined so charts revert
    const elementFilteredData = (!allFilters || allFilters.length === 0) ? undefined : newData;
    setPages(prevPages => prevPages.map(page => (
      page.id === currentPageId
        ? {
            ...page,
            elements: page.elements.map(el => ({
              ...el,
              filteredData: elementFilteredData,
              activeFilters: allFilters
            }))
          }
        : page
    )));
    
    // Also update selectedElement if it exists
    if (selectedElement) {
      setSelectedElement(prev => prev ? { ...prev, filteredData: newData, activeFilters: allFilters } : prev);
    }
  };


  const handleElementAdd = (element) => {
    // Check if pivot table is being added
    if (element.type === 'pivotTable') {
      // Enter pivot mode and create a virtual selected element so Customize works
      setShowPivotTable(true);
      setSelectedElement({
        id: 'pivot-table-main',
        type: 'pivotTable',
        customizations: { pivotLimits: { visibleRows: 0, visibleCols: 0 } },
      });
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
    // Find the highest page ID and add 1 to ensure unique IDs
    const maxPageId = pages.length > 0 ? Math.max(...pages.map(page => page.id)) : 0;
    const newPageId = maxPageId + 1;
    
    setPages([...pages, { 
      id: newPageId, 
      elements: [], 
      canvasSize: { width: 1600, height: 1000 } 
    }]);
    setCurrentPageId(newPageId);
  };

  const handlePageChange = (pageId) => {
    setCurrentPageId(pageId);
  };

  const handlePageRemove = (pageId) => {
    if (pages.length > 1) {
      const remainingPages = pages.filter(page => page.id !== pageId);
      setPages(remainingPages);
      
      // If we removed the current page, switch to another page
      if (pageId === currentPageId) {
        // Switch to the first remaining page
        if (remainingPages.length > 0) {
          setCurrentPageId(remainingPages[0].id);
        }
      }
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
    
    // Update selectedElement based on current page elements
    // NOTE: Do NOT set filteredData here — the slicer system is the sole owner of filteredData.
    // Setting it here caused a bug where element updates after slicer clearing would override
    // the undefined state, preventing charts from reverting to original data.
    const currentPage = pages.find(page => page.id === pageId);
    if (currentPage) {
      const elementsWithData = newElements.filter(element => element.chartData || element.data);
      if (elementsWithData.length > 0) {
        // Use the first element with data for filteredData
        const firstElementWithData = elementsWithData[0];
        if (firstElementWithData.chartData) {
          setFilteredData(firstElementWithData.chartData.rawData || []);
        } else if (firstElementWithData.data) {
          setFilteredData(firstElementWithData.data);
        }
      }
      if (selectedElement) {
        const updatedSelected = newElements.find(element => element.id === selectedElement.id);
        if (updatedSelected) {
          setSelectedElement(updatedSelected);
        }
      } else if (elementsWithData.length > 0) {
        // Set the first element as selected for customization if nothing is selected yet
        setSelectedElement(elementsWithData[0]);
      }
    }
  };

  const handleElementSelect = (element) => {
    setSelectedElement(element);
  };

  const handleSaveReport = () => {
    setShowSaveModal(true);
  };

  const handleLoadReport = () => {
    setShowLoadModal(true);
  };

  const handleNewReport = () => {
    // Clear current report tracking for new report
    setCurrentReportId(null);
    setCurrentReportName('');
    // Reset to default state
    setPages([{ id: 1, elements: [], canvasSize: { width: 1600, height: 1000 } }]);
    setCurrentPageId(1);
    setSelectedElement(null);
    setFilteredData([]);
    // Close any open modals
    setShowSaveModal(false);
    setShowLoadModal(false);
    setShowExportModal(false);
    setShowSlicerPanel(false);
    setShowCustomizePanel(false);
  };

  const onReportSaved = (savedReport) => {
    // Update current report tracking
    if (savedReport && savedReport.id) {
      setCurrentReportId(savedReport.id);
      setCurrentReportName(savedReport.name || savedReport.reportName);
    }
  };

  const onReportLoaded = (loadedReport) => {
    if (loadedReport && loadedReport.pages && loadedReport.currentPageId) {
      setPages(prevPages => {
        const mergedPages = [...prevPages];
        loadedReport.pages.forEach(loadedPage => {
          const existingPageIndex = mergedPages.findIndex(p => p.id === currentPageId);
          if (existingPageIndex !== -1) {
            // Merge elements of the current page with loaded page
            mergedPages[existingPageIndex] = {
              ...mergedPages[existingPageIndex],
              elements: [
                ...mergedPages[existingPageIndex].elements,
                ...loadedPage.elements
              ],
              canvasSize: loadedPage.canvasSize
            };
          } else {
            // If the current page doesn't exist (which shouldn't happen), add as a new page
            mergedPages.push({
              id: currentPageId,
              elements: loadedPage.elements,
              canvasSize: loadedPage.canvasSize
            });
          }
        });
        return mergedPages;
      });
      
      // Update current report tracking
      if (loadedReport.id) {
        setCurrentReportId(loadedReport.id);
        setCurrentReportName(loadedReport.name || loadedReport.reportName);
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
    // Clear pivot virtual selection when leaving pivot view
    setSelectedElement(null);
  };

  const currentPage = pages.find(p => p.id === currentPageId);
  const baseData = currentPage?.elements.find(el => Array.isArray(el.data))?.data ?? [];

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="app">
        <div className={`main-content ${showCustomizePanel ? 'with-customize-panel' : ''}`}>
          <div className="canvas-container">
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
                  customizations={selectedElement?.customizations}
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
                  onElementSelect={handleElementSelect}
                  showCustomizePanel={showCustomizePanel}
                  filteredData={filteredData}
                />
              ))
            )}
          </div>
          {showCustomizePanel && selectedElement && (
            <PowerBICustomizationPanel
              selectedElement={selectedElement}
              onCustomizationChange={(customizations) => {
                // Update the selected element with new customizations
                setSelectedElement(prev => ({ ...prev, customizations }));
                // Update the element in the pages array
                setPages(prevPages =>
                  prevPages.map(page =>
                    page.id === currentPageId
                      ? {
                          ...page,
                          elements: page.elements.map(element =>
                            element.id === selectedElement.id
                              ? { ...element, customizations }
                              : element
                          )
                        }
                      : page
                  )
                );
              }}
              onClose={() => setShowCustomizePanel(false)}
            />
          )}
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
            onToggleSlicerPanel={handleToggleSlicerPanel}
            filteredData={filteredData}
            onDataUpdate={handleDataUpdate}
            selectedElement={selectedElement}
            showCustomizePanel={showCustomizePanel}
            onToggleCustomizePanel={handleToggleCustomizePanel}
            currentReportId={currentReportId}
            onSelectedTableChange={setCurrentTableName}
            onResetCharts={handleResetCharts}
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
            reportData={{ 
              pages, 
              currentPageId,
              selectedElement,
              filteredData,
              timestamp: new Date().toISOString()
            }}
            currentReportId={currentReportId}
            currentReportName={currentReportName}
          />
        )}
        {showSlicerPanel && (
          <SlicerPanel
           data={baseData}
           tableName={currentTableName}
           onFiltersChange={handleDataUpdate}
           isVisible={showSlicerPanel}
           onToggleVisibility={() => setShowSlicerPanel(false)}
            instanceId={`page-${currentPageId}`}
            chartType="global"
          />
        )}
      </div>
    </DndProvider>
  );
}

export default App;
