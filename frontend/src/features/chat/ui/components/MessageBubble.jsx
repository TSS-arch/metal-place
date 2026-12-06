import React from "react";
import { Trash2 } from "lucide-react";

const MEDIA_BASE = import.meta.env.VITE_SOCKET_URL || "http://localhost:3000";

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

// WhatsApp-style bubble. Own messages on the right, others on the left (with name).
const MessageBubble = ({ message, isOwn, showSender, canDelete, onDelete }) => {
  // Centered system notice ("X entered" / "X left").
  if (message.type === "system") {
    const t = formatTime(message.createdAt);
    return (
      <div className="flex justify-center my-1">
        <span className="text-[11px] text-slate-500 bg-slate-200/70 rounded-full px-3 py-1">
          {message.content}
          {t && <span className="ml-1 text-slate-400">· {t}</span>}
        </span>
      </div>
    );
  }

  const mediaSrc = message.mediaUrl ? `${MEDIA_BASE}${message.mediaUrl}` : null;
  const isMedia = message.type === "image" || message.type === "video";

  const widthClass = isMedia
    ? "max-w-[90%] sm:max-w-md md:max-w-lg lg:max-w-xl"
    : "max-w-[85%] sm:max-w-[70%]";

  return (
    <div className={`group flex items-center gap-1.5 ${isOwn ? "justify-end" : "justify-start"}`}>
      {/* delete control on the left for own messages */}
      {canDelete && isOwn && (
        <DeleteBtn onClick={() => onDelete?.(message.id)} />
      )}

      <div
        className={`${widthClass} rounded-2xl px-2 py-2 ${
          isOwn
            ? "bg-brand text-white rounded-br-sm"
            : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
        }`}
      >
        {showSender && !isOwn && (
          <p className="text-xs font-semibold text-brand mb-1 px-1">
            {message.senderName}
            {message.senderRole === "admin" && (
              <span className="ml-1 text-[10px] text-slate-400">(admin)</span>
            )}
          </p>
        )}

        {message.type === "image" && mediaSrc && (
          <a href={mediaSrc} target="_blank" rel="noreferrer">
            <img
              src={mediaSrc}
              alt="shared"
              className="rounded-lg w-full max-h-[28rem] object-contain"
            />
          </a>
        )}

        {message.type === "video" && mediaSrc && (
          <video src={mediaSrc} controls className="rounded-lg w-full max-h-[28rem]" />
        )}

        {message.content && (
          <p className="text-sm whitespace-pre-wrap break-words px-1 mt-1">
            {message.content}
          </p>
        )}

        <p
          className={`text-[10px] mt-1 px-1 text-right ${
            isOwn ? "text-white/70" : "text-slate-400"
          }`}
        >
          {formatTime(message.createdAt)}
        </p>
      </div>

      {/* delete control on the right for others' messages (admin moderation) */}
      {canDelete && !isOwn && (
        <DeleteBtn onClick={() => onDelete?.(message.id)} />
      )}
    </div>
  );
};

const DeleteBtn = ({ onClick }) => (
  <button
    onClick={onClick}
    title="Delete message"
    className="shrink-0 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
  >
    <Trash2 size={15} />
  </button>
);

export default MessageBubble;
