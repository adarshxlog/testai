import { useState } from "react";
import { Layout, Menu } from "antd";
import { Link } from "react-router-dom";
import {
  DashboardOutlined,
  RobotOutlined,
  DatabaseOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
} from "@ant-design/icons";
import "./Sidebar.css";

const { Sider } = Layout;

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState<boolean>(false);

  const toggleCollapse = (): void => {
    setCollapsed(!collapsed);
  };

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={setCollapsed}
      className="sidebar-container"
    >
      {/* Toggle Button */}
      <div
        className={`sidebar-toggle ${collapsed ? "" : "sidebar-toggle-expanded"}`}
        onClick={toggleCollapse}
      >
        {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
      </div>

      {/* Menu Items */}
      <Menu
        mode="inline"
        theme="dark"
        defaultSelectedKeys={["1"]}
        className="sidebar-menu"
        inlineCollapsed={collapsed}
      >
        <Menu.Item
          key="1"
          icon={<DashboardOutlined className="sidebar-menu-item-icon" />}
          className="sidebar-menu-item"
        >
          <Link to="/dashboard" className="sidebar-menu-item-link">
            Canned Dashboards
          </Link>
        </Menu.Item>

        <Menu.Item
          key="2"
          icon={<RobotOutlined className="sidebar-menu-item-icon" />}
          className="sidebar-menu-item"
        >
          <Link to="/chatbot" className="sidebar-menu-item-link">
            Chatbot
          </Link>
        </Menu.Item>

        <Menu.Item
          key="3"
          icon={<DatabaseOutlined className="sidebar-menu-item-icon" />}
          className="sidebar-menu-item"
          onClick={toggleCollapse}
        >
          <Link to="/reportdesigner" className="sidebar-menu-item-link">
            Report Builder
          </Link>
        </Menu.Item>
      </Menu>
    </Sider>
  );
};

export default Sidebar; 