import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
  name: "userSlice",
  initialState: {
    userInfo: null,
    token: null,
  },
  reducers: {
    loginUser: (state, action) => {
      state.userInfo = action.payload.userInfo;
      state.token = action.payload.token;
      // console.log(action.payload.userInfo);
      // localStorage.setItem("accessToken", action.payload.token);
    },
    logoutUser: (state) => {
      state.userInfo = null;
      state.token = null;
      localStorage.removeItem("");
    },
  },
});

export const userSLiceActions = userSlice.actions;
export default userSlice;
