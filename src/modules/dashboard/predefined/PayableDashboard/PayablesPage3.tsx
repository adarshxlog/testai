import { Checkbox } from "@/components/ui/checkbox"

export default function PayablesPage3() {
  const payablesData = [
    {
      vendorName: "4i Advisory Services",
      invoiceNumber: "BGL202425651",
      billDate: "Monday, March 31, 2025",
      age: "43",
      invoiceAmount: "541,787.00",
      moreThan90Days: "",
      zeroTo30Days: "",
      thirtyTo60Days: "541,787.00",
      sixtyTo90Days: "",
      total: "541,787.00",
    },
    {
      vendorName: "91 DE Solutions Private Limited",
      invoiceNumber: "24-25/10/03",
      billDate: "Thursday, October 03, 2024",
      age: "222",
      invoiceAmount: "49,567.52",
      moreThan90Days: "",
      zeroTo30Days: "0.52",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "0.52",
    },
    {
      vendorName: "",
      invoiceNumber: "25-26/05/009",
      billDate: "Saturday, May 03, 2025",
      age: "10",
      invoiceAmount: "75,600.00",
      moreThan90Days: "",
      zeroTo30Days: "75,600.00",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "75,600.00",
    },
    {
      vendorName: "A L T Global Services",
      invoiceNumber: "Inv No. 15",
      billDate: "Sunday, March 31, 2024",
      age: "405",
      invoiceAmount: "35,280.00",
      moreThan90Days: "35,280.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "35,280.00",
    },
    {
      vendorName: "ABCD & Co",
      invoiceNumber: "1098",
      billDate: "Monday, April 01, 2024",
      age: "404",
      invoiceAmount: "800.00",
      moreThan90Days: "800.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "800.00",
    },
    {
      vendorName: "",
      invoiceNumber: "11",
      billDate: "Wednesday, November 01, 2023",
      age: "556",
      invoiceAmount: "64,800.00",
      moreThan90Days: "64,800.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "64,800.00",
    },
    {
      vendorName: "",
      invoiceNumber: "CHN163/23-24",
      billDate: "Wednesday, November 01, 2023",
      age: "556",
      invoiceAmount: "67,500.00",
      moreThan90Days: "67,500.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "67,500.00",
    },
    {
      vendorName: "ABCD and CO",
      invoiceNumber: "327",
      billDate: "Wednesday, November 01, 2023",
      age: "556",
      invoiceAmount: "38,000.00",
      moreThan90Days: "38,000.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "38,000.00",
    },
    {
      vendorName: "",
      invoiceNumber: "CHN105/23-24",
      billDate: "Friday, September 01, 2023",
      age: "617",
      invoiceAmount: "48,600.00",
      moreThan90Days: "48,600.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "48,600.00",
    },
    {
      vendorName: "",
      invoiceNumber: "CHN176/23-24",
      billDate: "Wednesday, November 01, 2023",
      age: "556",
      invoiceAmount: "59,940.00",
      moreThan90Days: "59,940.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "59,940.00",
    },
    {
      vendorName: "",
      invoiceNumber: "CHN236/23-24",
      billDate: "Monday, February 26, 2024",
      age: "439",
      invoiceAmount: "1,620.00",
      moreThan90Days: "1,620.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "1,620.00",
    },
    {
      vendorName: "Abheek Chaudhuri",
      invoiceNumber: "2024-25/AC/12",
      billDate: "Monday, March 31, 2025",
      age: "43",
      invoiceAmount: "907,200.00",
      moreThan90Days: "",
      zeroTo30Days: "",
      thirtyTo60Days: "450,000.00",
      sixtyTo90Days: "",
      total: "450,000.00",
    },
    {
      vendorName: "ALW3Solutions",
      invoiceNumber: "Inv No. 003",
      billDate: "Sunday, March 31, 2024",
      age: "405",
      invoiceAmount: "1,351.00",
      moreThan90Days: "1,351.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "1,351.00",
    },
    {
      vendorName: "Amazon",
      invoiceNumber: "4",
      billDate: "Wednesday, November 02, 2022",
      age: "920",
      invoiceAmount: "9,380.00",
      moreThan90Days: "9,380.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "9,380.00",
    },
    {
      vendorName: "Ananthalakshmi N",
      invoiceNumber: "Rent / Mar'24",
      billDate: "Sunday, March 31, 2024",
      age: "405",
      invoiceAmount: "29,700.00",
      moreThan90Days: "29,700.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "29,700.00",
    },
    {
      vendorName: "Appario Retail Private Ltd (Tamilnadu)",
      invoiceNumber: "466",
      billDate: "Saturday, September 16, 2023",
      age: "602",
      invoiceAmount: "-1,899.00",
      moreThan90Days: "-1,899.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "-1,899.00",
    },
    {
      vendorName: "",
      invoiceNumber: "MAA4-1632813",
      billDate: "Wednesday, September 13, 2023",
      age: "605",
      invoiceAmount: "-1,899.00",
      moreThan90Days: "-1,899.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "-1,899.00",
    },
    {
      vendorName: "Arpita Kulkarni",
      invoiceNumber: "CFO/2526/001",
      billDate: "Wednesday, April 30, 2025",
      age: "13",
      invoiceAmount: "9,000.00",
      moreThan90Days: "",
      zeroTo30Days: "9,000.00",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "9,000.00",
    },
    {
      vendorName: "Arth Consulting",
      invoiceNumber: "ARTH/2004/04",
      billDate: "Friday, March 08, 2024",
      age: "431",
      invoiceAmount: "75,256.00",
      moreThan90Days: "",
      zeroTo30Days: "1.00",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "1.00",
    },
    {
      vendorName: "",
      invoiceNumber: "INV-000005",
      billDate: "Monday, July 08, 2024",
      age: "309",
      invoiceAmount: "102,119.00",
      moreThan90Days: "",
      zeroTo30Days: "1.00",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "1.00",
    },
    {
      vendorName: "",
      invoiceNumber: "INV-000028",
      billDate: "Monday, March 31, 2025",
      age: "43",
      invoiceAmount: "66,420.00",
      moreThan90Days: "",
      zeroTo30Days: "",
      thirtyTo60Days: "66,420.00",
      sixtyTo90Days: "",
      total: "66,420.00",
    },
    {
      vendorName: "",
      invoiceNumber: "INV-000029",
      billDate: "Monday, March 31, 2025",
      age: "43",
      invoiceAmount: "299,413.00",
      moreThan90Days: "",
      zeroTo30Days: "",
      thirtyTo60Days: "216,781.00",
      sixtyTo90Days: "",
      total: "216,781.00",
    },
    {
      vendorName: "Arunagiri Enterprises",
      invoiceNumber: "Dec'23",
      billDate: "Friday, February 02, 2024",
      age: "463",
      invoiceAmount: "9,720.00",
      moreThan90Days: "9,720.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "9,720.00",
    },
    {
      vendorName: "",
      invoiceNumber: "Feb'24 Inv",
      billDate: "Monday, March 11, 2024",
      age: "425",
      invoiceAmount: "9,720.00",
      moreThan90Days: "9,720.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "9,720.00",
    },
    {
      vendorName: "",
      invoiceNumber: "Jan'24 Bill",
      billDate: "Thursday, February 08, 2024",
      age: "457",
      invoiceAmount: "9,720.00",
      moreThan90Days: "9,720.00",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "9,720.00",
    },
    {
      vendorName: "Assurant Automotive Warranty Solutions",
      invoiceNumber: "24",
      billDate: "Saturday, April 01, 2023",
      age: "770",
      invoiceAmount: "-317.39",
      moreThan90Days: "-317.39",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "-317.39",
    },
    {
      vendorName: "",
      invoiceNumber: "TKI330036",
      billDate: "Wednesday, November 30, 2022",
      age: "892",
      invoiceAmount: "10,959.84",
      moreThan90Days: "10,959.84",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "10,959.84",
    },
    {
      vendorName: "",
      invoiceNumber: "TKI365407",
      billDate: "Monday, March 27, 2023",
      age: "775",
      invoiceAmount: "18,771.44",
      moreThan90Days: "18,771.44",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "18,771.44",
    },
    {
      vendorName: "",
      invoiceNumber: "TKI369569",
      billDate: "Friday, March 31, 2023",
      age: "771",
      invoiceAmount: "37,452.02",
      moreThan90Days: "37,452.02",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "37,452.02",
    },
    {
      vendorName: "Atria Convergence Technologies Pvt Ltd(ACT)",
      invoiceNumber: "TN-B1-11795/038",
      billDate: "Monday, April 01, 2024",
      age: "404",
      invoiceAmount: "4,718.82",
      moreThan90Days: "4,718.82",
      zeroTo30Days: "",
      thirtyTo60Days: "",
      sixtyTo90Days: "",
      total: "4,718.82",
    },
  ]

  return (
    <div className="w-full overflow-auto bg-white">
      <div className="min-w-[1200px]">
        {/* Header */}
        <div className="bg-purple-700 text-white text-center py-2 font-semibold text-sm">DETAILED PAYABLES TABLE</div>

        {/* Table */}
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="border border-gray-300 px-2 py-1 text-left font-medium">Vendor Name</th>
              <th className="border border-gray-300 px-2 py-1 text-left font-medium">Invoice Number</th>
              <th className="border border-gray-300 px-2 py-1 text-left font-medium">Bill Date</th>
              <th className="border border-gray-300 px-2 py-1 text-center font-medium">Age</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">Invoice Amount</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">{">90 Days"}</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">0-30 Days</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">30-60 Days</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">60-90 Days</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {payablesData.map((row, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="border border-gray-300 px-2 py-1">
                  <div className="flex items-center gap-2">
                    <Checkbox className="h-3 w-3" />
                    <span className="text-xs">{row.vendorName}</span>
                  </div>
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  <div className="flex items-center gap-2">
                    <Checkbox className="h-3 w-3" />
                    <span className="text-xs">{row.invoiceNumber}</span>
                  </div>
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  <div className="flex items-center gap-2">
                    <Checkbox className="h-3 w-3" />
                    <span className="text-xs">{row.billDate}</span>
                  </div>
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  <div className="flex items-center gap-2">
                    <Checkbox className="h-3 w-3" />
                    <span className="text-xs text-center">{row.age}</span>
                  </div>
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">{row.invoiceAmount}</td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">{row.moreThan90Days}</td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">{row.zeroTo30Days}</td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">{row.thirtyTo60Days}</td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">{row.sixtyTo90Days}</td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs font-medium">{row.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
