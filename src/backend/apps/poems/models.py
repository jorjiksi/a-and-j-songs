import uuid
from django.db import models
from apps.users.models import User


class Template(models.Model):
    OCCASION_CHOICES = [
        ("gift", "Gift"),
        ("apology", "Apology"),
        ("confession", "Confession"),
        ("other", "Other"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    occasion = models.CharField(max_length=50, choices=OCCASION_CHOICES, verbose_name="Occasion")
    title = models.CharField(max_length=255, verbose_name="Title")
    questions = models.JSONField(default=list, verbose_name="Questions")
    is_active = models.BooleanField(default=True, verbose_name="Active")
    usage_count = models.PositiveIntegerField(default=0, verbose_name="Usage Count")

    class Meta:
        verbose_name = "Template"
        verbose_name_plural = "Templates"

    def __str__(self):
        return f"{self.occasion}: {self.title}"


class Poem(models.Model):
    SOURCE_CHOICES = [
        ("user", "User"),
        ("ai", "AI"),
        ("freelancer", "Freelancer"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="poems", verbose_name="User")
    source = models.CharField(max_length=20, choices=SOURCE_CHOICES, verbose_name="Source")
    text = models.TextField(verbose_name="Text")
    word_count = models.PositiveIntegerField(verbose_name="Word Count")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    class Meta:
        verbose_name = "Poem"
        verbose_name_plural = "Poems"

    def __str__(self):
        return f"Poem#{self.id} by {self.user.email} [{self.source}]"


class Questionnaire(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="questionnaires", verbose_name="User")
    template = models.ForeignKey(Template, on_delete=models.PROTECT, verbose_name="Template")
    answers = models.JSONField(default=dict, verbose_name="Answers")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")

    class Meta:
        verbose_name = "Questionnaire"
        verbose_name_plural = "Questionnaires"

    def __str__(self):
        return f"Questionnaire#{self.id} by {self.user.email}"
