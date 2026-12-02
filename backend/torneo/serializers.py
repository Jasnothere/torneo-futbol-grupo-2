from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Equipo, Jugador, Partido


class ConCreadorSerializer(serializers.ModelSerializer):
    """Base: expone quién creó el registro, siempre de solo lectura."""

    creado_por = serializers.PrimaryKeyRelatedField(read_only=True)
    creado_por_nombre = serializers.SerializerMethodField()

    def get_creado_por_nombre(self, obj) -> str | None:
        if obj.creado_por is None:
            return None
        return obj.creado_por.get_full_name() or obj.creado_por.username


class EquipoSerializer(ConCreadorSerializer):
    class Meta:
        model = Equipo
        fields = ["id", "nombre", "ciudad", "creado_por", "creado_por_nombre"]


class JugadorSerializer(ConCreadorSerializer):
    equipo_nombre = serializers.CharField(source="equipo.nombre", read_only=True)

    class Meta:
        model = Jugador
        fields = [
            "id", "nombre", "numero", "posicion",
            "equipo", "equipo_nombre", "creado_por", "creado_por_nombre",
        ]
        # Quitamos el validador automático de la UniqueConstraint: su mensaje
        # sale en non_field_errors y el PDF pide el mensaje junto al campo.
        validators = []
        extra_kwargs = {
            "numero": {
                "error_messages": {
                    "min_value": "El número de camiseta debe estar entre 1 y 99.",
                    "max_value": "El número de camiseta debe estar entre 1 y 99.",
                }
            }
        }

    def validate(self, attrs):
        # En un PATCH puede no venir equipo o numero: usamos los que ya tenía.
        equipo = attrs.get("equipo", getattr(self.instance, "equipo", None))
        numero = attrs.get("numero", getattr(self.instance, "numero", None))

        repetidos = Jugador.objects.filter(equipo=equipo, numero=numero)
        if self.instance is not None:
            repetidos = repetidos.exclude(pk=self.instance.pk)
        if repetidos.exists():
            raise serializers.ValidationError(
                {"numero": "Ya hay un jugador con ese número en este equipo."}
            )
        return attrs


class PartidoSerializer(ConCreadorSerializer):
    local_nombre = serializers.CharField(source="local.nombre", read_only=True)
    visitante_nombre = serializers.CharField(source="visitante.nombre", read_only=True)

    class Meta:
        model = Partido
        fields = [
            "id", "local", "local_nombre", "visitante", "visitante_nombre",
            "fecha", "estadio", "goles_local", "goles_visitante", "estado",
            "creado_por", "creado_por_nombre",
        ]
        # Solo cambian con la acción registrar-resultado.
        read_only_fields = ["goles_local", "goles_visitante", "estado"]

    def validate(self, attrs):
        local = attrs.get("local", getattr(self.instance, "local", None))
        visitante = attrs.get("visitante", getattr(self.instance, "visitante", None))
        if local is not None and local == visitante:
            raise serializers.ValidationError(
                {"visitante": "Un equipo no puede jugar contra sí mismo."}
            )
        return attrs


class ResultadoSerializer(serializers.Serializer):
    """Valida el cuerpo de la acción registrar-resultado."""

    mensaje_negativo = "Los goles no pueden ser negativos."

    goles_local = serializers.IntegerField(
        min_value=0, error_messages={"min_value": mensaje_negativo}
    )
    goles_visitante = serializers.IntegerField(
        min_value=0, error_messages={"min_value": mensaje_negativo}
    )

    def validate(self, attrs):
        partido = self.context["partido"]
        if partido.estado == Partido.Estado.JUGADO:
            raise serializers.ValidationError(
                "Este partido ya tiene un resultado registrado."
            )
        return attrs


class YoSerializer(serializers.ModelSerializer):
    """Datos del usuario que hace la petición (GET /api/yo/)."""

    nombre = serializers.SerializerMethodField()
    correo = serializers.EmailField(source="email", read_only=True)

    class Meta:
        model = get_user_model()
        fields = ["id", "nombre", "correo"]

    def get_nombre(self, usuario) -> str:
        return usuario.get_full_name() or usuario.username