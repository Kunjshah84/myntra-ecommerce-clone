import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchProductDetails } from "../../services/productService";
import {
  addToCartAPI,
  updateCartAPI,
  removeFromCartAPI,
} from "../../services/cartService";
import "./ProductDetails.css";
import { useDispatch, useSelector } from "react-redux";
import LoadingSpinner from "../../pages/LoadingSpinner/LoadingSpinner";
import { fetchStatusActions } from "../../store/Slices/fetchStatus";

const ProductDetails = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
 const dispatch = useDispatch();

  const isLoading = useSelector((state) => state.fetchStatus.currentllyFeatching);  const [quantity, setQuantity] = useState(0);

  const token = localStorage.getItem("accesstoken");

  useEffect(() => {
    const getProduct = async () => {
      // setLoading(true);
      dispatch(fetchStatusActions.markFeatchingStarted());
      
      try {
        const data = await fetchProductDetails(slug, token);
        setProduct(data);
        // console.log(data);
        
                if (token && typeof data.cart_quantity !== "undefined") {
          setQuantity(data.cart_quantity);
        }
        
        // Guests rely on localStorage
        if (!token) {
          const cart = JSON.parse(localStorage.getItem("guest_cart")) || [];
          const existing = cart.find((item) => item.product_id === data.id);
          if (existing) setQuantity(existing.quantity);
        }
        dispatch(fetchStatusActions.markFetchDone());
      } catch (err) {
        console.error("Error fetching product:", err);
      } finally {
        dispatch(fetchStatusActions.markFetchingFinished());
      }
    };

    getProduct();
  }, [slug, token]);

  if (isLoading) return <LoadingSpinner />;
  if (!product) return <div className="details-loading">Product not found</div>;


  const handleAddToCart = async () => {
    if (!token) {
      const cart = JSON.parse(localStorage.getItem("guest_cart")) || [];
      const existingIndex = cart.findIndex(
        (item) => item.product_id === product.id
      );

      if (existingIndex > -1) {
        cart[existingIndex].quantity += 1;
      } else {
        cart.push({ 
          product_id: product.id, 
          quantity: 1,
          image: product.image,
          name: product.name,
          price: product.discounted_price || product.price
        });
      }

      localStorage.setItem("guest_cart", JSON.stringify(cart));
      setQuantity(1);
    } else {
      await addToCartAPI(product.id, 1);
      setQuantity(1);
    }
  };

  const increaseQuantity = async () => {
    const newQty = quantity + 1;

    if (!token) {
      const cart = JSON.parse(localStorage.getItem("guest_cart")) || [];
      const index = cart.findIndex((i) => i.product_id === product.id);
      if (index >= 0) {
        cart[index].quantity = newQty;
        localStorage.setItem("guest_cart", JSON.stringify(cart));
      }
    } else {
      await updateCartAPI(product.id, newQty);
    }

    setQuantity(newQty);
  };

  const decreaseQuantity = async () => {
    const newQty = quantity - 1;

    if (newQty <= 0) {
      if (!token) {
        const cart = JSON.parse(localStorage.getItem("guest_cart")) || [];
        const filtered = cart.filter((i) => i.product_id !== product.id);
        localStorage.setItem("guest_cart", JSON.stringify(filtered));
      } else {
        await removeFromCartAPI(product.id);
      }

      setQuantity(0);
      return;
    }

    if (!token) {
      const cart = JSON.parse(localStorage.getItem("guest_cart")) || [];
      const index = cart.findIndex((i) => i.product_id === product.id);
      if (index >= 0) {
        cart[index].quantity = newQty;
        localStorage.setItem("guest_cart", JSON.stringify(cart));
      }
    } else {
      await updateCartAPI(product.id, newQty);
    }

    setQuantity(newQty);
  };

  const {
    name,
    description,
    price,
    discounted_price,
    discount_percent,
    stock,
    is_available,
    image,
  } = product;

  const finalPrice = discounted_price || price;

  return (
    <div className="product-details-container">
      <div className="product-details-wrapper">
        <div className="product-image-section">
          <img src={image} alt={name} />
        </div>

        <div className="product-info-section">
          <h1 className="product-title">{name}</h1>

          <div className="price-section">
            {discounted_price && <span className="old-price">₹{price}</span>}
            <span className="final-price">₹{finalPrice}</span>
            {discount_percent > 0 && (
              <span className="discount-badge">
                {discount_percent}% OFF
              </span>
            )}
          </div>

          <div className="stock-status">
            {is_available ? (
              <span className="in-stock">In Stock ({stock} left)</span>
            ) : (
              <span className="out-stock">Out of Stock</span>
            )}
          </div>

          <p className="product-description">{description}</p>

          <div className="action-buttons">
            {quantity === 0 ? (
              <button className="add-cart-btn" onClick={handleAddToCart}>
                Add to Cart
              </button>
            ) : (
              <div className="quantity-control">
                <button onClick={decreaseQuantity}>−</button>
                <span>{quantity}</span>
                <button onClick={increaseQuantity}>+</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;