from django.db.models import Q
from rest_framework import generics, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Equipo, Jugador, Partido
from .serializers import (
    EquipoSerializer,
    JugadorSerializer,
    PartidoSerializer,
    ResultadoSerializer,
    YoSerializer,
)


class AsignaCreadorMixin:
    """Al crear, creado_por sale del usuario del token, nunca del cuerpo."""

    def perform_create(self, serializer):
        serializer.save(creado_por=self.request.user)


class YoView(generics.RetrieveAPIView):
    """GET /api/yo/: nombre y correo de quien hace la petición."""

    serializer_class = YoSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class EquipoViewSet(AsignaCreadorMixin, viewsets.ModelViewSet):
    queryset = Equipo.objects.select_related("creado_por")
    serializer_class = EquipoSerializer

    @action(detail=True, methods=["get"], serializer_class=PartidoSerializer)
    def partidos(self, request, pk=None):
        """GET /api/equipos/{id}/partidos/: partidos del equipo como local o visitante."""
        equipo = self.get_object()
        partidos = (
            Partido.objects.filter(Q(local=equipo) | Q(visitante=equipo))
            .select_related("local", "visitante", "creado_por")
            .order_by("fecha")
        )
        pagina = self.paginate_queryset(partidos)
        serializer = self.get_serializer(pagina, many=True)
        return self.get_paginated_response(serializer.data)


class JugadorViewSet(AsignaCreadorMixin, viewsets.ModelViewSet):
    queryset = Jugador.objects.select_related("equipo", "creado_por")
    serializer_class = JugadorSerializer
    filterset_fields = ["equipo", "posicion"]
    search_fields = ["nombre"]
    ordering_fields = ["numero", "nombre"]
    ordering = ["numero"]


class PartidoViewSet(AsignaCreadorMixin, viewsets.ModelViewSet):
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

    @action(
        detail=True,
        methods=["post"],
        url_path="registrar-resultado",
        serializer_class=ResultadoSerializer,
    )
    def registrar_resultado(self, request, pk=None):
        """POST /api/partidos/{id}/registrar-resultado/: guarda el marcador."""
        partido = self.get_object()  # aquí se revisa EsCreadorOSoloLectura
        serializer = self.get_serializer(data=request.data, context={"partido": partido})
        serializer.is_valid(raise_exception=True)

        partido.goles_local = serializer.validated_data["goles_local"]
        partido.goles_visitante = serializer.validated_data["goles_visitante"]
        partido.estado = Partido.Estado.JUGADO
        partido.save()

        return Response(PartidoSerializer(partido).data)