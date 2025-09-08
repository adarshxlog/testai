// @ts-nocheck
import axios from "axios"

// const API_BASE_URL = "https://newbi-tsn1.onrender.com/api"
const API_BASE_URL = "https://backend.projas.in/api"

// const API_BASE_URL = "http://localhost:6001/api"

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  console.log("Token from localStorage:", token ? "Present" : "Missing");
  return {
    'Authorization': token ? `Bearer ${token}` : '',
    'Content-Type': 'application/json',
  };
}; 

export const saveReport = async (name, data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/reports`, { name, data }, {
      headers: getAuthHeaders()
    })
    return response.data
  } catch (error) {
    console.error("Error saving report to server:", error)
    throw error
  }
}

export const updateReport = async (id, name, data) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/reports/${id}`, { name, data }, {
      headers: getAuthHeaders()
    })
    return response.data
  } catch (error) {
    console.error("Error updating report to server:", error)
    throw error
  }
}

export const loadReports = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/reports`, {
      headers: getAuthHeaders()
    })
    console.log("API Response:", response.data)
    console.log("Response structure:", Object.keys(response.data))
    
    // Check if response.data.data exists, otherwise return response.data directly
    if (response.data && response.data.data) {
      console.log("Using response.data.data:", response.data.data)
      return response.data.data
    } else if (Array.isArray(response.data)) {
      console.log("Using response.data directly (array):", response.data)
      return response.data
    } else {
      console.log("Unexpected response structure:", response.data)
      return []
    }
  } catch (error) {
    console.error("Error loading reports from server:", error)
    console.error("Error response:", error.response?.data)
    console.error("Error status:", error.response?.status)
    throw error
  }
}

export const loadReport = async (id) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/reports/${id}`, {
      headers: getAuthHeaders()
    })
    if (response.data && response.data.data) {
      return response.data.data 
    } else {
      throw new Error("Invalid report data structure")
    }
  } catch (error) {
    console.error("Error loading report from server:", error)
    throw error 
  }
}

export const deleteReport = async (id) => {
  try {
    // Use local backend for delete operations since production API doesn't support DELETE
    console.log("Using local backend for delete operation")
    const response = await axios.delete(`${LOCAL_API_BASE_URL}/reports/${id}`, {
      headers: {
        'Content-Type': 'application/json'
      }
    })
    return response.data
  } catch (error) {
    console.error("Error deleting report from local server:", error)
    
    // If local backend fails, try production API as fallback
    try {
      console.log("Trying production API as fallback for delete operation")
      const response = await axios.delete(`${API_BASE_URL}/reports/${id}`, {
        headers: getAuthHeaders()
      })
      return response.data
    } catch (fallbackError) {
      console.error("Error deleting report from production server:", fallbackError)
      throw new Error("Delete operation failed on both local and production servers. Please ensure the local backend is running.")
    }
  }
}

