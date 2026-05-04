import { useState, useEffect } from "react";
import "./AddressSection.css";

const AddressDialog = ({ open, onClose, onSave, existing }) => {
  const [form, setForm] = useState({
    full_name: "",
    phone_number: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    country: "",
  });

  useEffect(() => {
    setForm(
      existing || {
        full_name: "",
        phone_number: "",
        address_line1: "",
        address_line2: "",
        city: "",
        state: "",
        postal_code: "",
        country: "",
      }
    );
  }, [existing]);

  if (!open) return null;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="dialog-container" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <h3>{existing ? "Edit Address" : "Add New Address"}</h3>
          <button onClick={onClose} className="close-btn">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="dialog-form">
          <div className="form-two-col">
            <div className="col">
              <label>Full Name</label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
            </div>
            <div className="col">
              <label>Mobile Number</label>
              <input
                name="phone_number"
                value={form.phone_number}
                onChange={handleChange}
                placeholder="10 digit mobile number"
                required
              />
            </div>
          </div>

          <label>Address (House No, Building, Street, Area)</label>
          <input
            name="address_line1"
            value={form.address_line1}
            onChange={handleChange}
            placeholder="Enter address"
            required
          />

          <label>Locality / Town</label>
          <input
            name="address_line2"
            value={form.address_line2}
            onChange={handleChange}
            placeholder="Enter locality or town"
          />

          <div className="form-three-col">
            <div className="col">
              <label>City</label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="Enter city"
                required
              />
            </div>
            <div className="col">
              <label>State</label>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="Enter state"
                required
              />
            </div>
            <div className="col">
              <label>Pincode</label>
              <input
                name="postal_code"
                value={form.postal_code}
                onChange={handleChange}
                placeholder="6 digits"
                required
              />
            </div>
          </div>

          <label>Country</label>
          <input
            name="country"
            value={form.country}
            onChange={handleChange}
            placeholder="Enter country"
            required
          />

          <div className="dialog-actions">
            <button type="submit" className="btn btn-primary">
              {existing ? "UPDATE" : "ADD ADDRESS"}
            </button>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              CANCEL
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddressDialog;