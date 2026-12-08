import axios from "axios";

// withCredentials: true makes the browser send the httpOnly auth cookies
// (accessToken / refreshToken) on EVERY request, and store the cookies the
// server sets in its responses. No token is kept in localStorage anymore.
export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://metal-place.onrender.com/api",
  withCredentials: true,
});

// A separate bare client used ONLY to hit /auth/refresh, so the refresh call
// itself does not get caught by the interceptor below (which would loop).
const refreshClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://metal-place.onrender.com/api",
  withCredentials: true,
});

// --- Automatic access-token refresh on 401 ---------------------------------
// When any request comes back 401 (access token missing/expired), we call
// /auth/refresh ONCE to mint a new access cookie, then replay the original
// request. Concurrent 401s share a single in-flight refresh.
let refreshPromise = null;

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    const isAuthRoute =
      original?.url?.includes("/auth/login") ||
      original?.url?.includes("/auth/register") ||
      original?.url?.includes("/auth/refresh");

    // Only try to refresh once per request, and never for auth routes.
    if (status === 401 && original && !original._retry && !isAuthRoute) {
      original._retry = true;
      try {
        refreshPromise = refreshPromise || refreshClient.post("/auth/refresh");
        await refreshPromise;
        refreshPromise = null;
        // Cookies are updated by the browser; just replay the request.
        return axiosInstance(original);
      } catch (refreshError) {
        refreshPromise = null;
        // Refresh failed -> the session is really over. Let the app redirect.
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("auth:logout"));
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
