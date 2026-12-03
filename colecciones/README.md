# Colecciones

`postman.json`: colección de Postman con las tres peticiones de las evidencias.

- Las peticiones apuntan directo a la API en Render (`https://api-drf-0cml.onrender.com`) y usan la variable `token` del environment.
- El token **no** está en el archivo. Cada persona lo pone en su propio environment, que no se exporta.
- Antes de exportar de nuevo la colección, revisar que en el archivo no aparezca `eyJ` (así empiezan los tokens).
