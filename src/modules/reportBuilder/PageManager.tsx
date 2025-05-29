// @ts-nocheck
import { CircleX, Plus, Minus } from 'lucide-react';
import React, { useState } from 'react';

function PageManager({ pages, currentPageId, onPageAdd, onPageChange, onPageRemove, onCanvasResize }) {
  const [canvasSize, setCanvasSize] = useState({ width: 1200, height: 800 });

  const handleCanvasResize = (name, value) => {
    setCanvasSize((prevSize) => ({
      ...prevSize,
      [name]: parseInt(value, 10),
    }));
    onCanvasResize(currentPageId, { ...canvasSize, [name]: parseInt(value, 10) });
  };

  const handlePageAdd = () => {
    onPageAdd();
    onPageChange(pages.length + 1);
  };

  const handlePageRemove = (pageId) => {
    if (pages.length > 1) {
      onPageRemove(pageId);
      onPageChange(currentPageId > pageId ? currentPageId - 1 : currentPageId);
    }
  };

  return (
    <div className="flex flex-col items-center h-auto sm:h-44 w-full px-2">
      <div className="flex items-center justify-center mb-1">
        <p className='text-xs sm:text-sm mr-3 sm:mr-5'>Page:</p>
        <button
          className="px-1.5 py-0.5 sm:px-2 sm:py-1 mr-1 sm:mr-2 text-gray-600 border border-gray-600 rounded hover:bg-gray-200"
          onClick={() => handlePageRemove(currentPageId)}
          disabled={pages.length === 1}
        >
          <Minus size={10} />
        </button>
        <div className="px-1.5 py-0.5 font-medium text-sm">{pages.length}</div>
        <button
          className="px-1.5 py-0.5 sm:px-2 sm:py-1 ml-1 sm:ml-2 text-gray-600 border border-gray-600 rounded hover:bg-gray-200"
          onClick={handlePageAdd}
        >
          <Plus size={10} />
        </button>
      </div>

      <div className="flex items-center justify-center mb-2 mt-1 gap-2 sm:gap-4 w-full">
        <div className="flex flex-col">
          <div className="relative">
            <input
              id="width"
              type="number"
              className="text-right text-xs sm:text-sm pl-7 py-0.5 w-20 sm:w-24 border border-gray-300 rounded"
              value={canvasSize.width}
              onChange={(e) => handleCanvasResize('width', e.target.value)}
              min="100"
              max="5000"
            />
            <span className="absolute left-1.5 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
              Width:
            </span>
          </div>
        </div>

        <div className="flex flex-col">
          <div className="relative">
            <input
              id="height"
              type="number"
              className="text-right text-xs sm:text-sm pl-7 py-0.5 w-20 sm:w-24 border border-gray-300 rounded"
              value={canvasSize.height}
              onChange={(e) => handleCanvasResize('height', e.target.value)}
              min="100"
              max="5000"
            />
            <span className="absolute left-1.5 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">
              Height:
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center max-h-24 overflow-y-auto w-full px-1 sm:px-2">
        {pages.map((page) => (
          <div
            key={page.id}
            className={`flex items-center justify-between w-full max-w-[12rem] px-2 py-1 mb-1.5 border border-gray-300 cursor-pointer rounded-lg ${
              currentPageId === page.id ? 'bg-gray-200' : 'hover:bg-gray-100'
            }`}
            onClick={() => onPageChange(page.id)}
          >
            <div className="flex items-center">
              <span className="mr-1.5 font-medium text-sm">Page {page.id}</span>
              {currentPageId === page.id && (
                <span className="px-1.5 py-0.5 text-sm text-white bg-green-500 rounded">
                  Current
                </span>
              )}
            </div>
            <button
              className="text-gray-500 hover:text-gray-700 ml-0.5"
              onClick={(e) => {
                e.stopPropagation();
                handlePageRemove(page.id);
              }}
            >
              <CircleX size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PageManager;