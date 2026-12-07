import React from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { Users, MessageSquare, Inbox, ArrowRight } from "lucide-react";

import { getGroupConversation, getAdminConversation } from "../../../chat/api/chatApi";
import { useUnread } from "../../../chat/hooks/useUnread";
import UnreadBadge from "../../../chat/ui/components/UnreadBadge";

/**
 * Forum hub — shown when the user clicks "Open Forum".
 * Lets them choose where to go: a private chat with the admin (or the admin
 * inbox) and the group chat.
 */
const Forum = () => {
  const navigate = useNavigate();
  const { user } = useSelector((store) => store.auth);
  const isAdmin = user?.role === "admin";

  const { counts, countFor } = useUnread();

  // Conversation ids so we can map badges to the right card.
  const { data: group } = useQuery({
    queryKey: ["group-conversation"],
    queryFn: getGroupConversation,
  });
  const { data: adminConv } = useQuery({
    queryKey: ["admin-conversation"],
    queryFn: getAdminConversation,
    enabled: !isAdmin,
  });

  const groupId = group?.id;
  const groupUnread = countFor(groupId);
  const adminUnread = countFor(adminConv?.id);
  // Admin inbox badge = everything unread except the group.
  const inboxUnread = Object.entries(counts).reduce(
    (sum, [cid, n]) => (Number(cid) !== groupId ? sum + (n || 0) : sum),
    0
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100">
      <div className="max-w-4xl mx-auto px-4 py-12 lg:py-16">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
            Forum
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-navy">
            Open a conversation
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Choose where you'd like to go, {user?.name}.
          </p>
          <span className="mt-3 block h-1 w-14 rounded-full bg-gold" />
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {isAdmin ? (
            <ForumCard
              icon={<Inbox size={24} />}
              title="User Inbox"
              desc="Private messages users have sent to you as admin."
              cta="Open inbox"
              onClick={() => navigate("/home/inbox")}
              badge={inboxUnread}
            />
          ) : (
            <ForumCard
              icon={<MessageSquare size={24} />}
              title="Message to Admin"
              desc="A private, direct line to the Metaloitte Labs admin."
              cta="Start chat"
              onClick={() => navigate("/home/chat/admin")}
              badge={adminUnread}
            />
          )}

          <ForumCard
            icon={<Users size={24} />}
            title="Assaying & Hallmarking Centres Forum"
            desc="A moderated discussion forum where Assaying & Hallmarking Centre partners and refineries across India connect and share."
            cta="Enter forum"
            onClick={() => navigate("/home/group")}
            highlight
            badge={groupUnread}
          />
        </div>
      </div>
    </div>
  );
};

const ForumCard = ({ icon, title, desc, cta, onClick, highlight, badge = 0 }) => (
  <button
    onClick={onClick}
    className={[
      "group text-left rounded-2xl p-6 border transition-colors shadow-card relative",
      highlight
        ? "bg-navy border-navy hover:bg-navy-light"
        : "bg-white border-slate-200 hover:border-navy/40",
    ].join(" ")}
  >
    <span className="flex items-center justify-between mb-5">
      <span
        className={[
          "flex h-12 w-12 items-center justify-center rounded-xl",
          highlight ? "bg-gold text-navy-deep" : "bg-navy/5 text-navy",
        ].join(" ")}
      >
        {icon}
      </span>
      <UnreadBadge count={badge} className="h-6 min-w-[24px] text-sm" />
    </span>
    <h3
      className={[
        "text-lg font-semibold",
        highlight ? "text-white" : "text-navy",
      ].join(" ")}
    >
      {title}
    </h3>
    <p
      className={[
        "mt-1.5 text-sm",
        highlight ? "text-slate-300" : "text-slate-500",
      ].join(" ")}
    >
      {desc}
    </p>
    <span
      className={[
        "mt-5 inline-flex items-center gap-1.5 text-sm font-medium",
        highlight ? "text-gold-light" : "text-navy",
      ].join(" ")}
    >
      {cta}
      <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
    </span>
  </button>
);

export default Forum;
