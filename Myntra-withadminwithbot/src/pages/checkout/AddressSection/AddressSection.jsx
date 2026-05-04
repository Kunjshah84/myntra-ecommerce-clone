import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  fetchAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
} from "../../../services/addressService";
import AddressDialog from "./AddressDialog";
import AddressCard from "./AddressCard";
import "./AddressSection.css";
import { useDispatch , useSelector } from "react-redux";


const AddressSection = () => {
  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const navigate = useNavigate();
  

  const loadAddresses = async () => {
    try {
      const data = await fetchAddresses();
      setAddresses(data);
      console.log(data);
      
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSave = async (form) => {
    try {
      if (editing) {
        await updateAddress(editing.id, form);
      } else {
        await createAddress(form);
      }
      setDialogOpen(false);
      setEditing(null);
      await loadAddresses();
    } catch (error) {
      console.error("Failed to save address:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      await deleteAddress(id);
      await loadAddresses();
    } catch (error) {
      console.error("Failed to delete address:", error);
    }
  };

  const handleProceed = () => {
    if (selectedId) {
      console.log("Proceeding with address ID:", selectedId);
      // Navigate to payment page with the selected address ID
      navigate("/checkout/payment", { state: { addressId: selectedId } });
    }
  };

  return (
    <div className="address-page-wrapper">
      <div className="address-section">
        <h2 className="page-title">Select Delivery Address</h2>
        <p className="page-subtitle">Choose an address for delivery</p>

        <div className="address-header">
          <button
            className="btn btn-add"
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            + ADD NEW ADDRESS
          </button>
        </div>

        <div className="address-list">
          {addresses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📍</div>
              <p className="empty-message">No saved addresses yet.</p>
              <p className="empty-hint">Add an address to proceed with checkout</p>
            </div>
          ) : (
            addresses.map((addr) => (
              <AddressCard
                key={addr.id}
                address={addr}
                selected={addr.id === selectedId}
                onSelect={setSelectedId}
                onEdit={(ad) => {
                  setEditing(ad);
                  setDialogOpen(true);
                }}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>

        {addresses.length > 0 && (
          <div className="footer-actions">
            <button
              disabled={!selectedId}
              className="btn btn-proceed"
              onClick={handleProceed}
            >
              CONTINUE
            </button>
          </div>
        )}
      </div>

      <AddressDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditing(null);
        }}
        existing={editing}
        onSave={handleSave}
      />
    </div>
  );
};

export default AddressSection;