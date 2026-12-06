"""Small helpers related to conversations."""
from datetime import datetime, timedelta

from config.db import db
from models.user_model import User
from models.conversation_model import Conversation, ConversationMember, ConversationRead
from models.message_model import Message
from models.block_model import BlockedUser

GROUP_TITLE = "Metalloitelabs Group"

# Messages older than this are deleted automatically (keep only recent chats).
MESSAGE_RETENTION_DAYS = 30


def purge_old_messages(days=MESSAGE_RETENTION_DAYS):
    """Delete chat messages older than `days`. Returns how many were removed."""
    cutoff = datetime.utcnow() - timedelta(days=days)
    deleted = Message.query.filter(Message.created_at < cutoff).delete(
        synchronize_session=False
    )
    db.session.commit()
    return deleted


def get_admin():
    return User.query.filter_by(role="admin").first()


def is_blocked(user_id):
    """True if the admin has blocked this user."""
    return (
        BlockedUser.query.filter_by(user_id=user_id).first() is not None
    )


def other_direct_member(conversation_id, exclude_user_id):
    """The non-admin participant of a direct conversation (for the admin inbox)."""
    row = (
        ConversationMember.query.filter(
            ConversationMember.conversation_id == conversation_id,
            ConversationMember.user_id != exclude_user_id,
        ).first()
    )
    return User.query.get(row.user_id) if row else None


def add_member(conversation_id, user_id):
    exists = ConversationMember.query.filter_by(
        conversation_id=conversation_id, user_id=user_id
    ).first()
    if not exists:
        db.session.add(
            ConversationMember(conversation_id=conversation_id, user_id=user_id)
        )
        db.session.commit()


def get_group_conversation():
    """There is a single group (created by the seed). Create it if missing."""
    group = Conversation.query.filter_by(type="group").first()
    if not group:
        group = Conversation(type="group", title=GROUP_TITLE)
        db.session.add(group)
        db.session.commit()
    return group


def get_or_create_direct_with_admin(user_id):
    """The private user <-> admin conversation. Create it if it does not exist."""
    admin = get_admin()
    if not admin:
        return None

    # Find the direct conversation that contains both the user and the admin.
    member_rows = ConversationMember.query.filter_by(user_id=user_id).all()
    for row in member_rows:
        conv = Conversation.query.get(row.conversation_id)
        if conv and conv.type == "direct":
            admin_in = ConversationMember.query.filter_by(
                conversation_id=conv.id, user_id=admin.id
            ).first()
            if admin_in:
                return conv

    # None found -> create a new one.
    user = User.query.get(user_id)
    conv = Conversation(type="direct", title=user.name if user else "Direct")
    db.session.add(conv)
    db.session.commit()
    add_member(conv.id, user_id)
    if admin.id != user_id:
        add_member(conv.id, admin.id)
    return conv


def is_member(conversation_id, user_id):
    conv = Conversation.query.get(conversation_id)
    if conv and conv.type == "group":
        return True  # the group is open to all members
    return (
        ConversationMember.query.filter_by(
            conversation_id=conversation_id, user_id=user_id
        ).first()
        is not None
    )


# ------------------------------------------------------------------ unread --

def conversation_member_ids(conversation_id):
    """User ids that take part in a conversation (used to notify them of
    unread messages). For the group this is every member row."""
    rows = ConversationMember.query.filter_by(conversation_id=conversation_id).all()
    return [r.user_id for r in rows]


def _last_read_at(user_id, conversation_id):
    row = ConversationRead.query.filter_by(
        user_id=user_id, conversation_id=conversation_id
    ).first()
    if row and row.last_read_at:
        return row.last_read_at
    # No marker yet -> count messages only since the user joined (so a new
    # user does not see the whole group history as "unread").
    user = User.query.get(user_id)
    return user.created_at if user else None


def unread_count(user_id, conversation_id):
    """How many messages in this conversation the user has NOT read.
    System notices and the user's own messages are never counted."""
    since = _last_read_at(user_id, conversation_id)
    q = Message.query.filter(
        Message.conversation_id == conversation_id,
        Message.sender_id != user_id,
        Message.type != "system",
    )
    if since:
        q = q.filter(Message.created_at > since)
    return q.count()


def mark_conversation_read(user_id, conversation_id):
    """Mark everything up to now as read for this user in this conversation."""
    row = ConversationRead.query.filter_by(
        user_id=user_id, conversation_id=conversation_id
    ).first()
    if not row:
        row = ConversationRead(user_id=user_id, conversation_id=conversation_id)
        db.session.add(row)
    row.last_read_at = datetime.utcnow()
    db.session.commit()
    return row


def create_message(conversation_id, sender_id, content, msg_type="text", media_url=None):
    msg = Message(
        conversation_id=conversation_id,
        sender_id=sender_id,
        type=msg_type,
        content=(content or "").strip(),
        media_url=media_url,
    )
    db.session.add(msg)
    db.session.commit()
    return msg
