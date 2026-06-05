from rest_framework import serializers
from .models import CatalogSong


class CatalogSongSerializer(serializers.ModelSerializer):
    class Meta:
        model = CatalogSong
        fields = ["id", "title", "description", "preview_url", "price_usd", "is_free"]
