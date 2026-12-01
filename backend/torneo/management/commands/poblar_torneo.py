from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from torneo.models import Equipo, Jugador, Partido

EQUIPOS = [
    ("Cúcuta Universitario", "Cúcuta"),
    ("Pamplona FC", "Pamplona"),
    ("Ocaña Deportivo", "Ocaña"),
    ("Villa del Rosario", "Villa del Rosario"),
    ("Los Patios United", "Los Patios"),
    ("Bucaramanga Atlético", "Bucaramanga"),
]

# (nombre, número, posición) para cada equipo, en el mismo orden de EQUIPOS
JUGADORES = [
    [("Andrés Rojas", 1, "portero"), ("Camilo Pérez", 4, "defensa"), ("Julián Ortiz", 10, "medio")],
    [("Mateo Gómez", 1, "portero"), ("Santiago Ruiz", 8, "medio"), ("Daniel Vera", 9, "delantero")],
    [("Felipe Mora", 12, "portero"), ("Sebastián Díaz", 5, "defensa"), ("Tomás León", 11, "delantero")],
    [("Nicolás Parra", 1, "portero"), ("Esteban Rincón", 6, "medio")],
    [("David Suárez", 3, "defensa"), ("Juan Pablo Niño", 7, "delantero")],
    [("Kevin Castro", 2, "defensa"), ("Brayan Peña", 9, "delantero")],
]


class Command(BaseCommand):
    help = "Carga datos de prueba del torneo si la base está vacía."

    def handle(self, *args, **options):
        if Equipo.objects.exists():
            self.stdout.write("Ya hay datos: no se carga nada.")
            return

        # Los datos de prueba quedan a nombre del primer superusuario, si existe.
        admin = get_user_model().objects.filter(is_superuser=True).first()

        equipos = []
        for (nombre, ciudad), plantilla in zip(EQUIPOS, JUGADORES):
            equipo = Equipo.objects.create(nombre=nombre, ciudad=ciudad, creado_por=admin)
            equipos.append(equipo)
            for jugador, numero, posicion in plantilla:
                Jugador.objects.create(
                    nombre=jugador, numero=numero, posicion=posicion,
                    equipo=equipo, creado_por=admin,
                )

        hoy = timezone.now().replace(hour=15, minute=0, second=0, microsecond=0)
        # (local, visitante, días desde hoy, estadio, goles o None si no se ha jugado)
        partidos = [
            (0, 1, -14, "Estadio General Santander", (2, 1)),
            (2, 3, -7, "Estadio Hermides Padilla", (0, 0)),
            (4, 5, -3, "Cancha UFPS", (1, 3)),
            (1, 2, 5, "Estadio Chepe Acero", None),
            (3, 0, 10, "Cancha UFPS", None),
            (5, 4, 15, "Estadio Alfonso López", None),
        ]
        for local, visitante, dias, estadio, goles in partidos:
            partido = Partido(
                local=equipos[local], visitante=equipos[visitante],
                fecha=hoy + timedelta(days=dias), estadio=estadio, creado_por=admin,
            )
            if goles:
                partido.goles_local, partido.goles_visitante = goles
                partido.estado = Partido.Estado.JUGADO
            partido.save()

        self.stdout.write(self.style.SUCCESS(
            f"Listo: {Equipo.objects.count()} equipos, "
            f"{Jugador.objects.count()} jugadores y {Partido.objects.count()} partidos."
        ))
