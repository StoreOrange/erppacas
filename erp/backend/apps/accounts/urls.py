from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from apps.accounts.views import (
    LoginView,
    bootstrap_admin,
    create_user,
    list_roles,
    list_users,
    me,
    toggle_user_status,
    update_user,
)

urlpatterns = [
    path("bootstrap-admin/", bootstrap_admin, name="bootstrap-admin"),
    path("roles/", list_roles, name="list-roles"),
    path("users/", list_users, name="list-users"),
    path("users/create/", create_user, name="create-user"),
    path("users/<int:user_id>/", update_user, name="update-user"),
    path("users/<int:user_id>/status/", toggle_user_status, name="toggle-user-status"),
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("me/", me, name="me"),
]
