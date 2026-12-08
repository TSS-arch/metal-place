import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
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

# threading async mode = simplest, no extra packages needed.
# Cookies require a specific origin (not "*") when credentials are sent.
socketio = SocketIO(cors_allowed_origins=env.FRONTEND_URLS, async_mode="threading")


def create_app():
    app = Flask(__name__)
    # Allow the React app to send/receive cookies. With credentials the origin
    # must be explicit, so we whitelist the frontend URL(s). env.FRONTEND_URLS
    # includes both the www and non-www variants so either one is accepted.
    CORS(app, supports_credentials=True, origins=env.FRONTEND_URLS)

    # Allow uploads up to 50 MB (for chat videos).
    app.config["MAX_CONTENT_LENGTH"] = 50 * 1024 * 1024

    init_db(app)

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
            print(f"Startup cleanup: removed {removed} messages older than {MESSAGE_RETENTION_DAYS} days")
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
