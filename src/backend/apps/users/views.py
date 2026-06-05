import logging
import requests
import jwt

from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import User
from .tokens import create_access_token, create_refresh_token, decode_token

logger = logging.getLogger(__name__)

GOOGLE_TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo"


def _verify_google_token(id_token: str) -> dict:
    """Verify Google ID token and return payload."""
    resp = requests.get(GOOGLE_TOKEN_INFO_URL, params={"id_token": id_token}, timeout=10)
    if resp.status_code != 200:
        raise ValueError("Invalid Google token")
    data = resp.json()
    if data.get("aud") != settings.GOOGLE_CLIENT_ID:
        raise ValueError("Token audience mismatch")
    return data


def _set_auth_cookies(response, access_token: str, refresh_token: str):
    response.set_cookie(
        "access_token",
        access_token,
        httponly=True,
        samesite="Lax",
        max_age=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
    response.set_cookie(
        "refresh_token",
        refresh_token,
        httponly=True,
        samesite="Lax",
        max_age=settings.JWT_REFRESH_TOKEN_EXPIRE_DAYS * 86400,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def google_login(request):
    """Exchange Google ID token for JWT cookies."""
    id_token = request.data.get("id_token")
    if not id_token:
        return Response({"detail": "id_token required"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        google_data = _verify_google_token(id_token)
    except Exception as e:
        logger.warning("Google token verification failed: %s", e)
        return Response({"detail": "Invalid Google token"}, status=status.HTTP_401_UNAUTHORIZED)

    google_id = google_data["sub"]
    email = google_data.get("email", "")
    name = google_data.get("name", "")
    avatar_url = google_data.get("picture")

    user, created = User.objects.get_or_create(
        google_id=google_id,
        defaults={"email": email, "name": name, "avatar_url": avatar_url},
    )
    if not created:
        # Update profile fields on each login
        updated = False
        if user.name != name:
            user.name = name
            updated = True
        if avatar_url and user.avatar_url != avatar_url:
            user.avatar_url = avatar_url
            updated = True
        if updated:
            user.save(update_fields=["name", "avatar_url"])

    access_token = create_access_token(user)
    refresh_token = create_refresh_token(user)

    response = Response({
        "user": {"id": str(user.id), "email": user.email, "name": user.name},
        "created": created,
    })
    _set_auth_cookies(response, access_token, refresh_token)
    return response


@api_view(["POST"])
@permission_classes([AllowAny])
def token_refresh(request):
    """Issue new access token using refresh token cookie."""
    refresh_token = request.COOKIES.get("refresh_token")
    if not refresh_token:
        return Response({"detail": "refresh_token cookie missing"}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        payload = decode_token(refresh_token)
    except jwt.ExpiredSignatureError:
        return Response({"detail": "Refresh token expired"}, status=status.HTTP_401_UNAUTHORIZED)
    except jwt.InvalidTokenError:
        return Response({"detail": "Invalid refresh token"}, status=status.HTTP_401_UNAUTHORIZED)

    if payload.get("type") != "refresh":
        return Response({"detail": "Invalid token type"}, status=status.HTTP_401_UNAUTHORIZED)

    try:
        user = User.objects.get(id=payload["sub"])
    except User.DoesNotExist:
        return Response({"detail": "User not found"}, status=status.HTTP_401_UNAUTHORIZED)

    access_token = create_access_token(user)
    response = Response({"detail": "ok"})
    response.set_cookie(
        "access_token",
        access_token,
        httponly=True,
        samesite="Lax",
        max_age=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )
    return response


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    response = Response({"detail": "ok"})
    response.delete_cookie("access_token")
    response.delete_cookie("refresh_token")
    return response


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    user = request.user
    return Response({
        "id": str(user.id),
        "email": user.email,
        "name": user.name,
        "avatar_url": user.avatar_url,
        "referral_code": user.referral_code,
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def dev_login(request):
    """Dev-only login by email. Works only when DEBUG=True."""
    if not settings.DEBUG:
        return Response({"detail": "Not available in production"}, status=status.HTTP_403_FORBIDDEN)

    email = request.data.get("email")
    if not email:
        return Response({"detail": "email required"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({"detail": "User not found"}, status=status.HTTP_404_NOT_FOUND)

    access_token = create_access_token(user)
    refresh_token = create_refresh_token(user)

    response = Response({"user": {"id": str(user.id), "email": user.email, "name": user.name}})
    _set_auth_cookies(response, access_token, refresh_token)
    return response
