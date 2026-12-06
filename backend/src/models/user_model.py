from datetime import datetime
from config.db import db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(20))
    center_name = db.Column(db.String(120))  # optional
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    picture = db.Column(db.String(255))  # local file path, optional
    role = db.Column(db.String(20), default="user")  # "user" | "admin"
    # The currently valid refresh token for this user. Stored so we can rotate
    # it on every refresh and invalidate it on logout (token revocation).
    refresh_token = db.Column(db.String(512))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        # Never expose the password hash.
        return {
            "id": self.id,
            "name": self.name,
            "phone": self.phone,
            "centerName": self.center_name,
            "email": self.email,
            "picture": self.picture,
            "role": self.role,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }
