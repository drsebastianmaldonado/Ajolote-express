# Cómo subir Ajolote Exprés a Play Store

1. **Cuenta.** Una persona adulta crea la cuenta en https://play.google.com/console, paga los 25 dólares y verifica su identidad.
2. **Contacto.** La política usa la página de Issues de GitHub. Play Console pide además un correo de contacto, que se ve en la tienda: conviene uno creado solo para el juego.
3. **Crear la app.** Botón «Crear app». Nombre: Ajolote Exprés, idioma: español, juego, gratis.
4. **Ficha.** Copiar los textos y las imágenes de `android/tienda/`.
5. **Formularios.** Privacidad, anuncios, edad, clasificación y seguridad de los datos. Las respuestas sugeridas están en `ficha.md`.
6. **Prueba cerrada.** Subir el archivo `.aab` y sumar al menos 12 personas. Tienen que seguir anotadas 14 días seguidos.
7. **Producción.** Pedir el acceso, esperar la respuesta y publicar.

## Para sacar una versión nueva
La app no se actualiza sola cuando cambia el juego en GitHub. Hay que compilar otro `.aab` y subirlo. El número de versión sale de `js/version.js`.
Las carreras online se arman entre versiones compatibles: cuando cambia `NET` en `js/online.js`, conviene subir pronto la versión nueva de la app.

## La clave de firma
Está en `android/` (`firma.p12` y `firma.properties`). GitHub la ignora a propósito. Guarda una copia en un lugar seguro y no se la pases a nadie.

## Compilar otra vez en esta computadora
Las herramientas están en `Descargas/ajolote-herramientas`. Con `JAVA_HOME` y `ANDROID_HOME` apuntando a sus carpetas `jdk/...` y `sdk`, se corre `gradle :app:bundleRelease` dentro de `android/`.
