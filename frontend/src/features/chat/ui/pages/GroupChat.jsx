import React from "react";
import { useQuery } from "@tanstack/react-query";

import { getGroupConversation } from "../../api/chatApi";
import ChatWindow from "../components/ChatWindow";

// Metalloitelabs Group - all users, WhatsApp-style (with sender names).
const GroupChat = () => {
  const { data: conv, isLoading } = useQuery({
    queryKey: ["group-conversation"],
    queryFn: getGroupConversation,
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
      title="Assaying & Hallmarking Centres Forum"
      subtitle="Discussion forum for AHC partners & refineries"
      isGroup={true}
    />
  );
};

export default GroupChat;
