# Torneo de fútbol · Grupo 2

Aplicación completa con inicio de sesión de Google (Programación Web, UFPS). Variante **B · Torneo de fútbol**: equipos, jugadores y partidos de una liga universitaria.

| | URL |
|---|---|
| Frontend (Vercel) | https://torneo-futbol-grupo-2.vercel.app |
| API (Render) | https://api-drf-0cml.onrender.com/api/ |
| Documentación de la API (Swagger) | https://api-drf-0cml.onrender.com/api/docs/ |

> El plan gratis de Render se duerme con la inactividad: la primera petición del día puede tardar cerca de un minuto.

**Integrantes:** Jasnot (Jasnothere) e Isabella Cobos.

## Cómo funciona

1. Vercel entrega la página de React al navegador.
2. La página inicia sesión con Google a través de Firebase y obtiene un **ID token** (un JWT firmado por Google).
3. Cada petición a la API que necesita sesión lleva `Authorization: Bearer <token>`. Django verifica la firma del token con las llaves públicas de Google antes de hacer cualquier cosa.
4. Leer es público. Crear exige sesión. Editar, borrar y registrar un resultado solo lo puede hacer quien creó el registro (si no, la API responde 403).

## Estructura

```
backend/       API: Django + Django REST Framework + PostgreSQL (Render)
  torneo/        modelos, serializadores, vistas, autenticación y permisos
  herramientas/  obtener-token.html (token de prueba) y verificar.py (revisa la API desplegada)
frontend/      Página: React + Vite + React Router + Firebase Auth (Vercel)
colecciones/   Colección de Postman para probar la API (sin tokens)
evidencias/    Capturas 401 / 201 / 403 contra Render
render.yaml    Blueprint de Render (rootDir: backend)
```

## Levantar el proyecto en tu equipo (Windows, cmd)

Necesitas Python 3.13 o superior, Node.js LTS y Git.

### Backend (terminal 1)

```
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py poblar_torneo
set FIREBASE_PROJECT_ID=jasnot-b4172
python manage.py runserver
```

- API en http://127.0.0.1:8000/api/ y Swagger en http://127.0.0.1:8000/api/docs/.
- Sin `DATABASE_URL` usa SQLite. `poblar_torneo` carga datos de prueba (solo si la base está vacía).
- `set` solo vale para esa ventana de cmd: repítelo si abres otra.

### Frontend (terminal 2)

```
cd frontend
copy .env.example .env
npm install
npm run dev
```

Llena `frontend/.env` con la configuración web de Firebase (Configuración del proyecto > General > Tus apps) y `VITE_API_URL=http://127.0.0.1:8000/api`. La página queda en http://localhost:5173.

### Probar la API con Postman

Importa `colecciones/postman.json` y crea un environment con `base = https://api-drf-0cml.onrender.com` (o `http://127.0.0.1:8000` en local) y `token` = tu ID token de Firebase. El token se saca entrando con Google en la página y mirando en F12 → Network la petición `yo/` → encabezado `Authorization` (lo que va después de `Bearer `), o con `backend/herramientas/obtener-token.html` (`python -m http.server 5500` en esa carpeta y abrir http://localhost:5500/obtener-token.html). El token es personal y vence en una hora: no se comparte, no se pega en chats y no se exporta en la colección.

## Variables de entorno

Los nombres están en `backend/.env.example` y `frontend/.env.example`. Los valores reales van en los paneles de Render y Vercel, nunca en el repositorio.

| Variable | Dónde | ¿Secreta? |
|---|---|---|
| `SECRET_KEY` | Render (generada por el Blueprint) | Sí |
| `DATABASE_URL` | Render (la pone la base Postgres) | Sí |
| `DJANGO_SUPERUSER_USERNAME` / `_EMAIL` / `_PASSWORD` | Render | La contraseña sí |
| `FIREBASE_PROJECT_ID` | Render y cmd local | No |
| `CORS_ALLOWED_ORIGINS` | Render (URL de Vercel, sin `/` final) | No |
| `VITE_API_URL` | Vercel y `frontend/.env` | No |
| `VITE_FIREBASE_*` (apiKey, authDomain, projectId, appId) | Vercel y `frontend/.env` | No: viajan al navegador |

## Despliegue

- **Render** despliega `backend/` (Blueprint `render.yaml`, `rootDir: backend`). `build.sh` instala, migra, crea el superusuario y carga los datos de prueba.
- **Vercel** despliega `frontend/` (Root Directory: `frontend`). `frontend/vercel.json` hace que recargar cualquier ruta funcione.
- **Firebase**: proveedor Google habilitado y el dominio de Vercel en *Dominios autorizados*.
- Cada merge a `main` despliega solo los dos lados.

## Cómo trabajamos

Una rama por tarea que sale de `main`, commits pequeños desde la cuenta de quien hizo el trabajo, pull request y revisión de la otra persona del equipo antes de fusionar. Las reglas para los agentes están en [AGENTS.md](AGENTS.md) y las decisiones de seguridad en [DECISIONES.md](DECISIONES.md).
