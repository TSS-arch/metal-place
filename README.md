# Metalloitelabs Chat

Users can register/login, send a private message to the admin, and chat in a single
"Metalloitelabs Group" (WhatsApp-style). Everything is stored permanently and updates
in real time.

## Stack

- **Frontend:** React + Vite + Tailwind CSS + Redux Toolkit (auth) + TanStack Query + Socket.IO client
- **Backend:** Flask + SQLAlchemy + Flask-SocketIO + JWT
- **Database:** SQLite (`backend/DB/app.db`, WAL mode)
- **Realtime:** Socket.IO (rooms)

## Folder structure

```
metalloitelabs-chat/
├── backend/                 # Flask (0007-zomato style)
│   ├── DB/                  # SQLite file is created here
│   ├── uploads/             # profile pictures
│   ├── requirements.txt
│   ├── .env.example
│   └── src/
│       ├── app.py           # Flask app + routes + socket
│       ├── server.py        # entry point
│       ├── config/          # env.py, db.py
│       ├── models/          # user, conversation, message
│       ├── controllers/     # auth, user, message
│       ├── routes/          # auth, user, message (blueprints)
│       ├── middlewares/     # auth guard, error handlers
│       ├── sockets/         # chat_socket.py (realtime)
│       ├── utils/           # token (JWT), chat helpers
│       └── seed/            # seed.py (creates admin + group)
│
└── frontend/                # React (feature-based)
    └── src/
        ├── config/          # axiosInstance, socket
        ├── app/             # store, routes, layouts, protectedRoutes
        └── features/
            ├── auth/         # login, register (Redux + thunk)
            ├── home/         # post-login button + 2 options
            ├── chat/         # ChatWindow, bubbles, useMessages
            └── admin/        # admin inbox (with search)
```

## How to run

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\Activate.ps1          # Windows PowerShell
# source venv/bin/activate         # macOS / Linux
pip install -r requirements.txt
copy .env.example .env             # Windows  (macOS/Linux: cp .env.example .env)
python src/seed/seed.py            # creates the admin + group
python src/server.py               # http://localhost:3000
```

Default admin (from `.env`): **admin@metalloitelabs.com / admin123**

### 2. Frontend

```bash
cd frontend
npm install
copy .env.example .env             # Windows  (macOS/Linux: cp .env.example .env)
npm run dev                        # http://localhost:5173
```

## Flow

1. Register / Login (no page opens without logging in).
2. After login, press **Start** → two options:
   - **Message to Admin** → private two-way chat with the admin
   - **Metalloitelabs Group** → group chat (messages show the sender's name)
3. The admin logs in → **User Messages** (inbox, with a search box) to read and reply.

Chats support **text, images and videos** (use the attach button). Uploads are limited
to 50 MB and are stored in `backend/uploads/`.

## Register fields

Name, Email, Phone number, Center name (optional), Password, Profile picture (optional).

## APIs

| Method | Route | Purpose | Auth |
|--------|-------|---------|------|
| POST | `/api/auth/register` | create a user (with optional picture) | — |
| POST | `/api/auth/login` | login → JWT | — |
| GET  | `/api/auth/me` | current user | JWT |
| POST | `/api/auth/logout` | logout | JWT |
| GET  | `/api/users/` | list all users | admin |
| GET  | `/api/conversations` | my conversations | JWT |
| GET  | `/api/conversations/group` | group conversation | JWT |
| GET  | `/api/conversations/admin` | private chat with admin | JWT |
| GET  | `/api/messages/:id` | messages of a conversation | JWT |
| POST | `/api/messages` | send a message | JWT |
| POST | `/api/messages/upload` | upload an image/video for a chat message | JWT |

**Socket events:** `connect` (auth token), `join_room`, `send_message` → server emits `new_message`.

## Notes

- The landing page is not built yet (to be added later).
- SQLite is used because only one user writes at a time. Thanks to SQLAlchemy, moving
  to MySQL/PostgreSQL later is straightforward.
- If you change the database schema (for example the new `center_name` field), delete
  `backend/DB/app.db` and run the seed script again.
