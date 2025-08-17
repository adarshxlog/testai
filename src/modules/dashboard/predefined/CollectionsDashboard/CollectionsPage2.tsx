"use client"

import { useState, useEffect } from "react"
import { dashboardAPI, CollectionsData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

export default function CollectionsPage2() {
  const [dashboardData, setDashboardData] = useState<CollectionsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getCollectionsDashboard()
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching collections dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading velocity data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading dashboard: {error}</p>
          <button 
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  // Use actual data or fallback to dummy data
  const salespersonData = dashboardData.velocityDaysBySalesPerson.length > 0 
    ? dashboardData.velocityDaysBySalesPerson.map(item => ({
        name: item.salesPerson.length > 15 ? item.salesPerson.substring(0, 15) + '...' : item.salesPerson,
        value: item.velocityDays
      }))
    : [
        { name: "Siva Kumar", value: 102.67 },
        { name: "Sachin Gokhale", value: 59.89 },
        { name: "Nitin Jain", value: 52.0 },
        { name: "Srini Sir", value: 32.63 },
        { name: "K.Srinivas", value: 31.86 },
        { name: "Sundar Sampath", value: 24.0 },
        { name: "Mugundan Thirumalai", value: 21.41 },
        { name: "Subramanian G", value: 17.43 },
        { name: "Ram Narayanan", value: 17.0 },
        { name: "Mugundan Thirumalai", value: 16.47 },
        { name: "Prabhu R", value: 13.91 },
        { name: "Chandibaram Iyer", value: 11.8 },
        { name: "Manish Aggarwal", value: 6.0 },
      ];

  const customerData = dashboardData.velocityDaysByCustomer.length > 0 
    ? dashboardData.velocityDaysByCustomer.map(item => ({
        name: item.customer.length > 20 ? item.customer.substring(0, 20) + '...' : item.customer,
        value: item.velocityDays
      }))
    : [
        { name: "70mm Digiverse Private Ltd", value: 102.67 },
        { name: "Accurex Biomedical Pvt Ltd", value: 90.0 },
        { name: "A-1 Fence Products Company ...", value: 59.89 },
        { name: "A Z SPORTS LENS LLP", value: 52.0 },
        { name: "91DE SOLUTIONS PRIVATE L...", value: 30.88 },
        { name: "3C3 India Private Limited", value: 23.13 },
        { name: "AB Mauri India Private Limited", value: 21.44 },
        { name: "Acrannolife Genomics Pvt Ltd", value: 21.0 },
        { name: "ACT CAPITAL FOUNDATI...", value: 20.76 },
        { name: "Aerostrovil Energy Pvt. Ltd.", value: 19.67 },
        { name: "42 Card Solutions Private Li...", value: 16.81 },
        { name: "ABILITIES INDIA PISTONS ...", value: 16.26 },
        { name: "ABSOLUTE BARBEQUE PRIVATE LI...", value: 11.8 },
        { name: "Acalpo Pte Ltd", value: 9.92 },
        { name: "5-Curves Business Ventures P...", value: 6.0 },
      ];

  // Get max customer and sales person info
  const maxCustomer = dashboardData.maxCustomerVelocityDays.length > 0 
    ? dashboardData.maxCustomerVelocityDays[0] 
    : { name: "Bridgelabz Solutions Pvt Ltd", value: 729 };

  const maxSalesPerson = dashboardData.maxSalesPersonVelocityDays.length > 0 
    ? dashboardData.maxSalesPersonVelocityDays[0] 
    : { name: "Parag Vyavahare", value: 729 };

  const maxScale = Math.max(
    Math.max(...salespersonData.map(item => item.value)),
    Math.max(...customerData.map(item => item.value)),
    100
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Top Information Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="border-2 border-gray-400 bg-white p-6 text-center">
          <div className="text-lg font-medium text-gray-800">
            The Customer with Max Velocity days is {maxCustomer.name} with {maxCustomer.value} days
          </div>
        </div>
        <div className="border-2 border-gray-400 bg-white p-6 text-center">
          <div className="text-lg font-medium text-gray-800">
            The Sales person with Max Velocity days is {maxSalesPerson.name} with {maxSalesPerson.value} days
          </div>
        </div>
      </div>

      {/* Velocity Days by Salesperson Chart */}
      <div className="mb-8 border border-gray-400 bg-white">
        <div className="bg-purple-700 text-white text-center py-3">
          <h2 className="text-xl font-semibold underline">Velocity Days by Salesperson</h2>
        </div>
        <div className="p-6">
          {salespersonData.length > 0 ? (
            <div className="relative">
              <div className="absolute left-0 top-0 text-sm text-gray-600">{Math.round(maxScale)}</div>
              <div className="absolute left-0 top-1/2 text-sm text-gray-600">{Math.round(maxScale / 2)}</div>
              <div className="absolute left-0 bottom-0 text-sm text-gray-600">0</div>
              <div className="ml-8 flex items-end justify-between h-80 gap-2">
                {salespersonData.map((item, index) => (
                  <div key={index} className="flex flex-col items-center flex-1">
                    <div className="relative w-full flex flex-col items-center">
                      <div className="text-xs font-medium mb-1 text-gray-800">{item.value.toFixed(1)}</div>
                      <div
                        className="bg-purple-700 w-full"
                        style={{
                          height: `${(item.value / maxScale) * 200}px`,
                          minHeight: "20px",
                        }}
                      />
                    </div>
                    <div className="text-xs text-center mt-2 text-gray-800 leading-tight max-w-16" title={item.name}>
                      {item.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No sales person velocity data available
            </div>
          )}
        </div>
      </div>

      {/* Velocity Days by Customer Chart */}
      <div className="border border-gray-400 bg-white">
        <div className="bg-purple-700 text-white text-center py-3">
          <h2 className="text-xl font-semibold underline">Velocity Days by Customer</h2>
        </div>
        <div className="p-6">
          {customerData.length > 0 ? (
            <div className="relative">
              <div className="absolute left-0 top-0 text-sm text-gray-600">{Math.round(maxScale)}</div>
              <div className="absolute left-0 top-1/2 text-sm text-gray-600">{Math.round(maxScale / 2)}</div>
              <div className="absolute left-0 bottom-0 text-sm text-gray-600">0</div>
              <div className="ml-8 flex items-end justify-between h-80 gap-2">
                {customerData.map((item, index) => (
                  <div key={index} className="flex flex-col items-center flex-1">
                    <div className="relative w-full flex flex-col items-center">
                      <div className="text-xs font-medium mb-1 text-gray-800">{item.value.toFixed(1)}</div>
                      <div
                        className="bg-purple-700 w-full"
                        style={{
                          height: `${(item.value / maxScale) * 200}px`,
                          minHeight: "20px",
                        }}
                      />
                    </div>
                    <div className="text-xs text-center mt-2 text-gray-800 leading-tight max-w-16" title={item.name}>
                      {item.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No customer velocity data available
            </div>
          )}
        </div>
      </div>

      {/* Data Summary */}
      {dashboardData.velocityDaysBySalesPerson.length > 0 || dashboardData.velocityDaysByCustomer.length > 0 ? (
        <div className="mt-6 bg-white border border-gray-300 p-4 rounded">
          <div className="text-sm text-gray-600">
            Data Summary: 
            {dashboardData.velocityDaysBySalesPerson.length > 0 && (
              <span className="ml-2">
                Sales Persons: {dashboardData.velocityDaysBySalesPerson.length} records
              </span>
            )}
            {dashboardData.velocityDaysByCustomer.length > 0 && (
              <span className="ml-4">
                Customers: {dashboardData.velocityDaysByCustomer.length} records
              </span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
