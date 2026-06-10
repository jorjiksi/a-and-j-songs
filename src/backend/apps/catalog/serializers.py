from rest_framework import serializers
from .models import CatalogSong


class CatalogSongSerializer(serializers.ModelSerializer):
    preview_url = serializers.SerializerMethodField()

    class Meta:
        model = CatalogSong
        fields = ["id", "title", "description", "preview_url", "price_usd", "is_free"]

    def get_preview_url(self, obj):
        if not obj.preview_url:
            return None
        # Rewrite minio:9000 URLs to go through nginx /media/ proxy
        url = obj.preview_url
        if "minio:9000" in url:
            url = url.replace("http://minio:9000", "/media")
        return url
