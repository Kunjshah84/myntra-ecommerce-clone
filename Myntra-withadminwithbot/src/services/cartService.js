import axiosInstance from "../api/axiosInstance";

export const addToCartAPI = async (product_id, quantity) => {
  const response = await axiosInstance.post("/cart/add/", {
    product_id,
    quantity,
  });
  return response.data;
};

export const updateCartAPI = async (product_id, quantity) => {
  const response = await axiosInstance.patch("/cart/update/", {
    product_id,
    quantity,
  });
  return response.data;
};
export const removeFromCartAPI = async (product_id) => {
  const response = await axiosInstance.delete(`cart/remove/${product_id}/`);
  return response.data;
};


export const getCartAPI = async () => {
  const res = await axiosInstance.get("/cart/");
  return res.data;
};

export const mergeCartAPI = async (guestCart) => {
  // console.log("We are in the merge call");
  
  const response = await axiosInstance.post("/cart/merge/", {
    items: guestCart,
  });
  return response.data;
};