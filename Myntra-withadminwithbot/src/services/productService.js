import axiosInstance from "../api/axiosInstance";

export const fetchProducts = async (query) => {
  const params = new URLSearchParams();

  if (query.category) params.append("category", query.category);
  if (query.search) params.append("search", query.search);
  if (query.min_price) params.append("min_price", query.min_price);
  if (query.max_price) params.append("max_price", query.max_price);
  if (query.is_available) params.append("is_available", query.is_available);
  if (query.has_discount) params.append("has_discount", query.has_discount);
  if (query.in_stock) params.append("in_stock", query.in_stock);
  if (query.ordering) params.append("ordering", query.ordering);

  const response = await axiosInstance.get(`/products/?${params.toString()}`);
  return response.data;
};

export const fetchProductDetails = async (slug) => {
  const response = await axiosInstance.get(`/products/${slug}/`);
  return response.data;
};