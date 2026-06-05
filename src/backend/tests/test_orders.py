import pytest
from django.test import Client
from apps.users.models import User
from apps.users.tokens import create_access_token
from apps.catalog.models import CatalogSong
from apps.orders.models import Order, Purchase
from apps.poems.models import Poem


@pytest.fixture
def user(db):
    return User.objects.create_user(email="buyer@example.com", name="Buyer")


@pytest.fixture
def auth_client(user):
    client = Client()
    client.cookies["access_token"] = create_access_token(user)
    return client, user


# ── Catalog ───────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_catalog_list_public():
    CatalogSong.objects.create(title="Song A", mp3_url="https://x.com/a.mp3", price_usd="1.00")
    CatalogSong.objects.create(title="Song B", mp3_url="https://x.com/b.mp3", price_usd="1.00", is_active=False)
    response = Client().get("/api/catalog/")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 1
    assert data[0]["title"] == "Song A"


# ── Orders ────────────────────────────────────────────────────────────────────

@pytest.mark.django_db
def test_create_order(auth_client):
    client, user = auth_client
    response = client.post(
        "/api/orders/create/",
        data='{"tariff": 1}',
        content_type="application/json",
    )
    assert response.status_code == 201
    data = response.json()
    assert data["tariff"] == 1
    assert data["status"] == "pending"


@pytest.mark.django_db
def test_order_list_returns_only_own(auth_client, user):
    client, user = auth_client
    other = User.objects.create_user(email="other@x.com", name="Other")
    Order.objects.create(user=user, tariff=1)
    Order.objects.create(user=other, tariff=2)

    response = client.get("/api/orders/")
    assert response.status_code == 200
    assert len(response.json()) == 1


@pytest.mark.django_db
def test_pay_order(auth_client):
    client, user = auth_client
    order = Order.objects.create(user=user, tariff=0)
    response = client.post(f"/api/orders/{order.id}/pay/")
    assert response.status_code == 200
    order.refresh_from_db()
    assert order.status == "paid"
    assert Purchase.objects.filter(order=order).exists()


@pytest.mark.django_db
def test_pay_already_paid_order(auth_client):
    client, user = auth_client
    order = Order.objects.create(user=user, tariff=0, status="paid")
    response = client.post(f"/api/orders/{order.id}/pay/")
    assert response.status_code == 400


@pytest.mark.django_db
def test_order_requires_auth():
    response = Client().get("/api/orders/")
    assert response.status_code == 403
