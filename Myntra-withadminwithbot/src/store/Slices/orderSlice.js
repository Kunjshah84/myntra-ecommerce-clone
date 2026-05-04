import { createSlice } from "@reduxjs/toolkit";

const orderSlice = createSlice({
  name: "orders",
  initialState: [], 
  reducers: {
    addOrder: (state, action) => {
      state.push(action.payload);
    },
    clearorder:()=>{
      return [];
    }
  },
});

export const orderActions = orderSlice.actions;
export default orderSlice;
