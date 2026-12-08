"""Entry point. Run:  python src/server.py"""
from app import create_app, socketio
from config.env import env

app = create_app()

if __name__ == "__main__":
    print(f"Server running on http://localhost:{env.PORT}")
    socketio.run(
        app,
        host="https://metal-place.onrender.com",
        port=env.PORT,
        debug=not env.IS_PRODUCTION,
        allow_unsafe_werkzeug=True,
    )
