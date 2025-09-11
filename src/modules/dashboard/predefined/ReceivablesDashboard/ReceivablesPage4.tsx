"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useState } from "react"
import React from "react"

const receivablesData = [
  {
    customerName: "A L T Global Services",
    invoiceNumber: "Inv No. 15",
    billDate: "3/31/2024",
    age: "405",
    salesPerson: "",
    invoiceAmount: "35,280.00",
    over90Days: "35,280.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "A-1 Fence Products Company Pvt Ltd",
    invoiceNumber: "24/Mar/2024-25",
    billDate: "3/25/2025",
    age: "37",
    salesPerson: "Sachin Gokhale",
    invoiceAmount: "165,200.00",
    over90Days: "",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "165,200.00",
  },
  {
    customerName: "",
    invoiceNumber: "56/Apr/2025-26",
    billDate: "4/25/2025",
    age: "6",
    salesPerson: "Sachin Gokhale",
    invoiceAmount: "206,500.00",
    over90Days: "",
    over90Days2: "",
    days0to30: "206,500.00",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "Aashish",
    invoiceNumber: "116/23-24",
    billDate: "11/30/2023",
    age: "527",
    salesPerson: "",
    invoiceAmount: "-15,760.00",
    over90Days: "-15,760.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "ABCD & Co",
    invoiceNumber: "1098",
    billDate: "4/1/2024",
    age: "404",
    salesPerson: "",
    invoiceAmount: "800.00",
    over90Days: "",
    over90Days2: "800.00",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "",
    invoiceNumber: "11",
    billDate: "11/1/2023",
    age: "556",
    salesPerson: "",
    invoiceAmount: "64,800.00",
    over90Days: "64,800.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "",
    invoiceNumber: "CHN163/23-24",
    billDate: "11/1/2023",
    age: "556",
    salesPerson: "",
    invoiceAmount: "67,500.00",
    over90Days: "67,500.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "ABCD and CO",
    invoiceNumber: "327",
    billDate: "11/1/2023",
    age: "556",
    salesPerson: "",
    invoiceAmount: "38,000.00",
    over90Days: "38,000.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "",
    invoiceNumber: "CHN105/23-24",
    billDate: "9/1/2023",
    age: "617",
    salesPerson: "",
    invoiceAmount: "48,600.00",
    over90Days: "48,600.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "",
    invoiceNumber: "CHN176/23-24",
    billDate: "11/1/2023",
    age: "556",
    salesPerson: "",
    invoiceAmount: "59,940.00",
    over90Days: "59,940.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "",
    invoiceNumber: "CHN236/23-24",
    billDate: "2/26/2024",
    age: "439",
    salesPerson: "",
    invoiceAmount: "1,620.00",
    over90Days: "1,620.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "Abdul",
    invoiceNumber: "101/23-24",
    billDate: "11/5/2023",
    age: "552",
    salesPerson: "",
    invoiceAmount: "-8,400.00",
    over90Days: "-8,400.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "ABILITIES INDIA PISTONS & RINGS LTD",
    invoiceNumber: "80/Apr/2025-26",
    billDate: "4/25/2025",
    age: "6",
    salesPerson: "Subramanian G",
    invoiceAmount: "70,800.00",
    over90Days: "",
    over90Days2: "",
    days0to30: "",
    days30to60: "70,800.00",
    days60plus: "",
  },
  {
    customerName: "ABULINET",
    invoiceNumber: "113/23-24",
    billDate: "11/28/2023",
    age: "529",
    salesPerson: "",
    invoiceAmount: "-8,400.00",
    over90Days: "-8,400.00",
    over90Days2: "",
    days0to30: "",
    days30to60: "",
    days60plus: "",
  },
  {
    customerName: "Acrannolife Genomics Pvt Ltd",
    invoiceNumber: "105/Jan/2024-25",
    billDate: "1/31/2025",
    age: "90",
    salesPerson: "Srini Sir",
    invoiceAmount: "295,000.00",
    over90Days: "",
    over90Days2: "",
    days0to30: "",
    days30to60: "45,000.00",
    days60plus: "",
  },
]

export default function ReceivablesPage4() {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set())

  const toggleRow = (index: number): void => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedRows(newExpanded)
  }

  const [cellDrilldowns, setCellDrilldowns] = useState<Record<number, {
    invoiceNumber: boolean,
    billDate: boolean,
    age: boolean,
    salesPerson: boolean,
    }>>({})
    
    
    const columnOrder: (keyof typeof cellDrilldowns[number])[] = [
    'invoiceNumber',
    'billDate',
    'age',
    'salesPerson'
    ]
    
    
    const toggleCell = (rowIndex: number, column: keyof typeof cellDrilldowns[number]) => {
    setCellDrilldowns(prev => {
    const currentRow = prev[rowIndex] || { invoiceNumber: true, billDate: true, age: true, salesPerson: true }
    const newRow = { ...currentRow }
    const idx = columnOrder.indexOf(column)
    const newValue = !currentRow[column]
    newRow[column] = newValue
    // cascade hide/show to the right for this row
    for (let i = idx + 1; i < columnOrder.length; i++) {
    newRow[columnOrder[i]] = newValue
    }
    return { ...prev, [rowIndex]: newRow }
    })
    }

  return (
    <div className="space-y-4">
      <div className="bg-purple-700 text-white p-3 rounded-t-lg">
        <h2 className="text-lg font-semibold text-center">DETAILED RECEIVABLES TABLE</h2>
      </div>

      <div className="overflow-x-auto">
        <Table className="w-full border-collapse border border-gray-300">
          <TableHeader>
            <TableRow className="bg-gray-100">
              <TableHead className="w-8 border border-gray-300 p-2"></TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-left">Customer Name ▲</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-left">Invoice Number</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-left">Bill Date</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-left">Age</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-left">Sales Person - Name</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-right">Invoice Amount</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-right">&gt; 90 Days</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-right">&gt; 90 Days</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-right">0-30 Days</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-right">30-60 Days</TableHead>
              <TableHead className="font-semibold border border-gray-300 p-2 text-right">60+</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receivablesData.map((row, index) => {
              const drill = cellDrilldowns[index] || { invoiceNumber: true, billDate: true, age: true, salesPerson: true }
              
              return (
                <React.Fragment key={index}>
                  <TableRow className="hover:bg-gray-50 cursor-pointer" onClick={() => toggleRow(index)}>
                    <TableCell className="border border-gray-300 p-2 text-center">
                      {expandedRows.has(index) ? (
                        <span className="inline-block h-4 w-4 font-bold text-lg">−</span>
                      ) : (
                        <span className="inline-block h-4 w-4 font-bold text-lg">+</span>
                      )}
                    </TableCell>
                    <TableCell className="font-medium border border-gray-300 p-2">{row.customerName}</TableCell>
                    
                    {/* Invoice Number cell */}
                    <TableCell className="border border-gray-300 p-2">
                      {expandedRows.has(index) ? (
                        <div className="flex items-center">
                          <button 
                            className="mr-2 font-bold text-lg hover:bg-gray-200 px-1 rounded"
                            onClick={(e) => { e.stopPropagation(); toggleCell(index, 'invoiceNumber') }}
                          >
                            {drill.invoiceNumber ? '−' : '+'}
                          </button>
                          {drill.invoiceNumber ? row.invoiceNumber : row.invoiceNumber}
                        </div>
                      ) : ''}
                    </TableCell>

                    {/* Bill Date cell */}
                    <TableCell className="border border-gray-300 p-2">
                      {expandedRows.has(index) && drill.invoiceNumber ? (
                        <div className="flex items-center">
                          <button 
                            className="mr-2 font-bold text-lg hover:bg-gray-200 px-1 rounded"
                            onClick={(e) => { e.stopPropagation(); toggleCell(index, 'billDate') }}
                          >
                            {drill.billDate ? '−' : '+'}
                          </button>
                          {drill.billDate ? row.billDate : row.billDate}
                        </div>
                      ) : ''}
                    </TableCell>

                    {/* Age cell */}
                    <TableCell className="border border-gray-300 p-2">
                      {expandedRows.has(index) && drill.invoiceNumber && drill.billDate ? (
                        <div className="flex items-center">
                          <button 
                            className="mr-2 font-bold text-lg hover:bg-gray-200 px-1 rounded"
                            onClick={(e) => { e.stopPropagation(); toggleCell(index, 'age') }}
                          >
                            {drill.age ? '−' : '+'}
                          </button>
                          {drill.age ? row.age : row.age}
                        </div>
                      ) : ''}
                    </TableCell>

                    {/* Sales Person cell */}
                    <TableCell className="border border-gray-300 p-2">
                      {expandedRows.has(index) && drill.invoiceNumber && drill.billDate && drill.age ? (
                        <div className="flex items-center">
                          <button 
                            className="mr-2 font-bold text-lg hover:bg-gray-200 px-1 rounded"
                            onClick={(e) => { e.stopPropagation(); toggleCell(index, 'salesPerson') }}
                          >
                            {drill.salesPerson ? '−' : '+'}
                          </button>
                          {drill.salesPerson ? (row.salesPerson || 'N/A') : (row.salesPerson || 'N/A')}
                        </div>
                      ) : ''}
                    </TableCell>

                    {/* Invoice Amount cell */}
                    <TableCell className="text-right border border-gray-300 p-2">
                      {expandedRows.has(index) && drill.invoiceNumber && drill.billDate && drill.age && drill.salesPerson ? row.invoiceAmount : ''}
                    </TableCell>

                    <TableCell className="text-right border border-gray-300 p-2">{row.over90Days}</TableCell>
                    <TableCell className="text-right border border-gray-300 p-2">{row.over90Days2}</TableCell>
                    <TableCell className="text-right border border-gray-300 p-2">{row.days0to30}</TableCell>
                    <TableCell className="text-right border border-gray-300 p-2">{row.days30to60}</TableCell>
                    <TableCell className="text-right border border-gray-300 p-2">{row.days60plus}</TableCell>
                  </TableRow>
                </React.Fragment>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
