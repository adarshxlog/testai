"use client"

import { Building2, FileText, Calendar, Clock, UserCheck, DollarSign } from "lucide-react"
import DrillDownTable from "@/components/common/DrillDownTable"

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
  const formatNumber = (value: string): number => {
    return parseFloat(value.replace(/,/g, '')) || 0
  }

  return (
    <div className="space-y-4">
      <DrillDownTable
        data={receivablesData.reduce((acc, row, index) => {
          const customerName = row.customerName || `Customer ${index + 1}`
          const existingCustomer = acc.find(c => c.customerName === customerName)
          
          if (existingCustomer) {
            existingCustomer.children!.push({
              id: `${existingCustomer.id}-${existingCustomer.children!.length}`,
              customerName: '',
              invoiceNumber: row.invoiceNumber,
              billDate: row.billDate,
              age: `${row.age} days`,
              salesPerson: row.salesPerson || 'N/A',
              invoiceAmount: formatNumber(row.invoiceAmount),
              over90Days: formatNumber(row.over90Days),
              over90Days2: formatNumber(row.over90Days2),
              days0to30: formatNumber(row.days0to30),
              days30to60: formatNumber(row.days30to60),
              days60plus: formatNumber(row.days60plus)
            })
            existingCustomer.invoiceAmount += formatNumber(row.invoiceAmount)
            existingCustomer.over90Days += formatNumber(row.over90Days)
            existingCustomer.over90Days2 += formatNumber(row.over90Days2)
            existingCustomer.days0to30 += formatNumber(row.days0to30)
            existingCustomer.days30to60 += formatNumber(row.days30to60)
            existingCustomer.days60plus += formatNumber(row.days60plus)
          } else {
            acc.push({
              id: index,
              customerName,
              invoiceNumber: `${receivablesData.filter(r => (r.customerName || `Customer ${receivablesData.indexOf(r) + 1}`) === customerName).length} invoices`,
              billDate: '',
              age: '',
              salesPerson: '',
              invoiceAmount: formatNumber(row.invoiceAmount),
              over90Days: formatNumber(row.over90Days),
              over90Days2: formatNumber(row.over90Days2),
              days0to30: formatNumber(row.days0to30),
              days30to60: formatNumber(row.days30to60),
              days60plus: formatNumber(row.days60plus),
              children: [{
                id: `${index}-0`,
                customerName: '',
                invoiceNumber: row.invoiceNumber,
                billDate: row.billDate,
                age: `${row.age} days`,
                salesPerson: row.salesPerson || 'N/A',
                invoiceAmount: formatNumber(row.invoiceAmount),
                over90Days: formatNumber(row.over90Days),
                over90Days2: formatNumber(row.over90Days2),
                days0to30: formatNumber(row.days0to30),
                days30to60: formatNumber(row.days30to60),
                days60plus: formatNumber(row.days60plus)
              }]
            })
          }
          return acc
        }, [] as any[])}
        columns={[
          { 
            key: "customerName", 
            label: "Customer Name", 
            align: "left",
            icon: Building2,
            render: (value) => (
              <span className="font-medium text-gray-900 truncate" title={value}>
                {value.length > 30 ? value.substring(0, 30) + "..." : value}
              </span>
            )
          },
          { 
            key: "invoiceNumber", 
            label: "Invoice Number", 
            align: "left",
            icon: FileText
          },
          { 
            key: "billDate", 
            label: "Bill Date", 
            align: "left",
            icon: Calendar
          },
          { 
            key: "age", 
            label: "Age", 
            align: "left",
            icon: Clock,
            render: (value, item) => {
              // Don't show age for parent rows (customers)
              if (item.children && item.children.length > 0) return ''
              return value
            }
          },
          { 
            key: "salesPerson", 
            label: "Sales Person Name", 
            align: "left",
            icon: UserCheck
          },
          { 
            key: "invoiceAmount", 
            label: "Invoice Amount", 
            align: "right",
            icon: DollarSign,
            render: (value) => value !== 0 ? `₹${value.toLocaleString()}` : ''
          },
          { 
            key: "over90Days", 
            label: "> 90 Days", 
            align: "right",
            className: "text-red-600 font-medium",
            render: (value) => value !== 0 ? `₹${value.toLocaleString()}` : ''
          },
          { 
            key: "over90Days2", 
            label: "> 90 Days (2)", 
            align: "right",
            className: "text-red-600 font-medium",
            render: (value) => value !== 0 ? `₹${value.toLocaleString()}` : ''
          },
          { 
            key: "days0to30", 
            label: "0-30 Days", 
            align: "right",
            className: "text-green-600 font-medium",
            render: (value) => value !== 0 ? `₹${value.toLocaleString()}` : ''
          },
          { 
            key: "days30to60", 
            label: "30-60 Days", 
            align: "right",
            className: "text-yellow-600 font-medium",
            render: (value) => value !== 0 ? `₹${value.toLocaleString()}` : ''
          },
          { 
            key: "days60plus", 
            label: "60+ Days", 
            align: "right",
            className: "text-orange-600 font-medium",
            render: (value) => value !== 0 ? `₹${value.toLocaleString()}` : ''
          }
        ]}
        title="DETAILED RECEIVABLES TABLE"
        icon={FileText}
        colorTheme="purple"
        maxHeight="500px"
        maxItems={20}
        maxChildItems={10}
        emptyMessage="No receivables data available"
        emptyIcon={FileText}
        formatNumber={(num) => num.toLocaleString()}
      />
    </div>
  )
}
