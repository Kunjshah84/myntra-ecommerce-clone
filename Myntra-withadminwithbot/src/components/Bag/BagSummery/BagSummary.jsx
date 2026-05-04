// src/components/Bag/BagSummery/BagSummary.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LoginDialog from "../../LoginDilog/LoginDialog";
import "./BagSummary.css";

const BagSummary = ({ items, isGuest, summary }) => {  
  const navigate = useNavigate();
  const [showLogin, setShowLogin] = useState(false);

  const [totals, setTotals] = useState({
    totalItems: 0,
    subtotal: 0,
    discount: 0,
    tax: 0,
    shipping: 0,
    grandTotal: 0,
  });

  useEffect(() => {
    if (!items || items.length === 0) {
      setTotals({
        totalItems: 0,
        subtotal: 0,
        discount: 0,
        tax: 0,
        shipping: 0,
        grandTotal: 0,
      });
      return;
    }

    if (!isGuest && summary) {
      console.log("Using API summary:", summary);
      setTotals({
        totalItems: summary.totalItems || 0,
        subtotal: summary.subtotal || 0,
        discount: summary.discount || 0,
        tax: summary.tax || 0,
        shipping: summary.shipping || 0,
        grandTotal: summary.grandTotal || 0,
      });
    } else {
      const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
      const subtotal = items.reduce(
        (sum, i) => sum + Number(i.price || i.discounted_price || 0) * i.quantity,
        0
      );
      const discount = 0;
      const tax = subtotal * 0.18;
      const grandTotal = subtotal + tax;

      setTotals({
        totalItems,
        subtotal,
        discount,
        tax,
        shipping: 0,
        grandTotal,
      });
    }
  }, [items, isGuest, summary]); 

  const handleCheckout = () => {
    if (isGuest) {
      setShowLogin(true);
    } else {
      navigate("/checkout/addresses");
    }
  };

  return (
    <>
      <div className="bag-summary">
        <div className="summary-header">
          <h3>PRICE DETAILS</h3>
          <span className="item-count">({totals.totalItems} items)</span>
        </div>

        <div className="price-row">
          <span>Subtotal</span>
          <span>₹{totals.subtotal.toFixed(2)}</span>
        </div>

        {totals.discount > 0 && (
          <div className="price-row discount">
            <span>Discounts</span>
            <span>−₹{totals.discount.toFixed(2)}</span>
          </div>
        )}

        {totals.tax > 0 && (
          <div className="price-row">
            <span>Tax (18%)</span>
            <span>₹{totals.tax.toFixed(2)}</span>
          </div>
        )}

        {totals.shipping > 0 && (
          <div className="price-row">
            <span>Shipping</span>
            <span>₹{totals.shipping.toFixed(2)}</span>
          </div>
        )}

        <div className="divider" />

        <div className="price-row total">
          <span>Total Amount</span>
          <span>₹{totals.grandTotal.toFixed(2)}</span>
        </div>

        {!isGuest && totals.discount > 0 && (
          <div className="savings">
            🎉 You saved ₹{totals.discount.toFixed(2)} on this order
          </div>
        )}

        <button className="checkout-button" onClick={handleCheckout}>
          {isGuest ? "LOGIN TO CHECKOUT →" : "PROCEED TO CHECKOUT →"}
        </button>

        {isGuest && (
          <div className="guest-warning">
            ⚠ Prices and discounts may vary after login.
            Please review your cart before final checkout.
          </div>
        )}

        <div className="trust">
          <span>🔒 Secure Payments</span>
          <span>↩ Easy Returns</span>
        </div>
      </div>

      <LoginDialog open={showLogin} onClose={() => setShowLogin(false)} />
    </>
  );
};

export default BagSummary;