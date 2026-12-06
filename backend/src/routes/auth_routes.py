from flask import Blueprint
from controllers import auth_controller
from middlewares.auth_middleware import auth_user

auth_routes = Blueprint("auth_routes", __name__)

auth_routes.post("/register")(auth_controller.register)
auth_routes.post("/login")(auth_controller.login)
# Public: uses the refresh cookie (no access token needed).
auth_routes.post("/refresh")(auth_controller.refresh)
auth_routes.get("/me")(auth_user(auth_controller.me))
auth_routes.post("/logout")(auth_user(auth_controller.logout))
