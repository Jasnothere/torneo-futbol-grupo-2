# Evidencias

Tres capturas tomadas desde Postman contra la API en Render. En cada una debe verse la URL completa que termina en `onrender.com`; capturas contra localhost no cuentan.

| Archivo | Qué muestra |
|---|---|
| `01-sin-token-401.png` | Un POST a `/api/jugadores/` sin token y su respuesta 401 |
| `02-con-token-201.png` | El mismo POST con el token de una persona del equipo y su respuesta 201 |
| `03-otro-usuario-403.png` | Un DELETE sobre ese jugador con el token de la otra persona del equipo y su respuesta 403 |

En las capturas no debe verse el token.
