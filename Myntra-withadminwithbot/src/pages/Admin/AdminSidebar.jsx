// src/components/Admin/AdminSidebar.jsx
import { NavLink } from "react-router-dom";
import { FiPackage , FiFileText } from "react-icons/fi";
import "./AdminSidebar.css";

const AdminSidebar = () => {
  return (
    <div className="sidebar-container">
      <div className="sidebar-header">
        <h2 className="sidebar-title">Admin Dashboard</h2>
      </div>

      <nav className="sidebar-nav">
        <ul>
          <li>
            <NavLink
              to="/admin/products"
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <FiPackage className="sidebar-icon" />
              <span>Products</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/admin/documents"
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <FiFileText className="sidebar-icon" />
              <span>Documents</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default AdminSidebar;