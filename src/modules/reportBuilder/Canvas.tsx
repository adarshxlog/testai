// @ts-nocheck
import React, { useState } from 'react';
import { useDrop } from 'react-dnd';
import { Rnd } from 'react-rnd';
import ElementRenderer from './ElementRenderer';
import { CircleX } from 'lucide-react';

function Canvas({ elements, setElements, canvasSize, pageId, isActive, onElementSelect, showCustomizePanel, filteredData }) {
  const [hoveredElement, setHoveredElement] = useState(null);
  const [focusedElementId, setFocusedElementId] = useState(null); // Track focused element for z-index
  
  const [, drop] = useDrop(() => ({
    accept: 'element',
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset();
      const canvasRect = document.querySelector(`.canvas-page-${pageId}`).getBoundingClientRect();
      
      const position = {
        x: offset.x - canvasRect.left,
        y: offset.y - canvasRect.top,
      };

      const newElement = {
        id: Date.now(),
        type: item.type,
        position,
        size: { width: 400, height: 300 },
        zIndex: elements.length + 1, // New elements get highest z-index
      };

      setElements([...elements, newElement]);
    },
  }));

  const handleElementUpdate = (id, updates) => {
    setElements(elements.map(el => 
      el.id === id ? { ...el, ...updates } : el
    ));
  };

  const handleElementRemove = (id) => {
    setElements(elements.filter(el => el.id !== id));
    if (focusedElementId === id) {
      setFocusedElementId(null);
    }
  };

  // Bring element to front when clicked/focused
  const bringToFront = (elementId) => {
    setFocusedElementId(elementId);
    
    // Find the maximum z-index among all elements
    const maxZIndex = Math.max(...elements.map(el => el.zIndex || 0), 0);
    
    // Update the clicked element to have the highest z-index
    setElements(elements.map(el => 
      el.id === elementId 
        ? { ...el, zIndex: maxZIndex + 1 } 
        : el
    ));
  };

  // Grid size in pixels
  const gridSize = 15;

  return (
    <div 
      className={`canvas-wrapper ${isActive ? '' : 'hidden'}`} 
      style={{ 
        overflow: 'auto', 
        maxHeight: '100vh',
        margin: showCustomizePanel ? '0' : 'auto',
        display: 'flex',
        justifyContent: showCustomizePanel ? 'flex-start' : 'center'
      }}
    >
      <div
        ref={drop}
        className={`canvas canvas-page-${pageId}`}
        style={{
          width: canvasSize.width,
          height: canvasSize.height,
          position: 'relative',
          backgroundColor: 'white',
          backgroundImage: `
            linear-gradient(to right, #f0f0f0 1px, transparent 1px),
            linear-gradient(to bottom, #f0f0f0 1px, transparent 1px)
          `,
          backgroundSize: `${gridSize}px ${gridSize}px`,
          margin: showCustomizePanel ? '0' : '0 auto',
          boxShadow: '0 0 10px rgba(0,0,0,0.1)',
          display: isActive ? 'block' : 'none', // Hide inactive pages
        }}
        onClick={(e) => {
          // Deselect when clicking on canvas background (not on an element)
          if (e.target === e.currentTarget) {
            setFocusedElementId(null);
          }
        }}
      >
        {elements.map((element, index) => (
          <Rnd
            key={element.id}
            size={{ width: element.size.width, height: element.size.height }}
            position={{ x: element.position.x, y: element.position.y }}
            style={{ 
              zIndex: element.zIndex || index + 1,
              // Add visual indicator for focused element
              outline: focusedElementId === element.id ? '2px solid #3b82f6' : 'none',
              outlineOffset: '2px',
            }}
            onDragStart={() => bringToFront(element.id)}
            onDragStop={(e, d) => {
              // Snap to grid
              const newX = Math.round(d.x / gridSize) * gridSize;
              const newY = Math.round(d.y / gridSize) * gridSize;
              handleElementUpdate(element.id, { 
                position: { x: newX, y: newY } 
              });
            }}
            onResizeStart={() => bringToFront(element.id)}
            onResizeStop={(e, direction, ref, delta, position) => {
              // Snap size to grid
              const newWidth = Math.round(parseInt(ref.style.width, 10) / gridSize) * gridSize;
              const newHeight = Math.round(parseInt(ref.style.height, 10) / gridSize) * gridSize;
              handleElementUpdate(element.id, {
                size: {
                  width: newWidth,
                  height: newHeight,
                },
                position,
              });
            }}
            bounds="parent"
            dragGrid={[gridSize, gridSize]}
            resizeGrid={[gridSize, gridSize]}
          >
            <div 
              className="canvas-element relative" 
              style={{ 
                width: '100%', 
                height: '100%',
                backgroundColor: 'white',
                boxShadow: focusedElementId === element.id 
                  ? '0 4px 12px rgba(59, 130, 246, 0.3)' 
                  : '0 2px 4px rgba(0,0,0,0.1)',
                borderRadius: '4px',
                // Allow chart shadows to render outside card when enabled; otherwise keep original clipping
                overflow: (element?.customizations && element.customizations.shadow?.enabled) ? 'visible' : 'hidden',
                transition: 'box-shadow 0.2s ease',
              }}
              onMouseEnter={() => setHoveredElement(element.id)}
              onMouseLeave={() => setHoveredElement(null)}
              onClick={(e) => {
                e.stopPropagation();
                bringToFront(element.id);
                onElementSelect && onElementSelect(element);
              }}
            >
              <ElementRenderer 
                element={element} 
                onUpdate={handleElementUpdate} 
                filteredData={element.filteredData || filteredData}
              />
              {hoveredElement === element.id && (
                <div className="element-controls absolute top-2 right-2">
                  <button type="button" className="bg-white rounded-md p-1 inline-flex items-center justify-center text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500"
                  onClick={() => handleElementRemove(element.id)}>
                    <span className="sr-only">Close menu</span>
                    <svg className="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      {/* <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /> */}
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </Rnd>
        ))}
      </div>
    </div>
  );
}

export default Canvas;
