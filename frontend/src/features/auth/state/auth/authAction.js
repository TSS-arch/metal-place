import { createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../../../config/axiosInstance";

// Login -> server sets httpOnly cookies; we keep the user in state.
export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, thunkApi) => {
    try {
      const res = await axiosInstance.post("/auth/login", credentials);
      localStorage.removeItem("loggedOut"); // allow auto-login again
      return res.data.data.user;
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message || "Login failed"
      );
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (formData, thunkApi) => {
    try {
      const res = await axiosInstance.post("/auth/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      localStorage.removeItem("loggedOut");
      return res.data.data.user;
    } catch (error) {
      return thunkApi.rejectWithValue(
        error.response?.data?.message || "Register failed"
      );
    }
  }
);

// Logout -> clear server cookies AND remember that we logged out.
export const logoutUser = createAsyncThunk("auth/logout", async () => {
  try {
    await axiosInstance.post("/auth/logout");
  } catch {
    // ignore; we clear local state anyway
  }
  localStorage.setItem("loggedOut", "1");
  return true;
});

// On reload: if we explicitly logged out, do NOT auto-login even if a stale
// cookie lingers. Otherwise load the current user from the cookie.
export const currentUser = createAsyncThunk("auth/me", async (_, thunkApi) => {
  if (localStorage.getItem("loggedOut") === "1") {
    return thunkApi.rejectWithValue("Logged out");
  }
  try {
    const res = await axiosInstance.get("/auth/me");
    return res.data.data;
  } catch (error) {
    return thunkApi.rejectWithValue("Not logged in");
  }
});