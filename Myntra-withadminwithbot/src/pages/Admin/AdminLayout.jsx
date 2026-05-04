// src/pages/Admin/AdminLayout.jsx
import { Outlet, Navigate } from "react-router-dom";
import "./AdminLayout.css";
import AdminSidebar from "./AdminSidebar"

const AdminLayout = () => {
  // You can move verifyAdminRole logic here later if you want
  // For now we keep it inside ProductsManagement (so old code works unchanged)

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <AdminSidebar/>
      </aside>

      <main className="admin-main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;