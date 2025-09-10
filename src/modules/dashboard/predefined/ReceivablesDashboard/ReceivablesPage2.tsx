//@ts-nocheck
"use client"

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ComposedChart,
  Line,
  LineChart,
} from "recharts"
import { Card } from "@/components/ui/card"

const salespersonData = [
  { name: "Dinesh...", value: 3.4 },
  { name: "Chidamba...", value: 3.2 },
  { name: "Hitesh Ko...", value: 2.3 },
  { name: "Hari Iyer", value: 1.6 },
  { name: "Sachin Go...", value: 1.4 },
  { name: "Shilpa Desai", value: 1.4 },
  { name: "Parag Vya...", value: 1.0 },
  { name: "Ganeesh Ja...", value: 1.0 },
  { name: "Gautam Ta...", value: 1.0 },
  { name: "Prabu A", value: 0.8 },
  { name: "Ram Nara...", value: 0.8 },
  { name: "Sachin Sa...", value: 0.8 },
  { name: "Sourav R...", value: 0.6 },
  { name: "Siva Kumar", value: 0.6 },
  { name: "Srini Sir", value: 0.4 },
  { name: "Manish A...", value: 0.4 },
  { name: "Abheek C...", value: 0.3 },
  { name: "Sunder Sa...", value: 0.2 },
  { name: "Shilpa De...", value: 0.1 },
  { name: "K P Ranga...", value: 0.1 },
  { name: "Mugunda...", value: 0.1 },
]

const customerOutstandingData = [
  { name: "Spliceforms Enterprise Solutions Private Limited", invAmount: 0.24, balanceAmount: 0.02, percentage: 24.46 },
  { name: "Acrannolife Genomics Pvt Ltd", invAmount: 1.36, balanceAmount: 0.33, percentage: 44.34 },
  { name: "Portal Engineering Private Limited", invAmount: 0.11, balanceAmount: 0.01, percentage: 100.0 },
  { name: "A-1 Fence Products Company Pvt Ltd", invAmount: 0.37, balanceAmount: 0.37, percentage: 100.0 },
  { name: "ABILITIES INDIA PISTONS & RINGS LTD", invAmount: 0.07, balanceAmount: 0.07, percentage: 100.0 },
]

const salespersonOutstandingData = [
  { name: "Srini Sir", invAmount: 1.6, balanceAmount: 0.6, percentage: 37.52 },
  { name: "Abheek Chaudhuri", invAmount: 0.9, balanceAmount: 0.6, percentage: 63.4 },
  { name: "Hitesh Kothari", invAmount: 2.3, balanceAmount: 2.3, percentage: 100.0 },
  { name: "Prabhu R", invAmount: 0.9, balanceAmount: 0.9, percentage: 100.0 },
]

export default function ReceivablesPage2() {
  return (
    <div className="space-y-5">
      {/* Receivables by Salesperson Chart */}
      <Card className="p-3">
        <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3">
          <h3 className="text-base font-semibold text-center">Receivables by Salesperson</h3>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salespersonData} margin={{ top: 15, right: 25, left: 15, bottom: 50 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} fontSize={9} />
              <YAxis domain={[0, 4]} tickFormatter={(value) => `${value}M`} fontSize={9} />
              <Bar dataKey="value" fill="#7c3aed" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Customer Wise Outstanding */}
        <Card className="p-3">
          <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3">
            <h3 className="text-base font-semibold text-center">CUSTOMER WISE - %OUTSTANDING</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={customerOutstandingData} margin={{ top: 15, right: 25, left: 15, bottom: 50 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} fontSize={9} />
                <YAxis yAxisId="left" domain={[0, 1.5]} tickFormatter={(value) => `${value}M`} fontSize={9} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tickFormatter={(value) => `${value}%`} fontSize={9} />
                <Bar yAxisId="left" dataKey="invAmount" fill="#fbbf24" name="Inv Amount" />
                <Bar yAxisId="left" dataKey="balanceAmount" fill="#dc2626" name="Balance Amount" />
                <LineChart yAxisId="right">
                  <Line type="monotone" dataKey="percentage" stroke="#7c3aed" strokeWidth={2.5} name="% OS" />
                </LineChart>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Salesperson Wise Outstanding */}
        <Card className="p-3">
          <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3">
            <h3 className="text-base font-semibold text-center">SALESPERSON WISE - % OUTSTANDING</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={salespersonOutstandingData} margin={{ top: 15, right: 25, left: 15, bottom: 50 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} fontSize={9} />
                <YAxis yAxisId="left" domain={[0, 3]} tickFormatter={(value) => `${value}M`} fontSize={9} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} tickFormatter={(value) => `${value}%`} fontSize={9} />
                <Bar yAxisId="left" dataKey="invAmount" fill="#fbbf24" name="Inv Amount" />
                <Bar yAxisId="left" dataKey="balanceAmount" fill="#dc2626" name="Balance Amount" />
                <LineChart yAxisId="right">
                  <Line type="monotone" dataKey="percentage" stroke="#7c3aed" strokeWidth={2.5} name="% OS" />
                </LineChart>
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  )
}
