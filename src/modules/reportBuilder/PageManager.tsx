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
    <div className="flex flex-col items-center w-full px-4">
      {/* Page Controls */}
      <div className="flex items-center justify-between w-full mb-2 px-2 py-1 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-700">Pages:</span>
          <div className="flex items-center gap-0.5 bg-white px-1 rounded-md shadow-sm border border-gray-200">
            <button
              className="p-0.5 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent"
              onClick={handlePageRemove}
              disabled={pages.length === 1}
              title="Remove current page"
            >
              <Minus size={12} strokeWidth={2.5} />
            </button>
            <div className="px-2 py-0.5 font-bold text-sm text-indigo-600 min-w-[1.5rem] text-center">
              {pages.length}
            </div>
            <button
              className="p-0.5 text-green-600 hover:bg-green-50 rounded transition-colors"
              onClick={handlePageAdd}
              title="Add new page"
            >
              <Plus size={12} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Size Controls */}
      <div className="w-full mb-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center justify-center gap-2">
          <div className="flex flex-col flex-1">
            <label className="text-[10px] text-gray-500 mb-0.5 font-medium">Width</label>
            <input
              id="width"
              type="number"
              className="text-xs px-2 py-1 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
              value={canvasSize.width}
              onChange={(e) => handleCanvasResize('width', e.target.value)}
              min="100"
              max="5000"
              step="50"
            />
          </div>

          <div className="flex items-center text-gray-400 mt-3">
            <span className="text-xs">×</span>
          </div>

          <div className="flex flex-col flex-1">
            <label className="text-[10px] text-gray-500 mb-0.5 font-medium">Height</label>
            <input
              id="height"
              type="number"
              className="text-xs px-2 py-1 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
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
        <h4 className="text-[10px] font-semibold text-gray-600 mb-1 uppercase tracking-wide">
          All Pages
        </h4>
        <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-1 custom-scrollbar">
          {pages.map((page, index) => (
            <div
              key={page.id}
              className={`flex items-center justify-between px-2 py-1.5 rounded-md cursor-pointer transition-all duration-200 border ${
                currentPageId === page.id
                  ? 'bg-blue-50 border-blue-400 shadow-sm'
                  : 'bg-white border-gray-200 hover:border-blue-300'
              }`}
              onClick={() => onPageChange(page.id)}
            >
              <div className="flex items-center gap-2">
                <div className={`flex items-center justify-center w-5 h-5 rounded-full font-bold text-xs ${
                  currentPageId === page.id 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <div className="flex flex-col">
                  <span className={`font-medium text-xs ${
                    currentPageId === page.id ? 'text-blue-700' : 'text-gray-700'
                  }`}>
                    Page {index + 1}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                <button
                  className={`p-1 rounded-md transition-colors ${
                    currentPageId === page.id
                      ? 'text-blue-400 hover:text-red-500 hover:bg-red-50'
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
                  <CircleX size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e0;
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a0aec0;
        }
      `}</style>
    </div>
  );
}

export default PageManager;