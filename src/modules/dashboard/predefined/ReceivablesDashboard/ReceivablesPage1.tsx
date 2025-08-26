"use client"

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const agingBucketData = [
  { bucket: ">90 Days", amount: "15.8", percentage: "60.02%" },
  { bucket: "0-30 Days", amount: "197.8", percentage: "98.91%" },
  { bucket: "30-60 Days", amount: "45.3", percentage: "91.30%" },
  { bucket: "60-90 Days", amount: "5.9", percentage: "46.07%" },
]

const topCustomersData = [
  { name: "Legacy Custodians Private Limited", value: 0.3 },
  { name: "KFW THE CHRO Bridge Private L...", value: 0.3 },
  { name: "Ana International Pte Ltd", value: 0.3 },
  { name: "Candor Management Services p...", value: 0.3 },
  { name: "Cloudone Logistics Private Limit...", value: 0.2 },
  { name: "Projas Consulting Services Privat...", value: 0.2 },
  { name: "Spliceforms Enterprise Solutions...", value: 0.2 },
  { name: "Smart Horizon Capital Advisors ...", value: 0.2 },
  { name: "HOPE AND DREAMS TRUST", value: 0.1 },
  { name: "Good Earth Business Park Privat...", value: 0.00005 },
]

const topInvoicesData = [
  { name: "PMPL/23-24/1...", value: -15.3 },
  { name: "PMPL/23-24/1...", value: -17.2 },
  { name: "244235664244...", value: -20.4 },
  { name: "23/24/5/1", value: -22.4 },
  { name: "XK20230817", value: -25.3 },
  { name: "PMPL/23-24/1...", value: -30.0 },
  { name: "PMPL/23-24/1...", value: -35.0 },
  { name: "PMPL/23-24/1...", value: -57.8 },
  { name: "PMPL/23-24/1...", value: -68.0 },
  { name: "PMPL/23-24/1...", value: -69.8 },
]

export default function ReceivablesPage1() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Aging Bucket Table */}
        <Card className="p-4">
          <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
            <h3 className="text-lg font-semibold text-center">Receivables Aging Bucket</h3>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-semibold">Bucket</TableHead>
                <TableHead className="font-semibold">Amount</TableHead>
                <TableHead className="font-semibold">%_Outstanding</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agingBucketData.map((row, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{row.bucket}</TableCell>
                  <TableCell className="text-right">{row.amount}</TableCell>
                  <TableCell className="text-right">{row.percentage}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Currency Format and Summary */}
        <Card className="p-4 space-y-4">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">Currency Format</label>
              <Select defaultValue="lakhs">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="lakhs">Lakhs</SelectItem>
                  <SelectItem value="crores">Crores</SelectItem>
                  <SelectItem value="thousands">Thousands</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="border rounded-lg p-3 text-center">
                <div className="text-sm font-medium text-blue-600">Net Receivables</div>
                <div className="text-xl font-bold">-240.2</div>
              </div>
              <div className="border rounded-lg p-3 text-center">
                <div className="text-sm font-medium text-blue-600">Not Due</div>
                <div className="text-xl font-bold">(Blank)</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Aging Summary Boxes */}
        <Card className="p-4">
          <div className="text-center mb-4">
            <h3 className="text-lg font-semibold text-blue-600">Receivables - Aging</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="border-2 border-blue-500 rounded-lg p-3 text-center">
              <div className="text-sm font-medium text-blue-600">0 - 30</div>
              <div className="text-lg font-bold">238</div>
            </div>
            <div className="border-2 border-blue-500 rounded-lg p-3 text-center">
              <div className="text-sm font-medium text-blue-600">30 - 60</div>
              <div className="text-lg font-bold">5,973...</div>
            </div>
            <div className="border-2 border-blue-500 rounded-lg p-3 text-center">
              <div className="text-sm font-medium text-blue-600">60 - 90</div>
              <div className="text-lg font-bold">-2,60...</div>
            </div>
            <div className="border-2 border-blue-500 rounded-lg p-3 text-center">
              <div className="text-sm font-medium text-blue-600">&gt; 90</div>
              <div className="text-lg font-bold">-55,0...</div>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="border rounded-lg p-2 text-center">
                <div className="text-xs text-blue-600">No of Clients with &gt; 50% OS</div>
                <div className="text-lg font-bold">101</div>
              </div>
              <div className="border rounded-lg p-2 text-center">
                <div className="text-xs text-blue-600">No of Invoices with &gt; 50% OS</div>
                <div className="text-lg font-bold">148</div>
              </div>
            </div>
            <div className="border rounded-lg p-2 text-center">
              <div className="text-xs text-blue-600">Day Sales Outstanding</div>
              <div className="text-lg font-bold">101</div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Customers */}
        <Card className="p-4">
          <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
            <h3 className="text-lg font-semibold text-center">Top 10 Customers by Outstanding Amount</h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topCustomersData}
                layout="horizontal"
                margin={{ top: 20, right: 30, left: 150, bottom: 5 }}
              >
                <XAxis type="number" domain={[0, 0.4]} tickFormatter={(value) => `${value}`} />
                <YAxis type="category" dataKey="name" fontSize={10} />
                <Bar dataKey="value" fill="#a855f7" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Top 10 Invoices */}
        <Card className="p-4">
          <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
            <h3 className="text-lg font-semibold text-center">Top 10 Invoices by Outstanding Amount</h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topInvoicesData}
                layout="horizontal"
                margin={{ top: 20, right: 30, left: 100, bottom: 5 }}
              >
                <XAxis type="number" domain={[-80, 0]} tickFormatter={(value) => `${value}`} />
                <YAxis type="category" dataKey="name" fontSize={10} />
                <Bar dataKey="value" fill="#a855f7" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  )
}
