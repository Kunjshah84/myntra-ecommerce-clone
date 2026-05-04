// src/pages/Admin/components/ProductCard/ProductCard.jsx
import { MdStar, MdInventory } from "react-icons/md";
import noImage from "../../../../assets/download.jpg"
import "./ProductCard.css";

const ProductCard = ({ product, onEdit, onDelete }) => {
  const {
    name,
    image,
    price,
    discount_percent,
    discounted_price,
    stock,
    is_available,
    is_featured,
    category_name,
    description,
  } = product;

  
  // Parse values (API returns strings for some fields)
  const numericPrice = parseFloat(price) || 0;
  const numericDiscount = parseFloat(discount_percent) || 0;
  const finalPrice = discounted_price || numericPrice;

  // Format price with proper currency
  const formatPrice = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Handle image error
  const handleImageError = (e) => {
    // console.log("there is the error for getting the image");
    e.target.onerror = null;
    e.target.src =noImage;
  };

  return (
    <div className={`product_card ${!is_available ? "out_of_stock" : ""}`}>
      {/* Badges */}
      <div className="card_badges">
        {is_featured && (
          <span className="badge featured_badge">
            <MdStar /> Featured
          </span>
        )}
        {!is_available && (
          <span className="badge stock_badge">Out of Stock</span>
        )}
        {numericDiscount > 0 && (
          <span className="badge discount_badge">
            {Math.round(numericDiscount)}% OFF
          </span>
        )}
      </div>

      {/* Product Image */}
      <div className="card_image_container">
        <img
          src={image}
          alt={name}
          className="card_image"
          onError={handleImageError}
        />
      </div>

      {/* Product Info */}
      <div className="card_info">
        {/* Category */}
        <span className="card_category">
          {category_name || "Uncategorized"}
        </span>

        {/* Name */}
        <h3 className="card_name" title={name}>
          {name}
        </h3>

        {/* Description */}
        <p className="card_description" title={description}>
          {description}
        </p>

        {/* Price Section */}
        <div className="card_price_section">
          <span className="card_price">{formatPrice(finalPrice)}</span>
          {numericDiscount > 0 && (
            <>
              <span className="card_original_price">
                {formatPrice(numericPrice)}
              </span>
              <span className="card_discount">
                {Math.round(numericDiscount)}% off
              </span>
            </>
          )}
        </div>

        {/* Stock Info */}
        <div className="card_stock_section">
          <MdInventory />
          <span className={`stock_text ${stock > 0 ? "in_stock" : "no_stock"}`}>
            {stock > 0 ? `${stock} in stock` : "Out of stock"}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="card_actions">
          <button className="action_btn edit" onClick={onEdit}>
            Edit
          </button>
          <button className="action_btn delete" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;