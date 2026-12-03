# Proyecto

Torneo de fútbol (grupo 2, variante B). Monorepo:
- `backend/`: API en Django + DRF (app `torneo`: `Equipo`, `Jugador`, `Partido`). Desplegada en Render.
- `frontend/`: React + Vite + React Router + Firebase Auth. Desplegado en Vercel.
- `colecciones/` (Postman, sin tokens) y `evidencias/` (capturas contra Render).

# Comandos

Backend (cmd, en `backend/`, con `.venv` activo):
- `set FIREBASE_PROJECT_ID=jasnot-b4172` y luego `python manage.py runserver`
- `python manage.py makemigrations` / `migrate` / `poblar_torneo`
- `python manage.py check`

Frontend (en `frontend/`): `npm run dev`, `npm run build`, `npm run lint`.

Token de prueba: `python -m http.server 5500` en `backend/herramientas` y abrir `http://localhost:5500/obtener-token.html`.

# Convenciones

- Código, mensajes de la API y textos de la página en español.
- Serializadores con `fields` explícitos; los errores de validación salen junto a su campo (`{"campo": ["mensaje"]}`).
- Toda llamada a la API pasa por `frontend/src/api.js` (`pedir`). No usar `fetch` directo en los componentes.
- La sesión se lee con `useSesion()` (`frontend/src/sesion/SesionContext.jsx`), que devuelve `{ usuario, yo, cargando, entrar, salir }`. `usuario` es el objeto de Firebase (`displayName`, `email`, `photoURL`); `yo` es `GET /api/yo/` (`{ id, nombre, correo }`). Para saber si un registro es propio se compara `registro.creado_por === yo.id`. Nunca pasar el usuario por props.
- Cada página tiene estado de carga y de error (`frontend/src/componentes/Estado.jsx`).
- Filtros, búsqueda y página de las listas viven en la URL (`useSearchParams`) para que F5 los conserve.
- Sin librerías nuevas sin preguntar. Aprobadas: `google-auth`, `requests`, `django-cors-headers`, `firebase`, `react-router-dom`.
- Una rama por tarea desde `main`, commits pequeños, PR revisado por la otra persona del equipo antes del merge.

# Diseño

- Tipografía: `system-ui, sans-serif`.
- Color de acento: verde `#1f6b3a` (barra y acentos). Texto `#1d2a1f`, fondo `#f4f7f2`, bordes `#dde4dc`, error `#b3261e`.
- Espaciado: múltiplos de `0.5rem` (0.5, 1, 1.5). Contenido centrado con ancho máximo de 960px.
- Estados obligatorios en cada pantalla: cargando, vacío, error de red, sin permiso (401/403) y formulario con errores.

# Seguridad

- Nunca subir secretos: `.env`, contraseñas, `SECRET_KEY`, `DATABASE_URL`, llaves de cuentas de servicio ni tokens, solo `.env.example` con nombres.
- La API verifica el ID token de Firebase en cada petición (firma, `aud`, `iss`, `exp`, `sub` y proveedor `google.com`), no hay que confiar en un correo o un id que mande el cliente.
- El usuario se identifica por `sub` (uid de Firebase), no por el correo.
- Los permisos se aplican en la API: leer público, crear con sesión, editar/borrar/acción POST solo el creador, ocultar botones en React es solo comodidad.
- `creado_por` lo pone el servidor desde el token; es de solo lectura.
- 401 = no sabemos quién eres (sin token o token inválido). 403 = sabemos quién eres pero no puedes.
- No guardar el token nosotros en `localStorage`: se pide a Firebase con `getIdToken()` en cada petición.
- CORS solo para `localhost:5173` y el dominio de Vercel. Nunca `*`.
- En producción `DEBUG` apagado, HTTPS y cookies seguras.
- Revisar el `git diff` completo antes de cada commit.
