import axiosInstance from "../api/axiosInstance";

export const createOrder = async (addressId, paymentMethod) => {
  const response = await axiosInstance.post("/orders/create/", {
    address_id: addressId,
    payment_method: paymentMethod,
  });
  return response.data;
};

export const fetchMyOrders = async () => {
  const response = await axiosInstance.get("/orders/my-orders/");
  return response.data;
};