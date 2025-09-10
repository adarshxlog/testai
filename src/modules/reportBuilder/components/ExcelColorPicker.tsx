// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';

interface ExcelColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
  className?: string;
}

const ExcelColorPicker: React.FC<ExcelColorPickerProps> = ({
  value,
  onChange,
  label,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Excel-style color palette
  const colorPalette = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF',
    '#800000', '#008000', '#000080', '#808000', '#800080', '#008080', '#C0C0C0', '#808080',
    '#FF9999', '#99FF99', '#9999FF', '#FFFF99', '#FF99FF', '#99FFFF', '#FFCC99', '#CCFF99',
    '#CC99FF', '#FFCCCC', '#CCFFCC', '#CCCCFF', '#FFFFCC', '#FFCCFF', '#CCFFFF', '#F0F0F0'
  ];

  const handleColorSelect = (color: string) => {
    onChange(color);
    setIsOpen(false);
  };

  // Handle clicking outside to close picker
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div ref={pickerRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-sm text-gray-700 mb-1">{label}</label>
      )}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
          }}
          className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <div
            className="w-6 h-6 border border-gray-300 rounded"
            style={{ backgroundColor: value }}
          />
          <span className="text-sm text-gray-700">{value.toUpperCase()}</span>
          <ChevronDown className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-50 p-3">
          <div className="grid grid-cols-8 gap-1">
            {colorPalette.map((color) => (
              <button
                key={color}
                type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleColorSelect(color);
                  }}
                className={`w-6 h-6 border border-gray-300 rounded hover:scale-110 transition-transform ${
                  value === color ? 'ring-2 ring-blue-500' : ''
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          <div className="mt-2 pt-2 border-t border-gray-200">
            <input
              type="color"
              value={value}
                onChange={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleColorSelect(e.target.value);
                }}
              className="w-full h-8 border border-gray-300 rounded cursor-pointer"
            />
            <p className="text-xs text-gray-500 mt-1">Custom color</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExcelColorPicker;