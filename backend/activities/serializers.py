from rest_framework import serializers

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

COMMON_BASE_FIELDS = [
    "id",
    "owner",
    "owner_name",
    "owner_title",
]

COMMON_TAIL_FIELDS = [
    "reference_url",
    "verification_status",
    "verification_note",
    "is_public",
    "created_at",
    "updated_at",
]

COMMON_READ_ONLY_FIELDS = [
    "id",
    "owner",
    "owner_name",
    "owner_title",
    "verification_status",
    "verification_note",
    "created_at",
    "updated_at",
]


class OwnerInfoMixin(serializers.ModelSerializer):
    """Faaliyet kayıtlarına sahip akademisyen adını ve unvanını salt okunur olarak ekler."""

    owner_name = serializers.SerializerMethodField()
    owner_title = serializers.SerializerMethodField()

    def get_owner_name(self, obj):
        return obj.owner.full_name_display

    def get_owner_title(self, obj):
        profile = getattr(obj.owner, "profile", None)
        return profile.title if profile else ""


class PublicationSerializer(OwnerInfoMixin):
    research_group_name = serializers.CharField(source="research_group.name", read_only=True)
    research_group_slug = serializers.CharField(source="research_group.slug", read_only=True)

    class Meta:
        model = Publication
        fields = [
            *COMMON_BASE_FIELDS,
            "research_group",
            "research_group_name",
            "research_group_slug",
            "title",
            "publication_type",
            "authors",
            "venue",
            "year",
            "volume_issue_pages",
            "doi",
            "index_type",
            "citation_count",
            "url",
            "abstract",
            *COMMON_TAIL_FIELDS,
        ]
        read_only_fields = COMMON_READ_ONLY_FIELDS


class ProjectSerializer(OwnerInfoMixin):
    research_group_name = serializers.CharField(source="research_group.name", read_only=True)
    research_group_slug = serializers.CharField(source="research_group.slug", read_only=True)

    class Meta:
        model = Project
        fields = [
            *COMMON_BASE_FIELDS,
            "research_group",
            "research_group_name",
            "research_group_slug",
            "title",
            "project_code",
            "funding_agency",
            "role",
            "start_date",
            "end_date",
            "status",
            "budget",
            "summary",
            *COMMON_TAIL_FIELDS,
        ]
        read_only_fields = COMMON_READ_ONLY_FIELDS


class ThesisSerializer(OwnerInfoMixin):
    class Meta:
        model = Thesis
        fields = [
            *COMMON_BASE_FIELDS,
            "title",
            "student_name",
            "level",
            "institute",
            "year",
            "status",
            "summary",
            *COMMON_TAIL_FIELDS,
        ]
        read_only_fields = COMMON_READ_ONLY_FIELDS


class PatentSerializer(OwnerInfoMixin):
    class Meta:
        model = Patent
        fields = [
            *COMMON_BASE_FIELDS,
            "title",
            "application_number",
            "patent_type",
            "status",
            "application_date",
            "grant_date",
            "summary",
            *COMMON_TAIL_FIELDS,
        ]
        read_only_fields = COMMON_READ_ONLY_FIELDS


class AwardSerializer(OwnerInfoMixin):
    class Meta:
        model = Award
        fields = [
            *COMMON_BASE_FIELDS,
            "title",
            "institution",
            "year",
            "category",
            "description",
            *COMMON_TAIL_FIELDS,
        ]
        read_only_fields = COMMON_READ_ONLY_FIELDS


class CourseSerializer(OwnerInfoMixin):
    class Meta:
        model = Course
        fields = [
            *COMMON_BASE_FIELDS,
            "code",
            "title",
            "level",
            "semester",
            "academic_year",
            "ects",
            "syllabus_summary",
            *COMMON_TAIL_FIELDS,
        ]
        read_only_fields = COMMON_READ_ONLY_FIELDS


class ScientificEventSerializer(OwnerInfoMixin):
    class Meta:
        model = ScientificEvent
        fields = [
            *COMMON_BASE_FIELDS,
            "title",
            "event_type",
            "role",
            "location",
            "event_date",
            "description",
            *COMMON_TAIL_FIELDS,
        ]
        read_only_fields = COMMON_READ_ONLY_FIELDS


class MembershipSerializer(OwnerInfoMixin):
    class Meta:
        model = Membership
        fields = [
            *COMMON_BASE_FIELDS,
            "organization",
            "role",
            "start_year",
            "end_year",
            "is_current",
            "description",
            *COMMON_TAIL_FIELDS,
        ]
        read_only_fields = COMMON_READ_ONLY_FIELDS
