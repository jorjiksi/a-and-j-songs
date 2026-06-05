import uuid
from django.db import models
from apps.users.models import User
from apps.poems.models import Poem


class Order(models.Model):
    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("paid", "Paid"),
        ("cancelled", "Cancelled"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="orders", verbose_name="User")
    tariff = models.PositiveSmallIntegerField(verbose_name="Tariff")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending", verbose_name="Status")
    poem = models.ForeignKey(Poem, on_delete=models.SET_NULL, null=True, blank=True, related_name="orders", verbose_name="Poem")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    class Meta:
        verbose_name = "Order"
        verbose_name_plural = "Orders"

    def __str__(self):
        return f"Order#{self.id} tariff={self.tariff} [{self.status}]"


class Purchase(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="purchase", verbose_name="Order")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="purchases", verbose_name="User")
    amount_usd = models.DecimalField(max_digits=8, decimal_places=2, verbose_name="Amount (USD)")
    discount_pct = models.PositiveIntegerField(default=0, verbose_name="Discount %")
    paid_at = models.DateTimeField(verbose_name="Paid At")

    class Meta:
        verbose_name = "Purchase"
        verbose_name_plural = "Purchases"

    def __str__(self):
        return f"Purchase ${self.amount_usd} by {self.user.email}"
