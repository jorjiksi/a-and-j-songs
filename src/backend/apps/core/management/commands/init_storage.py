import json
from django.core.management.base import BaseCommand
from django.conf import settings
from minio import Minio
from minio.error import S3Error


class Command(BaseCommand):
    help = "Create MinIO buckets and set policies"

    def handle(self, *args, **options):
        client = Minio(
            settings.MINIO_ENDPOINT,
            access_key=settings.MINIO_ROOT_USER,
            secret_key=settings.MINIO_ROOT_PASSWORD,
            secure=False,
        )

        for bucket in [settings.MINIO_BUCKET_MP3, settings.MINIO_BUCKET_AVATARS]:
            try:
                if not client.bucket_exists(bucket):
                    client.make_bucket(bucket)
                    self.stdout.write(self.style.SUCCESS(f"Created bucket: {bucket}"))
                else:
                    self.stdout.write(f"Bucket already exists: {bucket}")
            except S3Error as e:
                self.stderr.write(f"Error with bucket {bucket}: {e}")
                raise

        # Set mp3 bucket to public so catalog previews work
        # Phase 3: will switch to private + presigned URLs after payment integration
        public_policy = {
            "Version": "2012-10-17",
            "Statement": [{
                "Effect": "Allow",
                "Principal": {"AWS": ["*"]},
                "Action": ["s3:GetObject"],
                "Resource": [f"arn:aws:s3:::{settings.MINIO_BUCKET_MP3}/*"],
            }]
        }
        try:
            client.set_bucket_policy(
                settings.MINIO_BUCKET_MP3,
                json.dumps(public_policy),
            )
            self.stdout.write(self.style.SUCCESS(
                f"Set public read policy on bucket: {settings.MINIO_BUCKET_MP3}"
            ))
        except S3Error as e:
            self.stderr.write(f"Error setting bucket policy: {e}")
            raise
