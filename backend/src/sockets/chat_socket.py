"""Realtime chat - Flask-SocketIO events.

Client -> server events:
  connect        -> auth: { token }         (an invalid token is rejected)
  join_room      -> { conversationId }       (opening a chat screen)
  leave_room     -> { conversationId }       (leaving a chat screen, e.g. back button)
  send_message   -> { conversationId, content, type?, mediaUrl? }
  delete_message -> { messageId }
Server -> client events:
  new_message     -> message object (also used for "entered"/"left" system notices)
  message_deleted -> { id, conversationId }
  send_error      -> { message }            (only to the sender)

Group "entered" / "left" notices are saved as system messages so they show in
the chat and in history. A short grace period means a page refresh (which
disconnects then reconnects) does NOT produce a false "left" or a duplicate
"entered". Leaving the group screen (back button) shows "left" after the grace.
"""
from flask import request, current_app
from flask_socketio import join_room, leave_room, emit

from utils.token import verify_access_token
from utils.chat_helpers import (
    is_member,
    create_message,
    is_blocked,
    conversation_member_ids,
)
from models.user_model import User
from models.conversation_model import Conversation
from models.message_model import Message

# Seconds to wait before announcing "left". A refresh reconnects within this
# window, so no false "left" / duplicate "entered" is shown.
LEAVE_GRACE_SECONDS = 6

sessions = {}          # sid -> { id, role, name, rooms: set(conversationId) }
room_user_count = {}   # (conversationId, user_id) -> number of active joins (tabs)
present = set()        # (conversationId, user_id) currently announced "entered"


def _is_group(conversation_id):
    conv = Conversation.query.get(conversation_id)
    return bool(conv and conv.type == "group")


def register_socket_handlers(socketio):
    def _announce(conversation_id, user_id, text):
        msg = create_message(conversation_id, user_id, text, msg_type="system")
        socketio.emit("new_message", msg.to_dict(), room=str(conversation_id))

    def _enter(conversation_id, user_id, name):
        key = (conversation_id, user_id)
        was = room_user_count.get(key, 0)
        room_user_count[key] = was + 1
        # First active join for this user AND not already marked present.
        if was == 0 and _is_group(conversation_id) and key not in present:
            present.add(key)
            _announce(conversation_id, user_id, f"{name} entered")

    def _leave_check(app, conversation_id, user_id, name):
        socketio.sleep(LEAVE_GRACE_SECONDS)
        # Still here? (reopened the screen / refresh reconnected) -> keep present.
        if room_user_count.get((conversation_id, user_id), 0) > 0:
            return
        key = (conversation_id, user_id)
        if key in present:
            present.discard(key)
            with app.app_context():
                _announce(conversation_id, user_id, f"{name} left")

    def _leave(conversation_id, sid, user):
        """Remove one join of this user from the room; schedule 'left' if last."""
        sess = sessions.get(sid)
        if not sess or conversation_id not in sess["rooms"]:
            return
        sess["rooms"].discard(conversation_id)
        key = (conversation_id, user["id"])
        room_user_count[key] = max(0, room_user_count.get(key, 0) - 1)
        if room_user_count[key] == 0 and _is_group(conversation_id):
            app = current_app._get_current_object()
            socketio.start_background_task(
                _leave_check, app, conversation_id, user["id"], user["name"]
            )

    @socketio.on("connect")
    def on_connect(auth):
        # Prefer the httpOnly access cookie sent with the handshake; fall back
        # to a token passed in the socket auth payload (back-compat).
        token = request.cookies.get("accessToken") or (auth or {}).get("token")
        if not token:
            return False
        try:
            payload = verify_access_token(token)
        except Exception:
            return False
        user = User.query.get(payload["id"])
        sessions[request.sid] = {
            "id": payload["id"],
            "role": payload["role"],
            "name": user.name if user else "Someone",
            "rooms": set(),
        }
        # Personal room: lets us push unread-badge updates to this user on any
        # page, even when they are not inside the conversation.
        join_room(f"user:{payload['id']}")

    @socketio.on("disconnect")
    def on_disconnect():
        user = sessions.get(request.sid)
        if not user:
            return
        for cid in list(user["rooms"]):
            _leave(cid, request.sid, user)
        sessions.pop(request.sid, None)

    @socketio.on("join_room")
    def on_join(data):
        user = sessions.get(request.sid)
        if not user:
            return
        conversation_id = (data or {}).get("conversationId")
        if not conversation_id or not is_member(conversation_id, user["id"]):
            return
        if conversation_id in user["rooms"]:
            return  # this tab already joined
        join_room(str(conversation_id))
        user["rooms"].add(conversation_id)
        _enter(conversation_id, user["id"], user["name"])

    @socketio.on("leave_room")
    def on_leave(data):
        user = sessions.get(request.sid)
        if not user:
            return
        conversation_id = (data or {}).get("conversationId")
        if not conversation_id:
            return
        leave_room(str(conversation_id))
        _leave(conversation_id, request.sid, user)

    @socketio.on("send_message")
    def on_send(data):
        user = sessions.get(request.sid)
        if not user:
            return

        if is_blocked(user["id"]):
            emit(
                "send_error",
                {"message": "You have been blocked by the admin and cannot send messages."},
            )
            return

        data = data or {}
        conversation_id = data.get("conversationId")
        content = (data.get("content") or "").strip()
        msg_type = data.get("type") or "text"
        media_url = data.get("mediaUrl")

        if not conversation_id:
            return
        if not content and not media_url:
            return
        if not is_member(conversation_id, user["id"]):
            return

        msg = create_message(
            conversation_id, user["id"], content, msg_type=msg_type, media_url=media_url
        )
        emit("new_message", msg.to_dict(), room=str(conversation_id))

        # Bump the unread badge for every other participant (delivered to their
        # personal room, so they see it even on another page).
        for uid in conversation_member_ids(conversation_id):
            if uid == user["id"]:
                continue
            socketio.emit(
                "unread_update",
                {"conversationId": conversation_id, "senderId": user["id"]},
                room=f"user:{uid}",
            )

    @socketio.on("delete_message")
    def on_delete(data):
        user = sessions.get(request.sid)
        if not user:
            return
        message_id = (data or {}).get("messageId")
        if not message_id:
            return

        from config.db import db

        msg = Message.query.get(message_id)
        if not msg:
            return
        if msg.sender_id != user["id"] and user["role"] != "admin":
            emit("send_error", {"message": "You can only delete your own messages."})
            return

        conversation_id = msg.conversation_id
        db.session.delete(msg)
        db.session.commit()
        emit(
            "message_deleted",
            {"id": message_id, "conversationId": conversation_id},
            room=str(conversation_id),
        )
