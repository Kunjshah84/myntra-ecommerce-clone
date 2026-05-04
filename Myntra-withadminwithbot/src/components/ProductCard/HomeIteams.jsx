import { Link } from "react-router-dom";
import "./HomeItems.css";

const HomeItems = ({ item }) => {
  const {
    slug,
    name,
    description,
    price,
    discounted_price,
    image,
    stock,
    is_available,
  } = item;

  const finalPrice = discounted_price || price;

  return (
    <Link to={`/product/${slug}`} className="card-link">
      <div className="product-card">
        <div className="image-wrapper">
          <img src={image} alt={name} />

          {!is_available && (
            <span className="badge out">Out of Stock</span>
          )}

          {discounted_price && (
            <span className="badge discount">
              {Math.round(((price - discounted_price) / price) * 100)}% OFF
            </span>
          )}
        </div>

        <div className="card-body">
          <h3>{name}</h3>
          <p>
            {description?.length > 70
              ? description.substring(0, 70) + "..."
              : description}
          </p>

          <div className="price-row">
            {discounted_price && (
              <span className="old-price">₹{price}</span>
            )}
            <span className="new-price">₹{finalPrice}</span>
          </div>

          <div className="stock-info">
            {stock > 0 ? `${stock} available` : "Out of Stock"}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HomeItems;