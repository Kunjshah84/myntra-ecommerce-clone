import axiosInstance from "../api/axiosInstance";
import Cookies from "js-cookie";
import { mergeCartAPI } from "./cartService";
import { mapSessionToUser } from "../components/ChatBot/chatService";



export const registerUser = async (userData) => {
  const response = await axiosInstance.post("/users/register/", userData);
  return response.data;
};

export const loginUserService = async (credentials) => {
  const response = await axiosInstance.post("/users/login/", credentials);
  const { access, refresh, user } = response.data;
  localStorage.setItem("accesstoken", access);

  localStorage.setItem("user", JSON.stringify(user));
  Cookies.set("refreshToken", refresh, {
    expires: 7,
    sameSite: "Strict",
    secure: true,
  });

  // in loginUserService
const chatSessionId = localStorage.getItem("chatSessionId");
if (chatSessionId) {
  try {
    await mapSessionToUser(chatSessionId);
    console.log("Chat session mapped successfully");
  } catch (err) {
    console.warn("Chat mapping failed:", err);
  }
}

  try {
    const guestCart = JSON.parse(localStorage.getItem("guest_cart")) || [];
    if (guestCart.length > 0) {
      await mergeCartAPI(guestCart);
      localStorage.removeItem("guest_cart");
    }
  } catch (mergeErr) {
    console.error("Cart merge failed:", mergeErr);
  }

  return { access, refresh, user };
};

export const logoutUserService = async () => {
  const refreshToken = Cookies.get("refreshToken");
  let sid = localStorage.getItem("chatSessionId");
  if (!refreshToken) {
    throw new Error("No refresh token found in cookies.");
  }
  if(sid){
    localStorage.removeItem("chatSessionId");
  }

  const response = await axiosInstance.post("/users/logout/", {
    refresh: refreshToken,
  });

  Cookies.remove("refreshToken");

  return response.data;
};