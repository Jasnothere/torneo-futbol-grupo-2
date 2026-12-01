from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import F, Q


class ConCreador(models.Model):
    """Base abstracta: agrega creado_por a cada modelo que herede de ella."""

    creado_por = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="%(class)s_creados",
    )

    class Meta:
        abstract = True


class Equipo(ConCreador):
    nombre = models.CharField(max_length=100, unique=True)
    ciudad = models.CharField(max_length=100)

    class Meta:
        ordering = ["nombre"]

    def __str__(self):
        return self.nombre


class Jugador(ConCreador):
    class Posicion(models.TextChoices):
        PORTERO = "portero", "Portero"
        DEFENSA = "defensa", "Defensa"
        MEDIO = "medio", "Medio"
        DELANTERO = "delantero", "Delantero"

    nombre = models.CharField(max_length=100)
    numero = models.PositiveSmallIntegerField(
        validators=[
            MinValueValidator(1, "El número de camiseta debe estar entre 1 y 99."),
            MaxValueValidator(99, "El número de camiseta debe estar entre 1 y 99."),
        ]
    )
    posicion = models.CharField(max_length=10, choices=Posicion.choices)
    equipo = models.ForeignKey(
        Equipo, on_delete=models.CASCADE, related_name="jugadores"
    )

    class Meta:
        ordering = ["numero"]
        verbose_name_plural = "jugadores"
        constraints = [
            models.UniqueConstraint(
                fields=["equipo", "numero"],
                name="numero_unico_por_equipo",
                violation_error_message="Ya hay un jugador con ese número en este equipo.",
            )
        ]

    def __str__(self):
        return f"{self.numero} · {self.nombre}"


class Partido(ConCreador):
    class Estado(models.TextChoices):
        PROGRAMADO = "programado", "Programado"
        JUGADO = "jugado", "Jugado"

    local = models.ForeignKey(
        Equipo, on_delete=models.CASCADE, related_name="partidos_local"
    )
    visitante = models.ForeignKey(
        Equipo, on_delete=models.CASCADE, related_name="partidos_visitante"
    )
    fecha = models.DateTimeField()
    estadio = models.CharField(max_length=100)
    goles_local = models.PositiveSmallIntegerField(null=True, blank=True)
    goles_visitante = models.PositiveSmallIntegerField(null=True, blank=True)
    estado = models.CharField(
        max_length=10, choices=Estado.choices, default=Estado.PROGRAMADO
    )

    class Meta:
        ordering = ["fecha"]
        constraints = [
            models.CheckConstraint(
                condition=~Q(local=F("visitante")),
                name="local_distinto_de_visitante",
                violation_error_message="Un equipo no puede jugar contra sí mismo.",
            )
        ]

    def __str__(self):
        return f"{self.local} vs {self.visitante}"