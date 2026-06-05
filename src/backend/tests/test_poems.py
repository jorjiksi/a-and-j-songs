import pytest
from unittest.mock import patch, MagicMock
from django.test import Client
from apps.users.models import User
from apps.users.tokens import create_access_token
from apps.poems.models import Poem, Template
from apps.jobs.models import Job
from apps.songs.models import Song


@pytest.fixture
def user(db):
    return User.objects.create_user(email="poet@example.com", name="Poet")


@pytest.fixture
def auth_client(user):
    client = Client()
    client.cookies["access_token"] = create_access_token(user)
    return client, user


@pytest.fixture
def template(db):
    return Template.objects.create(
        occasion="gift",
        title="Birthday Gift",
        questions=[{"key": "recipient", "label": "Who is this for?"}],
    )


# ── Upload poem (tariff 1) ────────────────────────────────────────────────────

@pytest.mark.django_db
def test_upload_poem_creates_poem_and_job(auth_client):
    client, user = auth_client
    with patch("apps.songs.tasks.generate_songs_task.delay"):
        response = client.post(
            "/api/poems/upload/",
            data='{"text": "Roses are red, violets are blue, this is a test poem for you."}',
            content_type="application/json",
        )
    assert response.status_code == 201
    data = response.json()
    assert "poem_id" in data
    assert "job_id" in data
    assert Poem.objects.filter(id=data["poem_id"], source="user").exists()
    assert Job.objects.filter(id=data["job_id"], job_type="generate_song").exists()


@pytest.mark.django_db
def test_upload_poem_creates_pending_songs(auth_client):
    client, user = auth_client
    with patch("apps.songs.tasks.generate_songs_task.delay"):
        response = client.post(
            "/api/poems/upload/",
            data='{"text": "Roses are red, violets are blue, this is a test poem for you."}',
            content_type="application/json",
        )
    poem_id = response.json()["poem_id"]
    songs = Song.objects.filter(poem_id=poem_id)
    assert songs.count() == 2
    assert all(s.status == "pending" for s in songs)


@pytest.mark.django_db
def test_upload_poem_requires_auth():
    response = Client().post("/api/poems/upload/", data='{"text": "x" * 10}', content_type="application/json")
    assert response.status_code == 403


# ── Templates ─────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_template_list_public(template):
    response = Client().get("/api/templates/")
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["occasion"] == "gift"


# ── Questionnaire (tariff 2) ──────────────────────────────────────────────────

@pytest.mark.django_db
def test_submit_questionnaire_dispatches_poem_task(auth_client, template):
    client, user = auth_client
    with patch("apps.poems.tasks.generate_poem_task.delay") as mock_delay:
        response = client.post(
            "/api/questionnaires/",
            data=f'{{"template": "{template.id}", "answers": {{"recipient": "Anna"}}}}',
            content_type="application/json",
        )
    assert response.status_code == 201
    assert mock_delay.called
    assert Job.objects.filter(job_type="generate_poem").exists()


# ── Job status ────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_job_status(auth_client):
    client, user = auth_client
    import uuid
    job = Job.objects.create(job_type="generate_song", payload={"poem_id": str(uuid.uuid4())})
    response = client.get(f"/api/jobs/{job.id}/")
    assert response.status_code == 200
    assert response.json()["status"] == "pending"


# ── Celery task: generate_songs_task ─────────────────────────────────────────

@pytest.mark.django_db
def test_generate_songs_task_mock(user):
    poem = Poem.objects.create(user=user, source="user", text="Test lyrics", word_count=2)
    job = Job.objects.create(
        job_type="generate_song",
        payload={"poem_id": str(poem.id), "lyrics": "Test lyrics"},
    )

    from apps.songs.tasks import generate_songs_task
    generate_songs_task(str(job.id))  # call directly, not via delay

    job.refresh_from_db()
    assert job.status == "done"
    assert Song.objects.filter(poem=poem, status="done").count() == 2


# ── Celery task: generate_poem_task ──────────────────────────────────────────

@pytest.mark.django_db
def test_generate_poem_task_mock(user):
    job = Job.objects.create(
        job_type="generate_poem",
        payload={"user_id": str(user.id), "occasion": "gift", "answers": {"recipient": "Bob"}},
    )

    with patch("apps.songs.tasks.generate_songs_task.delay"):
        from apps.poems.tasks import generate_poem_task
        generate_poem_task(str(job.id))

    job.refresh_from_db()
    assert job.status == "done"
    assert Poem.objects.filter(user=user, source="ai").exists()
