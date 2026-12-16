from django.contrib import admin

from .models import ResearchGroup, ResearchGroupMember


class ResearchGroupMemberInline(admin.TabularInline):
    model = ResearchGroupMember
    extra = 1


@admin.register(ResearchGroup)
class ResearchGroupAdmin(admin.ModelAdmin):
    list_display = ["short_code", "name", "department", "founded_year", "is_active"]
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ResearchGroupMemberInline]
