// @ts-nocheck
import React, { useState, useEffect, useMemo } from "react"
import { useDrag } from "react-dnd"
import {
  BarChart,
  LineChart,
  PieChart,
  AreaChart,
  Layers,
  BarChartHorizontal,
  BarChart2,
  PieChartIcon,
  Donut,
  TrendingUp,
  Image,
  Type,
  Square,
  Circle,
  Triangle,
  Smile,
  Table,
  Star,
  Share,
  ShareIcon,
  Save,
  Download,
  Plus,
  Filter,
  Palette,
} from "lucide-react"
import PageManager from "./PageManager"
import axios from "axios"
import DraggableColumn from "./DraggableColumn"
import ErrorModal from "./errorModals/ErrorModal"

const DraggableElement = ({ type, icon: Icon, label, onAdd }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: "element",
    item: { type },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }))

  return (
    <div ref={drag} className="element-item" style={{ opacity: isDragging ? 0.5 : 1 }} onClick={() => onAdd({ type })}>
      <Icon size={24} />
      <span>{label || type}</span>
    </div>
  )
}

const elementCategories = {
  basic: [
    { type: "text", icon: Type, label: "Text" },
    { type: "image", icon: Image, label: "Image" },
  ],
  charts: [
    { type: "bar", icon: BarChart, label: "Bar Chart" },
    { type: "stackedBar", icon: Layers, label: "Stacked Bar" },
    { type: "stripedBar", icon: BarChartHorizontal, label: "Striped Bar" },
    { type: "stackedColumn", icon: BarChart2, label: "Stacked Column" },
    { type: "line", icon: LineChart, label: "Line Chart" },
    { type: "lineWithValues", icon: TrendingUp, label: "Line + Value" },
    { type: "area", icon: AreaChart, label: "Area Chart" },
    { type: "pie", icon: PieChart, label: "Pie Chart" },
    { type: "halfPie", icon: PieChartIcon, label: "Half Pie" },
    { type: "hollowPie", icon: Donut, label: "Hollow Pie" },
    { type: "barLine", icon: BarChart, label: "Bar + Line" },
  ],
  data: [
    {
      type: "table",
      icon: Table,
      label: "Import Data",
    },
    {
      type: "pivotTable",
      icon: Table,
      label: "Pivot Table",
    },
  ],
}

const joinTypes = ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "FULL OUTER JOIN"]

const mapDataTypeToGroup = (dataType = "") => {
  const normalized = dataType.toLowerCase()
  if (normalized.includes("date") || normalized.includes("time")) {
    return "date"
  }
  if (
    normalized.includes("int") ||
    normalized.includes("numeric") ||
    normalized.includes("decimal") ||
    normalized.includes("real") ||
    normalized.includes("double") ||
    normalized.includes("float") ||
    normalized.includes("money")
  ) {
    return "number"
  }
  if (
    normalized.includes("char") ||
    normalized.includes("text") ||
    normalized.includes("uuid") ||
    normalized.includes("json")
  ) {
    return "text"
  }
  if (normalized.includes("bool")) {
    return "boolean"
  }
  return "other"
}

const parseColumnIdentifier = (identifier = "") => {
  const trimmed = identifier.trim()
  if (!trimmed) {
    return null
  }
  const match = trimmed.match(/^"([^"]+)"\."([^"]+)"$/)
  if (!match) {
    return null
  }
  return {
    table: match[1],
    column: match[2],
  }
}

function Utilitybar({
  onElementAdd,
  pages,
  currentPageId,
  onPageAdd,
  onPageChange,
  onPageRemove,
  onCanvasResize,
  onExport,
  onSave,
  onLoad,
  onNew,
  onPivotTableDataUpdate,
  showPivotTable,
  showSlicerPanel,
  onToggleSlicerPanel,
  filteredData,
  onDataUpdate,
  selectedElement,
  showCustomizePanel,
  onToggleCustomizePanel,
  currentReportId,
  onSelectedTableChange,
}) {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeCategory, setActiveCategory] = useState("charts")
  // const [selectedDatabase, setSelectedDatabase] = useState("")
  const [selectedTable, setSelectedTable] = useState("")
  const [joinTable, setJoinTable] = useState("")
  const [databases, setDatabases] = useState([])
  const [tables, setTables] = useState([])
  const [columns, setColumns] = useState({})
  const [joinType, setJoinType] = useState("")
  const [joinCondition, setJoinCondition] = useState("")
  const [tableData, setTableData] = useState(null)
  const [dateColumn, setDateColumn] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [dataType, setDataType] = useState("Default")
  const [step, setStep] = useState(1)
  const [isNextDisabled, setIsNextDisabled] = useState(true)
  const [isErrorModalVisible, setIsErrorModalVisible] = useState(false)
  const [errorMessage, setErrorMessage] = useState("") // Added state for error message

  // useEffect(() => {
  //   fetchDatabases()
  // }, [])

  useEffect(() => {
      fetchTables()
  }, [])

  useEffect(() => {
    if (selectedTable) {
      fetchColumns( selectedTable)
    }
  }, [selectedTable])

  useEffect(() => {
    if (typeof onSelectedTableChange === 'function') {
      onSelectedTableChange(selectedTable)
    }
  }, [selectedTable])

  useEffect(() => {
    if ( joinTable) {
      fetchColumns(joinTable)
    }
  }, [ joinTable])

  useEffect(() => {
    const allColumns = Object.entries(columns).flatMap(([table, cols]) =>
      cols.map((col) => ({ ...col, table_name: table })),
    )
    const dateCol = allColumns.find(
      (col) => col.column_name.toLowerCase() === "date" || col.data_type.toLowerCase().includes("date"),
    )
    if (dateCol) {
      setDateColumn(`${dateCol.table_name}.${dateCol.column_name}`)
    } else {
      setDateColumn("")
    }
  }, [columns])

  const filteredElements = elementCategories[activeCategory].filter((element) =>
    element.label.toLowerCase().includes(searchTerm.toLowerCase()),
  )
  const validToken = localStorage.getItem('token');
  const url = import.meta.env.VITE_API_BASE_URL;

  // const fetchDatabases = async () => {
  //   try {
  //     const response = await axios.get(url + "/queryDB/tables", {
  //       headers: {
  //         Authorization: validToken,
  //         'Content-Type': 'application/json',
  //       },
  //     });
  
  //     setDatabases(response.data.data.map((db) => ({ datname: db })));
  //   } catch (error) {
  //     console.error("Error fetching databases:", error);
  //   }
  // }
  

  const fetchTables = async () => {
    try {
      const response = await axios.get(`${url}/queryDB/tables`, {
        headers: {
          Authorization: validToken,
          'Content-Type': 'application/json',
        },
      });
      console.log('Response data:', response.data);

      if (Array.isArray(response.data.data)) {
        setTables(response.data.data);
      } else {
        console.error("Expected an array in response.data.data, but got:", response.data.data);
      }
    } catch (error) {
      console.error("Error fetching tables:", error);
    }
  };

  

  const fetchColumns = async (table) => {
    try {
      const response = await axios.get(`${url}/queryDB/tables/${table}/columns-with-types`, {
        headers: {
          Authorization: validToken,
          "Content-Type": "application/json",
        },
      });
  
      console.log("Response data:", response.data);
  
      if (Array.isArray(response.data.data)) {
        setColumns((prev) => ({
          ...prev,
          [table]: response.data.data.map((col) => ({
            column_name: col.column_name,
            data_type: col.data_type,
            detailed_type: col.detailed_type,
            nullable: col.nullable,
          })),
        }));
      } else {
        console.error("Expected an array in response.data.data, but got:", response.data.data);
      }
    } catch (error) {
      console.error("Error fetching columns:", error);
    }
  };
  
  

  const fetchTableData = async () => {
    try {
      const validToken = localStorage.getItem('token');
      
      // If no join is specified, use the simpler API endpoint
      if (!joinType || !joinTable) {
        const response = await axios.get(`${url}/queryDB/tables/${selectedTable}/data`, {
          headers: {
            Authorization: `${validToken}`,
            "Content-Type": "application/json",
          },
        });
        
        if (response.data && Array.isArray(response.data.data)) {
          if (response.data.data.length > 0) {
            setTableData(response.data.data)
            setIsNextDisabled(false)
            console.log("Table data fetched:", response.data.data)
            
            // Pass data to pivot table if it's currently shown
            if (showPivotTable && onPivotTableDataUpdate) {
              onPivotTableDataUpdate(response.data.data);
            }
          } else {
            console.log("No data found")
            setTableData([])
            setIsErrorModalVisible(true)
            setIsNextDisabled(true)
            setErrorMessage("No data found. Please check your query parameters.")
          }
        } else {
          console.error("Invalid data format received:", response.data)
          setTableData([])
          setIsErrorModalVisible(true)
          setIsNextDisabled(true)
          setErrorMessage("Invalid data format received from the server.")
        }
        return;
      }
      
      // For join queries, use the original API endpoint
      const selectedColumns = {}
      if (selectedTable && columns[selectedTable]) {
        selectedColumns[selectedTable] = columns[selectedTable].map((col) => col.column_name)
      }
      if (joinTable && columns[joinTable]) {
        selectedColumns[joinTable] = columns[joinTable].map((col) => col.column_name)
      }
  
      const requestData = {
        mainTable: selectedTable,
        joinTable,
        selectedColumns,
        joinType,
        joinCondition,
        dateColumn,
        startDate,
        endDate,
        dataType,
      }
  
      const response = await axios.post(`${url}/queryDB/execute-query`, requestData, {
        headers: {
          Authorization: `${validToken}`,
          "Content-Type": "application/json",
        },
      });
      
      if (response.data && Array.isArray(response.data.data)) {
        if (response.data.data.length > 0) {
          setTableData(response.data.data)
          setIsNextDisabled(false)
          console.log("Table data fetched:", response.data.data)
          
          // Pass data to pivot table if it's currently shown
          if (showPivotTable && onPivotTableDataUpdate) {
            onPivotTableDataUpdate(response.data.data);
          }
        } else {
          console.log("No data found")
          setTableData([])
          setIsErrorModalVisible(true)
          setIsNextDisabled(true)
          setErrorMessage("No data found. Please check your query parameters.")
        }
      } else {
        console.error("Invalid data format received:", response.data)
        setTableData([])
        setIsErrorModalVisible(true)
        setIsNextDisabled(true)
        setErrorMessage("Invalid data format received from the server.")
      }
    } catch (error) {
      console.error("Error fetching table data:", error)
      setTableData([])
      setIsErrorModalVisible(true)
      setIsNextDisabled(true)
      setErrorMessage(
        error.response?.data?.details || error.response?.data?.error || "An error occurred while fetching data",
      )
  
      // Clear table selection if table not found
      if (error.response?.data?.details?.includes("Table not found")) {
        setSelectedTable("")
      }
    }
  }
  

  const clearStateData = (currentStep) => {
    if (currentStep <= 2) {
      setJoinType("")
      setJoinTable("")
      setJoinCondition("")
      setDataType("Default")
      setStartDate("")
      setEndDate("")
      setTableData(null)
      setIsNextDisabled(true)
    }
    if (currentStep <= 1) {
      setSelectedTable("")
      setColumns({})
    }
  }

  const handleCloseErrorModal = () => {
    setIsErrorModalVisible(false)
    setErrorMessage("") // Clear error message on modal close
  }
  const processData = (data) => {
    if (dataType === "Monthly" || dataType === "Yearly") {
      return data.map((item) => {
        const processedItem = { ...item }
        for (const key in processedItem) {
          if (key !== "period" && typeof processedItem[key] === "object") {
            processedItem[key] = JSON.stringify(processedItem[key])
          }
        }
        return processedItem
      })
    }
    return data
  }

  const joinConditionParts = useMemo(() => {
    if (!joinCondition) {
      return ["", ""]
    }
    return joinCondition.includes(" = ") ? joinCondition.split(" = ") : [joinCondition, ""]
  }, [joinCondition])

  const leftOperand = joinConditionParts[0]?.trim() || ""
  const rightOperand = joinConditionParts[1]?.trim() || ""

  const mainTableColumns = columns[selectedTable] || []
  const joinTableColumns = columns[joinTable] || []

  const commonJoinPairs = useMemo(() => {
    if (!selectedTable || !joinTable || !mainTableColumns.length || !joinTableColumns.length) {
      return []
    }
    const joinMap = joinTableColumns.reduce((acc, column) => {
      acc[column.column_name.toLowerCase()] = column
      return acc
    }, {})

    return mainTableColumns.reduce((acc, column) => {
      const match = joinMap[column.column_name.toLowerCase()]
      if (!match) {
        return acc
      }
      const mainGroup = mapDataTypeToGroup(column.data_type)
      const joinGroup = mapDataTypeToGroup(match.data_type)
      if (mainGroup && joinGroup && mainGroup !== joinGroup) {
        return acc
      }
      acc.push({
        columnName: column.column_name,
        group: mainGroup || joinGroup || "other",
        mainIdentifier: `"${selectedTable}"."${column.column_name}"`,
        joinIdentifier: `"${joinTable}"."${match.column_name}"`,
      })
      return acc
    }, [])
  }, [selectedTable, joinTable, mainTableColumns, joinTableColumns])

  const commonLeftIdentifiers = useMemo(
    () => new Set(commonJoinPairs.map((pair) => pair.mainIdentifier)),
    [commonJoinPairs],
  )
  const commonRightIdentifiers = useMemo(
    () => new Set(commonJoinPairs.map((pair) => pair.joinIdentifier)),
    [commonJoinPairs],
  )

  useEffect(() => {
    if (!joinType || !joinTable) {
      return
    }
    if (!leftOperand && !rightOperand && commonJoinPairs.length === 1) {
      const pair = commonJoinPairs[0]
      setJoinCondition(`${pair.mainIdentifier} = ${pair.joinIdentifier}`)
    }
  }, [joinType, joinTable, commonJoinPairs, leftOperand, rightOperand])

  const getColumnMeta = (identifier) => {
    const parsed = parseColumnIdentifier(identifier)
    if (!parsed) {
      return null
    }
    const tableColumns = columns[parsed.table] || []
    const columnInfo = tableColumns.find((col) => col.column_name === parsed.column)
    if (!columnInfo) {
      return null
    }
    return {
      ...parsed,
      dataType: columnInfo.data_type,
      group: mapDataTypeToGroup(columnInfo.data_type),
    }
  }

  const areTypesCompatible = (left, right) => {
    if (!left || !right) {
      return true
    }
    const leftMeta = getColumnMeta(left)
    const rightMeta = getColumnMeta(right)
    if (!leftMeta?.group || !rightMeta?.group) {
      return true
    }
    return leftMeta.group === rightMeta.group
  }

  const buildJoinCondition = (left, right) => {
    if (!left && !right) {
      return ""
    }
    return `${left || ""} = ${right || ""}`
  }

  const handleLeftJoinColumnChange = (value) => {
    const sanitizedRight = rightOperand && areTypesCompatible(value, rightOperand) ? rightOperand : ""
    setJoinCondition(buildJoinCondition(value, sanitizedRight))
  }

  const handleRightJoinColumnChange = (value) => {
    const sanitizedLeft = leftOperand && areTypesCompatible(leftOperand, value) ? leftOperand : ""
    setJoinCondition(buildJoinCondition(sanitizedLeft, value))
  }

  const leftMeta = getColumnMeta(leftOperand)
  const rightMeta = getColumnMeta(rightOperand)
  const leftGroup = leftMeta?.group
  const rightGroup = rightMeta?.group

  const isFetchDisabled = joinType ? !joinTable || !leftOperand || !rightOperand : false

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            {/* <h2 className="text-xl font-semibold">1: Select DB and Table</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700">Select Database:</label>
              <select
                value={selectedDatabase}
                onChange={(e) => {
                  setSelectedDatabase(e.target.value)
                  setSelectedTable("")
                }}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">Select Database</option>
                {databases.map((db) => (
                  <option key={db.datname} value={db.datname}>
                    {db.datname}
                  </option>
                ))}
              </select>
            </div> */}
            {/* {selectedDatabase && ( */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Select Main Table:</label>
                <select
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                  className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                  <option value="">Select Table</option>
                  {tables.map((table) => (
                    <option key={table} value={table}>
                      {table}
                    </option>
                  ))}
                </select>
                {errorMessage && errorMessage.includes("Table not found") && (
                  <p className="mt-2 text-sm text-red-600">{errorMessage}</p>
                )}
              </div>
            {/* )} */}
            <button
              onClick={() => setStep(2)}
              disabled={!selectedTable}
              className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )
      case 2:
        return (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">2: Joins and Date Period</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700">Join Type:</label>
              <select
                value={joinType}
                onChange={(e) => setJoinType(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="">No Join</option>
                {joinTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            {joinType && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Select Join Table:</label>
                  <select
                    value={joinTable}
                    onChange={(e) => setJoinTable(e.target.value)}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                  >
                    <option value="">Select Table</option>
                    {tables
                      .filter((t) => t !== selectedTable)
                      .map((table) => (
                        <option key={table} value={table}>
                          {table}
                        </option>
                      ))}
                  </select>
                </div>
                {joinTable && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Join Condition:</label>
                    <div className="mt-1 flex rounded-md shadow-sm">
                      <select
                        value={leftOperand}
                        onChange={(e) => handleLeftJoinColumnChange(e.target.value)}
                        className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-l-md"
                      >
                        <option value="">Select Column from {selectedTable}</option>
                        {columns[selectedTable]?.map((column) => {
                          const identifier = `"${selectedTable}"."${column.column_name}"`
                          const optionGroup = mapDataTypeToGroup(column.data_type)
                          const badges = []
                          if (commonLeftIdentifiers.has(identifier)) {
                            badges.push("match")
                          }
                          if (rightGroup && optionGroup && optionGroup !== rightGroup) {
                            badges.push("type mismatch")
                          }
                          const label = badges.length ? `${column.column_name} (${badges.join(", ")})` : column.column_name
                          return (
                            <option key={column.column_name} value={identifier}>
                              {label}
                            </option>
                          )
                        })}
                      </select>
                      <span className="inline-flex items-center px-3 rounded-none border bg-gray-50 text-sm">
                        =
                      </span>
                      <select
                        value={rightOperand}
                        onChange={(e) => handleRightJoinColumnChange(e.target.value)}
                        className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-md"
                      >
                        <option value="">Select Column from {joinTable}</option>
                        {columns[joinTable]?.map((column) => {
                          const identifier = `"${joinTable}"."${column.column_name}"`
                          const optionGroup = mapDataTypeToGroup(column.data_type)
                          const badges = []
                          if (commonRightIdentifiers.has(identifier)) {
                            badges.push("match")
                          }
                          if (leftGroup && optionGroup && optionGroup !== leftGroup) {
                            badges.push("type mismatch")
                          }
                          const label = badges.length ? `${column.column_name} (${badges.join(", ")})` : column.column_name
                          return (
                            <option key={column.column_name} value={identifier}>
                              {label}
                            </option>
                          )
                        })}
                      </select>
                    </div>
                    {commonJoinPairs.length > 1 && (
                      <p className="mt-2 text-xs text-gray-500">
                        Matching columns: {commonJoinPairs.map((pair) => pair.columnName).join(", ")}
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
            {/* <div>
              <label className="block text-sm font-medium text-gray-700">Select Data Type:</label>
              <select
                value={dataType}
                onChange={(e) => setDataType(e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="Default">Default</option>
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>
            {dateColumn && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Select Date Range:</label>
                <div className="mt-1 flex space-x-2">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  />
                </div>
              </div>
            )} */}
            <button
              onClick={fetchTableData}
              disabled={isFetchDisabled}
              className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Fetch Data
            </button>
            <div className="flex justify-between">
              <button
                onClick={() => {
                  clearStateData(1)
                  setStep(1)
                }}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                Previous
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={isNextDisabled}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring:indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )
      case 3:
        return (
          <div className="space-y-4 ">
            <h2 className="text-xl font-semibold">3: Draggable Columns</h2>
            {tableData && (
              <div className="mt-4 overflow-y-auto max-h-36">
                <div className="grid grid-cols-1 gap-1">
                  {Object.entries(columns).flatMap(([table, cols]) =>
                    cols.map((column) => (
                      <DraggableColumn
                        key={`${table}.${column.column_name}`}
                        column={column.column_name}
                        dataType={column.data_type}
                        tableName={table}
                        data={tableData}
                      />
                    )),
                  )}
                </div>
              </div>
            )}
            <div className="flex justify-between">
              <button
                onClick={() => {
                  clearStateData(2)
                  setStep(2)
                }}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
              >
                Previous
              </button>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="sidebar">
      <div className="my-3 mx-auto flex flex-row border-2 rounded-xl p-1 py-2 bg-purple-50">
        <button
          onClick={onNew}
          className="flex items-center border-2 rounded-xl text-sm px-2 mx-0.5 h-8 space-x-1 bg-lime-50 hover:bg-green-300 focus:bg-violet-400"
        >
          <Plus className="w-4 h-4" />
          <span>New</span>
        </button>

        <button
          onClick={onSave}
          className="flex items-center border-2 rounded-xl text-sm px-2 mx-0.5 h-8 space-x-1 bg-lime-50 hover:bg-green-300 focus:bg-violet-400"
        >
          <Save className="w-4 h-4" />
          <span>{currentReportId ? 'Update' : 'Save'}</span>
        </button>

        <button
          onClick={onLoad}
          className="flex items-center border-2 rounded-xl text-sm px-2 mx-0.5 h-8 space-x-1 bg-lime-50 hover:bg-green-300 focus:bg-violet-400"
        >
          <Download className="w-4 h-4" />
          <span>Load</span>
        </button>

        <button
          onClick={onExport}
          className="flex items-center border-2 rounded-xl text-sm px-2 mx-0.5 h-8 space-x-1 bg-lime-50 hover:bg-green-300 focus:bg-violet-400"
        >
          <ShareIcon className="w-4 h-4" />
          <span>Export</span>
        </button>

        <button
          onClick={onToggleSlicerPanel}
          disabled={!selectedElement}
          className={`flex items-center border-2 rounded-xl text-sm px-2 mx-0.5 h-8 space-x-1 ${
            showSlicerPanel 
              ? 'bg-blue-300 hover:bg-blue-400' 
              : selectedElement
              ? 'bg-lime-50 hover:bg-green-300'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
          } focus:bg-violet-400`}
          title={selectedElement ? "Open Slicer Panel" : "Select a chart first to enable slicers"}
        >
          <Filter className="w-4 h-4" />
          <span>Slicer</span>
        </button>

        <button
          onClick={onToggleCustomizePanel}
          disabled={!selectedElement}
          className={`flex items-center border-2 rounded-xl text-sm px-2 mx-0.5 h-8 space-x-1 ${
            showCustomizePanel 
              ? 'bg-purple-300 hover:bg-purple-400' 
              : selectedElement
              ? 'bg-lime-50 hover:bg-green-300'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
          } focus:bg-violet-400`}
          title={selectedElement ? "Open Chart Customization Panel" : "Select a chart first to customize"}
        >
          <Palette className="w-4 h-4" />
          <span>Customize</span>
          {!selectedElement && (
            <span className="ml-1 text-xs">(No Chart)</span>
          )}
        </button>
      </div>
      <div className="sidebar-search">
        <input
          type="text"
          placeholder="Search elements..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 border rounded"
        />
      </div>
      

      <div className="sidebar-categories mx-auto ">
        {Object.keys(elementCategories).map((category) => (
          <button
            key={category}
            className={`category-button text-sm ${activeCategory === category ? "active bg-orange-200" : "bg-violet-300"} px-2 rounded-3xl   border-2 mx-0.5`}
            onClick={() => setActiveCategory(category)}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>
      <div className="element-list text-[0.76rem]">
        {filteredElements.map((element) => (
          <DraggableElement key={element.type} {...element} onAdd={onElementAdd} />
        ))}
      </div>
      <div className="data-selector p-4 mx-2 mt-2">{renderStep()}</div>
      <ErrorModal
        isVisible={isErrorModalVisible}
        onClose={handleCloseErrorModal}
        message={
          errorMessage || "Empty Data returned from the Server. Please try again switching the tables or constraints."
        }
      />
      <div className="p-2 border-2 mx-4 max-h-[23%] rounded-xl mt-4">
        <div className="w-full flex justify-between px-4 items-center rounded-md  bg-white border-0 mb-1.5 ">
          <h2 className="text-sm  font-semibold text-gray-800 text-center">
            Page Settings
          </h2>

          <div className="text-xs text-gray-600 text-center border-2 rounded-lg px-2  bg-gray-100">
            Current Page:{" "}
            <span className="font-medium text-gray-800">
              {pages.findIndex(p => p.id === currentPageId) + 1}
            </span>
          </div>
        </div>
        {/* <hr className="mb-4"></hr> */}
        <PageManager
          pages={pages}
          currentPageId={currentPageId}
          onPageAdd={onPageAdd}
          onPageChange={onPageChange}
          onPageRemove={onPageRemove}
          onCanvasResize={onCanvasResize}
        />
      </div>
    </div>
  )
}

export default Utilitybar

