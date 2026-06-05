from datetime import timedelta
from django.conf import settings
from minio import Minio
from minio.error import S3Error
import logging

logger = logging.getLogger(__name__)


def get_minio_client() -> Minio:
    return Minio(
        settings.MINIO_ENDPOINT,
        access_key=settings.MINIO_ROOT_USER,
        secret_key=settings.MINIO_ROOT_PASSWORD,
        secure=False,
    )


def get_presigned_url(mp3_url: str, expires_hours: int = 1) -> str:
    """
    If mp3_url is already a full http URL (mock or external), return as-is.
    If it's a MinIO object key, generate presigned URL.
    """
    if mp3_url.startswith("http"):
        return mp3_url

    try:
        client = get_minio_client()
        url = client.presigned_get_object(
            settings.MINIO_BUCKET_MP3,
            mp3_url,
            expires=timedelta(hours=expires_hours),
        )
        return url
    except S3Error as e:
        logger.error("Failed to generate presigned URL for %s: %s", mp3_url, e)
        return mp3_url
