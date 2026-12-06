import { createSlice } from "@reduxjs/toolkit";
import { loginUser, registerUser, currentUser, logoutUser } from "./authAction";

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    isLoading: true, // stays true until the initial me() check finishes
    error: null,
  },
  reducers: {
    // Local state reset (cookies are httpOnly, so JS cannot clear them -
    // the backend /auth/logout does that). Used by the axios interceptor
    // when a refresh finally fails.
    logout: (state) => {
      state.user = null;
      state.isLoading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.isLoading = true;
      state.error = null;
    };
    const fulfilled = (state, action) => {
      state.user = action.payload;
      state.isLoading = false;
    };
    const rejected = (state, action) => {
      state.user = null;
      state.isLoading = false;
      state.error = action.payload;
    };

    builder
      .addCase(loginUser.pending, pending)
      .addCase(loginUser.fulfilled, fulfilled)
      .addCase(loginUser.rejected, rejected)
      .addCase(registerUser.pending, pending)
      .addCase(registerUser.fulfilled, fulfilled)
      .addCase(registerUser.rejected, rejected)
      .addCase(currentUser.pending, pending)
      .addCase(currentUser.fulfilled, fulfilled)
      .addCase(currentUser.rejected, (state) => {
        // me() failed -> just stop loading, no error to show
        state.user = null;
        state.isLoading = false;
      })
      // logout always clears the user, whether or not the API call succeeded.
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isLoading = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.user = null;
        state.isLoading = false;
        state.error = null;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
