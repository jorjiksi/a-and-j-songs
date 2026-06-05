from rest_framework import serializers
from .models import Order, Purchase


class PurchaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Purchase
        fields = ["id", "amount_usd", "discount_pct", "paid_at"]


class OrderSerializer(serializers.ModelSerializer):
    purchase = PurchaseSerializer(read_only=True)
    songs = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ["id", "tariff", "status", "created_at", "purchase", "songs"]

    def get_songs(self, obj):
        from apps.songs.models import Song
        from apps.songs.storage import get_presigned_url
        if not obj.poem:
            return []
        songs = Song.objects.filter(poem=obj.poem)
        result = []
        for song in songs:
            download_url = get_presigned_url(song.mp3_url) if song.mp3_url else None
            result.append({
                "id": str(song.id),
                "variant_number": song.variant_number,
                "status": song.status,
                "download_url": download_url,
            })
        return result


class CreateOrderSerializer(serializers.Serializer):
    tariff = serializers.IntegerField(min_value=0, max_value=2)
    poem_id = serializers.UUIDField(required=False)
    catalog_song_id = serializers.UUIDField(required=False)
