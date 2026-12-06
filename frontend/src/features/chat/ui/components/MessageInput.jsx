import React, { useRef, useState } from "react";
import { Send, Paperclip, Loader2 } from "lucide-react";

const MessageInput = ({ onSend, onSendMedia }) => {
  const [text, setText] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  };

  const onFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      await onSendMedia(file);
    } catch (err) {
      alert("Upload failed. Please try a smaller file (max 50 MB).");
    } finally {
      setUploading(false);
      e.target.value = ""; // allow re-selecting the same file
    }
  };

  return (
    <form
      onSubmit={submit}
      className="border-t border-slate-200 bg-white p-3 flex items-center gap-2"
    >
      {/* Attach image/video */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={onFileChange}
      />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="w-11 h-11 rounded-full text-slate-500 hover:bg-slate-100 flex items-center justify-center transition disabled:opacity-60"
        title="Attach image or video"
      >
        {uploading ? (
          <Loader2 size={20} className="animate-spin" />
        ) : (
          <Paperclip size={20} />
        )}
      </button>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type a message..."
        className="flex-1 h-11 rounded-full border border-slate-300 px-4 outline-none focus:border-brand focus:ring-1 focus:ring-brand"
      />
      <button
        type="submit"
        className="w-11 h-11 rounded-full bg-brand hover:bg-brand-dark text-white flex items-center justify-center transition"
      >
        <Send size={18} />
      </button>
    </form>
  );
};

export default MessageInput;
