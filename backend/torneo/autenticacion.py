from django.conf import settings
from django.contrib.auth import get_user_model
from drf_spectacular.extensions import OpenApiAuthenticationExtension
from google.auth.exceptions import GoogleAuthError
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from rest_framework import authentication, exceptions

# Objeto que usa google-auth para descargar las llaves públicas de Google.
_peticion_google = google_requests.Request()


class FirebaseAuthentication(authentication.BaseAuthentication):
    """Lee 'Authorization: Bearer <token>' y verifica el ID token de Firebase."""

    def authenticate(self, request):
        encabezado = authentication.get_authorization_header(request).decode()
        if not encabezado:
            return None  # Sin token: anónimo. Los permisos deciden si basta.

        partes = encabezado.split()
        if len(partes) != 2 or partes[0] != "Bearer":
            raise exceptions.AuthenticationFailed(
                "El encabezado Authorization debe tener la forma: Bearer <token>."
            )

        datos = self.verificar_token(partes[1])
        usuario = self.obtener_usuario(datos)
        return (usuario, datos)

    def authenticate_header(self, request):
        # Hace que DRF responda 401 (y no 403) cuando falta el token.
        return 'Bearer realm="api"'

    def verificar_token(self, token):
        proyecto = settings.FIREBASE_PROJECT_ID
        try:
            # Revisa firma (llaves públicas de Google), vencimiento y audiencia.
            datos = id_token.verify_firebase_token(
                token, _peticion_google, audience=proyecto, clock_skew_in_seconds=10
            )
        except (ValueError, GoogleAuthError):
            raise exceptions.AuthenticationFailed("Token inválido o vencido.")

        if datos.get("iss") != f"https://securetoken.google.com/{proyecto}":
            raise exceptions.AuthenticationFailed("El token no pertenece a este proyecto.")
        if not datos.get("sub"):
            raise exceptions.AuthenticationFailed("El token no identifica a ningún usuario.")
        if datos.get("firebase", {}).get("sign_in_provider") != "google.com":
            raise exceptions.AuthenticationFailed("Solo se permite iniciar sesión con Google.")
        return datos

    def obtener_usuario(self, datos):
        # El uid de Firebase (sub) es el identificador estable; el correo no.
        Usuario = get_user_model()
        usuario, creado = Usuario.objects.get_or_create(username=datos["sub"])
        nombre = datos.get("name", "")[:150]
        correo = datos.get("email", "")
        if creado:
            usuario.set_unusable_password()  # Nunca entra con contraseña.
        if creado or usuario.first_name != nombre or usuario.email != correo:
            usuario.first_name = nombre
            usuario.email = correo
            usuario.save()
        if not usuario.is_active:
            raise exceptions.AuthenticationFailed("Este usuario está desactivado.")
        return usuario


class FirebaseAuthenticationScheme(OpenApiAuthenticationExtension):
    """Muestra el botón Authorize (Bearer) en Swagger."""

    target_class = "torneo.autenticacion.FirebaseAuthentication"
    name = "FirebaseIdToken"

    def get_security_definition(self, auto_schema):
        return {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"}