from django.db.models import F
import logging
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from apps.jobs.models import Job
from apps.songs.models import Song
from apps.songs.storage import get_presigned_url
from apps.songs.tasks import generate_songs_task
from .models import Poem, Template, Questionnaire
from .serializers import UploadPoemSerializer, TemplateSerializer, QuestionnaireSerializer
from .tasks import generate_poem_task

logger = logging.getLogger(__name__)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def upload_poem(request):
    serializer = UploadPoemSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    text = serializer.validated_data["text"]
    word_count = len(text.split())

    poem = Poem.objects.create(
        user=request.user,
        source="user",
        text=text,
        word_count=word_count,
    )

    # Create order so songs appear in My orders
    from apps.orders.models import Order
    order = Order.objects.create(user=request.user, tariff=1, poem=poem, status="paid")

    for i in range(1, 3):
        Song.objects.create(poem=poem, variant_number=i, status="pending")

    job = Job.objects.create(
        job_type="generate_song",
        payload={"poem_id": str(poem.id), "lyrics": text},
    )
    generate_songs_task.delay(str(job.id))

    return Response({"poem_id": str(poem.id), "job_id": str(job.id)}, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([AllowAny])
def template_list(request):
    templates = Template.objects.filter(is_active=True).order_by("?")
    return Response(TemplateSerializer(templates, many=True).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def submit_questionnaire(request):
    serializer = QuestionnaireSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    template_id = serializer.validated_data["template"].id
    answers = serializer.validated_data["answers"]

    try:
        template = Template.objects.get(id=template_id, is_active=True)
    except Template.DoesNotExist:
        return Response({"detail": "Template not found"}, status=404)

    questionnaire = Questionnaire.objects.create(
        user=request.user,
        template=template,
        answers=answers,
    )
    Template.objects.filter(id=template_id).update(
        usage_count=F("usage_count") + 1
    )

    job = Job.objects.create(
        job_type="generate_poem",
        payload={
            "user_id": str(request.user.id),
            "occasion": template.occasion,
            "answers": answers,
            "questionnaire_id": str(questionnaire.id),
        },
    )
    generate_poem_task.delay(str(job.id))

    return Response(
        {"questionnaire_id": str(questionnaire.id), "job_id": str(job.id)},
        status=status.HTTP_201_CREATED,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def job_status(request, job_id):
    try:
        job = Job.objects.get(id=job_id)
    except Job.DoesNotExist:
        return Response({"detail": "Not found"}, status=404)

    # Build songs list if job is done and has poem_id
    songs = []
    poem_id = job.payload.get("poem_id")
    if poem_id:
        for song in Song.objects.filter(poem_id=poem_id).order_by("variant_number"):
            download_url = get_presigned_url(song.mp3_url) if song.mp3_url else None
            songs.append({
                "id": str(song.id),
                "variant_number": song.variant_number,
                "status": song.status,
                "download_url": download_url,
            })

    # For poem jobs include the poem text so frontend can show it for approval
    poem_text = None
    is_local_model = False
    if job.job_type == "generate_poem" and job.status == "done" and poem_id:
        try:
            from apps.poems.claude_client import LOCAL_MODEL_MARKER
            poem_obj = Poem.objects.get(id=poem_id)
            if poem_obj.text.startswith(LOCAL_MODEL_MARKER):
                is_local_model = True
                poem_text = poem_obj.text[len(LOCAL_MODEL_MARKER):].lstrip("\n")
            else:
                poem_text = poem_obj.text
        except Poem.DoesNotExist:
            pass

    return Response({
        "id": str(job.id),
        "type": job.job_type,
        "status": job.status,
        "payload": job.payload,
        "songs": songs,
        "poem_text": poem_text,
        "is_local_model": is_local_model,
    })



@api_view(["POST"])
@permission_classes([IsAuthenticated])
def approve_poem(request, poem_id):
    """User approves (optionally edits) poem text, triggers song generation."""
    try:
        poem = Poem.objects.get(id=poem_id, user=request.user)
    except Poem.DoesNotExist:
        return Response({"detail": "Not found"}, status=404)

    # Allow user to edit the text before approving
    new_text = request.data.get("text", "").strip()
    if new_text and new_text != poem.text:
        poem.text = new_text
        poem.word_count = len(new_text.split())
        poem.save(update_fields=["text", "word_count"])

    # Create order so songs appear in My orders
    from apps.orders.models import Order
    order, _ = Order.objects.get_or_create(
        user=request.user, poem=poem,
        defaults={"tariff": 2, "status": "paid"}
    )

    # Create pending songs
    from apps.songs.models import Song
    Song.objects.get_or_create(poem=poem, variant_number=1, defaults={"status": "pending"})
    Song.objects.get_or_create(poem=poem, variant_number=2, defaults={"status": "pending"})

    # Dispatch song generation
    song_job = Job.objects.create(
        job_type="generate_song",
        payload={"poem_id": str(poem.id), "lyrics": poem.text},
    )
    from apps.songs.tasks import generate_songs_task
    generate_songs_task.delay(str(song_job.id))

    return Response({
        "poem_id": str(poem.id),
        "job_id": str(song_job.id),
    }, status=status.HTTP_201_CREATED)
