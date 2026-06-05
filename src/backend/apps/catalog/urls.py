from django.urls import path
from . import views

urlpatterns = [
    path("catalog/", views.catalog_list),
    path("catalog/<uuid:pk>/", views.catalog_detail),
]
