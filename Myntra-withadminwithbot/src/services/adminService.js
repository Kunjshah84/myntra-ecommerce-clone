// src/services/adminService.js
import axiosInstance from "../api/axiosInstance";

export const verifyAdminRole = async () => {
  const response = await axiosInstance.get("/users/verify-role/");
  return response.data;s
};

export const getAllAdminProducts = async () => {
  const response = await axiosInstance.get("/admin");
  return response.data;
};

export const generateProductDescription = async (payload) => {
  try {
    const response = await axiosInstance.post(
      "/admin/generate-description/",
      payload
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "AI generation failed" };
  }
};


export const createProduct = async (formData) => {
  console.log(formData);
  (formData);
  try {
    const response = await axiosInstance.post(
      "/products/",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message:
        error.response?.data?.detail ||
        "Failed to create product",
    };
  }
};

export const updateProduct = async (slug, formData) => {
  try {
    const response = await axiosInstance.put(
      `/products/${slug}/`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      message:
        error.response?.data?.detail ||
        "Failed to update product",
    };
  }
};

export const deleteProduct = async (slug) => {
  try {
    await axiosInstance.delete(`/products/${slug}/`);
    return { success: true };
  } catch (error) {
    return {
      success: false,
      message:
        error.response?.data?.detail ||
        "Failed to delete product",
    };
  }
};