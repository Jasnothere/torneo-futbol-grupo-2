# Decisiones de seguridad

## Backend y secretos (Andrés)

- Cuando llega una petición con token, el backend revisa con las llaves públicas de Google que el token esté firmado por Google, que no esté vencido, que sea de nuestro proyecto de Firebase y que la persona haya entrado con Google. Si algo de eso falla responde 401.
- Si no hay token o el token no sirve la respuesta es 401, porque la API no sabe quién es. Si el token sirve pero el registro es de otra persona la respuesta es 403, porque la API sí sabe quién es pero no le deja cambiar lo que no creó.
- El campo creado_por no se recibe del cliente. Aunque alguien lo mande en el JSON la API lo ignora y lo llena con el usuario del token, así nadie puede crear registros a nombre de otro.
- Al usuario lo reconocemos por el uid de Firebase y no por el correo, porque un correo lo puede escribir cualquiera en una petición y el uid viene dentro del token firmado. En Django esos usuarios no tienen contraseña porque la contraseña la maneja Google.
- CORS solo deja que lean la API la página de Vercel y la de desarrollo en localhost. Así otra página cualquiera no puede usar el navegador de alguien para llamar nuestra API.
- Una limitación que sabemos es que si alguien cierra sesión su token sigue sirviendo hasta que vence, que es máximo una hora.
- Los secretos son la SECRET_KEY de Django, la DATABASE_URL que trae la contraseña de la base de datos, la contraseña del superusuario y los tokens. Los tres primeros solo están en el panel de Render y los tokens no se guardan en ningún archivo del repo.
- El ID del proyecto de Firebase, la lista de CORS y la configuración web de Firebase no son secretos, porque igual llegan al navegador. Van en variables de entorno porque cambian entre el computador y producción. Los .env no se suben al repo y revisamos el historial y nunca se subió uno.

## Frontend y sesión (Isabella)

- El token no lo guardamos en el localStorage, porque cualquier código que corra en la página lo podría leer. Firebase lo maneja en el navegador y nosotros se lo pedimos antes de cada petición. El backend no lo guarda, solo revisa que sea válido.
- Los botones de editar, borrar y registrar resultado solo le salen a quien creó el registro, pero eso es solo para que la página sea más cómoda. Si alguien igual intenta borrar algo que no es suyo, la API le responde 403.
- La ruta protegida espera a que Firebase termine de cargar la sesión, porque si no, al recargar la página te mandaría al login aunque sí hayas entrado.
- Los datos de configuración de Firebase y la URL de la API no son secretos, pero cambian entre el computador y producción. Por eso van en variables de entorno, en el archivo .env de cada uno (que no se sube al repo) y en el panel de Vercel.
- El token que usamos para las pruebas quedó guardado solo en el environment de Postman, que no se exporta. Revisamos que el archivo de la colección no tuviera ningún token.

## Qué le corregimos al agente

- Para verificar el token primero propuso una librería que pedía descargar una llave privada de Firebase. La cambiamos por otra que usa las llaves públicas de Google y no necesita ningún secreto.
- Los mensajes de error de las validaciones salían en inglés y no junto a su campo. Los pasamos a español y al campo correcto.
- El creador de un registro desaparecía de la respuesta cuando estaba vacío, y hubo que cambiar cómo se mostraba.
- La foto del usuario no aparecía, y eso lo pedía el requisito 4. Después apareció, pero sin estilos, se veía muy grande y cuadrada.
- El creador de cada registro se guarda con el id del usuario de Django, no con el de Firebase. Por eso hubo que pedirle a la API quién es el usuario para poder comparar.
- A veces quedaban cambios por fuera del commit, y tocaba hacer otro PR porque el anterior ya lo habían aceptado.
- Pegué el token en un chat para verificar si era el correcto, y en Postman lo estaba poniendo directo en vez de sacarlo del environment. Lo corregí y aprendí que el token no se comparte.
