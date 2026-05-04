import { createSlice } from "@reduxjs/toolkit";

const bagSlice = createSlice({
  name: "bag",
  initialState: [], 
  reducers: {
    addToBag: (state, action) => {
      console.log(action.payload);
      
      const product = action.payload;
      state.push({
        id: product.id,
        title: product.title,
        price: product.price,
        discountPercentage: product.discountPercentage || 0,
        category: product.category,
        description: product.description,
        images: product.images,
        quantity: 1,
      });
    },

    incrementQuantity: (state, action) => {
      const item = state.find((i) => i.id === action.payload);
      if (item) {
        item.quantity += 1;
      }
    },

    decrementQuantity: (state, action) => {
      const itemIndex = state.findIndex(i => i.id === action.payload);

      if (itemIndex === -1) return;

      if (state[itemIndex].quantity === 1) {
        state.splice(itemIndex, 1);
      } else {
        state[itemIndex].quantity -= 1;
      }
    },

    removeFromBag: (state, action) => {
      console.log(action);  
      
      return state.filter((item) => item.id !== action.payload);
    },

    clearBag: () => {
      return [];
    },
  },
});

export const bagActions = bagSlice.actions;
export default bagSlice;
