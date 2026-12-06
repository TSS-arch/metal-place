import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getUnreadCounts, markConversationRead } from "../api/chatApi";
import { getSocket } from "../../../config/socket";

// Shared cache keys.
const UNREAD_KEY = ["unread"]; // { [conversationId]: count }
const ACTIVE_KEY = ["active-conversation"]; // conversationId currently open (or null)

/**
 * Read unread counts anywhere (Forum cards, admin inbox rows, navbar).
 * Counts come from the server once and are then kept live by the socket
 * listener in useUnreadRealtime().
 */
export function useUnread() {
  const queryClient = useQueryClient();

  const { data: counts = {} } = useQuery({
    queryKey: UNREAD_KEY,
    queryFn: getUnreadCounts,
    staleTime: 30_000,
  });

  const countFor = (conversationId) => counts[conversationId] || 0;
  const total = Object.values(counts).reduce((sum, n) => sum + (n || 0), 0);

  // Reset a conversation's badge to 0 and tell the server.
  const markRead = async (conversationId) => {
    if (!conversationId) return;
    queryClient.setQueryData(UNREAD_KEY, (old = {}) => ({
      ...old,
      [conversationId]: 0,
    }));
    try {
      await markConversationRead(conversationId);
    } catch {
      // ignore; will re-sync on next fetch
    }
  };

  return { counts, countFor, total, markRead };
}

/**
 * Mount ONCE (app level). Connects the socket for a logged-in user and keeps
 * the unread map live: every "unread_update" from the server bumps the matching
 * conversation by 1 — unless that conversation is the one currently open.
 */
export function useUnreadRealtime(isLoggedIn) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoggedIn) return;

    const socket = getSocket(); // ensures the connection (joins personal room)

    // Make sure we have an initial snapshot of counts.
    queryClient.invalidateQueries({ queryKey: UNREAD_KEY });

    const onBump = ({ conversationId }) => {
      const active = queryClient.getQueryData(ACTIVE_KEY);
      if (conversationId === active) return; // user is looking at it -> no badge
      queryClient.setQueryData(UNREAD_KEY, (old = {}) => ({
        ...old,
        [conversationId]: (old[conversationId] || 0) + 1,
      }));
    };

    socket.on("unread_update", onBump);
    return () => socket.off("unread_update", onBump);
  }, [isLoggedIn, queryClient]);
}

/**
 * Call from an open chat screen: marks the conversation active (so incoming
 * messages don't badge it) and read, and clears both on unmount.
 */
export function useActiveConversation(conversationId) {
  const queryClient = useQueryClient();
  const { markRead } = useUnread();

  useEffect(() => {
    if (!conversationId) return;
    queryClient.setQueryData(ACTIVE_KEY, conversationId);
    markRead(conversationId);
    return () => {
      const active = queryClient.getQueryData(ACTIVE_KEY);
      if (active === conversationId) queryClient.setQueryData(ACTIVE_KEY, null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);
}
