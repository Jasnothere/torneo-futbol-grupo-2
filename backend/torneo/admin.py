from django.contrib import admin

from .models import Equipo, Jugador, Partido


class CreadorAdminMixin:
    """Si el registro se crea desde el admin, creado_por es quien inició sesión."""

    def save_model(self, request, obj, form, change):
        if not obj.creado_por_id:
            obj.creado_por = request.user
        super().save_model(request, obj, form, change)


@admin.register(Equipo)
class EquipoAdmin(CreadorAdminMixin, admin.ModelAdmin):
    list_display = ["nombre", "ciudad", "creado_por"]
    search_fields = ["nombre", "ciudad"]


@admin.register(Jugador)
class JugadorAdmin(CreadorAdminMixin, admin.ModelAdmin):
    list_display = ["numero", "nombre", "posicion", "equipo", "creado_por"]
    list_filter = ["equipo", "posicion"]
    search_fields = ["nombre"]


@admin.register(Partido)
class PartidoAdmin(CreadorAdminMixin, admin.ModelAdmin):
    list_display = ["local", "visitante", "fecha", "estadio", "estado", "goles_local", "goles_visitante"]
    list_filter = ["estado"]