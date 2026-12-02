from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import EquipoViewSet, JugadorViewSet, PartidoViewSet, YoView

router = DefaultRouter()
router.register("equipos", EquipoViewSet)
router.register("jugadores", JugadorViewSet)
router.register("partidos", PartidoViewSet)

urlpatterns = [
    path("yo/", YoView.as_view(), name="yo"),
] + router.urls