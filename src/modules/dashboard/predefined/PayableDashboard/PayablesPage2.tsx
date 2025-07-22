import { Checkbox } from "@/components/ui/checkbox"

export default function PayablesPage2() {
  const vendorPayablesData = [
    { name: "Balwant Steel (Pu...", amount: 7635585 },
    { name: "ROYAL BUSINESS", amount: 16141498 },
    { name: "Metal Letters India", amount: 11059291 },
    { name: "Shree Metal", amount: 10390687 },
    { name: "KALPTARU META...", amount: 7351726 },
    { name: "PV INNOVATIVE ...", amount: 4491286 },
    { name: "DIKSHA KNITWE...", amount: 3627105 },
    { name: "CHANDAN STEELS", amount: 3569171 },
    { name: "Maruti Enterprise...", amount: 2674877 },
    { name: "Radhamma (Land...", amount: 1846800 },
    { name: "Tamilnadu Real Es...", amount: 1143143 },
    { name: "CHENNAI METALS", amount: 1122289 },
    { name: "MOHIT Enterprises", amount: 1039071 },
    { name: "Chakra Divers (OP...", amount: 1031696 },
    { name: "RANU KNITWEARS", amount: 1020371 },
    { name: "NIYAZ ENTERPRIS...", amount: 990026 },
    { name: "MITRA SECURITY ...", amount: 904730 },
    { name: "SURESH ENTERPR...", amount: 887124 },
    { name: "Multi Print India", amount: 852417 },
    { name: "AMIYASHREE EN...", amount: 813932 },
    { name: "Subhash Biradar ...", amount: 661144 },
    { name: "MEHAL AIRCOND...", amount: 611703 },
    { name: "SHREE ELECTRICA...", amount: 593776 },
    { name: "INGRAM MICRO I...", amount: 586490 },
    { name: "Swastinox Stainle...", amount: 555764 },
    { name: "Aristocrat Light N...", amount: 524452 },
    { name: "Modern Trading C...", amount: 512540 },
    { name: "ALLIED SALES (IN...", amount: 504356 },
    { name: "GV SERVICES", amount: 456660 },
    { name: "M.I STEELS", amount: 446805 },
    { name: "MARUDHAR ISPA...", amount: 446167 },
    { name: "Metfin", amount: 418192 },
    { name: "OSIYA METAL", amount: 406042 },
    { name: "SHOBHA OUTSO...", amount: 399451 },
    { name: "Viswanathan - ...", amount: 355113 },
    { name: "CHAKRAA MINC...", amount: 330120 },
  ]

  const vendorWiseData = [
    {
      name: "Vijayakoti Advisory Private Limited",
      invAmount: "620,020.06",
      balanceAmount: "0.06",
      percentage: "0.00%",
    },
    { name: "Soumya Ramkumar", invAmount: "305,675.10", balanceAmount: "0.10", percentage: "0.00%" },
    { name: "Dinesh J & Co", invAmount: "181,149.00", balanceAmount: "0.30", percentage: "0.00%" },
    { name: "Shilpa Desai", invAmount: "946,980.00", balanceAmount: "2.00", percentage: "0.00%" },
    { name: "Credence CFO services LLP", invAmount: "273,848.00", balanceAmount: "2.00", percentage: "0.00%" },
    { name: "Saraswat & Associates", invAmount: "140,227.00", balanceAmount: "2.00", percentage: "0.00%" },
    { name: "SRISHTI ENABLERS", invAmount: "69,497.00", balanceAmount: "1.00", percentage: "0.00%" },
    { name: "Shivaami Cloud Services Pvt Ltd", invAmount: "58,313.00", balanceAmount: "1.00", percentage: "0.00%" },
    { name: "The Indus Club", invAmount: "9,449.40", balanceAmount: "0.40", percentage: "0.00%" },
    {
      name: "IOTAP Technology and Solutions Pvt Ltd",
      invAmount: "4,763.00",
      balanceAmount: "1.00",
      percentage: "0.02%",
    },
    { name: "VSTN Consultancy Private Limited", invAmount: "88,306.00", balanceAmount: "70.00", percentage: "0.08%" },
  ]

  const invoiceLevelData = [
    {
      vendor: "A.Srinivasa Sastry",
      invoices: [
        { number: "330", invAmount: "7,975.00", balanceAmount: "7,975.00" },
        { number: "Balan-19.11.17", invAmount: "1,300.00", balanceAmount: "1,300.00" },
        { number: "Payable-28.11.17", invAmount: "2,725.00", balanceAmount: "2,725.00" },
        { number: "Traveladv/6.12.17", invAmount: "-12,000.00", balanceAmount: "-12,000.00" },
      ],
    },
    {
      vendor: "Decathlon Sports India Pvt Ltd",
      invoices: [
        { number: "2", invAmount: "-17,091.01", balanceAmount: "-17,091.01" },
        { number: "2035926", invAmount: "17,091.01", balanceAmount: "17,091.01" },
      ],
    },
    {
      vendor: "HP Hamilton",
      invoices: [
        { number: "ULZP0134", invAmount: "222.53", balanceAmount: "222.53" },
        { number: "ULZP0136", invAmount: "-222.53", balanceAmount: "-222.53" },
      ],
    },
    {
      vendor: "Kartar Coporation",
      invoices: [
        { number: "1", invAmount: "-1,500,000.00", balanceAmount: "-1,500,000.00" },
        { number: "", invAmount: "0", balanceAmount: "0" },
        { number: "2019-20/24", invAmount: "1,770,000.00", balanceAmount: "1,770,000.00" },
        { number: "2019-20/25", invAmount: "730,000.00", balanceAmount: "730,000.00" },
        { number: "4", invAmount: "-1,000,000.00", balanceAmount: "-1,000,000.00" },
      ],
    },
  ]

  const maxAmount = Math.max(...vendorPayablesData.map((v) => v.amount))

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Top Metrics */}
      <div className="flex gap-4 mb-6">
        <div className="bg-purple-700 text-white p-4 rounded text-center min-w-[200px]">
          <div className="text-sm font-medium">Long Due OS &gt;90 Days</div>
          <div className="text-2xl font-bold mt-1">100.54M</div>
        </div>
        <div className="bg-purple-700 text-white p-4 rounded text-center min-w-[150px]">
          <div className="text-sm font-medium">No of Vendors</div>
          <div className="text-2xl font-bold mt-1">327</div>
        </div>
        <div className="bg-purple-700 text-white p-4 rounded text-center min-w-[150px]">
          <div className="text-sm font-medium">No of Invoices</div>
          <div className="text-2xl font-bold mt-1">1598</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side - Bar Chart */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="bg-purple-700 text-white p-3 rounded-t-lg">
              <h2 className="text-lg font-semibold">Vendors Payables with Outstanding &gt; 90 Days</h2>
            </div>
            <div className="p-4">
              <div className="space-y-2">
                {vendorPayablesData.map((vendor, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-48 text-xs text-right pr-2 truncate">{vendor.name}</div>
                    <div className="flex-1 relative">
                      <div
                        className="bg-purple-600 h-4 rounded-r"
                        style={{ width: `${(vendor.amount / maxAmount) * 100}%` }}
                      ></div>
                      <span className="absolute right-2 top-0 text-xs text-white leading-4">
                        {vendor.amount.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-gray-500 mt-4">
                <span>0</span>
                <span>10,000,000</span>
                <span>20,000,000</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Tables */}
        <div className="space-y-6">
          {/* Vendor Wise Outstanding */}
          <div className="bg-white rounded-lg shadow">
            <div className="bg-purple-700 text-white p-3 rounded-t-lg">
              <h2 className="text-sm font-semibold">VENDOR WISE - %OUTSTANDING</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 text-left border">Vendor Name</th>
                    <th className="p-2 text-right border">Inv Amount</th>
                    <th className="p-2 text-right border">Balance Amount</th>
                    <th className="p-2 text-right border">%_OS</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorWiseData.map((vendor, index) => (
                    <tr key={index} className="border-b">
                      <td className="p-2 border text-xs">{vendor.name}</td>
                      <td className="p-2 border text-right">{vendor.invAmount}</td>
                      <td className="p-2 border text-right">{vendor.balanceAmount}</td>
                      <td className="p-2 border text-right">{vendor.percentage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Invoice Level Breakup */}
          <div className="bg-white rounded-lg shadow">
            <div className="bg-purple-700 text-white p-3 rounded-t-lg">
              <h2 className="text-sm font-semibold">LONG DUE VENDORS - INVOICE LEVEL BREAKUP</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 text-left border">Vendor Name</th>
                    <th className="p-2 text-left border">Invoice Number</th>
                    <th className="p-2 text-right border">Inv Amount</th>
                    <th className="p-2 text-right border">Balance Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceLevelData.map((vendorGroup, vendorIndex) =>
                    vendorGroup.invoices.map((invoice, invoiceIndex) => (
                      <tr key={`${vendorIndex}-${invoiceIndex}`} className="border-b">
                        <td className="p-2 border">
                          <div className="flex items-center gap-2">
                            <Checkbox className="h-3 w-3" />
                            {invoiceIndex === 0 ? vendorGroup.vendor : ""}
                          </div>
                        </td>
                        <td className="p-2 border">{invoice.number}</td>
                        <td className="p-2 border text-right">{invoice.invAmount}</td>
                        <td className="p-2 border text-right">{invoice.balanceAmount}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}