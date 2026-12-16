from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/researchers/", include("accounts.researcher_urls")),
    path("api/groups/", include("groups.urls")),
    path("api/activities/", include("activities.urls")),
    path("api/", include("activities.dashboard_urls")),
]
