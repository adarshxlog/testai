"use client"

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"

const summaryData = [
  { label: "Long Due OS (> 90 Days)", value: "-55.04M" },
  { label: "No of Customers", value: "831" },
  { label: "No of Invoices", value: "3388" },
]

const customerReceivablesData = [
  { name: "Chakra Divers (OPDC) Ltd", value: 1.03 },
  { name: "ABCD & Co", value: 0.13 },
  { name: "Ramya Automobile Private Ltd", value: 0.1 },
  { name: "Avathi Ventures Pvt Ltd", value: 0.05 },
  { name: "Purple Octopus", value: 0.02 },
  { name: "Amazon", value: 0.01 },
  { name: "SPICEJET LIMITED", value: 0.01 },
  { name: "Vodafone Idea Limited", value: 0.0 },
  { name: "Decathlon Sports India Pvt ...", value: 0.0 },
  { name: "Tamilnadu Aluminium Udyog", value: 0.0 },
  { name: "Scuba Evolution India Pvt ...", value: 0.0 },
  { name: "Chakra Divers Pondy Pvt ...", value: 0.0 },
  { name: "Scuba Evolution India Pvt ...", value: -0.01 },
  { name: "LogiMinds Technolab LLP", value: -0.02 },
  { name: "THE NEW INDIA ASSURA...", value: -0.16 },
]

const overdueTableData = [
  {
    customerName: "Tamilnadu Aluminium Udyog",
    salesPerson: "",
    invoiceNumber: "0846/2022-23",
    totalAmount: "0.80",
    totalOS: "0.80",
    percentOS: "100.00%",
  },
  {
    customerName: "",
    salesPerson: "",
    invoiceNumber: "20",
    totalAmount: "-0.80",
    totalOS: "-0.80",
    percentOS: "100.00%",
  },
  {
    customerName: "ABCD & Co",
    salesPerson: "",
    invoiceNumber: "11",
    totalAmount: "64,800.00",
    totalOS: "64,800.00",
    percentOS: "100.00%",
  },
  {
    customerName: "Avathi Ventures Pvt Ltd",
    salesPerson: "",
    invoiceNumber: "4",
    totalAmount: "1,700.00",
    totalOS: "1,700.00",
    percentOS: "100.00%",
  },
  {
    customerName: "",
    salesPerson: "",
    invoiceNumber: "40",
    totalAmount: "35,058.00",
    totalOS: "35,058.00",
    percentOS: "100.00%",
  },
  {
    customerName: "",
    salesPerson: "",
    invoiceNumber: "42",
    totalAmount: "-2,033.00",
    totalOS: "-2,033.00",
    percentOS: "100.00%",
  },
  {
    customerName: "",
    salesPerson: "",
    invoiceNumber: "5",
    totalAmount: "11,216.00",
    totalOS: "11,216.00",
    percentOS: "100.00%",
  },
  {
    customerName: "Chakra Divers Pondy Pvt Ltd",
    salesPerson: "",
    invoiceNumber: "57",
    totalAmount: "-3,245.00",
    totalOS: "-3,245.00",
    percentOS: "100.00%",
  },
]

export default function ReceivablesPage3() {
  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {summaryData.map((item, index) => (
          <Card key={index} className="p-4">
            <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
              <h3 className="text-sm font-semibold text-center">{item.label}</h3>
            </div>
            <div className="text-2xl font-bold text-center">{item.value}</div>
          </Card>
        ))}
      </div>

      {/* Customers Receivables Chart */}
      <Card className="p-4">
        <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
          <h3 className="text-lg font-semibold text-center">Customers Receivables with Outstanding &gt; 90 Days</h3>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={customerReceivablesData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} fontSize={10} />
              <YAxis domain={[-0.2, 1.2]} tickFormatter={(value) => `${value}M`} />
              <Bar dataKey="value" fill="#a855f7" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Overdue Table */}
      <Card className="p-4">
        <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
          <h3 className="text-lg font-semibold text-center">Customers Receivables with Outstanding &gt; 90 Days</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead className="w-8">
                  <Checkbox />
                </TableHead>
                <TableHead className="font-semibold">Customer Name</TableHead>
                <TableHead className="font-semibold">Sales Person - Name</TableHead>
                <TableHead className="font-semibold">Invoice Number</TableHead>
                <TableHead className="font-semibold">Total Amount</TableHead>
                <TableHead className="font-semibold">Total OS</TableHead>
                <TableHead className="font-semibold">%_OS ▲</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {overdueTableData.map((row, index) => (
                <TableRow key={index} className="hover:bg-gray-50">
                  <TableCell>
                    <Checkbox />
                  </TableCell>
                  <TableCell className="font-medium">{row.customerName}</TableCell>
                  <TableCell>{row.salesPerson}</TableCell>
                  <TableCell>{row.invoiceNumber}</TableCell>
                  <TableCell className="text-right">{row.totalAmount}</TableCell>
                  <TableCell className="text-right">{row.totalOS}</TableCell>
                  <TableCell className="text-right text-red-600 font-semibold">{row.percentOS}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}
