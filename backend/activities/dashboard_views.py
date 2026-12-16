from django.conf import settings
from django.contrib.auth import get_user_model
from django.db.models import Count, Q, Sum
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsDepartmentAdmin
from accounts.serializers import ResearcherListSerializer
from groups.models import ResearchGroup
from groups.serializers import ResearchGroupListSerializer
from .models import (
    Award,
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

User = get_user_model()


class HealthCheckView(APIView):
    """Uygulama ve sunucu izleme için hafif sağlık kontrolü uç noktası (DB sorgusu atmaz)."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response(
            {
                "status": "ok",
                "service": "bu-akademik-api",
                "version": settings.APP_VERSION,
            }
        )


class DashboardSummaryView(APIView):
    """Giriş yapan akademisyenin kişisel kontrol paneli özet verileri."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        counts = {
            "publications": Publication.objects.filter(owner=user).count(),
            "projects": Project.objects.filter(owner=user).count(),
            "theses": Thesis.objects.filter(owner=user).count(),
            "patents": Patent.objects.filter(owner=user).count(),
            "awards": Award.objects.filter(owner=user).count(),
            "courses": Course.objects.filter(owner=user).count(),
            "events": ScientificEvent.objects.filter(owner=user).count(),
            "memberships": Membership.objects.filter(owner=user).count(),
            "research_groups": ResearchGroup.objects.filter(memberships__researcher=user).distinct().count(),
        }
        total_citations = (
            Publication.objects.filter(owner=user).aggregate(total=Sum("citation_count"))["total"] or 0
        )
        yearly_publications = list(
            Publication.objects.filter(owner=user)
            .values("year")
            .annotate(count=Count("id"))
            .order_by("year")
        )

        recent_publications = PublicationSerializer(
            Publication.objects.filter(owner=user)[:5], many=True
        ).data
        recent_projects = ProjectSerializer(
            Project.objects.filter(owner=user)[:5], many=True
        ).data

        return Response(
            {
                "counts": counts,
                "total_activities": sum(
                    counts[k]
                    for k in [
                        "publications",
                        "projects",
                        "theses",
                        "patents",
                        "awards",
                        "courses",
                        "events",
                        "memberships",
                    ]
                ),
                "total_citations": total_citations,
                "yearly_publications": yearly_publications,
                "recent_publications": recent_publications,
                "recent_projects": recent_projects,
            }
        )


class PublicOverviewView(APIView):
    """Ana sayfa vitrini için kurum geneli özet istatistikler ve öne çıkan kayıtlar."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        counts = {
            "researchers": User.objects.filter(is_active=True, profile__is_public=True).count(),
            "research_groups": ResearchGroup.objects.filter(is_active=True).count(),
            "publications": Publication.objects.filter(is_public=True).count(),
            "projects": Project.objects.filter(is_public=True).count(),
            "theses": Thesis.objects.filter(is_public=True).count(),
            "patents": Patent.objects.filter(is_public=True).count(),
            "awards": Award.objects.filter(is_public=True).count(),
            "courses": Course.objects.filter(is_public=True).count(),
            "events": ScientificEvent.objects.filter(is_public=True).count(),
            "memberships": Membership.objects.filter(is_public=True).count(),
        }

        featured_researchers = ResearcherListSerializer(
            User.objects.select_related("profile")
            .filter(is_active=True, profile__is_public=True)
            .order_by("first_name", "last_name")[:6],
            many=True,
        ).data

        featured_groups = ResearchGroupListSerializer(
            ResearchGroup.objects.filter(is_active=True)[:4], many=True
        ).data

        recent_publications = PublicationSerializer(
            Publication.objects.select_related("owner", "owner__profile", "research_group")
            .filter(is_public=True)[:5],
            many=True,
        ).data

        recent_projects = ProjectSerializer(
            Project.objects.select_related("owner", "owner__profile", "research_group")
            .filter(is_public=True)[:4],
            many=True,
        ).data

        return Response(
            {
                "counts": counts,
                "featured_researchers": featured_researchers,
                "featured_groups": featured_groups,
                "recent_publications": recent_publications,
                "recent_projects": recent_projects,
            }
        )


class UnifiedSearchView(APIView):
    """Araştırmacılar, araştırma grupları ve 8 faaliyet kategorisinde birleşik arama."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        q = request.query_params.get("q", "").strip()
        category = request.query_params.get("category", "all").strip()
        year = request.query_params.get("year", "").strip()

        results = {}

        def include(cat):
            return category in ("", "all", cat)

        if include("researchers"):
            qs = User.objects.select_related("profile").filter(
                is_active=True, profile__is_public=True
            )
            if q:
                qs = qs.filter(
                    Q(first_name__icontains=q)
                    | Q(last_name__icontains=q)
                    | Q(profile__title__icontains=q)
                    | Q(profile__department__icontains=q)
                    | Q(profile__research_areas__icontains=q)
                ).distinct()
            results["researchers"] = ResearcherListSerializer(qs[:15], many=True).data

        if include("groups"):
            qs = ResearchGroup.objects.filter(is_active=True)
            if q:
                qs = qs.filter(
                    Q(name__icontains=q)
                    | Q(short_code__icontains=q)
                    | Q(description__icontains=q)
                    | Q(research_topics__icontains=q)
                ).distinct()
            results["groups"] = ResearchGroupListSerializer(qs[:15], many=True).data

        if include("publications"):
            qs = Publication.objects.select_related("owner", "owner__profile").filter(is_public=True)
            if q:
                qs = qs.filter(
                    Q(title__icontains=q)
                    | Q(authors__icontains=q)
                    | Q(venue__icontains=q)
                    | Q(index_type__icontains=q)
                )
            if year.isdigit():
                qs = qs.filter(year=int(year))
            results["publications"] = PublicationSerializer(qs[:15], many=True).data

        if include("projects"):
            qs = Project.objects.select_related("owner", "owner__profile").filter(is_public=True)
            if q:
                qs = qs.filter(
                    Q(title__icontains=q)
                    | Q(project_code__icontains=q)
                    | Q(funding_agency__icontains=q)
                    | Q(summary__icontains=q)
                )
            results["projects"] = ProjectSerializer(qs[:15], many=True).data

        if include("theses"):
            qs = Thesis.objects.select_related("owner", "owner__profile").filter(is_public=True)
            if q:
                qs = qs.filter(Q(title__icontains=q) | Q(student_name__icontains=q) | Q(institute__icontains=q))
            if year.isdigit():
                qs = qs.filter(year=int(year))
            results["theses"] = ThesisSerializer(qs[:15], many=True).data

        if include("patents"):
            qs = Patent.objects.select_related("owner", "owner__profile").filter(is_public=True)
            if q:
                qs = qs.filter(Q(title__icontains=q) | Q(application_number__icontains=q) | Q(summary__icontains=q))
            results["patents"] = PatentSerializer(qs[:15], many=True).data

        if include("awards"):
            qs = Award.objects.select_related("owner", "owner__profile").filter(is_public=True)
            if q:
                qs = qs.filter(Q(title__icontains=q) | Q(institution__icontains=q) | Q(category__icontains=q))
            if year.isdigit():
                qs = qs.filter(year=int(year))
            results["awards"] = AwardSerializer(qs[:15], many=True).data

        if include("courses"):
            qs = Course.objects.select_related("owner", "owner__profile").filter(is_public=True)
            if q:
                qs = qs.filter(Q(code__icontains=q) | Q(title__icontains=q) | Q(syllabus_summary__icontains=q))
            if year.isdigit():
                qs = qs.filter(academic_year=int(year))
            results["courses"] = CourseSerializer(qs[:15], many=True).data

        if include("events"):
            qs = ScientificEvent.objects.select_related("owner", "owner__profile").filter(is_public=True)
            if q:
                qs = qs.filter(Q(title__icontains=q) | Q(location__icontains=q) | Q(role__icontains=q))
            results["events"] = ScientificEventSerializer(qs[:15], many=True).data

        if include("memberships"):
            qs = Membership.objects.select_related("owner", "owner__profile").filter(is_public=True)
            if q:
                qs = qs.filter(Q(organization__icontains=q) | Q(role__icontains=q))
            results["memberships"] = MembershipSerializer(qs[:15], many=True).data

        return Response({"query": q, "category": category, "results": results})


class AdminVerificationQueueView(APIView):
    """Bölüm yöneticisi için tüm 8 kategorideki kayıtların doğrulama kuyruğu."""

    permission_classes = [IsDepartmentAdmin]

    CATEGORY_SPECS = [
        ("publications", "Yayınlar", Publication, PublicationSerializer),
        ("projects", "Projeler", Project, ProjectSerializer),
        ("theses", "Tezler", Thesis, ThesisSerializer),
        ("patents", "Patentler", Patent, PatentSerializer),
        ("awards", "Ödüller", Award, AwardSerializer),
        ("courses", "Dersler", Course, CourseSerializer),
        ("events", "Etkinlikler", ScientificEvent, ScientificEventSerializer),
        ("memberships", "Üyelikler", Membership, MembershipSerializer),
    ]

    def get(self, request):
        status_filter = request.query_params.get("status", "").strip()
        category_filter = request.query_params.get("category", "all").strip()
        q = request.query_params.get("q", "").strip().lower()

        items = []
        for cat_key, cat_label, model_cls, ser_cls in self.CATEGORY_SPECS:
            if category_filter not in ("", "all", cat_key):
                continue
            qs = model_cls.objects.select_related("owner", "owner__profile").all()
            if status_filter:
                qs = qs.filter(verification_status=status_filter)
            for serialized in ser_cls(qs[:50], many=True).data:
                title_text = serialized.get("title") or serialized.get("organization") or ""
                owner_text = serialized.get("owner_name") or ""
                if q and q not in title_text.lower() and q not in owner_text.lower():
                    continue
                items.append(
                    {
                        "category": cat_key,
                        "category_label": cat_label,
                        **serialized,
                    }
                )

        items.sort(key=lambda x: x.get("updated_at") or "", reverse=True)
        return Response({"count": len(items), "results": items})
