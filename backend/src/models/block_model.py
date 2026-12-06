from datetime import datetime
from config.db import db


class BlockedUser(db.Model):
    """A user blocked by the admin. A blocked user cannot send any messages."""

    __tablename__ = "blocked_users"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
