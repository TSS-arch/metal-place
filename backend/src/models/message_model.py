from datetime import datetime
from config.db import db
from models.user_model import User


class Message(db.Model):
    __tablename__ = "messages"

    id = db.Column(db.Integer, primary_key=True)
    conversation_id = db.Column(
        db.Integer, db.ForeignKey("conversations.id"), nullable=False
    )
    sender_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    type = db.Column(db.String(10), default="text")   # text | image | video
    content = db.Column(db.Text)                        # text or caption (optional for media)
    media_url = db.Column(db.String(255))               # /uploads/<filename> for image/video
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        sender = User.query.get(self.sender_id)
        return {
            "id": self.id,
            "conversationId": self.conversation_id,
            "senderId": self.sender_id,
            "senderName": sender.name if sender else "Unknown",
            "senderRole": sender.role if sender else "user",
            "type": self.type or "text",
            "content": self.content or "",
            "mediaUrl": self.media_url,
            # Mark as UTC ("Z") so the browser converts it to the viewer's
            # local time correctly (otherwise it is read as local and is off).
            "createdAt": (self.created_at.isoformat() + "Z") if self.created_at else None,
        }
