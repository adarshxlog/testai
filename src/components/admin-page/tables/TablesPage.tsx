import React from "react";

const tablesData = [
  { module: "AR Management", tables: ["AR Trans", "AR Management"] },
  {
    module: "Sales",
    tables: ["Target vs Actuals", "Sales", "Healthcare-Occ", "Hospitality-Occ"],
  },
  { module: "Finance", tables: ["Expenses", "Profit & Loss", "Cashflow"] },
  { module: "Inventory", tables: ["Inventory"] },
  { module: "Production", tables: ["Production", "Hospitality-Occ"] },
  { module: "CRM", tables: ["Leads-Conversion"] },
];

const TablesPage: React.FC = () => {
  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Modules and Tables</h1>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200">
          <thead>
            <tr className="bg-gray-100">
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Modules
              </th>
              <th className="py-2 px-4 border-b border-gray-200 text-left">
                Tables
              </th>
            </tr>
          </thead>
          <tbody>
            {tablesData.map((item, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="py-2 px-4 border-b border-gray-200">
                  {item.module}
                </td>
                <td className="py-2 px-4 border-b border-gray-200">
                  {item.tables.map((table, idx) => (
                    <span
                      key={idx}
                      className="inline-block bg-gray-100 rounded-md px-4 py-1.5 text-sm font-semibold text-gray-700 mr-2 mb-2"
                    >
                      {table}
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TablesPage;
