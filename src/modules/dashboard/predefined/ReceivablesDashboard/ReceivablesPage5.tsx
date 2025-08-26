"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card } from "@/components/ui/card"

export default function ReceivablesPage5() {
  return (
    <div className="space-y-6">
      {/* Receivables Due in Next 30 Days */}
      <Card className="p-4">
        <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
          <h3 className="text-lg font-semibold text-center">Receivables Due in Next 30 Days</h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100">
              <TableHead className="font-semibold">Customer Name</TableHead>
              <TableHead className="font-semibold">Invoice Number</TableHead>
              <TableHead className="font-semibold">Sales Person - Name</TableHead>
              <TableHead className="font-semibold">Due Date ▲</TableHead>
              <TableHead className="font-semibold">Total Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell colSpan={5} className="text-center text-gray-500 py-8">
                No receivables due in the next 30 days
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Receivables Due in Upcoming Months */}
        <Card className="p-4">
          <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
            <h3 className="text-lg font-semibold text-center">Receivables Due in Upcoming Months</h3>
          </div>
          <div className="h-64 flex items-center justify-center text-gray-500">
            Chart placeholder - No upcoming receivables data
          </div>
        </Card>

        {/* Receivables Due in Upcoming Months by Customers */}
        <Card className="p-4">
          <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
            <h3 className="text-lg font-semibold text-center">Receivables Due in Upcoming Months by Customers</h3>
          </div>
          <div className="h-64 flex items-center justify-center text-gray-500">
            Chart placeholder - No customer data available
          </div>
        </Card>
      </div>
    </div>
  )
}
