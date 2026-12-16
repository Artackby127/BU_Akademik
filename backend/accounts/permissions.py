from rest_framework import permissions


class IsOwnerOrAdminOrReadOnly(permissions.BasePermission):
    """
    Okuma işlemlerine herkese izin verir; yazma/silme işlemlerinde yalnızca
    kaydın sahibi olan akademisyen veya yönetici yetkilidir.
    """

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_staff or getattr(request.user, "role", "") == "admin":
            return True
        owner = getattr(obj, "owner", None) or getattr(obj, "user", None)
        return owner == request.user


class IsAdminOrGroupMemberOrReadOnly(permissions.BasePermission):
    """Araştırma grupları için okuma herkese açık, düzenleme yönetici veya grup üyelerine açıktır."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if request.user.is_staff or getattr(request.user, "role", "") == "admin":
            return True
        return obj.memberships.filter(researcher=request.user).exists()


class IsDepartmentAdmin(permissions.BasePermission):
    """Yalnızca bölüm yöneticisi veya sistem yöneticisi kullanıcılarına izin verir."""

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_staff or getattr(request.user, "role", "") == "admin")
        )
