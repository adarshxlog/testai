// @ts-nocheck
import { CircleX, Plus, Minus } from 'lucide-react';
import React, { useState, useEffect } from 'react';

function PageManager({ pages, currentPageId, onPageAdd, onPageChange, onPageRemove, onCanvasResize }) {
  const [canvasSize, setCanvasSize] = useState({ width: 1200, height: 800 });

  // Update canvas size when current page changes
  useEffect(() => {
    const currentPage = pages.find(page => page.id === currentPageId);
    if (currentPage?.canvasSize) {
      setCanvasSize(currentPage.canvasSize);
    }
  }, [currentPageId, pages]);

  const handleCanvasResize = (name, value) => {
    const newSize = {
      ...canvasSize,
      [name]: parseInt(value, 10),
    };
    setCanvasSize(newSize);
    onCanvasResize(currentPageId, newSize);
  };

  const handlePageAdd = () => {
    onPageAdd();
  };

  const handlePageRemove = () => {
    if (pages.length > 1) {
      onPageRemove(currentPageId);
    }
  };

  return (
    <div className="flex flex-col items-center w-full px-2">
      {/* Page Controls */}
      <div className="flex items-center justify-between w-full mb-4 px-4 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-700">Pages:</span>
          <div className="flex items-center gap-0.5 bg-white px-2  rounded-md shadow-sm border border-gray-200">
            <button
              className="p-0.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              onClick={handlePageRemove}
              disabled={pages.length === 1}
              title="Remove current page"
            >
              <Minus size={14} strokeWidth={2.5} />
            </button>
            <div className="px-3 py-0.5 font-bold text-base text-indigo-600 min-w-[2rem] text-center">
              {pages.length}
            </div>
            <button
              className="p-0.5 text-green-600 hover:bg-green-50 rounded transition-colors"
              onClick={handlePageAdd}
              title="Add new page"
            >
              <Plus size={14} strokeWidth={2.5} />
            </button>
          </div>
        </div>
        {/* <div className="text-xs text-gray-500 bg-white px-2 py-1.5 rounded border border-gray-200">
          Current: {pages.findIndex(p => p.id === currentPageId) + 1}
        </div> */}
      </div>

      {/* Canvas Size Controls */}
      <div className="w-full mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        {/* <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
          Canvas Dimensions
        </h4> */}
        <div className="flex items-center justify-center gap-4">
          <div className="flex flex-col flex-1">
            <label className="text-xs text-gray-500 mb-1 font-medium">Width (px)</label>
            <input
              id="width"
              type="number"
              className="text-sm px-3 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={canvasSize.width}
              onChange={(e) => handleCanvasResize('width', e.target.value)}
              min="100"
              max="5000"
              step="50"
            />
          </div>

          <div className="flex items-center text-gray-400 mt-5">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 8h12M8 2v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>

          <div className="flex flex-col flex-1">
            <label className="text-xs text-gray-500 mb-1 font-medium">Height (px)</label>
            <input
              id="height"
              type="number"
              className="text-sm px-3 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={canvasSize.height}
              onChange={(e) => handleCanvasResize('height', e.target.value)}
              min="100"
              max="5000"
              step="50"
            />
          </div>
        </div>
      </div>

      {/* Pages List */}
      <div className="w-full">
        <h4 className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">
          All Pages
        </h4>
        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
          {pages.map((page, index) => (
            <div
              key={page.id}
              className={`flex items-center justify-between px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 border-2 ${
                currentPageId === page.id
                  ? 'bg-gradient-to-r from-blue-500 to-indigo-500 border-blue-600 shadow-md transform scale-[1.02]'
                  : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm'
              }`}
              onClick={() => onPageChange(page.id)}
            >
              <div className="flex items-center gap-3">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                  currentPageId === page.id 
                    ? 'bg-white text-blue-600' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <div className="flex flex-col">
                  <span className={`font-semibold text-sm ${
                    currentPageId === page.id ? 'text-white' : 'text-gray-700'
                  }`}>
                    Page {index + 1}
                  </span>
                  <span className={`text-xs ${
                    currentPageId === page.id ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {page.canvasSize.width} × {page.canvasSize.height}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {currentPageId === page.id && (
                  <span className="px-2 py-0.5 text-xs font-semibold bg-white text-blue-600 rounded-full">
                    Active
                  </span>
                )}
                <button
                  className={`p-1.5 rounded-md transition-colors ${
                    currentPageId === page.id
                      ? 'text-white hover:bg-white/20'
                      : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (pages.length > 1) {
                      onPageRemove(page.id);
                    }
                  }}
                  disabled={pages.length === 1}
                  title={pages.length === 1 ? "Cannot delete the last page" : "Delete this page"}
                >
                  <CircleX size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e0;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a0aec0;
        }
      `}</style>
    </div>
  );
}

export default PageManager;