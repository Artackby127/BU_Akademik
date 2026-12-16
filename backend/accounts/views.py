from django.conf import settings
from django.contrib.auth import get_user_model
from django.db.models import Q
from rest_framework import generics, mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import AcademicProfile
from .permissions import IsDepartmentAdmin
from .serializers import (
    AdminUserManageSerializer,
    ChangePasswordSerializer,
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    ResearcherDetailSerializer,
    ResearcherListSerializer,
    UserMeSerializer,
)

User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    """Onay bekleyen hesap kontrolü içeren JWT giriş uç noktası."""

    serializer_class = CustomTokenObtainPairSerializer


class RegisterView(generics.CreateAPIView):
    """Yeni akademisyen kaydı."""

    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        pending = not user.is_active
        msg = (
            "Kaydınız alındı. Bölüm yöneticisi onayının ardından hesabınızla giriş yapabilirsiniz."
            if pending
            else "Kaydınız başarıyla oluşturuldu."
        )
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "pending_approval": pending,
                "detail": msg,
            },
            status=status.HTTP_201_CREATED,
        )


class MeView(generics.RetrieveUpdateAPIView):
    """Oturum açmış akademisyenin kendi hesap ve profilini görüntüleme/güncelleme uç noktası."""

    serializer_class = UserMeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    """Oturum açmış akademisyenin şifre güncelleme uç noktası."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()
        return Response({"detail": "Şifreniz başarıyla güncellendi."}, status=status.HTTP_200_OK)


class ResearcherViewSet(viewsets.ReadOnlyModelViewSet):
    """Herkese açık araştırmacı dizini ve detay profili."""

    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = (
            User.objects.select_related("profile")
            .filter(is_active=True, profile__is_public=True)
            .distinct()
        )
        q = self.request.query_params.get("q", "").strip()
        title = self.request.query_params.get("title", "").strip()
        department = self.request.query_params.get("department", "").strip()
        area = self.request.query_params.get("area", "").strip()

        if q:
            queryset = queryset.filter(
                Q(first_name__icontains=q)
                | Q(last_name__icontains=q)
                | Q(username__icontains=q)
                | Q(profile__title__icontains=q)
                | Q(profile__department__icontains=q)
                | Q(profile__research_areas__icontains=q)
                | Q(publications__title__icontains=q)
                | Q(projects__title__icontains=q)
            ).distinct()
        if title:
            queryset = queryset.filter(profile__title__icontains=title)
        if department:
            queryset = queryset.filter(profile__department__icontains=department)
        if area:
            queryset = queryset.filter(profile__research_areas__icontains=area)

        return queryset.order_by("first_name", "last_name")

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ResearcherDetailSerializer
        return ResearcherListSerializer

    @action(detail=False, methods=["get"], url_path="filters")
    def filter_options(self, request):
        """Araştırmacı dizini filtreleri için dinamik bölüm ve unvan listesini döndürür."""
        profiles = AcademicProfile.objects.filter(user__is_active=True, is_public=True)
        departments = sorted(
            {d.strip() for d in profiles.values_list("department", flat=True) if d and d.strip()}
        )
        titles = sorted(
            {t.strip() for t in profiles.values_list("title", flat=True) if t and t.strip()}
        )
        return Response({"departments": departments, "titles": titles})


class AdminUserViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Bölüm yöneticisinin akademisyen hesaplarını listeleme ve rol/durum güncelleme uç noktası."""

    queryset = User.objects.select_related("profile").all().order_by("is_active", "first_name", "last_name")
    serializer_class = AdminUserManageSerializer
    permission_classes = [IsDepartmentAdmin]
