from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsDepartmentAdmin, IsOwnerOrAdminOrReadOnly
from .models import (
    Award,
    BaseActivity,
    Course,
    Membership,
    Patent,
    Project,
    Publication,
    ScientificEvent,
    Thesis,
)
from .serializers import (
    AwardSerializer,
    CourseSerializer,
    MembershipSerializer,
    PatentSerializer,
    ProjectSerializer,
    PublicationSerializer,
    ScientificEventSerializer,
    ThesisSerializer,
)


class BaseActivityViewSet(viewsets.ModelViewSet):
    """
    8 akademik faaliyet kategorisinin ortak CRUD, sahiplik kontrolü,
    arama ve filtreleme davranışını yöneten temel ViewSet.
    """

    permission_classes = [IsOwnerOrAdminOrReadOnly]

    def get_queryset(self):
        queryset = self.queryset.select_related("owner", "owner__profile")
        user = self.request.user
        mine = self.request.query_params.get("mine", "").lower()

        if mine in ("1", "true") and user.is_authenticated:
            queryset = queryset.filter(owner=user)
        elif not user.is_authenticated:
            queryset = queryset.filter(is_public=True)
        elif not (user.is_staff or getattr(user, "role", "") == "admin"):
            queryset = queryset.filter(Q(is_public=True) | Q(owner=user))

        owner_id = self.request.query_params.get("owner")
        if owner_id:
            queryset = queryset.filter(owner_id=owner_id)

        return queryset

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    @action(detail=True, methods=["post"], permission_classes=[IsDepartmentAdmin], url_path="verify")
    def verify_record(self, request, pk=None):
        """Bölüm yöneticisinin kaydı doğrulaması veya düzeltme notu düşmesi."""
        obj = self.get_object()
        new_status = request.data.get("verification_status", BaseActivity.VerificationStatus.VERIFIED)
        if new_status not in BaseActivity.VerificationStatus.values:
            return Response(
                {"detail": "Geçersiz doğrulama durumu."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        obj.verification_status = new_status
        obj.verification_note = request.data.get("verification_note", "")
        obj.save(update_fields=["verification_status", "verification_note", "updated_at"])
        return Response(self.get_serializer(obj).data)


class PublicationViewSet(BaseActivityViewSet):
    queryset = Publication.objects.select_related("research_group").all()
    serializer_class = PublicationSerializer
    filterset_fields = ["publication_type", "year", "index_type", "research_group", "verification_status"]
    search_fields = ["title", "authors", "venue", "doi", "abstract", "owner__first_name", "owner__last_name"]
    ordering_fields = ["year", "citation_count", "created_at"]


class ProjectViewSet(BaseActivityViewSet):
    queryset = Project.objects.select_related("research_group").all()
    serializer_class = ProjectSerializer
    filterset_fields = ["status", "funding_agency", "role", "research_group", "verification_status"]
    search_fields = ["title", "project_code", "funding_agency", "summary", "owner__first_name", "owner__last_name"]
    ordering_fields = ["start_date", "created_at"]


class ThesisViewSet(BaseActivityViewSet):
    queryset = Thesis.objects.all()
    serializer_class = ThesisSerializer
    filterset_fields = ["level", "status", "year", "verification_status"]
    search_fields = ["title", "student_name", "institute", "summary", "owner__first_name", "owner__last_name"]
    ordering_fields = ["year", "created_at"]


class PatentViewSet(BaseActivityViewSet):
    queryset = Patent.objects.all()
    serializer_class = PatentSerializer
    filterset_fields = ["patent_type", "status", "verification_status"]
    search_fields = ["title", "application_number", "summary", "owner__first_name", "owner__last_name"]
    ordering_fields = ["application_date", "created_at"]


class AwardViewSet(BaseActivityViewSet):
    queryset = Award.objects.all()
    serializer_class = AwardSerializer
    filterset_fields = ["year", "category", "verification_status"]
    search_fields = ["title", "institution", "category", "description", "owner__first_name", "owner__last_name"]
    ordering_fields = ["year", "created_at"]


class CourseViewSet(BaseActivityViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    filterset_fields = ["level", "semester", "academic_year", "verification_status"]
    search_fields = ["code", "title", "syllabus_summary", "owner__first_name", "owner__last_name"]
    ordering_fields = ["academic_year", "code"]


class ScientificEventViewSet(BaseActivityViewSet):
    queryset = ScientificEvent.objects.all()
    serializer_class = ScientificEventSerializer
    filterset_fields = ["event_type", "role", "verification_status"]
    search_fields = ["title", "location", "description", "owner__first_name", "owner__last_name"]
    ordering_fields = ["event_date", "created_at"]


class MembershipViewSet(BaseActivityViewSet):
    queryset = Membership.objects.all()
    serializer_class = MembershipSerializer
    filterset_fields = ["is_current", "start_year", "verification_status"]
    search_fields = ["organization", "role", "description", "owner__first_name", "owner__last_name"]
    ordering_fields = ["start_year", "created_at"]
