from rest_framework import viewsets

from .models import Equipo, Jugador, Partido
from .serializers import EquipoSerializer, JugadorSerializer, PartidoSerializer


class EquipoViewSet(viewsets.ModelViewSet):
    queryset = Equipo.objects.select_related("creado_por")
    serializer_class = EquipoSerializer


class JugadorViewSet(viewsets.ModelViewSet):
    queryset = Jugador.objects.select_related("equipo", "creado_por")
    serializer_class = JugadorSerializer


class PartidoViewSet(viewsets.ModelViewSet):
    queryset = Partido.objects.select_related("local", "visitante", "creado_por")
    serializer_class = PartidoSerializer