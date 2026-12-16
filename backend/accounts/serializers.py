from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import AcademicProfile

User = get_user_model()


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Onay bekleyen (pasif) kullanıcılar için açıklayıcı Türkçe uyarı döndürür."""

    def validate(self, attrs):
        username = attrs.get(self.username_field, "")
        password = attrs.get("password", "")
        candidate = User.objects.filter(**{self.username_field: username}).first()
        if candidate and not candidate.is_active and candidate.check_password(password):
            raise serializers.ValidationError(
                {"detail": "Hesabınız henüz yönetici tarafından onaylanmamıştır."}
            )
        return super().validate(attrs)


class AcademicProfileSerializer(serializers.ModelSerializer):
    """Akademik profil alanları serileştiricisi."""

    research_areas_list = serializers.SerializerMethodField()

    class Meta:
        model = AcademicProfile
        fields = [
            "id",
            "title",
            "department",
            "faculty",
            "research_areas",
            "research_areas_list",
            "bio",
            "office_location",
            "phone",
            "orcid_id",
            "scholar_url",
            "yoksis_url",
            "website_url",
            "avatar_url",
            "is_public",
            "updated_at",
        ]
        read_only_fields = ["id", "updated_at", "research_areas_list"]

    def get_research_areas_list(self, obj):
        if not obj.research_areas:
            return []
        return [item.strip() for item in obj.research_areas.split(",") if item.strip()]


class UserMeSerializer(serializers.ModelSerializer):
    """Oturum açmış akademisyenin hesap ve profil bilgileri."""

    profile = AcademicProfileSerializer()
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "is_staff",
            "profile",
        ]
        read_only_fields = ["id", "username", "role", "is_staff", "full_name"]

    def get_full_name(self, obj):
        return obj.full_name_display

    def update(self, instance, validated_data):
        profile_data = validated_data.pop("profile", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if profile_data is not None:
            profile, _ = AcademicProfile.objects.get_or_create(user=instance)
            for attr, value in profile_data.items():
                setattr(profile, attr, value)
            profile.save()
        return instance


class RegisterSerializer(serializers.ModelSerializer):
    """Yeni akademisyen kayıt serileştiricisi (varsayılan olarak yönetici onayı bekler)."""

    password = serializers.CharField(write_only=True, min_length=8)
    title = serializers.CharField(write_only=True, required=False, default="Dr. Öğr. Üyesi")
    department = serializers.CharField(write_only=True, required=False, default="Yazılım Mühendisliği")
    research_areas = serializers.CharField(write_only=True, required=False, allow_blank=True, default="")

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "title",
            "department",
            "research_areas",
        ]

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        title = validated_data.pop("title", "Dr. Öğr. Üyesi")
        department = validated_data.pop("department", "Yazılım Mühendisliği")
        research_areas = validated_data.pop("research_areas", "")
        password = validated_data.pop("password")

        require_approval = getattr(settings, "REQUIRE_ADMIN_APPROVAL_ON_REGISTER", True)
        user = User(
            **validated_data,
            role=User.Role.ACADEMIC,
            is_active=not require_approval,
        )
        user.set_password(password)
        user.save()

        profile, _ = AcademicProfile.objects.get_or_create(user=user)
        profile.title = title
        profile.department = department
        profile.research_areas = research_areas
        profile.is_public = not require_approval
        profile.save()
        return user


class ChangePasswordSerializer(serializers.Serializer):
    """Şifre değiştirme doğrulayıcısı."""

    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=6)

    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Mevcut şifre hatalı.")
        return value

    def validate_new_password(self, value):
        validate_password(value, self.context["request"].user)
        return value


class ResearcherListSerializer(serializers.ModelSerializer):
    """Herkese açık araştırmacı dizini için özet serileştirici."""

    profile = AcademicProfileSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()
    stats = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "profile",
            "stats",
        ]

    def get_full_name(self, obj):
        return obj.full_name_display

    def get_stats(self, obj):
        return {
            "publications": obj.publications.filter(is_public=True).count(),
            "projects": obj.projects.filter(is_public=True).count(),
            "theses": obj.theses.filter(is_public=True).count(),
            "patents": obj.patents.filter(is_public=True).count(),
            "awards": obj.awards.filter(is_public=True).count(),
            "courses": obj.courses.filter(is_public=True).count(),
            "events": obj.events.filter(is_public=True).count(),
            "memberships": obj.memberships.filter(is_public=True).count(),
        }


class ResearcherDetailSerializer(ResearcherListSerializer):
    """Araştırmacı profil detay sayfası için tüm 8 faaliyet kategorisini ve grupları içerir."""

    activities = serializers.SerializerMethodField()
    research_groups = serializers.SerializerMethodField()

    class Meta(ResearcherListSerializer.Meta):
        fields = ResearcherListSerializer.Meta.fields + ["activities", "research_groups"]

    def get_activities(self, obj):
        from activities.serializers import (
            AwardSerializer,
            CourseSerializer,
            MembershipSerializer,
            PatentSerializer,
            ProjectSerializer,
            PublicationSerializer,
            ScientificEventSerializer,
            ThesisSerializer,
        )

        return {
            "publications": PublicationSerializer(
                obj.publications.filter(is_public=True), many=True
            ).data,
            "projects": ProjectSerializer(
                obj.projects.filter(is_public=True), many=True
            ).data,
            "theses": ThesisSerializer(
                obj.theses.filter(is_public=True), many=True
            ).data,
            "patents": PatentSerializer(
                obj.patents.filter(is_public=True), many=True
            ).data,
            "awards": AwardSerializer(
                obj.awards.filter(is_public=True), many=True
            ).data,
            "courses": CourseSerializer(
                obj.courses.filter(is_public=True), many=True
            ).data,
            "events": ScientificEventSerializer(
                obj.events.filter(is_public=True), many=True
            ).data,
            "memberships": MembershipSerializer(
                obj.memberships.filter(is_public=True), many=True
            ).data,
        }

    def get_research_groups(self, obj):
        return [
            {
                "id": gm.group.id,
                "name": gm.group.name,
                "slug": gm.group.slug,
                "short_code": gm.group.short_code,
                "role": gm.role,
            }
            for gm in obj.group_memberships.select_related("group").filter(group__is_active=True)
        ]


class AdminUserManageSerializer(serializers.ModelSerializer):
    """Bölüm yöneticisinin kullanıcı rolünü ve aktiflik durumunu yönetmesi için serileştirici."""

    profile = AcademicProfileSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "is_active",
            "is_staff",
            "profile",
        ]
        read_only_fields = ["id", "username", "email", "first_name", "last_name", "full_name", "profile"]

    def get_full_name(self, obj):
        return obj.full_name_display

    def update(self, instance, validated_data):
        role = validated_data.get("role", instance.role)
        instance.role = role
        instance.is_staff = validated_data.get("is_staff", role == User.Role.ADMIN)
        was_inactive = not instance.is_active
        if "is_active" in validated_data:
            instance.is_active = validated_data["is_active"]
        instance.save()
        if was_inactive and instance.is_active and hasattr(instance, "profile"):
            if not instance.profile.is_public and instance.role != User.Role.ADMIN:
                instance.profile.is_public = True
                instance.profile.save(update_fields=["is_public"])
        return instance
