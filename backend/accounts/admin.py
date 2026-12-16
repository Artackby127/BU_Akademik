from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import AcademicProfile, User


class AcademicProfileInline(admin.StackedInline):
    model = AcademicProfile
    can_delete = False


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    inlines = [AcademicProfileInline]
    list_display = ["username", "email", "first_name", "last_name", "role", "is_staff"]
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Akademik Rol", {"fields": ("role",)}),
    )
