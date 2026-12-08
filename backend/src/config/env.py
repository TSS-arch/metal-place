"""The ONLY place that reads environment variables.
Every other file does: from config.env import env
"""
import os
from urllib.parse import urlparse
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def _build_frontend_origins(raw):
    """Turn the FRONTEND_URL env value into a clean list of allowed origins.

    - Accepts a single URL or a comma-separated list.
    - Adds the missing scheme (defaults to https) so "example.com" works.
    - Strips any trailing slash / path so it matches the browser's Origin header
      (the Origin header is always just scheme://host[:port], no path/slash).
    - Auto-adds the www <-> non-www counterpart so both variants are allowed.
    """
    origins = []
    for part in (raw or "").split(","):
        part = part.strip().rstrip("/")
        if not part:
            continue
        if "://" not in part:
            part = "https://" + part
        parsed = urlparse(part)
        if not parsed.netloc:
            continue
        origin = f"{parsed.scheme}://{parsed.netloc}"
        if origin not in origins:
            origins.append(origin)

        # Add the www / non-www counterpart automatically.
        host = parsed.netloc
        if host.startswith("www."):
            counterpart = f"{parsed.scheme}://{host[4:]}"
        else:
            counterpart = f"{parsed.scheme}://www.{host}"
        if counterpart not in origins:
            origins.append(counterpart)

    return origins


class Env:
    PORT = int(os.getenv("PORT", 3000))
    NODE_ENV = os.getenv("NODE_ENV", "development")
    IS_PRODUCTION = NODE_ENV == "production"

    # Where the React app runs. Needed for CORS because cookies cannot be sent
    # to/from a wildcard ("*") origin. Can be a single URL or a comma-separated
    # list, e.g. "https://www.metalloitelabs.com,http://localhost:5173".
    FRONTEND_URL = os.getenv("FRONTEND_URL", "https://www.metalloitelabs.com")

    # The actual list of origins CORS / Socket.IO should allow. This expands
    # FRONTEND_URL into both www and non-www variants and normalizes slashes,
    # so a mismatch like "metalloitelabs.com" vs "www.metalloitelabs.com" can
    # no longer cause a CORS error.
    FRONTEND_URLS = _build_frontend_origins(
        os.getenv("FRONTEND_URL", "https://www.metalloitelabs.com")
    )

    # The SQLite file lives inside the DB/ folder.
    DB_DIR = os.path.join(BASE_DIR, "DB")
    DB_PATH = os.path.join(DB_DIR, "app.db")

    # Profile pictures are saved here.
    UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")

    # --- JWT: two separate tokens, two separate secrets -------------------
    # Access token is short-lived and used on every request.
    ACCESS_TOKEN_SECRET = os.getenv("ACCESS_TOKEN_SECRET", "dev_access_secret_change_me")
    ACCESS_TOKEN_EXPIRY_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRY_MINUTES", 15))

    # Refresh token is long-lived and used only to mint a new access token.
    REFRESH_TOKEN_SECRET = os.getenv("REFRESH_TOKEN_SECRET", "dev_refresh_secret_change_me")
    REFRESH_TOKEN_EXPIRY_DAYS = int(os.getenv("REFRESH_TOKEN_EXPIRY_DAYS", 7))

    # --- Cookie options ---------------------------------------------------
    # The tokens are stored in httpOnly cookies (JS cannot read them -> safer
    # against XSS). In production the cookies must be Secure + SameSite=None
    # so they travel on cross-site HTTPS requests.
    COOKIE_SECURE = os.getenv("COOKIE_SECURE", "true" if IS_PRODUCTION else "false").lower() == "true"
    COOKIE_SAMESITE = os.getenv("COOKIE_SAMESITE", "None" if IS_PRODUCTION else "Lax")
    # Optional: share one cookie across subdomains, e.g. ".example.com".
    COOKIE_DOMAIN = os.getenv("COOKIE_DOMAIN") or None

    ADMIN_NAME = os.getenv("ADMIN_NAME", "Admin")
    ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@metalloitelabs.com")
    ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")


env = Env()
