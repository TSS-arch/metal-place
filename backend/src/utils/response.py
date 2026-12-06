"""Small helpers so every endpoint returns the same response shape,
plus helpers to set / clear the auth cookies."""
from flask import jsonify, make_response

from config.env import env


def ok(data=None, message="success", status=200):
    return jsonify({"message": message, "data": data}), status


def fail(message="error", status=400):
    return jsonify({"message": message}), status


# Cookie names shared by the whole app.
ACCESS_COOKIE = "accessToken"
REFRESH_COOKIE = "refreshToken"


def _set_cookie(resp, name, value, max_age):
    resp.set_cookie(
        name,
        value,
        max_age=max_age,
        httponly=True,                 # JS cannot read it -> safer vs XSS
        secure=env.COOKIE_SECURE,      # only over https in production
        samesite=env.COOKIE_SAMESITE,  # Lax (dev) / None (prod cross-site)
        domain=env.COOKIE_DOMAIN,
        path="/",
    )


def with_auth_cookies(data, message, status, access_token, refresh_token):
    """Build a normal ok()-shaped JSON response AND attach the two auth
    cookies to it."""
    resp = make_response(jsonify({"message": message, "data": data}), status)
    _set_cookie(resp, ACCESS_COOKIE, access_token, env.ACCESS_TOKEN_EXPIRY_MINUTES * 60)
    _set_cookie(resp, REFRESH_COOKIE, refresh_token, env.REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60)
    return resp


def clear_auth_cookies(data, message, status):
    resp = make_response(jsonify({"message": message, "data": data}), status)
    # Overwrite each cookie with an expired, empty one using the SAME
    # attributes it was set with. This reliably removes a cross-site
    # (SameSite=None; Secure) cookie, which delete_cookie alone may not.
    for name in (ACCESS_COOKIE, REFRESH_COOKIE):
        resp.set_cookie(
            name,
            "",
            expires=0,
            max_age=0,
            httponly=True,
            secure=env.COOKIE_SECURE,
            samesite=env.COOKIE_SAMESITE,
            domain=env.COOKIE_DOMAIN,
            path="/",
        )
    return resp
