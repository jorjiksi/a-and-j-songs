import jwt
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from .models import User
from .tokens import decode_token


class JWTCookieAuthentication(BaseAuthentication):
    """Read JWT access token from httpOnly cookie."""

    def authenticate(self, request):
        token = request.COOKIES.get("access_token")
        if not token:
            return None
        try:
            payload = decode_token(token)
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed("Access token expired.")
        except jwt.InvalidTokenError:
            raise AuthenticationFailed("Invalid token.")

        if payload.get("type") != "access":
            raise AuthenticationFailed("Invalid token type.")

        try:
            user = User.objects.get(id=payload["sub"])
        except User.DoesNotExist:
            raise AuthenticationFailed("User not found.")

        return (user, None)
