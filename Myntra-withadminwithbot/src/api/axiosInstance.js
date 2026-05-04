// src/api/axiosInstance.js
import axios from "axios";
import Cookies from "js-cookie";

const BASE_URL = "http://10.0.3.143:8000/api/v1";
// 192.168.0.102
// 10.0.3.143
// 127.0.0.1c
// When the front end and the backend is on the same machine then we have to right the 127.0.0.1

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accesstoken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      // console.log("Yes we are attaching the token for the api of the perticuler product..!" + BASE_URL);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = Cookies.get("refreshToken");

        if (!refreshToken) {
          throw new Error("No refresh token found");
        }
        const refreshResponse = await axios.post(`${BASE_URL}/users/refresh/`, {
          refresh: refreshToken,
        });
        const { access } = refreshResponse.data;

        localStorage.setItem("accesstoken", access);

        axiosInstance.defaults.headers.Authorization = `Bearer ${access}`;

        originalRequest.headers.Authorization = `Bearer ${access}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.warn("Refresh token invalid or expired. Logging out...");

        localStorage.removeItem("accesstoken");
        Cookies.remove("refreshToken");

        window.location.href = "/auth/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
