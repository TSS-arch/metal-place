"""Creates the first admin account and the Metalloitelabs group.
Run:  python src/seed/seed.py
"""
import os
import sys

# Add src/ to the path so imports work.
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from flask import Flask
from werkzeug.security import generate_password_hash

from config.db import db, init_db
from config.env import env
from models.user_model import User
from utils.chat_helpers import get_group_conversation


def run():
    app = Flask(__name__)
    init_db(app)

    with app.app_context():
        admin = User.query.filter_by(role="admin").first()
        if admin:
            print(f"Admin already exists: {admin.email}")
        else:
            admin = User(
                name=env.ADMIN_NAME,
                email=env.ADMIN_EMAIL.lower(),
                password=generate_password_hash(env.ADMIN_PASSWORD),
                role="admin",
            )
            db.session.add(admin)
            db.session.commit()
            print(f"Admin created: {env.ADMIN_EMAIL} / {env.ADMIN_PASSWORD}")

        group = get_group_conversation()
        print(f"Group ready: {group.title} (id={group.id})")
        print("Seed done.")


if __name__ == "__main__":
    run()
