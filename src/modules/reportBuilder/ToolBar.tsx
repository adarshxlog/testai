// @ts-nocheck
import React, { useState } from "react";
import { ChevronDown, ChevronUp, Settings } from "lucide-react";
import PageManager from "./PageManager"; // Ensure this import is correct

const Toolbar = ({
  pages,
  currentPageId,
  onPageAdd,
  onPageChange,
  onPageRemove,
  onCanvasResize,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleToolbar = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <div className="p-2 mx-4 mt-4">
      <div
        className="flex items-center justify-between cursor-pointer bg-gray-100 p-2 rounded-lg hover:bg-gray-200 transition-colors"
        onClick={toggleToolbar}
        role="button"
        aria-expanded={isOpen}
        aria-controls="page-settings-content"
      >
        <div className="flex items-center">
          <Settings className="w-6 h-6 text-gray-700" />
          <p className="font-semibold text-[1rem] ml-2">Page Settings</p>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-700" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-700" />
        )}
      </div>
      {isOpen && (
        <div
          id="page-settings-content"
          className="border-2 rounded-xl mt-2 p-2 bg-white shadow-md max-h-64 overflow-y-auto"
        >
          <hr className="mb-4" />
          <PageManager
            pages={pages}
            currentPageId={currentPageId}
            onPageAdd={onPageAdd}
            onPageChange={onPageChange}
            onPageRemove={onPageRemove}
            onCanvasResize={onCanvasResize}
          />
        </div>
      )}
    </div>
  );
};

export default Toolbar;