from rest_framework import viewsets

from .models import Equipo, Jugador, Partido
from .serializers import EquipoSerializer, JugadorSerializer, PartidoSerializer


class EquipoViewSet(viewsets.ModelViewSet):
    queryset = Equipo.objects.select_related("creado_por")
    serializer_class = EquipoSerializer


class JugadorViewSet(viewsets.ModelViewSet):
    queryset = Jugador.objects.select_related("equipo", "creado_por")
    serializer_class = JugadorSerializer
    filterset_fields = ["equipo", "posicion"]
    search_fields = ["nombre"]
    ordering_fields = ["numero", "nombre"]
    ordering = ["numero"]


class PartidoViewSet(viewsets.ModelViewSet):
    queryset = Partido.objects.select_related("local", "visitante", "creado_por")
    serializer_class = PartidoSerializer
    filterset_fields = {
        "estado": ["exact"],
        "local": ["exact"],
        "visitante": ["exact"],
        "fecha": ["date__gte", "date__lte"],
    }
    ordering_fields = ["fecha"]
    ordering = ["fecha"]