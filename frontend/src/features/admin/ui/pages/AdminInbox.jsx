import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Search,
  Ban,
  ShieldCheck,
  Mail,
  Phone,
  Building2,
  CalendarDays,
} from "lucide-react";

import { getConversations, blockUser, unblockUser } from "../../../chat/api/chatApi";
import ChatWindow from "../../../chat/ui/components/ChatWindow";
import UnreadBadge from "../../../chat/ui/components/UnreadBadge";
import { useUnread } from "../../../chat/hooks/useUnread";

const fmtDate = (iso) => {
  try {
    return new Date(iso).toLocaleDateString([], {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

// Admin: inbox of all users' private chats, with search, block/unblock, details.
const AdminInbox = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  const { countFor, markRead } = useUnread();

  const openChat = (conv) => {
    setSelected(conv);
    markRead(conv.id); // opening resets this user's badge
  };

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ["conversations"],
    queryFn: getConversations,
  });

  const directs = conversations
    .filter((c) => c.type === "direct")
    .filter((c) =>
      (c.title || "").toLowerCase().includes(search.trim().toLowerCase())
    );

  const toggleBlock = async (conv) => {
    if (!conv?.userId || busy) return;
    setBusy(true);
    try {
      if (conv.blocked) await unblockUser(conv.userId);
      else await blockUser(conv.userId);
      const nowBlocked = !conv.blocked;
      setSelected((s) => (s ? { ...s, blocked: nowBlocked } : s));
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    } finally {
      setBusy(false);
    }
  };

  if (selected) {
    const u = selected.user || {};
    const blockBtn = (
      <button
        onClick={() => toggleBlock(selected)}
        disabled={busy || !selected.userId}
        className={[
          "inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-medium transition-colors disabled:opacity-50",
          selected.blocked
            ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
            : "bg-red-50 text-red-600 hover:bg-red-100",
        ].join(" ")}
      >
        {selected.blocked ? <ShieldCheck size={16} /> : <Ban size={16} />}
        {selected.blocked ? "Unblock" : "Block"}
      </button>
    );

    // User details panel (password is never shown).
    const infoBar = (
      <div className="bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center gap-x-6 gap-y-1.5 text-sm">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <User size={15} className="text-navy" />
            <span className="font-medium text-slate-800">{u.name || selected.title}</span>
          </span>
          {u.email && (
            <a
              href={`mailto:${u.email}`}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-navy"
            >
              <Mail size={15} className="text-navy" /> {u.email}
            </a>
          )}
          {u.phone && (
            <a
              href={`tel:${u.phone}`}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-navy"
            >
              <Phone size={15} className="text-navy" /> {u.phone}
            </a>
          )}
          {u.centerName && (
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <Building2 size={15} className="text-navy" /> {u.centerName}
            </span>
          )}
          {u.createdAt && (
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <CalendarDays size={15} className="text-navy" /> Joined {fmtDate(u.createdAt)}
            </span>
          )}
          {selected.blocked && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 rounded-full px-2.5 py-1">
              <Ban size={12} /> Blocked
            </span>
          )}
        </div>
      </div>
    );

    return (
      <ChatWindow
        conversationId={selected.id}
        title={selected.title}
        subtitle="Private chat with user"
        isGroup={false}
        onBack={() => setSelected(null)}
        headerAction={blockBtn}
        infoBar={infoBar}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate("/home/forum")}
          className="text-slate-500 hover:text-navy"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-semibold text-slate-800">User Messages</h1>
      </div>

      <div className="relative mb-5">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by customer name..."
          className="w-full h-11 rounded-lg border border-slate-300 pl-10 pr-4 outline-none focus:border-navy focus:ring-1 focus:ring-navy"
        />
      </div>

      {isLoading ? (
        <p className="text-slate-400 text-sm">Loading...</p>
      ) : directs.length === 0 ? (
        <p className="text-slate-400 text-sm">
          {search ? "No customer found." : "No user has messaged yet."}
        </p>
      ) : (
        <div className="space-y-2">
          {directs.map((c) => (
            <button
              key={c.id}
              onClick={() => openChat(c)}
              className="w-full flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-4 hover:border-navy hover:shadow-sm transition text-left"
            >
              <span className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                <User size={18} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-medium text-slate-800 truncate">
                  {c.title}
                </span>
                {c.user?.email && (
                  <span className="block text-xs text-slate-400 truncate">
                    {c.user.email}
                  </span>
                )}
              </span>
              {c.blocked && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 rounded-full px-2.5 py-1 shrink-0">
                  <Ban size={12} /> Blocked
                </span>
              )}
              <UnreadBadge count={countFor(c.id)} className="shrink-0" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminInbox;
