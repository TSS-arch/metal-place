"""Route guards.

Protected REST routes read the access token from the httpOnly cookie
("accessToken"). As a fallback we still accept an "Authorization: Bearer
<token>" header so tools like Postman / curl keep working.
"""
from functools import wraps
from flask import request, g, jsonify
import jwt

from utils.token import verify_access_token
from utils.response import ACCESS_COOKIE


def _extract_token():
    # 1) cookie (normal browser flow)
    token = request.cookies.get(ACCESS_COOKIE)
    if token:
        return token
    # 2) Authorization header fallback
    header = request.headers.get("Authorization", "")
    if header.startswith("Bearer "):
        return header.split(" ", 1)[1]
    return None


def auth_user(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_token()
        if not token:
            return jsonify({"message": "Access token missing"}), 401

        try:
            payload = verify_access_token(token)
            g.user_id = payload["id"]
            g.user_role = payload["role"]
        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Access token expired"}), 401
        except Exception:
            return jsonify({"message": "Invalid access token"}), 401

        return fn(*args, **kwargs)

    return wrapper


def authorize(*roles):
    """Usage: @authorize("admin"). Apply after auth_user."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if getattr(g, "user_role", None) not in roles:
                return jsonify({"message": "You are not allowed to do this"}), 403
            return fn(*args, **kwargs)

        return wrapper

    return decorator
