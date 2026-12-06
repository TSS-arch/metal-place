import React from "react";
import { useQuery } from "@tanstack/react-query";

import { getAdminConversation } from "../../api/chatApi";
import ChatWindow from "../components/ChatWindow";

// Private chat between the user and the admin.
const AdminChat = () => {
  const { data: conv, isLoading } = useQuery({
    queryKey: ["admin-conversation"],
    queryFn: getAdminConversation,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)] text-slate-400">
        Loading...
      </div>
    );
  }

  return (
    <ChatWindow
      conversationId={conv?.id}
      title="Metaloitte Labs Admin"
      subtitle="Support chat"
      isGroup={false}
    />
  );
};

export default AdminChat;
