import uuid
from django.db import models


class Job(models.Model):
    TYPE_CHOICES = [
        ("generate_poem", "Generate Poem"),
        ("generate_song", "Generate Song"),
        ("send_email", "Send Email"),
    ]
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("processing", "Processing"),
        ("done", "Done"),
        ("failed", "Failed"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job_type = models.CharField(max_length=50, choices=TYPE_CHOICES, verbose_name="Job Type")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", verbose_name="Status")
    payload = models.JSONField(default=dict, verbose_name="Payload")
    retry_count = models.PositiveIntegerField(default=0, verbose_name="Retry Count")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Updated At")

    class Meta:
        verbose_name = "Job"
        verbose_name_plural = "Jobs"

    def __str__(self):
        return f"Job#{self.id} {self.job_type} [{self.status}]"
