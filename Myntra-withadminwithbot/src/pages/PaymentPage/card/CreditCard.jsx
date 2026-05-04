import "./CreditCard.css";
const CreditCard = ({
  type = "brand-dark",
  company = "Untitled.",
  cardNumber = "XXXX XXXX XXXX XXXX",
  cardHolder = "CARD HOLDER",
  cardExpiration = "MM/YY",
}) => {
  const getCardStyle = () => {
    switch (type) {
      case "brand-dark":
        return {
          background: "linear-gradient(135deg, #2C3E50, #4A6491)",
          color: "#FFFFFF",
        };
      case "brand-light":
        return {
          background: "linear-gradient(135deg, #3498DB, #85C1E9)",
          color: "#FFFFFF",
        };
      case "gold":
        return {
          background: "linear-gradient(135deg, #D4AF37, #F7EF8A)",
          color: "#2C3E50",
        };
      case "silver":
        return {
          background: "linear-gradient(135deg, #B5B7BB, #E8E8E8)",
          color: "#2C3E50",
        };
      default:
        return {
          background: "linear-gradient(135deg, #2C3E50, #4A6491)",
          color: "#FFFFFF",
        };
    }
  };
  const cardStyle = getCardStyle();
  const formatCardNumber = (number) => {
    const cleanNumber = number.replace(/\s/g, "");
    if (!cleanNumber) return "XXXX XXXX XXXX XXXX";
    let formatted = "";
    for (let i = 0; i < cleanNumber.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formatted += " ";
      }
      formatted += cleanNumber[i];
    }
    while (formatted.length < 19) {
      if (formatted.length % 5 === 4) {
        formatted += " ";
      } else {
        formatted += "X";
      }
    }
    return formatted.slice(0, 19);
  };
  return (
    <div className="credit-card" style={cardStyle}>
      <div className="card-header">
        <div className="card-company">
          <span className="company-logo">U.</span>
          <span className="company-name">{company}</span>
        </div>
        <div className="card-type">
          {type === "brand-dark" && "VISA"}
          {type === "brand-light" && "VISA"}
          {type === "gold" && "GOLD"}
          {type === "silver" && "SILVER"}
        </div>
      </div>
      <div className="card-chip">
        <div className="chip-line"></div>
        <div className="chip-line"></div>
        <div className="chip-line"></div>
        <div className="chip-line"></div>
      </div>
      <div className="card-number">
        {formatCardNumber(cardNumber)}
      </div>
      <div className="card-footer">
        <div className="card-holder">
          <div className="label">CARD HOLDER</div>
          <div className="value">{cardHolder}</div>
        </div>
        <div className="card-expiration">
          <div className="label">VALID THRU</div>
          <div className="value">{cardExpiration}</div>
        </div>
      </div>
    </div>
  );
};
export default CreditCard;