import os
from flask import Flask, jsonify, send_from_directory, request, make_response
from flask_socketio import SocketIO

from config.env import env
from config.db import init_db
from middlewares.error_middleware import register_error_handlers

# Import models so create_all knows about the tables.
from models import user_model, conversation_model, message_model, block_model  # noqa: F401

from routes.auth_routes import auth_routes
from routes.user_routes import user_routes
from routes.message_routes import message_routes
from sockets.chat_socket import register_socket_handlers

# ---------------------------------------------------------------------------
# CORS configuration
# ---------------------------------------------------------------------------
# The only origin allowed to call the API with credentials.
ALLOWED_ORIGINS = {"https://metalloitelabs.com"}

# threading async mode = simplest, no extra packages needed.
# Cookies require a specific origin (not "*") when credentials are sent.
socketio = SocketIO(
    cors_allowed_origins=list(ALLOWED_ORIGINS),
    async_mode="threading",
)


def _apply_cors(response):
    """Attach CORS headers when the request Origin is whitelisted."""
    origin = request.headers.get("Origin")

    if origin and origin.strip() in ALLOWED_ORIGINS:
        # Defensive sanitization — Werkzeug rejects newlines in header values.
        safe = origin.strip().replace("\r", "").replace("\n", "")
        response.headers["Access-Control-Allow-Origin"] = safe
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Methods"] = (
            "GET, POST, PUT, PATCH, DELETE, OPTIONS"
        )
        response.headers["Access-Control-Allow-Headers"] = (
            "Content-Type, Authorization, X-Requested-With"
        )
        response.headers["Access-Control-Max-Age"] = "86400"
        response.headers["Vary"] = "Origin"

    return response


def _preflight_response():
    """Return an empty 204 for OPTIONS; _apply_cors adds the headers."""
    return make_response("", 204)


def create_app():
    app = Flask(__name__)

    # Manual CORS: replaces flask_cors entirely.
    app.after_request(_apply_cors)

    # Allow uploads up to 50 MB (for chat videos).
    app.config["MAX_CONTENT_LENGTH"] = 50 * 1024 * 1024

    init_db(app)

    # Preflight handler — must be registered BEFORE blueprints so it
    # catches OPTIONS on every path.
    app.add_url_rule(
        "/<path:path>", "preflight", _preflight_response, methods=["OPTIONS"]
    )
    app.add_url_rule(
        "/", "preflight_root", _preflight_response, methods=["OPTIONS"]
    )

    @app.get("/")
    def home():
        return jsonify({"message": "Metalloitelabs Chat API is running"})

    # Uploaded profile pictures: /uploads/<filename>
    @app.get("/uploads/<path:filename>")
    def uploads(filename):
        return send_from_directory(env.UPLOAD_DIR, filename)

    # routes
    app.register_blueprint(auth_routes, url_prefix="/api/auth")
    app.register_blueprint(user_routes, url_prefix="/api/users")
    app.register_blueprint(message_routes, url_prefix="/api")

    register_error_handlers(app)

    socketio.init_app(app)
    register_socket_handlers(socketio)

    os.makedirs(env.UPLOAD_DIR, exist_ok=True)

    # Keep only recent chats: purge on startup, then once a day in the background.
    from utils.chat_helpers import purge_old_messages, MESSAGE_RETENTION_DAYS

    # Auto-create the admin account + group on startup (no shell needed on
    # free hosting). Safe to run every time - only creates if missing.
    with app.app_context():
        from werkzeug.security import generate_password_hash
        from config.db import db
        from models.user_model import User
        from utils.chat_helpers import get_group_conversation

        if not User.query.filter_by(role="admin").first():
            db.session.add(
                User(
                    name=env.ADMIN_NAME,
                    email=env.ADMIN_EMAIL.lower(),
                    password=generate_password_hash(env.ADMIN_PASSWORD),
                    role="admin",
                )
            )
            db.session.commit()
            print(f"Admin auto-created: {env.ADMIN_EMAIL}")
        get_group_conversation()

    with app.app_context():
        try:
            removed = purge_old_messages()
            print(
                f"Startup cleanup: removed {removed} messages older than "
                f"{MESSAGE_RETENTION_DAYS} days"
            )
        except Exception as e:
            print("Startup cleanup skipped:", e)

    def _cleanup_loop():
        while True:
            socketio.sleep(24 * 60 * 60)  # once a day
            with app.app_context():
                try:
                    purge_old_messages()
                except Exception as e:
                    print("Scheduled cleanup error:", e)

    socketio.start_background_task(_cleanup_loop)
    return app
