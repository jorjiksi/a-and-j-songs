import pytest
from django.utils import timezone
from apps.users.models import User, Subscription, Referral
from apps.catalog.models import CatalogSong
from apps.poems.models import Template, Poem, Questionnaire
from apps.songs.models import Song, Rating
from apps.orders.models import Order, Purchase
from apps.jobs.models import Job
from apps.freelancers.models import FreelancerJob


@pytest.fixture
def user(db):
    return User.objects.create_user(email="test@example.com", name="Test User")


@pytest.fixture
def second_user(db):
    return User.objects.create_user(email="other@example.com", name="Other User")


# ── User ──────────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_user_created_with_referral_code(user):
    assert user.referral_code
    assert len(user.referral_code) == 8


@pytest.mark.django_db
def test_user_referral_codes_unique():
    u1 = User.objects.create_user(email="a@x.com", name="A")
    u2 = User.objects.create_user(email="b@x.com", name="B")
    assert u1.referral_code != u2.referral_code


@pytest.mark.django_db
def test_superuser_is_staff():
    admin = User.objects.create_superuser(email="admin@x.com", password="pass")
    assert admin.is_staff
    assert admin.is_superuser


# ── Subscription ──────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_subscription_created(user):
    sub = Subscription.objects.create(
        user=user,
        plan="monthly",
        status="active",
        discount_pct=10,
        started_at=timezone.now(),
        expires_at=timezone.now(),
    )
    assert sub.discount_pct == 10
    assert str(sub) == f"{user.email} — monthly"


# ── Referral ──────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_referral_created(user, second_user):
    ref = Referral.objects.create(referrer=user, referred=second_user)
    assert ref.bonus_applied is False


# ── CatalogSong ───────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_catalog_song_created():
    song = CatalogSong.objects.create(
        title="Test Song",
        mp3_url="https://example.com/song.mp3",
        price_usd="1.00",
    )
    assert song.is_active is True
    assert str(song) == "Test Song"


# ── Poem ──────────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_poem_created(user):
    poem = Poem.objects.create(user=user, source="user", text="Hello world", word_count=2)
    assert poem.source == "user"


# ── Song ──────────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_song_default_status(user):
    poem = Poem.objects.create(user=user, source="ai", text="...", word_count=1)
    song = Song.objects.create(poem=poem, variant_number=1)
    assert song.status == "pending"


@pytest.mark.django_db
def test_song_variant_unique_per_poem(user):
    from django.db import IntegrityError
    poem = Poem.objects.create(user=user, source="ai", text="...", word_count=1)
    Song.objects.create(poem=poem, variant_number=1)
    with pytest.raises(IntegrityError):
        Song.objects.create(poem=poem, variant_number=1)


# ── Rating ────────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_rating_unique_per_user_song(user):
    from django.db import IntegrityError
    poem = Poem.objects.create(user=user, source="ai", text="...", word_count=1)
    song = Song.objects.create(poem=poem, variant_number=1)
    Rating.objects.create(user=user, song=song, score=5)
    with pytest.raises(IntegrityError):
        Rating.objects.create(user=user, song=song, score=4)


# ── Order ─────────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_order_default_status(user):
    order = Order.objects.create(user=user, tariff=1)
    assert order.status == "pending"


# ── Job ───────────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_job_default_status():
    job = Job.objects.create(job_type="generate_song", payload={"song_id": "123"})
    assert job.status == "pending"
    assert job.retry_count == 0


# ── FreelancerJob ─────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_freelancer_job_default_status(user):
    order = Order.objects.create(user=user, tariff=3)
    fj = FreelancerJob.objects.create(order=order, sla_deadline=timezone.now())
    assert fj.status == "open"
    assert fj.poet is None
