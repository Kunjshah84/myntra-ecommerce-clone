// src/components/Bag/BagItems/BagItems.jsx
import {
  updateCartAPI,
  removeFromCartAPI,
} from "../../../services/cartService";
import "./BagItems.css";
import { useSelector } from "react-redux";

const BagItems = ({ item, onQuantityChange }) => {
  const token = useSelector((state) => state.user?.token);
  
  console.log(item.product_id + " and " + item.name);
  const id = item.product_id;
  const title =
    item.title || item.name || item.product_name || "Unnamed product";
  const category = item.category || "";
  const description = item.description || "";
  const price = parseFloat(
    item.price || item.price_per_unit || item.discounted_price || 0
  );
  const discountPercentage = item.discountPercentage || 0;
  const discountedPrice = discountPercentage
    ? (price - (price * discountPercentage) / 100).toFixed(2)
    : price.toFixed(2);
  const quantity = item.quantity || 0;

  const displayImage =
    (Array.isArray(item.images) && item.images[0]) ||
    item.image ||
    item.product_image ||
    "https://placehold.co/200x200";

  const updateLocalStorageCart = (newQty) => {
    const cart = JSON.parse(localStorage.getItem("guest_cart")) || [];
    const index = cart.findIndex((p) => p.product_id === id);
    if (newQty <= 0) {
      const upd = cart.filter((p) => p.product_id !== id);
      localStorage.setItem("guest_cart", JSON.stringify(upd));
      onQuantityChange(id, 0);
      return;
    }
    if (index >= 0) cart[index].quantity = newQty;
    else
      cart.push({
        product_id: id,
        quantity: newQty,
        price,
        image: displayImage,
        name: title,
      });
    localStorage.setItem("guest_cart", JSON.stringify(cart));
    onQuantityChange(id, newQty);
  };

  const handleIncrease = async () => {
    const newQty = quantity + 1;
    if (!token) {
      updateLocalStorageCart(newQty);
    } else {
      await updateCartAPI(id, newQty);
    }
    onQuantityChange(id, newQty);
  };

  const handleDecrease = async () => {
    const newQty = quantity - 1;
    if (newQty <= 0) {
      if (!token) {
        updateLocalStorageCart(0);
      } else {
        await removeFromCartAPI(id);
      }
      onQuantityChange(id, 0);
      return;
    }

    if (!token) {
      updateLocalStorageCart(newQty);
    } else {
      await updateCartAPI(id, newQty);
    }
    onQuantityChange(id, newQty);
  };

  return (
    <div className="bag-item">
      <div className="bag-item-image">
        {discountPercentage > 0 && (
          <span className="discount-badge">{discountPercentage}% OFF</span>
        )}
        <img src={displayImage} alt={title} loading="lazy" />
      </div>

      <div className="bag-item-details">
        <div className="bag-item-header">
          <h3 className="bag-item-title">{title}</h3>
          {category && <span className="bag-item-category">{category}</span>}
        </div>

        <p className="bag-item-description">
          {description
            ? description.length > 80
              ? `${description.substring(0, 80)}…`
              : description
            : "No description available."}
        </p>

        <div className="bag-item-price">
          <span className="price-current">₹{discountedPrice}</span>
          {discountPercentage > 0 && (
            <>
              <span className="price-original">₹{price.toFixed(2)}</span>
              <span className="price-discount">
                ({discountPercentage}% off)
              </span>
            </>
          )}
        </div>

        <div className="bag-item-actions">
          <div className="quantity-selector">
            <button className="qty-btn dec" onClick={handleDecrease}>
              −
            </button>
            <span className="qty-value">{quantity}</span>
            <button className="qty-btn inc" onClick={handleIncrease}>
              +
            </button>
          </div>
          <button
            className="btn-remove"
            onClick={async () => {
              if (!token) updateLocalStorageCart(0);
              else await removeFromCartAPI(id);
              onQuantityChange(id, 0);
            }}
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default BagItems;