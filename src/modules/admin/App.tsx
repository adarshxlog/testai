import Header from "@/components/admin-page/layout/header";
import Nav from "@/components/admin-page/layout/nav";
import { Outlet } from "react-router-dom";

export default function AdminDashboard() {
  return (
    <div className="flex flex-col h-full">
      <Header />
        <Nav />
        <main className="flex-1 overflow-auto p-4">
          <Outlet />
        </main>
    </div>
  );
}
