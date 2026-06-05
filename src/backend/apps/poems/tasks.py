import logging
from config.celery import app
from apps.jobs.models import Job
from .models import Poem
from .claude_client import ClaudeClient

logger = logging.getLogger(__name__)


@app.task(bind=True, max_retries=3, default_retry_delay=60)
def generate_poem_task(self, job_id: str):
    """Generate poem via Claude API. Stops after poem — song generation
    is triggered separately after user approves the poem."""
    try:
        job = Job.objects.get(id=job_id)
    except Job.DoesNotExist:
        logger.error("Job %s not found", job_id)
        return

    job.status = "processing"
    job.save(update_fields=["status", "updated_at"])

    user_id = job.payload["user_id"]
    occasion = job.payload["occasion"]
    answers = job.payload["answers"]

    try:
        client = ClaudeClient()
        poem_text = client.generate_poem(occasion, answers)
        word_count = len(poem_text.split())

        poem = Poem.objects.create(
            user_id=user_id,
            source="ai",
            text=poem_text,
            word_count=word_count,
        )

        job.status = "done"
        job.payload["poem_id"] = str(poem.id)
        job.save(update_fields=["status", "payload", "updated_at"])
        logger.info("Poem generated: %s", poem.id)

        return str(poem.id)

    except Exception as exc:
        logger.exception("Poem generation failed: %s", exc)
        job.retry_count += 1
        job.status = "failed"
        job.save(update_fields=["status", "retry_count", "updated_at"])
        raise self.retry(exc=exc)
