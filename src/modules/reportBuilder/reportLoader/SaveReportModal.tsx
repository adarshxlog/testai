// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { saveReport, updateReport } from '../apiRoutes/api';
import ErrorPopup from '../errorModals/ErrorPopup';

function SaveReportModal({ onClose, onSave, reportData, currentReportId, currentReportName }) {
  const [reportName, setReportName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  // Initialize report name if editing existing report
  useEffect(() => {
    console.log('SaveReportModal - currentReportId:', currentReportId, 'currentReportName:', currentReportName);
    if (currentReportName) {
      setReportName(currentReportName);
    }
  }, [currentReportName, currentReportId]);

  // Update the handleSave function
  const handleSave = async () => {
    if (!reportName.trim()) {
      setError('Please enter a report name');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      let result;
      if (currentReportId) {
        // Update existing report
        console.log('Updating existing report with ID:', currentReportId, 'name:', reportName);
        console.log('Report data being sent:', reportData);
        const response = await updateReport(currentReportId, reportName, reportData);
        result = response.data || response;
        console.log('Update result:', result);
      } else {
        // Create new report
        console.log('Creating new report with name:', reportName);
        const response = await saveReport(reportName, reportData);
        result = response.data || response;
        console.log('Save result:', result);
      }
      onSave(result);
      onClose();
    } catch (err) {
      console.error('Failed to save report:', err);
      setError('Failed to save report. Please try again.');
      setShowErrorPopup(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleNew = async () => {
    if (!reportName.trim()) {
      setError('Please enter a report name');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      // Always create new report
      console.log('Creating new report with name:', reportName);
      const result = await saveReport(reportName, reportData);
      console.log('Save result:', result);
      onSave(result);
      onClose();
    } catch (err) {
      console.error('Failed to create new report:', err);
      setError('Failed to create new report. Please try again.');
      setShowErrorPopup(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3 text-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {currentReportId ? 'Save or Create New Report' : 'Save New Report'}
          </h3>
          <div className="mt-2 px-7 py-3">
            <input
              type="text"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              placeholder="Enter report name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          </div>
          <div className="items-center px-4 py-3">
            {currentReportId ? (
              <>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  {isSaving ? 'Saving...' : 'Save (Update)'}
                </button>
                <button
                  onClick={handleNew}
                  disabled={isSaving}
                  className="mt-3 px-4 py-2 bg-green-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-300"
                >
                  {isSaving ? 'Creating...' : 'New (Create)'}
                </button>
                <button
                  onClick={onClose}
                  className="mt-3 px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="px-4 py-2 bg-blue-500 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  {isSaving ? 'Saving...' : 'Save New Report'}
                </button>
                <button
                  onClick={onClose}
                  className="mt-3 px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      {showErrorPopup && (
        <ErrorPopup message={error} onClose={() => setShowErrorPopup(false)} />
      )}
    </div>
  );
}

export default SaveReportModal;

