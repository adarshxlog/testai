// @ts-nocheck
import React, { useState, useEffect } from "react"
import { loadReports, loadReport, deleteReport } from "../apiRoutes/api"
import ErrorPopup from "../errorModals/ErrorPopup"
import { X, Lock, Globe, User, Trash2 } from "lucide-react"

function LoadReportModal({ onClose, onLoad }) {
  const [savedReports, setSavedReports] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [showErrorPopup, setShowErrorPopup] = useState(false)
  const [deletingReportId, setDeletingReportId] = useState(null)

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError("Please log in to view reports.");
          setShowErrorPopup(true);
          setSavedReports([]);
          setIsLoading(false);
          return;
        }

        const reports = await loadReports()
        console.log("Loaded reports:", reports)
        
        if (Array.isArray(reports)) {
          console.log("Setting reports array with length:", reports.length)
          console.log("First report structure:", reports[0])
        console.log("First report guid:", reports[0]?.guid)
        console.log("First report id:", reports[0]?.id)
        console.log("All reports sample:", reports.slice(0, 3).map(r => ({ guid: r.guid, id: r.id, name: r.name })))
        console.log("Report 0 full structure:", JSON.stringify(reports[0], null, 2))
          setSavedReports(reports)
        } else {
          console.log("Reports is not an array, setting empty array")
          setSavedReports([])
        }
        
        console.log("Setting isLoading to false")
        setIsLoading(false)
      } catch (err) {
        console.error("Failed to fetch reports:", err)
        setError("Failed to fetch reports. Please try again.")
        setShowErrorPopup(true)
        setSavedReports([])
        setIsLoading(false)
      }
    };

    fetchReports();
  }, [])



  const handleLoad = async (reportId: string) => {
    try {
      console.log("Loading report with ID:", reportId)
      const response = await loadReport(reportId)
      console.log("Loaded report response:", response)
      
      const reportData = response.data || response;
      console.log("Report data:", reportData)
      
      if (reportData) {
        const reportMetadata = savedReports.find(r => r.id === reportId || r.guid === reportId)
        console.log("Found report metadata:", reportMetadata)
        
        const reportWithMetadata = {
          ...reportData,
          id: reportId,
          name: reportMetadata?.name || reportData.name || 'Unknown Report'
        }
        console.log("Sending to onLoad:", reportWithMetadata)
        onLoad(reportWithMetadata)
        onClose()
      }
    } catch (err) {
      console.error("Failed to load report:", err)
      setError("Failed to load report. Please try again.")
      setShowErrorPopup(true)
    }
  }

  const handleDelete = async (reportId) => {
    if (window.confirm("Are you sure you want to delete this report?")) {
      try {
        console.log("Deleting report with ID:", reportId)
        setDeletingReportId(reportId)
        await deleteReport(reportId)
        setSavedReports(savedReports.filter((report) => report.id !== reportId))
      } catch (err) {
        console.error("Failed to delete report:", err)
        setError("Failed to delete report. Please try again.")
        setShowErrorPopup(true)
      } finally {
        setDeletingReportId(null)
      }
    }
  }

  const getReportColor = (index) => {
    const colors = ["bg-blue-50", "bg-green-50", "bg-yellow-50", "bg-purple-50", "bg-pink-50"]
    return colors[index % colors.length]
  }

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-3 border w-full max-w-3xl shadow-lg rounded-md bg-white">
        <div className="absolute top-2 right-2">
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <span className="sr-only">Close</span>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-2 text-center">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Load Report</h3>
          <p className="text-sm text-gray-500 mt-1">Click on a report to load it. Use the trash icon to delete reports.</p>
          <div className="mt-2 px-2 py-2">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="ml-2">Loading reports...</span>
              </div>
            ) : savedReports && savedReports.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {savedReports.map((report, index) => (
                          <div key={report.id} className={`${getReportColor(index)} rounded-lg shadow-sm p-2 relative`}>
          <button
            onClick={() => {
              console.log("Clicking report:", report)
              console.log("Using id:", report.id)
              handleLoad(report.id)
            }}
                      className="w-full text-left hover:bg-opacity-80 rounded-lg transition duration-150 ease-in-out"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-medium text-sm truncate">{report.name || 'Unnamed Report'}</span>
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        <span>{report.created_at ? new Date(report.created_at).toLocaleDateString() : 'No date'}</span>
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        <span>ID: {report.id}</span>
                      </div>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        console.log("Deleting report with id:", report.id)
                        handleDelete(report.id)
                      }}
                      className="absolute top-1 right-1 p-1 text-gray-400 hover:text-red-500 focus:outline-none"
                      disabled={deletingReportId === report.id}
                    >
                      <span className="sr-only">Delete</span>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <p>No saved reports found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      {showErrorPopup && <ErrorPopup message={error} onClose={() => setShowErrorPopup(false)} />}
    </div>
  )
}

export default LoadReportModal

