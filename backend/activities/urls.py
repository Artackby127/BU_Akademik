from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AwardViewSet,
    CourseViewSet,
    MembershipViewSet,
    PatentViewSet,
    ProjectViewSet,
    PublicationViewSet,
    ScientificEventViewSet,
    ThesisViewSet,
)

router = DefaultRouter()
router.register(r"publications", PublicationViewSet, basename="publication")
router.register(r"projects", ProjectViewSet, basename="project")
router.register(r"theses", ThesisViewSet, basename="thesis")
router.register(r"patents", PatentViewSet, basename="patent")
router.register(r"awards", AwardViewSet, basename="award")
router.register(r"courses", CourseViewSet, basename="course")
router.register(r"events", ScientificEventViewSet, basename="event")
router.register(r"memberships", MembershipViewSet, basename="membership")

urlpatterns = [
    path("", include(router.urls)),
]
