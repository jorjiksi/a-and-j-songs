from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from .models import CatalogSong
from .serializers import CatalogSongSerializer


@api_view(["GET"])
@permission_classes([AllowAny])
def catalog_list(request):
    songs = CatalogSong.objects.filter(is_active=True).order_by("-created_at")
    return Response(CatalogSongSerializer(songs, many=True).data)


@api_view(["GET"])
@permission_classes([AllowAny])
def catalog_detail(request, pk):
    try:
        song = CatalogSong.objects.get(pk=pk, is_active=True)
    except CatalogSong.DoesNotExist:
        return Response({"detail": "Not found"}, status=404)
    return Response(CatalogSongSerializer(song).data)
