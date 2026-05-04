// src/pages/Admin/AdminPanel.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { MdAdd } from "react-icons/md";
import {
  verifyAdminRole,
  getAllAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../../services/adminService";
import { fetchStatusActions } from "../../store/Slices/fetchStatus";
import ProductCard from "./components/ProductCard/ProductCard";
import ProductFormModal from "./components/ProductFormModal/ProductFormModal";
import LoadingSpinner from "../LoadingSpinner/LoadingSpinner";
import "./ProductsManagement.css";

const ProductsManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Get loading state from Redux
  const { currentllyFeatching } = useSelector((state) => state.fetchStatus);

  // Local states
  const [isVerified, setIsVerified] = useState(false);
  const [verifyingRole, setVerifyingRole] = useState(true);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [editProductData, setEditProductData] = useState(null);

  // Verify admin role on mount
  useEffect(() => {
    const checkAdminRole = async () => {
      try {
        const response = await verifyAdminRole();
        if (response.role === "admin") {
          setIsVerified(true);
        } else {
          console.warn("Access denied: User is not admin");
          navigate("/auth/login");
        }
      } catch (error) {
        console.error("Role verification failed:", error);
        navigate("/auth/login");
      } finally {
        setVerifyingRole(false);
      }
    };

    checkAdminRole();
  }, [navigate]);

  // Fetch products after admin is verified
  useEffect(() => {
    const fetchProducts = async () => {
      if (!isVerified) return;

      try {
        dispatch(fetchStatusActions.markFeatchingStarted());
        setError(null);

        const response = await getAllAdminProducts();
        // console.log(response);

        if (response.success) {
          setProducts(response.products.data || []);
          setCategories(response.categories.data || []);
          dispatch(fetchStatusActions.markFetchDone());
        } else {
          setError("Failed to fetch products");
        }
      } catch (err) {
        console.error("Error fetching products:", err);
        setError(err.response?.data?.message || "Failed to fetch products");
      } finally {
        dispatch(fetchStatusActions.markFetchingFinished());
      }
    };

    fetchProducts();
  }, [isVerified, dispatch]);

  // Open Add Product Modal
  const handleAddClick = () => {
    // console.log("Add button clicked"); // Debug log
    setModalMode("add");
    setEditProductData(null);
    setShowModal(true);
  };

  // Open Edit Product Modal
  const handleEditClick = (product) => {
    console.log("Edit button clicked", product); // Debug log
    setModalMode("edit");
    setEditProductData(product);
    setShowModal(true);
  };

  // Close Modal
  const handleCloseModal = () => {
    // console.log("Close modal"); // Debug log
    setShowModal(false);
    setEditProductData(null);
  };

  // Handle Form Submit (Add/Edit)
  const handleFormSubmit = async (formData) => {
    setActionLoading(true);

    try {
      let response;

      if (modalMode === "add") {
        response = await createProduct(formData);
      } else {
        response = await updateProduct(editProductData.slug, formData);
      }

      if (response.success) {
        // Refresh products
        const updatedData = await getAllAdminProducts();

        if (updatedData.success) {
          setProducts(updatedData.products.data || []);
          setCategories(updatedData.categories.data || []);
        }

        handleCloseModal();
      } else {
        alert(response.message);
      }
    } catch (err) {
      console.error("Error saving product:", err);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Delete
  const handleDeleteClick = async (slug) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    setActionLoading(true);

    try {
      const response = await deleteProduct(slug);

      if (response.success) {
        const updatedData = await getAllAdminProducts();

        if (updatedData.success) {
          setProducts(updatedData.products.data || []);
        }
      } else {
        alert(response.message);
      }
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  // Show loading while verifying role
  if (verifyingRole) {
    return (
      <div className="admin_loading">
        <div className="admin_spinner"></div>
        <p>Verifying access...</p>
      </div>
    );
  }

  // Not verified - don't render anything
  if (!isVerified) {
    return null;
  }

  // Show loading spinner while fetching products
  if (currentllyFeatching && products.length === 0) {
    return (
      <div className="admin_panel">
        <div className="admin_header">
          <div className="admin_header_left">
            <h1>Product Management</h1>
            <p>Manage your store products - Add, Edit, or Remove items</p>
          </div>
        </div>
        <div className="admin_loading_container">
          <LoadingSpinner />
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error && products.length === 0) {
    return (
      <div className="admin_panel">
        <div className="admin_header">
          <div className="admin_header_left">
            <h1>Product Management</h1>
            <p>Manage your store products - Add, Edit, or Remove items</p>
          </div>
        </div>
        <div className="admin_error">
          <p>❌ {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin_panel">
      {/* Action Loading Overlay */}
      {/* {actionLoading && (
        <div className="action_loading_overlay">
          <LoadingSpinner />
          <p>Processing...</p>
        </div>
      )} */}

      {/* Header Section */}
      <div className="admin_header">
        <div className="admin_header_left">
          <h1>Product Management</h1>
          <p>
            Manage your store products - Add, Edit, or Remove items
            {products.length > 0 && (
              <span className="product_count">
                {" "}
                ({products.length} products)
              </span>
            )}
          </p>
        </div>
        <div className="admin_header_actions">
          <button
            className="add_product_btn"
            onClick={handleAddClick}
            type="button"
          >
            <MdAdd />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Products Grid */}
      <div className="products_grid">
        {products.length === 0 ? (
          <div className="no_products">
            <p>No products found. Click "Add Product" to create one.</p>
          </div>
        ) : (
          products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={() => handleEditClick(product)}
              onDelete={() => handleDeleteClick(product.slug)}
            />
          ))
        )}
      </div>

      {/* Product Form Modal */}
      {showModal && (
        <ProductFormModal
          mode={modalMode}
          initialData={editProductData}
          categories={categories}
          onClose={handleCloseModal}
          onSubmit={handleFormSubmit}
          isLoading={actionLoading}
        />
      )}
    </div>
  );
};

export default ProductsManagement;
