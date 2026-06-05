import logging
from config.celery import app
from apps.jobs.models import Job
from .models import Song
from .suno import SunoClient

logger = logging.getLogger(__name__)


@app.task(bind=True, max_retries=3, default_retry_delay=60)
def generate_songs_task(self, job_id: str):
    """Generate MP3 variants for a poem via Suno API."""
    try:
        job = Job.objects.get(id=job_id)
    except Job.DoesNotExist:
        logger.error("Job %s not found", job_id)
        return

    job.status = "processing"
    job.save(update_fields=["status", "updated_at"])

    poem_id = job.payload["poem_id"]
    lyrics = job.payload["lyrics"]

    try:
        client = SunoClient()
        tracks = client.generate(lyrics)

        # Save each variant
        for i, track in enumerate(tracks, start=1):
            song, _ = Song.objects.get_or_create(
                poem_id=poem_id,
                variant_number=i,
                defaults={"status": "done", "mp3_url": track["url"]},
            )
            if song.mp3_url != track["url"]:
                song.mp3_url = track["url"]
                song.status = "done"
                song.save(update_fields=["mp3_url", "status"])

        job.status = "done"
        job.save(update_fields=["status", "updated_at"])
        logger.info("Songs generated for poem %s", poem_id)

    except Exception as exc:
        logger.exception("Song generation failed for poem %s: %s", poem_id, exc)
        job.retry_count += 1
        job.status = "failed"
        job.save(update_fields=["status", "retry_count", "updated_at"])

        # Mark songs as failed
        Song.objects.filter(poem_id=poem_id, status="processing").update(status="failed")
        raise self.retry(exc=exc)
