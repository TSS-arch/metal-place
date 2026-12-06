import React, { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { ArrowLeft, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useMessages } from "../../hooks/useMessages";
import { useActiveConversation, useUnread } from "../../hooks/useUnread";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";

// Reusable chat box used by both the admin chat and the group chat.
const ChatWindow = ({
  conversationId,
  title,
  subtitle,
  isGroup = false,
  backTo = "/home/forum", // where the back arrow goes
  onBack, // optional custom back handler (overrides backTo)
  headerAction = null, // optional element on the right (e.g. block button)
  infoBar = null, // optional panel shown under the header (e.g. user details)
}) => {
  const navigate = useNavigate();
  const { user } = useSelector((store) => store.auth);
  const isAdmin = user?.role === "admin";
  const {
    messages,
    isLoading,
    sendMessage,
    sendMedia,
    deleteMessage,
    error,
    clearError,
  } = useMessages(conversationId);
  const bottomRef = useRef(null);

  // Opening this chat marks it active + read (badge -> 0).
  useActiveConversation(conversationId);
  const { markRead } = useUnread();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    // A message arrived while the chat is open -> keep it marked read.
    if (conversationId && messages.length) markRead(conversationId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, conversationId]);

  const handleBack = () => (onBack ? onBack() : navigate(backTo));

  return (
    <div className="w-full max-w-5xl mx-auto h-[calc(100vh-4rem)] flex flex-col bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
        <button onClick={handleBack} className="text-slate-500 hover:text-navy">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-slate-800 leading-tight truncate">{title}</h2>
          {subtitle && <p className="text-xs text-slate-400 truncate">{subtitle}</p>}
        </div>
        {headerAction}
      </div>

      {infoBar}

      {/* blocked / error notice */}
      {error && (
        <div className="bg-red-50 border-b border-red-100 text-red-600 text-sm px-4 py-2 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={clearError} className="text-red-400 hover:text-red-600">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {isLoading ? (
          <p className="text-center text-slate-400 text-sm mt-6">Loading...</p>
        ) : messages.length === 0 ? (
          <p className="text-center text-slate-400 text-sm mt-6">
            No messages yet. Send the first message below.
          </p>
        ) : (
          messages.map((m) => {
            const isOwn = m.senderId === user?.id;
            return (
              <MessageBubble
                key={m.id}
                message={m}
                isOwn={isOwn}
                showSender={isGroup}
                canDelete={m.type !== "system" && (isOwn || isAdmin)}
                onDelete={deleteMessage}
              />
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput onSend={sendMessage} onSendMedia={sendMedia} />
    </div>
  );
};

export default ChatWindow;
