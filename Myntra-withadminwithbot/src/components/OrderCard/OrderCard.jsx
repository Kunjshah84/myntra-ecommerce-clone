import "./OrderCard.css";

const OrderCard = ({ order }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "placed":
        return "status-placed";
      case "cancelled":
        return "status-cancelled";
      case "delivered":
        return "status-delivered";
      case "shipped":
        return "status-shipped";
      default:
        return "status-default";
    }
  };

  return (
    <div className="order-card">
      <div className="order-header">
        <div className="order-info">
          <h3>Order #{order.id}</h3>
          <span className="order-date">
            Placed on {formatDate(order.created_at)}
          </span>
        </div>
        <div className="order-meta">
          <span className={`order-status ${getStatusClass(order.status)}`}>
            {order.status}
          </span>
          <span className="payment-method">
            {order.payment_method === "cod" ? "💵 Cash on Delivery" : "💳 Card Payment"}
          </span>
        </div>
      </div>

      <div className="order-items">
        {order.items && order.items.length > 0 ? (
          order.items.map((item) => (
            <div className="order-item" key={item.id}>
              <div className="item-details">
                <p className="item-name">{item.product_name || `Product #${item.product}`}</p>
                <p className="item-qty">Quantity: {item.quantity}</p>
              </div>
              <div className="item-price">
                <span className="price-per-unit">₹{item.price} each</span>
                <span className="price-total">₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="no-items">No items in this order</p>
        )}
      </div>

      <div className="order-footer">
        <div className="total-amount">
          <span>Total Amount:</span>
          <span className="amount">₹{order.total_amount}</span>
        </div>
      </div>
    </div>
  );
};

export default OrderCard;