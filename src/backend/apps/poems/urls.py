from django.urls import path
from . import views

urlpatterns = [
    path("poems/upload/", views.upload_poem),
    path("poems/<uuid:poem_id>/approve/", views.approve_poem),
    path("templates/", views.template_list),
    path("questionnaires/", views.submit_questionnaire),
    path("jobs/<uuid:job_id>/", views.job_status),
]
