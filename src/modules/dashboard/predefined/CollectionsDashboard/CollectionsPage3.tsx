export default function CollectionsPage3() {
  const salespersonData = [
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
  ]

  const customerData = [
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
  ]

  const maxScale = 100

  // Function to truncate names to prevent layout issues
  const truncateName = (name: string, maxLength: number = 12) => {
    return name.length > maxLength ? name.substring(0, maxLength) + "..." : name
  }

  const renderChart = (data: typeof salespersonData, title: string) => (
    <div className="border border-gray-400 bg-white mb-8">
      <div className="bg-purple-700 text-white text-center py-3">
        <h2 className="text-xl font-semibold underline">{title}</h2>
      </div>
      <div className="p-6">
        <div className="relative">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 text-sm text-gray-600">100</div>
          <div className="absolute left-0 top-1/2 text-sm text-gray-600">50</div>
          <div className="absolute left-0 bottom-0 text-sm text-gray-600">0</div>
          
          {/* Chart container with fixed height */}
          <div className="ml-8 h-80 flex items-end justify-between gap-2">
            {data.map((item, index) => (
              <div key={index} className="flex flex-col items-center flex-1 h-full">
                {/* Bar container with flex-end alignment */}
                <div className="relative w-full flex flex-col justify-end h-full">
                  {/* Value label above bar */}
                  <div className="text-xs font-medium mb-1 text-gray-800 text-center">{item.value}</div>
                  {/* Bar with calculated height */}
                  <div
                    className="bg-purple-700 w-full"
                    style={{
                      height: `${Math.max((item.value / maxScale) * 240, 8)}px`, // 240px is roughly 60% of 400px (h-80 = 320px)
                    }}
                  />
                </div>
                {/* Name label below chart with fixed height */}
                <div className="h-16 flex items-start justify-center mt-2">
                  <div 
                    className="text-xs text-center text-gray-800 leading-tight max-w-16"
                    title={item.name} // Show full name on hover
                  >
                    {truncateName(item.name, 10)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Top Information Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="border-2 border-gray-400 bg-white p-6 text-center">
          <div className="text-lg font-medium text-gray-800">
            The Customer with Max Velocity days is Bridgelabz Solutions Pvt Ltd with 729 days
          </div>
        </div>
        <div className="border-2 border-gray-400 bg-white p-6 text-center">
          <div className="text-lg font-medium text-gray-800">
            The Sales person with Max Velocity days is Parag Vyavahare with 729 days
          </div>
        </div>
      </div>

      {/* Charts */}
      {renderChart(salespersonData, "Velocity Days by Salesperson")}
      {renderChart(customerData, "Velocity Days by Customer")}
    </div>
  )
}
