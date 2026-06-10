import logging
from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from apps.poems.models import Poem
from .models import Order, Purchase
from .serializers import OrderSerializer, CreateOrderSerializer

logger = logging.getLogger(__name__)

TARIFF_PRICES = {0: "1.00", 1: "4.00", 2: "6.00"}

TARIFF_INFO = {
    0: {"name": "Catalog Song",  "price": "1.00", "duration": "Instant"},
    1: {"name": "My Lyrics",     "price": "4.00", "duration": "~15 min"},
    2: {"name": "AI Poet",       "price": "6.00", "duration": "~20 min"},
}


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def order_list(request):
    orders = Order.objects.filter(user=request.user).select_related("purchase", "poem").order_by("-created_at")
    return Response(OrderSerializer(orders, many=True).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_order(request):
    serializer = CreateOrderSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    tariff = serializer.validated_data["tariff"]
    poem_id = serializer.validated_data.get("poem_id")

    poem = None
    if poem_id:
        try:
            poem = Poem.objects.get(id=poem_id, user=request.user)
        except Poem.DoesNotExist:
            return Response({"detail": "Poem not found"}, status=404)

    order = Order.objects.create(
        user=request.user,
        tariff=tariff,
        poem=poem,
        status="pending",
    )
    return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def order_detail(request, order_id):
    try:
        order = Order.objects.get(id=order_id, user=request.user)
    except Order.DoesNotExist:
        return Response({"detail": "Not found"}, status=404)
    return Response(OrderSerializer(order).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def pay_order(request, order_id):
    """
    Development stub — marks order as paid immediately.
    In phase 3 this will be replaced by Lemon Squeezy webhook.
    """
    try:
        order = Order.objects.get(id=order_id, user=request.user)
    except Order.DoesNotExist:
        return Response({"detail": "Not found"}, status=404)

    if order.status != "pending":
        return Response({"detail": f"Order is already {order.status}"}, status=400)

    order.status = "paid"
    order.save(update_fields=["status"])

    amount = TARIFF_PRICES.get(order.tariff, "0.00")
    Purchase.objects.create(
        order=order,
        user=request.user,
        amount_usd=amount,
        discount_pct=0,
        paid_at=timezone.now(),
    )

    return Response(OrderSerializer(order).data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def tariff_info(request, tariff):
    """Return pricing info for a tariff — used on payment confirmation screen."""
    if tariff not in TARIFF_INFO:
        return Response({"detail": "Unknown tariff"}, status=400)
    return Response(TARIFF_INFO[tariff])
