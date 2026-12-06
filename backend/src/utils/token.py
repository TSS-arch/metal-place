"""Generate and verify JWT access + refresh tokens.

Two tokens, two secrets, two lifetimes:
  - access token : short-lived (minutes). Sent on every request (cookie).
  - refresh token: long-lived (days). Used only to mint a new access token.
Keeping the secrets separate means a leaked access token cannot be used to
forge a refresh token, and vice-versa.
"""
from datetime import datetime, timedelta
import jwt

from config.env import env


def generate_access_token(user):
    payload = {
        "id": user.id,
        "role": user.role,
        "type": "access",
        "exp": datetime.utcnow() + timedelta(minutes=env.ACCESS_TOKEN_EXPIRY_MINUTES),
    }
    return jwt.encode(payload, env.ACCESS_TOKEN_SECRET, algorithm="HS256")


def generate_refresh_token(user):
    payload = {
        "id": user.id,
        "type": "refresh",
        "exp": datetime.utcnow() + timedelta(days=env.REFRESH_TOKEN_EXPIRY_DAYS),
    }
    return jwt.encode(payload, env.REFRESH_TOKEN_SECRET, algorithm="HS256")


def verify_access_token(token):
    # Any error raised here (expired / invalid) is handled by the caller.
    return jwt.decode(token, env.ACCESS_TOKEN_SECRET, algorithms=["HS256"])


def verify_refresh_token(token):
    return jwt.decode(token, env.REFRESH_TOKEN_SECRET, algorithms=["HS256"])
