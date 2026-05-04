// src/pages/Bag/Bag.jsx
import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import BagItems from "../../components/Bag/BagItems/BagItems";
import BagSummary from "../../components/Bag/BagSummery/BagSummary";
import EmptyBag from "../../components/Bag/EmptyBag/EmptyBag";
import { getCartAPI } from "../../services/cartService";
import "./Bag.css";
import { fetchStatusActions } from "../../store/Slices/fetchStatus";
import LoadingSpinner from "../LoadingSpinner/LoadingSpinner";

const Bag = () => {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);  
  const dispatch = useDispatch();

  const isLoading = useSelector((state) => state.fetchStatus.currentllyFeatching);
  const token = useSelector((state) => state.user.token);

  const loadCart = useCallback(async () => {
      dispatch(fetchStatusActions.markFeatchingStarted());
    try {
      if (token) {
        const data = await getCartAPI();
        setItems(data.items || []);
        setSummary({
          totalItems: data.summary.total_items,
          subtotal: data.summary.subtotal,
          discount: data.summary.total_discount,
          tax: data.summary.tax,
          shipping: data.summary.shipping,
          grandTotal: data.summary.grand_total,
        });
        dispatch(fetchStatusActions.markFetchDone());

      } else {
        const guest = JSON.parse(localStorage.getItem("guest_cart")) || [];
        setItems(guest);
        setSummary(null); 
      }
    } catch (err) {
      console.error("Error loading cart:", err);
      setItems([]);
      setSummary(null);
    } finally {
        dispatch(fetchStatusActions.markFetchingFinished());
    }
  }, [token]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleItemUpdate = (productId, newQuantity) => {
    setItems((prev) => {
      const updated = prev
        .map((it) =>
          it.id === productId || it.product_id === productId
            ? { ...it, quantity: newQuantity }
            : it
        )
        .filter((it) => it.quantity > 0);
      return updated;
    });
    
    if (token) {
      loadCart();
    }
  };

  if (isLoading) return <LoadingSpinner/>;
  if (!items || items.length === 0) return <EmptyBag />;

  return (
    <div className="bag-page">
      <div className="bag-container">
        <div className="bag-items-section">
          <div className="bag-items-list">
            {items.map((item) => (
              <BagItems
                key={item.id || item.product_id}
                item={item}
                onQuantityChange={handleItemUpdate}
              />
            ))}
          </div>
        </div>
        <div className="bag-summary-section">
          {/* ✅ Pass summary prop */}
          <BagSummary items={items} isGuest={!token} summary={summary} />
        </div>
      </div>
    </div>
  );
};

export default Bag;