from django.contrib import admin
from django.core.exceptions import ValidationError
from django.forms import ModelForm
from .models import CatalogSong


class CatalogSongForm(ModelForm):
    class Meta:
        model = CatalogSong
        fields = "__all__"

    def clean(self):
        cleaned = super().clean()
        is_free = cleaned.get("is_free")
        price = cleaned.get("price_usd")
        if not is_free and not price:
            raise ValidationError({
                "price_usd": "Price is required for paid songs. Set a price or mark the song as Free."
            })
        return cleaned


@admin.register(CatalogSong)
class CatalogSongAdmin(admin.ModelAdmin):
    form = CatalogSongForm
    list_display = ("title", "price_usd", "is_free", "is_active", "created_at")
    list_filter = ("is_active", "is_free")
    search_fields = ("title",)
    fieldsets = (
        (None, {
            "fields": ("title", "description", "is_active"),
        }),
        ("Audio", {
            "fields": ("mp3_url", "preview_url"),
            "description": "MP3 URL: use http://localhost/media/mp3/filename.mp3 for local MinIO files",
        }),
        ("Pricing", {
            "fields": ("is_free", "price_usd"),
            "description": "Either mark as Free or set a price in USD",
        }),
    )
