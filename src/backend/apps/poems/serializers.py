from rest_framework import serializers
from .models import Poem, Template, Questionnaire


class PoemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Poem
        fields = ["id", "source", "text", "word_count", "created_at"]
        read_only_fields = ["id", "source", "word_count", "created_at"]


class UploadPoemSerializer(serializers.Serializer):
    text = serializers.CharField(min_length=10, max_length=5000)


class TemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Template
        fields = ["id", "occasion", "title", "questions"]


class QuestionnaireSerializer(serializers.ModelSerializer):
    class Meta:
        model = Questionnaire
        fields = ["id", "template", "answers", "created_at"]
        read_only_fields = ["id", "created_at"]
