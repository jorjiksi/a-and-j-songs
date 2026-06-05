import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


def _short_uuid():
    return uuid.uuid4().hex[:8]


class UserManager(BaseUserManager):
    def create_user(self, email, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        user = self.create_user(email, **extra_fields)
        if password:
            user.set_password(password)
            user.save(using=self._db)
        return user


class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, verbose_name="Email")
    name = models.CharField(max_length=255, verbose_name="Name")
    avatar_url = models.URLField(blank=True, null=True, verbose_name="Avatar URL")
    referral_code = models.CharField(max_length=8, unique=True, default=_short_uuid, verbose_name="Referral Code")
    google_id = models.CharField(max_length=255, unique=True, null=True, blank=True, verbose_name="Google ID")
    is_active = models.BooleanField(default=True, verbose_name="Active")
    is_staff = models.BooleanField(default=False, verbose_name="Staff")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        verbose_name = "User"
        verbose_name_plural = "Users"

    def __str__(self):
        return self.email


class Subscription(models.Model):
    PLAN_CHOICES = [("monthly", "Monthly")]
    STATUS_CHOICES = [
        ("active", "Active"),
        ("cancelled", "Cancelled"),
        ("expired", "Expired"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="subscription", verbose_name="User")
    plan = models.CharField(max_length=50, choices=PLAN_CHOICES, default="monthly", verbose_name="Plan")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active", verbose_name="Status")
    discount_pct = models.PositiveIntegerField(default=0, verbose_name="Discount %")
    started_at = models.DateTimeField(verbose_name="Started At")
    expires_at = models.DateTimeField(verbose_name="Expires At")

    class Meta:
        verbose_name = "Subscription"
        verbose_name_plural = "Subscriptions"

    def __str__(self):
        return f"{self.user.email} — {self.plan}"


class Referral(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    referrer = models.ForeignKey(User, on_delete=models.CASCADE, related_name="referrals_sent", verbose_name="Referrer")
    referred = models.ForeignKey(User, on_delete=models.CASCADE, related_name="referral_received", verbose_name="Referred")
    bonus_applied = models.BooleanField(default=False, verbose_name="Bonus Applied")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    class Meta:
        unique_together = ("referrer", "referred")
        verbose_name = "Referral"
        verbose_name_plural = "Referrals"

    def __str__(self):
        return f"{self.referrer.email} → {self.referred.email}"
