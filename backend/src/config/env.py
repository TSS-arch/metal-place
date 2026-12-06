"""The ONLY place that reads environment variables.
Every other file does: from config.env import env
"""
import os
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


class Env:
    PORT = int(os.getenv("PORT", 3000))
    NODE_ENV = os.getenv("NODE_ENV", "development")
    IS_PRODUCTION = NODE_ENV == "production"

    # Where the React app runs. Needed for CORS because cookies cannot be sent
    # to/from a wildcard ("*") origin.
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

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
