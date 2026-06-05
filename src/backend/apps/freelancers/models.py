import uuid
from django.db import models
from apps.users.models import User
from apps.orders.models import Order


class FreelancerJob(models.Model):
    STATUS_CHOICES = [
        ("open", "Open"),
        ("in_progress", "In Progress"),
        ("submitted", "Submitted"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="freelancer_job", verbose_name="Order")
    poet = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="freelancer_jobs", verbose_name="Poet")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="open", verbose_name="Status")
    sla_deadline = models.DateTimeField(verbose_name="SLA Deadline")
    submitted_text = models.TextField(blank=True, null=True, verbose_name="Submitted Text")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    class Meta:
        verbose_name = "Freelancer Job"
        verbose_name_plural = "Freelancer Jobs"

    def __str__(self):
        return f"FreelancerJob#{self.id} [{self.status}]"
