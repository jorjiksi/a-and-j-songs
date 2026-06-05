from django.urls import path
from . import views

urlpatterns = [
    path("auth/google/", views.google_login),
    path("auth/refresh/", views.token_refresh),
    path("auth/logout/", views.logout),
    path("auth/me/", views.me),
    path("auth/dev-login/", views.dev_login),
]
