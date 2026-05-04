import "./AddressSection.css";

const AddressCard = ({ address, selected, onSelect, onEdit, onDelete }) => (
  <div
    className={`address-card ${selected ? "selected" : ""}`}
    onClick={() => onSelect(address.id)}
  >
    <div className="radio-wrapper">
      <input
        type="radio"
        name="selectedAddress"
        checked={selected}
        onChange={() => onSelect(address.id)}
      />
    </div>

    <div className="address-content">
      <h4>{address.full_name}</h4>
      <p>{address.address_line1}</p>
      {address.address_line2 && <p>{address.address_line2}</p>}
      <p>
        {address.city}, {address.state} - {address.postal_code}
      </p>
      <p>{address.country}</p>
      <p className="address-phone">Mobile: {address.phone_number}</p>
    </div>

    <div className="card-buttons">
      <button
        className="btn btn-edit"
        onClick={(e) => {
          e.stopPropagation();
          onEdit(address);
        }}
      >
        EDIT
      </button>
      <button
        className="btn btn-delete"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(address.id);
        }}
      >
        REMOVE
      </button>
    </div>
  </div>
);

export default AddressCard;