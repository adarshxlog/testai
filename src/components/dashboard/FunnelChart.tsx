const FunnelChart = ({ data: propData }) => {
  // Default data with all 5 company names
  const defaultData = [
    // { label: "Management Services Ltd", value: 7981943.62 },
    // { label: "Tech Solutions Inc", value: 6868200.64 },
    // { label: "Private Limited Corp", value: 6018000.0 },
    // { label: "Global Enterprises", value: 4676828.57 },
    // { label: "Insurance Group Ltd", value: 3782197.0 },
  ]

  const data = propData || defaultData
  const maxValue = Math.max(...data.map((item) => item.value))
  const minValue = Math.min(...data.map((item) => item.value))
  const minPercentage = ((minValue / maxValue) * 100).toFixed(1)
  const maxBarWidth = 95 * (window.innerWidth / 500);

  return (
    <div className="w-full max-w-6xl mx-auto p-6 bg-white">
      <div className="relative">
        {/* Chart container with Y-axis */}
        <div className="flex">
          {/* Y-axis labels section */}
          <div
            className="w-48 flex flex-col justify-between pr-4"
            style={{ height: `${data.length * 50 + (data.length - 1) * 4}px` }}
          >
            {data.map((item, index) => (
              <div key={index} className="flex items-center justify-end h-12">
                <span className="text-sm text-gray-700 font-medium text-right">{item.label.slice(0, 20) + "..."}</span>
              </div>
            ))}
          </div>

          {/* Y-axis line */}
          <div className="relative ">
            <div
              className="w-px bg-gray-300 absolute left-0"
              style={{ height: `${data.length * 50 + (data.length - 1) * 4}px` }}
            ></div>

            {/* Chart area */}
            <div className="pl-8 relative">
              {/* Top 100% line */}
              <div className="absolute -top-8 left-8" style={{ width: maxBarWidth }}>
                <div className="flex justify-between items-center">
                  <div className="w-px h-4 bg-gray-400"></div>
                  <span className="text-sm text-gray-500 font-medium">100%</span>
                  <div className="w-px h-4 bg-gray-400"></div>
                </div>
              </div>

              {/* Funnel bars */}
              <div className="space-y-2.5">
                {data.map((item, index) => {
                  const barWidth = (item.value / maxValue) * 100
                  const maxBarWidth = 95 * (window.innerWidth / 500) // Maximum pixel width for largest bar
                  const actualWidth = (barWidth / 100) * maxBarWidth

                  return (
                    <div key={index} className="flex items-center justify-start relative">
                      {/* Centered bar relative to the chart area */}
                      <div
                        className="h-11 gradient-primary flex items-center justify-center shadow-sm relative"
                        style={{
                          width: `${actualWidth}px`,
                          marginLeft: `${(maxBarWidth - actualWidth) / 2}px`,
                          backgroundColor: "#7C3AED", // Ensure solid purple background
                        }}
                      >
                        {/* Value text */}
                        <span
                          className="font-semibold text-sm px-2"
                          style={{ color: "#000000" }} // Explicit white text color for contrast
                        >
                          {item.formattedValue || item.value.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Bottom percentage line */}
              <div
                className="absolute -bottom-8 left-7"
                style={{
                  width: `${(minValue / maxValue) * maxBarWidth}px`, 
                  marginLeft: `${(maxBarWidth - (minValue / maxValue) * maxBarWidth) / 2}px`,
                }}
              >
                <div className="flex justify-between items-center">
                  <div className="w-px h-4 bg-gray-400"></div>
                  <span className="text-sm text-gray-500 font-medium">{minPercentage}%</span>
                  <div className="w-px h-4 bg-gray-400"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// const App = () => {
//   return (
//     <div>
//       <FunnelChart />
//     </div>
//   )
// }

export default FunnelChart;
