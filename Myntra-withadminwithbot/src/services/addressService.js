import axiosInstance from "../api/axiosInstance";

const ENDPOINT = "/addresses/";

export const fetchAddresses = async () => {
  const res = await axiosInstance.get(ENDPOINT);
  return res.data;
};

export const createAddress = async (data) => {
  const res = await axiosInstance.post(ENDPOINT, data);
  return res.data;
};

export const updateAddress = async (id, data) => {
  const res = await axiosInstance.put(`${ENDPOINT}${id}/`, data);
  return res.data;
};

export const deleteAddress = async (id) => {
  const res = await axiosInstance.delete(`${ENDPOINT}${id}/`);
  return res.data;
};