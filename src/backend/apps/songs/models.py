import uuid
from django.db import models
from apps.users.models import User
from apps.poems.models import Poem


class Song(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("processing", "Processing"),
        ("done", "Done"),
        ("failed", "Failed"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    poem = models.ForeignKey(Poem, on_delete=models.CASCADE, related_name="songs", verbose_name="Poem")
    mp3_url = models.URLField(blank=True, null=True, verbose_name="MP3 URL")
    variant_number = models.PositiveSmallIntegerField(verbose_name="Variant #")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", verbose_name="Status")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    class Meta:
        unique_together = ("poem", "variant_number")
        verbose_name = "Song"
        verbose_name_plural = "Songs"

    def __str__(self):
        return f"Song#{self.id} variant={self.variant_number} [{self.status}]"


class Rating(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="ratings", verbose_name="User")
    song = models.ForeignKey(Song, on_delete=models.CASCADE, related_name="ratings", verbose_name="Song")
    score = models.PositiveSmallIntegerField(verbose_name="Score")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    class Meta:
        unique_together = ("user", "song")
        verbose_name = "Rating"
        verbose_name_plural = "Ratings"

    def __str__(self):
        return f"Rating {self.score}/5 by {self.user.email}"
