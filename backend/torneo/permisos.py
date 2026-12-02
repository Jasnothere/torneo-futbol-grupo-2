from rest_framework.permissions import SAFE_METHODS, BasePermission


class EsCreadorOSoloLectura(BasePermission):
    message = "Solo quien creó este registro puede modificarlo."

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:  # GET, HEAD, OPTIONS
            return True
        return obj.creado_por_id == request.user.id