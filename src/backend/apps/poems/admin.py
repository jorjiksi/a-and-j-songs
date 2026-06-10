from django.contrib import admin
from .models import Template, Poem, Questionnaire


@admin.register(Template)
class TemplateAdmin(admin.ModelAdmin):
    list_display = ("title", "occasion", "usage_count", "is_active")
    list_filter = ("occasion", "is_active")
    ordering = ("-usage_count",)


admin.site.register(Poem)
admin.site.register(Questionnaire)