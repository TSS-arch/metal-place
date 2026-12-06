import { axiosInstance } from "../../../config/axiosInstance";

export const logoutApi = async () => {
  try {
    await axiosInstance.post("/auth/logout");
  } catch (error) {
    // Ignore silently; the client token is removed anyway.
  }
};
