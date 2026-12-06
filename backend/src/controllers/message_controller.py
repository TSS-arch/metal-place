"""Conversations and messages controllers."""
import os
import uuid
from flask import request, g
from werkzeug.utils import secure_filename

from config.env import env
from models.user_model import User
from models.conversation_model import Conversation, ConversationMember
from models.message_model import Message
from utils.response import ok, fail
from utils.chat_helpers import (
    get_group_conversation,
    get_or_create_direct_with_admin,
    is_member,
    create_message,
    is_blocked,
    other_direct_member,
    unread_count,
    mark_conversation_read,
)

IMAGE_EXT = {"png", "jpg", "jpeg", "gif", "webp"}
VIDEO_EXT = {"mp4", "webm", "mov", "ogg"}


def my_conversations():
    """User: group + their admin chat. Admin: group + all direct chats (inbox)."""
    result = []
    group = get_group_conversation()
    result.append(group.to_dict())

    if g.user_role == "admin":
        directs = Conversation.query.filter_by(type="direct").all()
        for c in directs:
            # Attach the user behind this direct chat so the admin can block them.
            other = other_direct_member(c.id, g.user_id)
            if not other:
                continue  # skip empty / orphaned direct conversations
            d = c.to_dict()
            d["title"] = c.title or other.name
            d["userId"] = other.id
            d["blocked"] = is_blocked(other.id)
            # Full user details for the admin (password is never included).
            d["user"] = other.to_dict()
            result.append(d)
    else:
        conv = get_or_create_direct_with_admin(g.user_id)
        if conv:
            result.append(conv.to_dict())

    return ok(result, "ok", 200)


def unread_counts():
    """Map of { conversationId: unreadCount } for every conversation this
    user takes part in. Used to show WhatsApp-style badges."""
    result = {}
    group = get_group_conversation()
    result[group.id] = unread_count(g.user_id, group.id)

    if g.user_role == "admin":
        for c in Conversation.query.filter_by(type="direct").all():
            result[c.id] = unread_count(g.user_id, c.id)
    else:
        conv = get_or_create_direct_with_admin(g.user_id)
        if conv:
            result[conv.id] = unread_count(g.user_id, conv.id)

    return ok(result, "ok", 200)


def mark_read(conversation_id):
    """Mark a conversation as read up to now (badge resets to 0)."""
    if not is_member(conversation_id, g.user_id):
        return fail("You do not have access to this conversation.", 403)
    mark_conversation_read(g.user_id, conversation_id)
    return ok({"conversationId": conversation_id}, "read", 200)


def group_conversation():
    group = get_group_conversation()
    return ok(group.to_dict(), "ok", 200)


def admin_conversation():
    """Get (or create) the private conversation between this user and the admin."""
    conv = get_or_create_direct_with_admin(g.user_id)
    if not conv:
        return fail("No admin account is configured yet.", 400)
    return ok(conv.to_dict(), "ok", 200)


def get_messages(conversation_id):
    if not is_member(conversation_id, g.user_id):
        return fail("You do not have access to this conversation.", 403)
    msgs = (
        Message.query.filter_by(conversation_id=conversation_id)
        .order_by(Message.created_at.asc())
        .all()
    )
    return ok([m.to_dict() for m in msgs], "ok", 200)


def post_message():
    data = request.get_json(silent=True) or {}
    conversation_id = data.get("conversationId")
    content = (data.get("content") or "").strip()

    if not conversation_id or not content:
        return fail("conversationId and content are required.", 400)
    if not is_member(conversation_id, g.user_id):
        return fail("You are not allowed to send messages here.", 403)

    msg = create_message(conversation_id, g.user_id, content)
    # Realtime broadcast is handled in the socket layer; REST only persists.
    return ok(msg.to_dict(), "sent", 201)


def upload_media():
    """Upload an image or video for a chat message.
    Returns { url, type } which the client then sends via the socket.
    """
    file = request.files.get("file")
    if not file or file.filename == "":
        return fail("No file provided.", 400)

    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext in IMAGE_EXT:
        media_type = "image"
    elif ext in VIDEO_EXT:
        media_type = "video"
    else:
        return fail("Only image or video files are allowed.", 400)

    os.makedirs(env.UPLOAD_DIR, exist_ok=True)
    fname = f"{uuid.uuid4().hex}.{ext}"
    file.save(os.path.join(env.UPLOAD_DIR, secure_filename(fname)))

    return ok({"url": f"/uploads/{fname}", "type": media_type}, "uploaded", 201)
