import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getMessages, uploadMedia } from "../api/chatApi";
import { getSocket } from "../../../config/socket";

// Messages for one conversation:
//  - initial history via REST (TanStack Query)
//  - live updates via Socket.io (added to the cache)
export function useMessages(conversationId) {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");

  const query = useQuery({
    queryKey: ["messages", conversationId],
    queryFn: () => getMessages(conversationId),
    enabled: !!conversationId,
  });

  useEffect(() => {
    if (!conversationId) return;
    const socket = getSocket();

    socket.emit("join_room", { conversationId });

    const onNew = (msg) => {
      if (msg.conversationId !== conversationId) return;
      queryClient.setQueryData(["messages", conversationId], (old = []) => {
        if (old.some((m) => m.id === msg.id)) return old;
        return [...old, msg];
      });
    };

    // A message was removed by its sender or the admin.
    const onDeleted = ({ id, conversationId: cid }) => {
      if (cid !== conversationId) return;
      queryClient.setQueryData(["messages", conversationId], (old = []) =>
        old.filter((m) => m.id !== id)
      );
    };

    // Ephemeral "X entered / X left" notices in the group.
    const onSystem = (s) => {
      if (s.conversationId !== conversationId) return;
      queryClient.setQueryData(["messages", conversationId], (old = []) => [
        ...old,
        {
          id: `sys-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          type: "system",
          content: s.text,
          kind: s.kind,
          createdAt: s.createdAt || new Date().toISOString(),
        },
      ]);
    };

    const onError = (e) => setError(e?.message || "Something went wrong.");

    socket.on("new_message", onNew);
    socket.on("message_deleted", onDeleted);
    socket.on("system_message", onSystem);
    socket.on("send_error", onError);

    return () => {
      // Leaving this chat screen (back button / navigation / unmount).
      socket.emit("leave_room", { conversationId });
      socket.off("new_message", onNew);
      socket.off("message_deleted", onDeleted);
      socket.off("system_message", onSystem);
      socket.off("send_error", onError);
    };
  }, [conversationId, queryClient]);

  // Send a plain text message.
  const sendMessage = (content) => {
    const text = (content || "").trim();
    if (!text) return;
    getSocket().emit("send_message", { conversationId, content: text, type: "text" });
  };

  // Upload an image/video, then send it as a media message.
  const sendMedia = async (file) => {
    const { url, type } = await uploadMedia(file);
    getSocket().emit("send_message", {
      conversationId,
      content: "",
      type,
      mediaUrl: url,
    });
  };

  // Delete a message (own message, or any message if admin).
  const deleteMessage = (messageId) => {
    if (!messageId) return;
    getSocket().emit("delete_message", { messageId });
  };

  return {
    messages: query.data || [],
    isLoading: query.isLoading,
    sendMessage,
    sendMedia,
    deleteMessage,
    error,
    clearError: () => setError(""),
  };
}
