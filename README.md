# Ajolote Exprés

![Lotl, el ajolote cartero, salta sobre el canal para alcanzar una flor](portada.jpg)

Juego 3D de correr sin fin. Un ajolote cartero corre sobre el agua de los canales, esquiva barcos, junta flores y se enfrenta a dos jefes: Doña Zancuda, la garza, y Don Bigotes, la carpa gigante.

Funciona en el navegador, en computadora y en celular (parado). No hay que instalar nada.

## Cómo se juega

| Acción | Teclado | Celular |
|---|---|---|
| Cambiar de carril | ← → | Deslizar a los lados |
| Saltar | ↑ | Deslizar hacia arriba |
| Agacharse | ↓ | Deslizar hacia abajo |
| Subir a la tabla | B | Doble toque |
| Pausa | P | Botón de arriba a la derecha |

## Qué tiene

- Nueve mundos que se abren construyendo el pueblo, cada uno con su música y su mecánica especial
- Dos batallas contra jefes, una de ellas bajo el agua
- Desafío diario, eventos sorpresa, misiones y logros
- Mundos de temporada: Villa Navidad en diciembre y Feria de Año Nuevo en enero
- Viaje a la Luna: junta combustible, súbete al cohete y cruza el espacio con poca gravedad, agujeros negros y constelaciones
- Cajas sorpresa con flores y cartas, y una pausa con burbujas, chistes y modo foto
- Carrera contrarreloj online contra otras personas, con salas para amigos; si no hay gente, contra bots
- Competitivo con copas y siete rangos, y objetos para tirar a los rivales
- Amigos con código propio, aviso de quién está en línea e invitaciones (cifrado, sin chat)
- Nombre propio con filtro de malas palabras
- Trece ajolotes con disfraz completo, entre ellos Áureo, de oro y con destellos
- Dos pistas solo para carreras: Estadio Axolotl y Circuito nocturno
- Carrito de mina en la cueva, eclipses y ruleta diaria
- Ajolotes y tablas para coleccionar

El avance se guarda en el navegador de cada persona.

## Instalarlo en el celular

En Android, abrí la página en Chrome y tocá **Instalar app** (o menú ⋮ → **Agregar a la pantalla principal** → **Instalar**). Queda con su ícono y se juega sin internet después de abrirlo una vez con conexión.

En iPhone, abrí la página en Safari → **Compartir** → **Agregar a inicio**.

## Cómo está hecho

HTML, CSS y JavaScript, sin pasos de compilación. Es una app web instalable: `manifest.webmanifest` y los íconos de `icons/` la dejan instalar, y `sw.js` guarda todo para jugar sin conexión (al cambiar el juego, subir `VERSION` en `sw.js`). Los gráficos se generan por código con [Three.js](https://threejs.org) r128 y el sonido se sintetiza con Web Audio.

Para probarlo en tu computadora, sirve la carpeta con cualquier servidor local y abre `index.html`.
