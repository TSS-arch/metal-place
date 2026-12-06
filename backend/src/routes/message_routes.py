from flask import Blueprint
from controllers import message_controller
from middlewares.auth_middleware import auth_user

message_routes = Blueprint("message_routes", __name__)

# conversations
message_routes.get("/conversations")(auth_user(message_controller.my_conversations))
message_routes.get("/conversations/group")(
    auth_user(message_controller.group_conversation)
)
message_routes.get("/conversations/admin")(
    auth_user(message_controller.admin_conversation)
)
# Unread badges
message_routes.get("/conversations/unread")(
    auth_user(message_controller.unread_counts)
)
message_routes.post("/conversations/<int:conversation_id>/read")(
    auth_user(message_controller.mark_read)
)

# messages
message_routes.get("/messages/<int:conversation_id>")(
    auth_user(message_controller.get_messages)
)
message_routes.post("/messages")(auth_user(message_controller.post_message))
message_routes.post("/messages/upload")(auth_user(message_controller.upload_media))
