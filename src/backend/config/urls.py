from django.contrib import admin
from django.urls import path, include

admin.site.site_header = "A&J songs Admin"
admin.site.site_title = "A&J songs"
admin.site.index_title = "Dashboard"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("apps.core.urls")),
    path("api/", include("apps.users.urls")),
    path("api/", include("apps.catalog.urls")),
    path("api/", include("apps.poems.urls")),
    path("api/", include("apps.orders.urls")),
]
