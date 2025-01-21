import React, { useState } from "react";
import { Layout, Table, Input, Space, Button } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from 'antd/es/table';

const { Content } = Layout;

// Define interfaces for our data types
interface DashboardData {
  key: string;
  dashboard: string;
  lastUpdated: string;
  createdBy: string;
}

const Dashboard: React.FC = () => {
  const [searchText, setSearchText] = useState<string>("");
  const data: DashboardData[] = [
    {
      key: "1",
      dashboard: "Executive Dashboard",
      lastUpdated: "2 days ago",
      createdBy: "John Doe",
    },
    {
      key: "2",
      dashboard: "Marketing Dashboard",
      lastUpdated: "5 days ago",
      createdBy: "Jane Smith",
    },
    {
      key: "3",
      dashboard: "Product Dashboard",
      lastUpdated: "1 days ago",
      createdBy: "Emily Davis",
    },
    {
      key: "4",
      dashboard: "Sales Dashboard",
      lastUpdated: "2 days ago",
      createdBy: "Adam Johnson",
    },
    {
      key: "5",
      dashboard: "Support Dashboard",
      lastUpdated: "5 days ago",
      createdBy: "Sophia Wilson",
    },
    {
      key: "6",
      dashboard: "Engineering Dashboard",
      lastUpdated: "1 days ago",
      createdBy: "Robert Lee",
    },
    {
      key: "7",
      dashboard: "Executive Dashboard",
      lastUpdated: "2 days ago",
      createdBy: "John Doe",
    },
    {
      key: "8",
      dashboard: "Marketing Dashboard",
      lastUpdated: "5 days ago",
      createdBy: "Jane Smith",
    },
    {
      key: "9",
      dashboard: "Product Dashboard",
      lastUpdated: "1 days ago",
      createdBy: "Emily Davis",
    },
    {
      key: "10",
      dashboard: "Sales Dashboard",
      lastUpdated: "2 days ago",
      createdBy: "Adam Johnson",
    },
    {
      key: "11",
      dashboard: "Support Dashboard",
      lastUpdated: "5 days ago",
      createdBy: "Sophia Wilson",
    },
    {
      key: "12",
      dashboard: "Engineering Dashboard",
      lastUpdated: "1 days ago",
      createdBy: "Robert Lee",
    },
  ];

  const columns: ColumnsType<DashboardData> = [
    {
      title: "Dashboard",
      dataIndex: "dashboard",
      key: "dashboard",
    },
    {
      title: "Last Updated",
      dataIndex: "lastUpdated",
      key: "lastUpdated",
    },
    {
      title: "Created By",
      dataIndex: "createdBy",
      key: "createdBy",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_: unknown, record: DashboardData) => (
        <Button
          style={{
            background: "#96cfbc",
            color: "#ffff",
            borderColor: "#96cfbc",
            fontWeight: 500,
          }}
          onClick={() => console.log(`View ${record.dashboard}`)}
        >
          View
        </Button>
      ),
    },
  ];

  const filteredData = data.filter((item) =>
    item.dashboard.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <Content style={{ margin: "16px", background: "#fff", padding: "16px" }}>
      <h2>Canned Dashboards</h2>

      {/* Search Bar */}
      <Space style={{ marginBottom: 16, display: "flex" }}>
        <Input
          prefix={<SearchOutlined />}
          placeholder="Search Dashboard"
          value={searchText}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchText(e.target.value)}
          style={{ minWidth: 400 }}
        />
      </Space>

      {/* Table */}
      <Table<DashboardData> columns={columns} dataSource={filteredData} />
    </Content>
  );
};

export default Dashboard;