from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsAdminOrGroupMemberOrReadOnly
from .models import ResearchGroup, ResearchGroupMember
from .serializers import (
    ResearchGroupDetailSerializer,
    ResearchGroupListSerializer,
    ResearchGroupMemberSerializer,
)

User = get_user_model()


class ResearchGroupViewSet(viewsets.ModelViewSet):
    """Araştırma gruplarını listeleme, detay görüntüleme ve yönetme API'si."""

    lookup_field = "slug"
    permission_classes = [IsAdminOrGroupMemberOrReadOnly]

    def get_queryset(self):
        queryset = ResearchGroup.objects.filter(is_active=True)
        q = self.request.query_params.get("q", "").strip()
        department = self.request.query_params.get("department", "").strip()
        mine = self.request.query_params.get("mine", "").lower()

        if q:
            queryset = queryset.filter(
                Q(name__icontains=q)
                | Q(short_code__icontains=q)
                | Q(description__icontains=q)
                | Q(research_topics__icontains=q)
                | Q(department__icontains=q)
            )
        if department:
            queryset = queryset.filter(department__icontains=department)
        if mine in ("1", "true") and self.request.user.is_authenticated:
            queryset = queryset.filter(memberships__researcher=self.request.user)

        return queryset.distinct().order_by("name")

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ResearchGroupDetailSerializer
        return ResearchGroupListSerializer

    def perform_create(self, serializer):
        group = serializer.save()
        if self.request.user.is_authenticated:
            ResearchGroupMember.objects.get_or_create(
                group=group,
                researcher=self.request.user,
                defaults={"role": ResearchGroupMember.MemberRole.LEADER},
            )

    @action(
        detail=True,
        methods=["post", "delete"],
        permission_classes=[permissions.IsAuthenticated],
        url_path="members",
    )
    def manage_members(self, request, slug=None):
        """Gruba üye ekler veya gruptan üye çıkarır."""
        group = self.get_object()
        is_admin = request.user.is_staff or getattr(request.user, "role", "") == "admin"
        is_leader = group.memberships.filter(
            researcher=request.user,
            role__in=[
                ResearchGroupMember.MemberRole.LEADER,
                ResearchGroupMember.MemberRole.CO_LEADER,
            ],
        ).exists()

        if not (is_admin or is_leader):
            return Response(
                {"detail": "Üye yönetimi için grup lideri veya yönetici yetkisi gerekir."},
                status=status.HTTP_403_FORBIDDEN,
            )

        researcher_id = request.data.get("researcher_id")
        if not researcher_id:
            return Response(
                {"detail": "researcher_id alanı zorunludur."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if request.method == "DELETE":
            deleted, _ = ResearchGroupMember.objects.filter(
                group=group, researcher_id=researcher_id
            ).delete()
            if not deleted:
                return Response(
                    {"detail": "Belirtilen araştırmacı bu grubun üyesi değil."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            return Response(status=status.HTTP_204_NO_CONTENT)

        try:
            researcher = User.objects.get(pk=researcher_id)
        except User.DoesNotExist:
            return Response(
                {"detail": "Araştırmacı bulunamadı."},
                status=status.HTTP_404_NOT_FOUND,
            )

        role = request.data.get("role", ResearchGroupMember.MemberRole.RESEARCHER)
        member, created = ResearchGroupMember.objects.update_or_create(
            group=group,
            researcher=researcher,
            defaults={"role": role},
        )
        return Response(
            ResearchGroupMemberSerializer(member).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )
