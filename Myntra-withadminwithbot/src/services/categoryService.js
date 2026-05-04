import axiosInstance from "../api/axiosInstance";

export const getAllCategories = async () => {
  const response = await axiosInstance.get("/categories/");
  return response.data;
};