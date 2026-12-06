import { createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../../../config/axiosInstance";

// Login -> the server sets httpOnly cookies; we just keep the user in state.
export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, thunkApi) => {
    try {
      const res = await axiosInstance.post("/auth/login", credentials);
      return res.data.data.user;
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message || "Login failed"
      );
    }
  }
);

// Register -> multipart request (for the optional picture). Cookies are set
// by the server response.
export const registerUser = createAsyncThunk(
  "auth/register",
  async (formData, thunkApi) => {
    try {
      const res = await axiosInstance.post("/auth/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data.data.user;
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message || "Register failed"
      );
    }
  }
);

// Logout -> tell the server to clear the cookies and invalidate the stored
// refresh token. State is cleared regardless of the result.
export const logoutUser = createAsyncThunk("auth/logout", async () => {
  try {
    await axiosInstance.post("/auth/logout");
  } catch (error) {
    // Ignore; we clear local state anyway.
  }
  return true;
});

// On page reload, load the current user. The access cookie is sent
// automatically; if it has expired the axios interceptor silently refreshes
// it and retries, so a valid session survives a reload.
export const currentUser = createAsyncThunk(
  "auth/me",
  async (_, thunkApi) => {
    try {
      const res = await axiosInstance.get("/auth/me");
      return res.data.data;
    } catch (error) {
      return thunkApi.rejectWithValue("Not logged in");
    }
  }
);
