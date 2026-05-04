import { useState } from 'react';
import { useDispatch } from 'react-redux';
import './DialogCardPayment.css';
import { bagActions } from '../../../store/Slices/bagSlice';

const DialogCardPayment = ({ onClose, onPaymentSuccess }) => {
  const dispatch = useDispatch();

  const [cardData, setCardData] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: ''
  });

  const [errors, setErrors] = useState({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: ''
  });

  const currentYear = new Date().getFullYear() % 100; 
  const maxYear = currentYear + 10;

  const validateField = (name, value) => {
    let error = '';

    if (name === 'cardNumber') {
      const digits = value.replace(/\D/g, '');
      if (!digits) error = 'Card number is required';
      else if (digits.length !== 16) error = 'Card number must be 16 digits';
    }

    if (name === 'cardHolder') {
      const trimmed = value.trim();
      if (!trimmed) error = 'Cardholder name is required';
      else if (trimmed.length < 2) error = 'Name is too short';
    }

    if (name === 'expiryDate') {
      const cleaned = value.replace(/\D/g, '');
      if (cleaned.length < 4) {
        error = 'Expiry date incomplete';
      } else {
        const inputMonth = parseInt(cleaned.substring(0, 2), 10);
        const inputYear = parseInt(cleaned.substring(2), 10);

        if (inputMonth < 1 || inputMonth > 12) {
          error = 'Month must be between 01 and 12';
        } else if (inputYear < currentYear) {
          error = 'Card has expired';
        } else if (inputYear > maxYear) {
          error = `Expiry year can't be later than ${String(maxYear).padStart(2, '0')}`;
        } else if (inputYear === currentYear) {
          const currentMonth = new Date().getMonth() + 1;
          if (inputMonth < currentMonth) {
            error = 'Card has expired';
          } else if (inputMonth === currentMonth) {
          }
        }
      }
    }

    if (name === 'cvv') {
      if (!value) error = 'CVV is required';
      else if (!/^\d{3,4}$/.test(value)) error = 'CVV must be 3 or 4 digits';
    }

    return error;
  };

  const validateForm = () => {
    const newErrors = {
      cardNumber: validateField('cardNumber', cardData.cardNumber),
      cardHolder: validateField('cardHolder', cardData.cardHolder),
      expiryDate: validateField('expiryDate', cardData.expiryDate),
      cvv: validateField('cvv', cardData.cvv)
    };

    setErrors(newErrors);

    return !Object.values(newErrors).some(err => err !== '');
  };

  const isFormValid =
    cardData.cardNumber.replace(/\D/g, '').length === 16 &&
    cardData.cardHolder.trim().length >= 2 &&
    cardData.expiryDate.replace(/\D/g, '').length >= 4 &&
    /^\d{3,4}$/.test(cardData.cvv) &&
    !errors.cardNumber && !errors.cardHolder && !errors.expiryDate && !errors.cvv;

  const handleChange = (e) => {
    const { name, value } = e.target;

    let formatted = value;

    if (name === 'cardNumber') {
      const numbers = value.replace(/\D/g, '');
      formatted = numbers.replace(/(\d{4})(?=\d)/g, '$1-').substr(0, 19);
    }

    if (name === 'expiryDate') {
      const numbers = value.replace(/\D/g, '');
      if (numbers.length <= 2) {
        formatted = numbers;
      } else {
        const month = numbers.substr(0, 2);
        const year = numbers.substr(2, 2); 
        formatted = `${month}/${year}`;
      }
    }

    if (name === 'cvv') {
      formatted = value.replace(/\D/g, '').substr(0, 4);
    }

    setCardData(prev => ({ ...prev, [name]: formatted }));

    setErrors(prev => ({
      ...prev,
      [name]: validateField(name, formatted)
    }));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setErrors(prev => ({
      ...prev,
      [name]: validateField(name, value)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    dispatch(bagActions.clearBag());
    onPaymentSuccess();
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-content" onClick={e => e.stopPropagation()}>
        <div className="dialog-header">
          <h3>Card Payment</h3>
          <button onClick={onClose} className="close-btn">×</button>
        </div>

        <form onSubmit={handleSubmit} className="card-form" noValidate>
          <div className="form-field">
            <label htmlFor="cardNumber">Card Number *</label>
            <input
              type="text"
              id="cardNumber"
              name="cardNumber"
              value={cardData.cardNumber}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              required
              className={errors.cardNumber ? 'input-error' : ''}
            />
            {errors.cardNumber && <span className="error-text">{errors.cardNumber}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="cardHolder">Cardholder Name *</label>
            <input
              type="text"
              id="cardHolder"
              name="cardHolder"
              value={cardData.cardHolder}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="John Doe"
              required
              className={errors.cardHolder ? 'input-error' : ''}
            />
            {errors.cardHolder && <span className="error-text">{errors.cardHolder}</span>}
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="expiryDate">Expiry Date (MM/YY) *</label>
              <input
                type="text"
                id="expiryDate"
                name="expiryDate"
                value={cardData.expiryDate}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="MM/YY"
                maxLength={5}
                required
                className={errors.expiryDate ? 'input-error' : ''}
              />
              {errors.expiryDate && <span className="error-text">{errors.expiryDate}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="cvv">CVV *</label>
              <input
                type="password"
                id="cvv"
                name="cvv"
                value={cardData.cvv}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="123"
                maxLength={4}
                required
                className={errors.cvv ? 'input-error' : ''}
              />
              {errors.cvv && <span className="error-text">{errors.cvv}</span>}
            </div>
          </div>

          <div className="dialog-actions">
            <button type="button" onClick={onClose} className="cancel-btn">
              Cancel
            </button>
            <button
              type="submit"
              className="pay-btn"
              disabled={!isFormValid}
            >
              Pay Now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DialogCardPayment;