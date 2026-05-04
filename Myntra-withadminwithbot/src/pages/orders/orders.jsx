import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchMyOrders } from "../../services/orderService";
import "./Orders.css";
import OrderCard from "../../components/OrderCard/OrderCard";

const Orders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("accesstoken");

  useEffect(() => {
    if (!token) {
      navigate("/auth/login");
      return;
    }
    const loadOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchMyOrders();
        setOrders(data);
        console.log("Orders fetched:", data);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
        setError("Failed to load orders. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [token, navigate]);

  if (loading) {
    return (
      <div className="orders-page">
        <h1 className="orders-title">My Orders</h1>
        <div className="orders-loading">
          <div className="loading-spinner"></div>
          <p>Loading your orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-page">
        <h1 className="orders-title">My Orders</h1>
        <div className="orders-error">
          <div className="error-icon">⚠️</div>
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button
            className="retry-btn"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <>
        <div className="orders-empty">
          <div className="empty-icon">📦</div>
          <h2>No orders yet</h2>
          <p>You haven't placed any orders yet.</p>
          <button className="shop-now-btn" onClick={() => navigate("/")}>
            Start Shopping
          </button>
        </div>
      </>
    );
  }

  const sortedOrders = [...orders].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at),
  );

  return (
    <div className="orders-page">
      <h1 className="orders-title">My Orders</h1>
      <p className="orders-count">{orders.length} order(s) found</p>

      <div className="orders-list">
        {sortedOrders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
};

export default Orders;
