"""Authentication controllers: register, login, me, refresh, logout.

Token flow (JWT, cookie-based):
  - On register/login we issue an ACCESS token (short-lived) and a REFRESH
    token (long-lived) and send both as httpOnly cookies.
  - Every protected request carries the access cookie automatically; the
    auth middleware reads it.
  - When the access token expires the client calls POST /api/auth/refresh.
    We read the refresh cookie, verify it (and check it matches the one we
    stored for that user), then issue a brand-new pair (rotation).
  - Logout clears both cookies and wipes the stored refresh token so it can
    no longer be used.
"""
import os
import uuid
import jwt
from flask import request, g
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename

from config.db import db
from config.env import env
from models.user_model import User
from utils.token import (
    generate_access_token,
    generate_refresh_token,
    verify_refresh_token,
)
from utils.response import ok, fail, with_auth_cookies, clear_auth_cookies, REFRESH_COOKIE
from utils.chat_helpers import get_group_conversation, add_member

ALLOWED_IMG = {"png", "jpg", "jpeg", "gif", "webp"}


def _save_picture(file):
    if not file or file.filename == "":
        return None
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_IMG:
        return None
    os.makedirs(env.UPLOAD_DIR, exist_ok=True)
    fname = f"{uuid.uuid4().hex}.{ext}"
    file.save(os.path.join(env.UPLOAD_DIR, secure_filename(fname)))
    # Store only the filename; it is served from /uploads/<filename>.
    return fname


def _issue_tokens(user):
    """Create a fresh access+refresh pair, persist the refresh token on the
    user (for rotation / revocation), and return both strings."""
    access_token = generate_access_token(user)
    refresh_token = generate_refresh_token(user)
    user.refresh_token = refresh_token
    db.session.commit()
    return access_token, refresh_token


def register():
    # multipart/form-data (because an optional picture may be included)
    data = request.form
    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not name or not email or not password:
        return fail("Name, email and password are required.", 400)

    if User.query.filter_by(email=email).first():
        return fail("This email is already registered.", 409)

    picture = _save_picture(request.files.get("picture"))

    user = User(
        name=name,
        phone=(data.get("phone") or "").strip(),
        center_name=(data.get("centerName") or "").strip(),
        email=email,
        password=generate_password_hash(password),
        picture=picture,
        role="user",
    )
    db.session.add(user)
    db.session.commit()

    # Add the new user to the group conversation.
    group = get_group_conversation()
    add_member(group.id, user.id)

    access_token, refresh_token = _issue_tokens(user)
    return with_auth_cookies(
        {"user": user.to_dict()},
        "Registered successfully",
        201,
        access_token,
        refresh_token,
    )


def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first()
    if not user or not check_password_hash(user.password, password):
        return fail("Invalid email or password.", 401)

    access_token, refresh_token = _issue_tokens(user)
    return with_auth_cookies(
        {"user": user.to_dict()},
        "Logged in successfully",
        200,
        access_token,
        refresh_token,
    )


def refresh():
    """Exchange a valid refresh token (from the cookie) for a new token pair."""
    token = request.cookies.get(REFRESH_COOKIE)
    if not token:
        return fail("Refresh token missing.", 401)

    try:
        payload = verify_refresh_token(token)
    except jwt.ExpiredSignatureError:
        return fail("Refresh token expired. Please log in again.", 401)
    except Exception:
        return fail("Invalid refresh token.", 401)

    user = User.query.get(payload["id"])
    # The token must still be the one we have on record (rotation check):
    # a stolen or already-rotated token will not match.
    if not user or user.refresh_token != token:
        return fail("Refresh token is no longer valid.", 401)

    access_token, refresh_token = _issue_tokens(user)
    return with_auth_cookies(
        {"user": user.to_dict()},
        "Token refreshed",
        200,
        access_token,
        refresh_token,
    )


def me():
    user = User.query.get(g.user_id)
    if not user:
        return fail("User not found.", 404)
    return ok(user.to_dict(), "ok", 200)


def logout():
    # Invalidate the stored refresh token so it cannot be reused.
    user = User.query.get(g.user_id)
    if user:
        user.refresh_token = None
        db.session.commit()
    return clear_auth_cookies(None, "Logged out", 200)
