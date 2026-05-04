import { createSlice } from "@reduxjs/toolkit";

const addressSlice = createSlice({
  name: "address",
  initialState: {
    addresses: [],
    selectedAddress: null
  },
  reducers: {
    saveAddress: (state, action) => {
      console.log(action.payload);
      state.addresses.push({
        ...action.payload,
        id: Date.now()
      });
    },
    setSelectedAddress: (state, action) => {
      state.selectedAddress = action.payload;
    },
    removeAddress: (state, action) => {
      state.addresses = state.addresses.filter(
        address => address.id !== action.payload
      );
    }
  },
});

export const { saveAddress, setSelectedAddress, removeAddress } = addressSlice.actions;
export default addressSlice;