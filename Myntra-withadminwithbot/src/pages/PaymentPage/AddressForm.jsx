import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { addressActions } from "../../store/Slices/addressSlice";

const AddressForm = () => {
  const dispatch = useDispatch();
  const savedAddress = useSelector((store) => store.address.address);

  const [address, setAddress] = useState(
    savedAddress || {
      name: "",
      phone: "",
      street: "",
      city: "",
      pincode: "",
    }
  );

  const handleSave = () => {
    dispatch(addressActions.saveAddress(address));
  };

  return (
    <div className="address-box">
      <h3>Delivery Address</h3>

      <input
        placeholder="Full Name"
        value={address.name}
        onChange={(e) => setAddress({ ...address, name: e.target.value })}
      />

      <input
        placeholder="Phone Number"
        value={address.phone}
        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
      />

      <input
        placeholder="Street Address"
        value={address.street}
        onChange={(e) => setAddress({ ...address, street: e.target.value })}
      />

      <input
        placeholder="City"
        value={address.city}
        onChange={(e) => setAddress({ ...address, city: e.target.value })}
      />

      <input
        placeholder="Pincode"
        value={address.pincode}
        onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
      />

      <button onClick={handleSave}>Save Address</button>
    </div>
  );
};

export default AddressForm;
