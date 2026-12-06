from flask import Blueprint
from controllers import user_controller
from middlewares.auth_middleware import auth_user, authorize

user_routes = Blueprint("user_routes", __name__)

# Only an admin can list all users.
user_routes.get("/")(auth_user(authorize("admin")(user_controller.list_users)))

# Admin: block / unblock a user (a blocked user cannot send messages).
user_routes.post("/<int:user_id>/block")(
    auth_user(authorize("admin")(user_controller.block_user))
)
user_routes.post("/<int:user_id>/unblock")(
    auth_user(authorize("admin")(user_controller.unblock_user))
)
