import uuid
from django.db import models


class CatalogSong(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255, verbose_name="Title")
    description = models.TextField(blank=True, null=True, verbose_name="Description")
    mp3_url = models.URLField(verbose_name="MP3 URL")
    preview_url = models.URLField(blank=True, null=True, verbose_name="Preview URL")
    price_usd = models.DecimalField(
        max_digits=6, decimal_places=2,
        verbose_name="Price (USD)",
        help_text="Set to 0.00 if the song is free",
        null=True, blank=True,
    )
    is_free = models.BooleanField(
        default=False,
        verbose_name="Free",
        help_text="If checked, anyone can listen and download without paying",
    )
    is_active = models.BooleanField(default=True, verbose_name="Active")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    class Meta:
        verbose_name = "Catalog Song"
        verbose_name_plural = "Catalog Songs"

    def __str__(self):
        return self.title
