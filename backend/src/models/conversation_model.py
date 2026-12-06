from datetime import datetime
from config.db import db


class Conversation(db.Model):
    __tablename__ = "conversations"

    id = db.Column(db.Integer, primary_key=True)
    type = db.Column(db.String(20), nullable=False)   # "group" | "direct"
    title = db.Column(db.String(120))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "type": self.type,
            "title": self.title,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }


class ConversationMember(db.Model):
    __tablename__ = "conversation_members"

    id = db.Column(db.Integer, primary_key=True)
    conversation_id = db.Column(
        db.Integer, db.ForeignKey("conversations.id"), nullable=False
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)


class ConversationRead(db.Model):
    """How far a user has read in a conversation. unread = messages created
    after `last_read_at` (that the user did not send). One row per
    (user, conversation)."""

    __tablename__ = "conversation_reads"

    id = db.Column(db.Integer, primary_key=True)
    conversation_id = db.Column(
        db.Integer, db.ForeignKey("conversations.id"), nullable=False
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    last_read_at = db.Column(db.DateTime, default=datetime.utcnow)
