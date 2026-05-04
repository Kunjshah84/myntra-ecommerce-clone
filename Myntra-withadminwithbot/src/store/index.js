import { configureStore } from "@reduxjs/toolkit";
import iteamsSlice from "./Slices/itemSlice";
import fetchStatusSlice from "./Slices/fetchStatus";
import bagSlice from "./Slices/bagSlice";
import userSLice from "./Slices/userSlice";
import querySlice from "./Slices/querySlice";
import addressSlice from "./Slices/addressSlice";
import orderSlice from "./Slices/orderSlice";


const existingToken = localStorage.getItem("accesstoken");

const myntraStore = configureStore({
  reducer: {
    items: iteamsSlice.reducer,
    fetchStatus: fetchStatusSlice.reducer,
    bag: bagSlice.reducer,
    user: userSLice.reducer,
    query: querySlice.reducer,
    address: addressSlice.reducer,
    orders: orderSlice.reducer,
    },

    preloadedState: {
    user: {
      userInfo: null,
      token: existingToken || null,
    },
  },
});

export default myntraStore;
