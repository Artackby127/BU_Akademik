from rest_framework import serializers

from .models import ResearchGroup, ResearchGroupMember


class ResearchGroupMemberSerializer(serializers.ModelSerializer):
    """Araştırma grubu üyesi özet bilgileri."""

    researcher_id = serializers.IntegerField(source="researcher.id", read_only=True)
    full_name = serializers.CharField(source="researcher.full_name_display", read_only=True)
    title = serializers.CharField(source="researcher.profile.title", read_only=True)
    department = serializers.CharField(source="researcher.profile.department", read_only=True)
    email = serializers.EmailField(source="researcher.email", read_only=True)

    class Meta:
        model = ResearchGroupMember
        fields = [
            "id",
            "researcher_id",
            "full_name",
            "title",
            "department",
            "email",
            "role",
            "joined_date",
        ]


class ResearchGroupListSerializer(serializers.ModelSerializer):
    """Araştırma grupları listesi serileştiricisi."""

    topics_list = serializers.SerializerMethodField()
    member_count = serializers.SerializerMethodField()
    publication_count = serializers.SerializerMethodField()
    project_count = serializers.SerializerMethodField()

    class Meta:
        model = ResearchGroup
        fields = [
            "id",
            "name",
            "slug",
            "short_code",
            "department",
            "description",
            "research_topics",
            "topics_list",
            "founded_year",
            "website_url",
            "contact_email",
            "is_active",
            "member_count",
            "publication_count",
            "project_count",
        ]
        read_only_fields = ["id", "slug"]

    def get_topics_list(self, obj):
        if not obj.research_topics:
            return []
        return [t.strip() for t in obj.research_topics.split(",") if t.strip()]

    def get_member_count(self, obj):
        return obj.memberships.count()

    def get_publication_count(self, obj):
        return obj.publications.filter(is_public=True).count()

    def get_project_count(self, obj):
        return obj.projects.filter(is_public=True).count()


class ResearchGroupDetailSerializer(ResearchGroupListSerializer):
    """Araştırma grubu tek sayfa vitrini: üyeler, ortak yayınlar ve ortak projeler."""

    members = ResearchGroupMemberSerializer(source="memberships", many=True, read_only=True)
    publications = serializers.SerializerMethodField()
    projects = serializers.SerializerMethodField()

    class Meta(ResearchGroupListSerializer.Meta):
        fields = ResearchGroupListSerializer.Meta.fields + [
            "members",
            "publications",
            "projects",
        ]

    def get_publications(self, obj):
        from activities.serializers import PublicationSerializer

        return PublicationSerializer(obj.publications.filter(is_public=True), many=True).data

    def get_projects(self, obj):
        from activities.serializers import ProjectSerializer

        return ProjectSerializer(obj.projects.filter(is_public=True), many=True).data
