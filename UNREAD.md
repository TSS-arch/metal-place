# Unread message count (WhatsApp-style badges)

Jab koi message aata hai (user → admin, admin → user, ya group me), to badge me
dikhta hai **kitne unread messages** hain. Badge teen jagah dikhta hai:

- **Forum** page ke cards pe (Group Chat / Message to Admin / User Inbox)
- **Admin Inbox** me har user ki row pe
- **Navbar** ke "Open Forum" button pe (total unread)

Chat kholte hi us conversation ka badge **0** ho jaata hai (mark as read),
bilkul WhatsApp ki tarah. Updates **realtime** hain (socket se), chahe tum kisi
bhi page pe ho.

---

## Kaise kaam karta hai (concept)

1. Server har (user, conversation) ke liye ek `last_read_at` time store karta hai
   (`conversation_reads` table).
2. **Unread count** = us conversation ke wo messages jo `last_read_at` ke baad
   aaye, jo tumne khud nahi bheje, aur jo system notice ("X entered") nahi hain.
3. Jab koi message bhejta hai, server socket se baaki participants ke **personal
   room** (`user:<id>`) me `unread_update` event bhejta hai → unka badge +1.
4. Chat kholne pe client `POST /conversations/<id>/read` call karta hai →
   `last_read_at` abhi ka time → badge 0.

---

## Changed / new files

### Backend
| File | Change |
|---|---|
| `models/conversation_model.py` | **naya** `ConversationRead` model (user, conversation, last_read_at) |
| `utils/chat_helpers.py` | `unread_count()`, `mark_conversation_read()`, `conversation_member_ids()` |
| `controllers/message_controller.py` | `unread_counts()` + `mark_read()` controllers |
| `routes/message_routes.py` | `GET /conversations/unread`, `POST /conversations/<id>/read` |
| `sockets/chat_socket.py` | connect pe `join_room("user:<id>")`; send pe `unread_update` emit |

> Nayi table `conversation_reads` server start pe `create_all()` se apne aap
> ban jaati hai — koi migration nahi chahiye.

### Frontend
| File | Change |
|---|---|
| `features/chat/api/chatApi.js` | `getUnreadCounts()`, `markConversationRead()` |
| `features/chat/hooks/useUnread.js` | **naya** — `useUnread`, `useUnreadRealtime`, `useActiveConversation` |
| `features/chat/ui/components/UnreadBadge.jsx` | **naya** — green pill badge component |
| `app/routes/AppRoutes.jsx` | login pe `useUnreadRealtime` mount (live badges) |
| `features/chat/ui/components/ChatWindow.jsx` | chat khulte hi mark-read + active set |
| `features/admin/ui/pages/AdminInbox.jsx` | har row pe badge + open pe mark-read |
| `features/home/ui/pages/Forum.jsx` | cards pe badge |
| `app/layouts/HomeLayout.jsx` | navbar "Open Forum" pe total badge |

---

## API

| Method | Route | Returns |
|---|---|---|
| GET | `/api/conversations/unread` | `{ "<conversationId>": count, ... }` |
| POST | `/api/conversations/<id>/read` | `{ conversationId }` (badge reset) |

Socket event (server → client): `unread_update` → `{ conversationId, senderId }`

---

## Test karne ka tarika

1. Do browser kholo (ya ek normal + ek incognito). Ek me **user** login, doosre
   me **admin** (admin@metalloitelabs.com / admin123).
2. User admin ko message bheje — admin ke Forum / navbar / Inbox pe badge turant
   +1 dikhega (bina refresh ke).
3. Admin us user ki chat khole → badge 0 ho jaayega.
4. Group me message bhejo → baaki users ke Group card pe badge badhega.
