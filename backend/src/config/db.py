"""SQLite connection via SQLAlchemy.
WAL mode is enabled so readers are not blocked while one user writes.
"""
import os
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import event, text
from sqlalchemy.engine import Engine

from config.env import env

db = SQLAlchemy()


def _ensure_columns(app):
    """Tiny migration: add columns that create_all() cannot add to an
    already-existing SQLite table. Safe to run on every startup."""
    with app.app_context():
        existing = {row[1] for row in db.session.execute(text("PRAGMA table_info(users)"))}
        if "refresh_token" not in existing:
            db.session.execute(text("ALTER TABLE users ADD COLUMN refresh_token VARCHAR(512)"))
            db.session.commit()
            print("Migration: added users.refresh_token column")


@event.listens_for(Engine, "connect")
def _set_sqlite_pragma(dbapi_connection, connection_record):
    # On every new connection: enable WAL mode and foreign keys.
    cursor = dbapi_connection.cursor()
    cursor.execute("PRAGMA journal_mode=WAL;")
    cursor.execute("PRAGMA foreign_keys=ON;")
    cursor.close()


def init_db(app):
    os.makedirs(env.DB_DIR, exist_ok=True)
    app.config["SQLALCHEMY_DATABASE_URI"] = f"sqlite:///{env.DB_PATH}"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    db.init_app(app)
    with app.app_context():
        db.create_all()
    _ensure_columns(app)
    print(f"SQLite connected: {env.DB_PATH}")
