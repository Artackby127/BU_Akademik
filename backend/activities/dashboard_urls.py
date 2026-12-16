from django.urls import path

from .dashboard_views import (
    AdminVerificationQueueView,
    DashboardSummaryView,
    HealthCheckView,
    PublicOverviewView,
    UnifiedSearchView,
)

urlpatterns = [
    path("health/", HealthCheckView.as_view(), name="health_check"),
    path("dashboard/summary/", DashboardSummaryView.as_view(), name="dashboard_summary"),
    path("public/overview/", PublicOverviewView.as_view(), name="public_overview"),
    path("search/", UnifiedSearchView.as_view(), name="unified_search"),
    path("admin/verifications/", AdminVerificationQueueView.as_view(), name="admin_verifications"),
]
