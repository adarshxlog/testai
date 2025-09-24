"use client"

import { useState, useEffect } from "react"
import { dashboardAPI, type CollectionsData } from "@/services/dashboard.api"
import { Loader2, TrendingUp, Users } from "lucide-react"
import { ChartZoomWrapper } from "../components/ChartZoomWrapper"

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
      setError(err.message || "Failed to load dashboard data")
      console.error("Error fetching collections dashboard:", err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[87.5vh] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="flex items-center space-x-3 bg-white px-6 py-4 rounded-lg shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-slate-700 font-medium">Loading velocity data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[87.5vh] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="h-8 w-8 text-red-600" />
          </div>
          <p className="text-red-600 mb-6 font-medium">Error loading dashboard: {error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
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
  const salespersonData =
    dashboardData.velocityDaysBySalesPerson.length > 0
      ? dashboardData.velocityDaysBySalesPerson.map((item) => ({
          name: item.salesPerson.length > 15 ? item.salesPerson.substring(0, 15) + "..." : item.salesPerson,
          value: item.velocityDays,
        }))
      : [
          // { name: "Siva Kumar", value: 102.67 },
          // { name: "Sachin Gokhale", value: 59.89 },
          // { name: "Nitin Jain", value: 52.0 },
          // { name: "Srini Sir", value: 32.63 },
          // { name: "K.Srinivas", value: 31.86 },
          // { name: "Sundar Sampath", value: 24.0 },
          // { name: "Mugundan Thirumalai", value: 21.41 },
          // { name: "Subramanian G", value: 17.43 },
          // { name: "Ram Narayanan", value: 17.0 },
          // { name: "Mugundan Thirumalai", value: 16.47 },
          // { name: "Prabhu R", value: 13.91 },
          // { name: "Chandibaram Iyer", value: 11.8 },
          // { name: "Manish Aggarwal", value: 6.0 },
        ]

  const customerData =
    dashboardData.velocityDaysByCustomer.length > 0
      ? dashboardData.velocityDaysByCustomer.map((item) => ({
          name: item.customer.length > 20 ? item.customer.substring(0, 20) + "..." : item.customer,
          value: item.velocityDays,
        }))
      : [
          // { name: "70mm Digiverse Private Ltd", value: 102.67 },
          // { name: "Accurex Biomedical Pvt Ltd", value: 90.0 },
          // { name: "A-1 Fence Products Company ...", value: 59.89 },
          // { name: "A Z SPORTS LENS LLP", value: 52.0 },
          // { name: "91DE SOLUTIONS PRIVATE L...", value: 30.88 },
          // { name: "3C3 India Private Limited", value: 23.13 },
          // { name: "AB Mauri India Private Limited", value: 21.44 },
          // { name: "Acrannolife Genomics Pvt Ltd", value: 21.0 },
          // { name: "ACT CAPITAL FOUNDATI...", value: 20.76 },
          // { name: "Aerostrovil Energy Pvt. Ltd.", value: 19.67 },
          // { name: "42 Card Solutions Private Li...", value: 16.81 },
          // { name: "ABILITIES INDIA PISTONS ...", value: 16.26 },
          // { name: "ABSOLUTE BARBEQUE PRIVATE LI...", value: 11.8 },
          // { name: "Acalpo Pte Ltd", value: 9.92 },
          // { name: "5-Curves Business Ventures P...", value: 6.0 },
        ]

  // Get max customer and sales person info
  const maxCustomer =
    dashboardData.maxCustomerVelocityDays.length > 0
      ? dashboardData.maxCustomerVelocityDays[0]
      : { name: "Bridgelabz Solutions Pvt Ltd", value: 729 }

  const maxSalesPerson =
    dashboardData.maxSalesPersonVelocityDays.length > 0
      ? dashboardData.maxSalesPersonVelocityDays[0]
      : { name: "Parag Vyavahare", value: 729 }

  const maxScale = Math.max(
    Math.max(...salespersonData.map((item) => item.value)),
    Math.max(...customerData.map((item) => item.value)),
    100,
  )

  const ChartComponent = ({ data, title, color }: { data: any[]; title: string; color: string }) => (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className={`${color} text-white px-3 py-2`}>
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <TrendingUp className="h-3 w-3" />
          {title}
        </h2>
      </div>
      <div className="p-3">
        {data.length > 0 ? (
          <div className="relative">
            <div className="absolute left-0 top-0 w-10 h-40 flex flex-col justify-between text-xs text-slate-600 font-medium">
              <span className="leading-none text-right pr-1">{Math.round(maxScale)}</span>
              <span className="leading-none text-right pr-1">{Math.round(maxScale * 0.75)}</span>
              <span className="leading-none text-right pr-1">{Math.round(maxScale * 0.5)}</span>
              <span className="leading-none text-right pr-1">{Math.round(maxScale * 0.25)}</span>
              <span className="leading-none text-right pr-1">0</span>
            </div>

            <div className="absolute -left-8 top-20 -rotate-90 text-xs font-medium text-slate-700 whitespace-nowrap origin-center">
              Velocity Days
            </div>

            <div className="ml-12 mr-1">
              <div className="relative h-40 border-l-2 border-b-2 border-slate-200">
                <div className="absolute bottom-0 left-1 right-0 h-full flex items-end justify-between gap-1">
                  {data.map((item, index) => (
                    <div key={index} className="flex flex-col items-center flex-1 group h-full relative">
                      <div className="relative w-full flex flex-col items-center h-full justify-end">
                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-2 py-1 rounded shadow-sm z-20 pointer-events-none whitespace-nowrap">
                          {item.value.toFixed(1)}
                        </div>
                        <div
                          className={`${color.replace("bg-", "bg-").replace("text-white", "")} w-full rounded-t transition-all duration-200 hover:opacity-90`}
                          style={{
                            height: `${Math.max((item.value / maxScale) * 160, 2)}px`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="absolute -bottom-8 left-1 right-0 flex justify-between gap-1">
                  {data.map((item, index) => (
                    <div
                      key={index}
                      className="text-xs text-center text-slate-600 leading-tight max-w-16 font-medium flex-1"
                      title={item.name}
                    >
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-center mt-10 text-xs font-medium text-slate-700">
                {title.includes("Salesperson") ? "Sales Personnel" : "Customers"}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500">
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="h-5 w-5 text-slate-400" />
            </div>
            <p className="text-xs">No {title.toLowerCase()} data available</p>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-blue-50 p-2">
      <div className="max-w-7xl mx-auto space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          <div className="bg-white rounded-xl shadow-lg p-3 border-l-2 border-white">
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                <Users className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-1 text-xs">Top Customer</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-medium text-slate-800">{maxCustomer.name}</span> leads with{" "}
                  <span className="font-bold text-emerald-600">{maxCustomer.value} days</span>
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-3 border-l-4 border-white">
            <div className="flex items-start gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800 mb-1 text-xs">Top Salesperson</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-medium text-slate-800">{maxSalesPerson.name}</span> leads with{" "}
                  <span className="font-bold text-blue-600">{maxSalesPerson.value} days</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <ChartZoomWrapper>
          <ChartComponent
            data={salespersonData}
            title="Velocity Days by Salesperson"
            color="bg-gradient-to-r from-blue-600 to-blue-700"
          />
          </ChartZoomWrapper>
          <ChartZoomWrapper>
          <ChartComponent
            data={customerData}
            title="Velocity Days by Customer"
            color="bg-gradient-to-r from-emerald-600 to-emerald-700"
          />
          </ChartZoomWrapper>
        </div>

        {(dashboardData.velocityDaysBySalesPerson.length > 0 || dashboardData.velocityDaysByCustomer.length > 0) && (
          <div className="bg-white rounded-xl shadow-lg p-2">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-medium text-slate-800">Data Summary:</span>
              {dashboardData.velocityDaysBySalesPerson.length > 0 && (
                <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium">
                  {dashboardData.velocityDaysBySalesPerson.length} Sales Records
                </span>
              )}
              {dashboardData.velocityDaysByCustomer.length > 0 && (
                <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full font-medium">
                  {dashboardData.velocityDaysByCustomer.length} Customer Records
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
