import { Link } from "react-router-dom";
import "./EmptyBag.css";

const EmptyBag = () => {
  return (
    <div className="empty-bag-container">
      <div className="empty-bag-content">
        <div className="empty-bag-illustration">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M160 60H40C37.8 60 36 61.8 36 64v96c0 2.2 1.8 4 4 4h120c2.2 0 4-1.8 4-4V64c0-2.2-1.8-4-4-4z"
              stroke="#ff3f6c"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M68 60c0-8.8 7.2-16 16-16h32c8.8 0 16 7.2 16 16"
              stroke="#2d3748"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="100"
              cy="112"
              r="24"
              stroke="#ff3f6c"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M100 88v12m0 24v12M76 112h12m24 0h12"
              stroke="#ff3f6c"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1 className="empty-bag-title">Oops! Your Bag Is Empty</h1>
        <p className="empty-bag-subtitle">
          Looks like you haven’t added anything yet. Start shopping now to make
          your wardrobe happier!
        </p>

        <div className="empty-bag-actions">
          <Link to="/" className="btn-primary">
            <span>Shop New Arrivals</span>
            <svg
              className="btn-icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                d="M13 7l5 5-5 5M6 12h12"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        <div className="empty-bag-features">
          <div className="feature-item">
            <div className="feature-icon gradient-bg">🚚</div>
            <div className="feature-text">
              <div className="feature-title">Free Delivery</div>
              <div className="feature-subtitle">On orders above ₹499</div>
            </div>
          </div>
          <div className="feature-item">
            <div className="feature-icon gradient-bg">↺</div>
            <div className="feature-text">
              <div className="feature-title">Easy Returns</div>
              <div className="feature-subtitle">14‑day return policy</div>
            </div>
          </div>
          <div className="feature-item">
            <div className="feature-icon gradient-bg">🔒</div>
            <div className="feature-text">
              <div className="feature-title">Secure Payments</div>
              <div className="feature-subtitle">100% safe checkout</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmptyBag;