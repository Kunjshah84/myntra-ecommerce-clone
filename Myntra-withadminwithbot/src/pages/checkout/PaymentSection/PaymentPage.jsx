import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { createOrder } from "../../../services/orderService";
import DialogCardPayment from "../../PaymentPage/dilogPayment/DialogCardPayment";
import "./ PaymentPage.css";

const PaymentPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const addressId = location.state?.addressId;

  const [selectedMethod, setSelectedMethod] = useState(null);
  const [showCardDialog, setShowCardDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log("Selected Address ID:", addressId);
  }, [addressId]);

  const handleSelect = (method) => {
    setSelectedMethod(method);
  };

  const placeOrder = async (paymentMethod) => {
    setLoading(true);
    try {
      const orderData = await createOrder(addressId, paymentMethod);
      console.log("Order created successfully:", orderData);
      navigate("/orders");
    } catch (error) {
      console.error("Order creation failed:", error);
      alert(error.response?.data?.error || "Failed to create order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = async () => {
    if (selectedMethod === "card") {
      setShowCardDialog(true);
    } else if (selectedMethod === "cod") {
      await placeOrder("cod");
    }
  };

  const handlePaymentSuccess = async () => {
    setShowCardDialog(false);
    await placeOrder("card");
  };

  const handleBackToAddress = () => {
    navigate("/checkout/address");
  };

  const isAddressValid = addressId !== undefined && addressId !== null;

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <h1>Select Payment Method</h1>
      </div>

      <div className="checkout-container">
        <div className="checkout-left">
          <div className="payment-card">
            <div className="card-header">
              <h2>Choose how to pay</h2>
            </div>

            {/* Show warning if no address selected */}
            {!isAddressValid && (
              <div className="address-warning">
                <p>⚠️ No delivery address selected. Please go back and select an address.</p>
              </div>
            )}

            <div className="payment-options-simple">
              <div
                className={`payment-option-simple ${
                  selectedMethod === "cod" ? "selected" : ""
                } ${!isAddressValid ? "disabled" : ""}`}
                onClick={() => isAddressValid && handleSelect("cod")}
              >
                <div className="option-content">
                  <i className="option-icon">💵</i>
                  <div className="option-details">
                    <h3>Cash on Delivery</h3>
                    <p>Pay when the item is delivered</p>
                  </div>
                </div>
                <div className="radio-indicator">
                  <div
                    className={`radio-dot ${
                      selectedMethod === "cod" ? "active" : ""
                    }`}
                  ></div>
                </div>
              </div>

              <div
                className={`payment-option-simple ${
                  selectedMethod === "card" ? "selected" : ""
                } ${!isAddressValid ? "disabled" : ""}`}
                onClick={() => isAddressValid && handleSelect("card")}
              >
                <div className="option-content">
                  <i className="option-icon">💳</i>
                  <div className="option-details">
                    <h3>Online Payment</h3>
                    <p>Credit or Debit card</p>
                  </div>
                </div>
                <div className="radio-indicator">
                  <div
                    className={`radio-dot ${
                      selectedMethod === "card" ? "active" : ""
                    }`}
                  ></div>
                </div>
              </div>
            </div>

            <div className="checkout-actions-simple">
              <button
                className="btn-proceed"
                disabled={!selectedMethod || !isAddressValid || loading}
                onClick={handleContinue}
              >
                {loading ? "Processing..." : "Continue Payment"}
              </button>
              <button 
                className="btn-back" 
                onClick={handleBackToAddress}
                disabled={loading}
              >
                ← Back to Addresses
              </button>
            </div>
          </div>
        </div>
      </div>

      {showCardDialog && (
        <DialogCardPayment
          onClose={() => setShowCardDialog(false)}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default PaymentPage;