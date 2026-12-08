import { io } from "socket.io-client";

let socket = null;

// Create (or return) a single socket connection. withCredentials:true makes
// the browser send the httpOnly accessToken cookie with the handshake, so the
// server authenticates the socket from the cookie (no token in JS needed).
export function getSocket() {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL || "https://metal-place.onrender.com", {
      withCredentials: true,
      autoConnect: true,
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
