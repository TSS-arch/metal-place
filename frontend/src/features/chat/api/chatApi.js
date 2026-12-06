import { axiosInstance } from "../../../config/axiosInstance";

export const getConversations = async () => {
  const res = await axiosInstance.get("/conversations");
  return res.data.data;
};

export const getGroupConversation = async () => {
  const res = await axiosInstance.get("/conversations/group");
  return res.data.data;
};

export const getAdminConversation = async () => {
  const res = await axiosInstance.get("/conversations/admin");
  return res.data.data;
};

export const getMessages = async (conversationId) => {
  const res = await axiosInstance.get(`/messages/${conversationId}`);
  return res.data.data;
};

// Unread badges: { [conversationId]: count }
export const getUnreadCounts = async () => {
  const res = await axiosInstance.get("/conversations/unread");
  return res.data.data || {};
};

// Mark one conversation as read (badge -> 0).
export const markConversationRead = async (conversationId) => {
  const res = await axiosInstance.post(`/conversations/${conversationId}/read`);
  return res.data.data;
};

// Admin: block / unblock a user so they can no longer send messages.
export const blockUser = async (userId) => {
  const res = await axiosInstance.post(`/users/${userId}/block`);
  return res.data.data;
};

export const unblockUser = async (userId) => {
  const res = await axiosInstance.post(`/users/${userId}/unblock`);
  return res.data.data;
};

// Upload an image/video; returns { url, type }.
export const uploadMedia = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await axiosInstance.post("/messages/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.data;
};
