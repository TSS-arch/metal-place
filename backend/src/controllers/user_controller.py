"""User listing and block management - admin only."""
from flask import g
from config.db import db
from models.user_model import User
from models.block_model import BlockedUser
from utils.response import ok, fail


def list_users():
    users = User.query.filter_by(role="user").order_by(User.created_at.desc()).all()
    blocked_ids = {b.user_id for b in BlockedUser.query.all()}
    data = []
    for u in users:
        d = u.to_dict()
        d["blocked"] = u.id in blocked_ids
        data.append(d)
    return ok(data, "ok", 200)


def block_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return fail("User not found.", 404)
    if user.role == "admin":
        return fail("You cannot block an admin.", 400)
    if not BlockedUser.query.filter_by(user_id=user_id).first():
        db.session.add(BlockedUser(user_id=user_id))
        db.session.commit()
    return ok({"userId": user_id, "blocked": True}, "User blocked", 200)


def unblock_user(user_id):
    row = BlockedUser.query.filter_by(user_id=user_id).first()
    if row:
        db.session.delete(row)
        db.session.commit()
    return ok({"userId": user_id, "blocked": False}, "User unblocked", 200)
