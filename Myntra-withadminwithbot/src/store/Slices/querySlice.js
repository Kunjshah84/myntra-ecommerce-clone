import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  category: null,
  search: "",
  min_price: "",
  max_price: "",
  is_available: "",
  is_featured: "",
  in_stock: "",
  has_discount: "",
  ordering: "",
};

const querySlice = createSlice({
  name: "query",
  initialState,
  reducers: {
    setCategory: (state, action) => {
      state.category = action.payload;
    },

    setSearch: (state, action) => {
      state.search = action.payload;
    },

    setPriceRange: (state, action) => {
      state.min_price = action.payload.min || "";
      state.max_price = action.payload.max || "";
    },

    setAvailability: (state, action) => {
      state.is_available = action.payload;
    },

    setFeatured: (state, action) => {
      state.is_featured = action.payload;
    },

    setInStock: (state, action) => {
      state.in_stock = action.payload;
    },

    setHasDiscount: (state, action) => {
      state.has_discount = action.payload;
    },

    setOrdering: (state, action) => {
      state.ordering = action.payload;
    },

    resetFilters: () => initialState,
  },
});

export const queryActions = querySlice.actions;
export default querySlice;