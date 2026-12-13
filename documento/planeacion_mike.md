# Planeación: "Mike, el pollo sin cabeza" (TikTok)

- **Formato:** TikTok vertical (9:16), 45 a 60 s, 5 escenas.
- **Narrador:** Damián, con humor negro y asombro.
- **Guion:** [`guion_mike.md`](guion_mike.md).
- **Generadores:** `herramientas/ejemplos/mike/`, con las piezas comunes de `herramientas/ejemplos/comun/papel.mjs`.

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md).

## Reglas de esta historia

- **Historia real:** solo datos verificados (ver la tabla del guion).
- **El corte se sugiere:** el hacha baja y la pantalla se va a negro. Después, Mike con el cuello vendado. Sin sangre.
- **Humor negro, no crueldad:** se ríe de lo absurdo de la historia, nunca del animal.
- **El largo:** unos 620 caracteres en 10 frases, que dan unos 55 a 58 s. Si se pasa de 60 s, recortar.
- **El audio suena en todo el video;** los bucles de un tramo van como copias sin bucle.

## Fases

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado, con gancho en el segundo 0 (5 escenas, unos 55 s) | hecha |
| 2 | **Prueba de 3 estilos** en escenas cortas, con Mike caminando por el corral, el esquema del tronco encefálico y Mike alimentado con el gotero. Después: Mike (con y sin cabeza, con el cuello vendado), las gallinas, Olsen, la granja, la cocina, la carpa de feria, el público, el motel de Phoenix y el festival de Fruita | hecha |
| 3 | Escenas 1 a 3 (gancho, la cena, el error) | hecha |
| 4 | Escenas 4 y 5 (la fama, el final) | hecha |
| 5 | Audio: voz de Damián, música (de biblioteca con licencia libre: tipo feria o cómica y oscura) y efectos (gallinas, hachazo, flash, monedas, feria, neón). Estimar los créditos antes de generar | hecha, a revisar |
| 6 | Revisión completa y exportar (convertir a H.264 + AAC si el aviso lo pide) | pendiente |

## Fase 1: resultado (2026-11-29)

- **Guion en 5 escenas,** de unos 55 s.
  - **Gancho:** *"En 1945, a un pollo le cortaron la cabeza… y vivió 18 meses más."*
  - **Cierre:** *"Al pollo que se negó a morir."*
- **Datos verificados en la web:** Wikipedia, Britannica, Roadside America, Mental Floss, RNZ y Fox21.
- **No se usan** la cifra de ganancias ni la gira de 1949, porque no están confirmadas.

- **Ajustes de una revisión de ChatGPT que pasó el usuario:** se tomaron "dejó intacta parte del tronco encefálico" (más exacto que "falló por poco"), "por el esófago", la aclaración de para qué servía la jeringa, que Mike se vea como un pollo normal y tranquilo, y las tres escenas para la prueba de estilos. **No se tomaron** el relleno "ocurrió algo increíble" ni el remate "al pollo que sobrevivió a su propia decapitación"; se mantiene "al pollo que se negó a morir".

## Fase 2, prueba de estilos (2026-11-29)

- **Generador:** `herramientas/ejemplos/mike/generar.mjs`. Mike, las gallinas, Olsen, el corral, la cocina y el esquema se construyen **una vez** y se visten con cada estilo.
- **Los estilos pasaron a un módulo común:** `herramientas/ejemplos/comun/estilos.mjs` (cartoon, papel, acuarela y el nuevo **antiguo**). Tarra los importa de ahí y sus assets salen idénticos, comprobado archivo por archivo.
  - **Cartoon antiguo (años 40):** todo en sepia con contorno de tinta. La escena le suma `pelicula(x0)`: viñeta, grano que salta, una raya vertical y un parpadeo.
- **La persona del módulo común** suma las opciones `sombrero` y `tirantes` (el overol de Olsen).
- **Mike:** gallo blanco, de costado y tranquilo, con el cuello vendado. Acciones: Quieto, Caminar (el cuello "bombea" igual), Picotear, Espanto, Sacudirse y Comer.
- **Gallinas:** el mismo pollo, con cabeza.
- **Olsen:** con overol, sombrero y un gotero en la mano. Acción: Gotero.
- **Esquema del corte:** la cabeza en una hoja de cuaderno. Acción "Corte": se dibuja la línea punteada, la parte de arriba se separa y se desvanece, late el tronco encefálico y aparecen las flechas a "tronco encefálico" y "oreja".
- **Prueba en el proyecto "Mike, el pollo sin cabeza"** (capítulo Pruebas): tres escenas de 8 s, una por estilo (papel recortado, cartoon cálido y cartoon antiguo), con tres planos cada una: el corral, el esquema y la cocina.

## Fase 2: estilo elegido (2026-11-29)

- **El usuario eligió el papel recortado.**
- **Assets nuevos en ese estilo, todos con su sombra de papel:**
  - **Mike con cabeza,** para antes del hachazo.
  - **Olsen:** ahora lleva en la mano el gotero y el hacha, y cada acción muestra el suyo. Acciones nuevas: "Levantar hacha" y "Hachazo" (una vez), y "Buscar" (busca la jeringa con desesperación). Para el asombro usa "Espanto".
  - **Mike:** acción nueva "Atragantarse".
  - **El público de la feria (años 40):** un hombre con sombrero, una mujer con falda y un niño con gorra. Acciones: "Pagar" (con una moneda en la mano) y "Bailar pollo".
  - **Disfrazado de pollo,** con capucha, cresta y pico, para la fiesta de Fruita.
  - **Estatua de Mike:** Mike de bronce sobre un pedestal.
  - **Objetos:** moneda, jeringa, hacha en el suelo y una revista de diseño propio (sin el logo de *Life*), con un marco donde va la foto de Mike.
  - **Fondos:**
    - la granja al atardecer;
    - la feria (carpa a rayas, foquitos, cartel y boletería);
    - la feria vacía de noche (con la mesa de la jeringa);
    - el motel de Phoenix (neón "MOTEL / PHOENIX", cactus y estrellas);
    - la habitación del motel (cama, lámpara, la caja de Mike y el resplandor rojo del neón);
    - la fiesta de Fruita (banderines y fachadas).
- **Módulo común:** se agregaron las letras H, N, X y M a `letras()`. Los textos de los carteles van en la escena, y su "en" es el comienzo del texto.
- **Galería:** "0. Galería (papel)", en el capítulo Pruebas.

## Fase 3: resultado (2026-11-29)

- **Generador:** `herramientas/ejemplos/mike/escenas.mjs`, en el capítulo "Mike, el pollo sin cabeza".
- **Escena 1, el gancho (6,2 s):** Mike camina muy campante por el corral, sin cabeza. Las gallinas se espantan cuando pasa. Al final aparece el título "MIKE, EL POLLO SIN CABEZA".
- **Escena 2, la cena (8,8 s):**
  - plano abierto de la granja al atardecer, con el rótulo "FRUITA, COLORADO · SEPTIEMBRE DE 1945": Mike, todavía con cabeza, picotea y Olsen se acerca;
  - plano cerrado: Olsen levanta el hacha despacio. Cuando cae, la pantalla se va a negro con "¡TOC!".
- **Escena 3, el error (9,4 s):**
  - el esquema: se dibuja la línea del corte, la parte de arriba se va y quedan "tronco encefálico" y "oreja";
  - la granja: Olsen sigue con el hacha abajo, Mike se sacude y se va caminando, y Olsen suelta el hacha, espantado.
- **Corrección propia:** la segunda frase de la escena 2 no alcanzaba a escribirse antes del hachazo; se le dio más tiempo.
- **Correcciones del usuario:**
  1. **"La hoja del hacha queda mirando al lado contrario, y el hacha debe ir detrás de la mano".** La hoja pasó al lado del filo que va adelante en el golpe (el -x del brazo): mira a Mike con el brazo arriba y abre camino al bajar. En el módulo común, `persona()` acepta ahora `detras: true` en lo que sostiene, para dibujarlo detrás de la mano.
  2. **"La oreja parece un ojo".** El círculo con un punto oscuro se cambió por una oreja con su pliegue.
  3. **"Al cortar, el granjero está inclinado hacia adelante".** El hachazo ahora baja el cuerpo flexionando las rodillas y apenas inclina el torso (de 14° a 5°).
- **Segunda ronda de correcciones del usuario:**
  - **"El hacha también debe quedar detrás del brazo".** En `persona()` (módulo común), cuando lo que se sostiene lleva `detras: true`, el antebrazo pasa a ser un grupo con el mismo nombre y pivote, así que se anima igual. Adentro van primero el objeto, después la forma del antebrazo y la mano. Las personas sin nada detrás no cambian.
  - **"La oreja parece humana; solo un círculo blanco pequeño".** Ahora es un círculo blanco de radio 11 con un contorno fino.

## Fase 4: resultado (2026-11-29)

- **Escena 4, la fama (15,6 s):**
  - la cocina: Olsen le da leche con el gotero;
  - la revista (de diseño propio, con la foto de Mike) cae sobre la mesa y estallan tres flashes;
  - la feria, con el cartel "MIKE EL MILAGROSO · 25¢": tres personas llegan en fila y pagan, las monedas caen en una mesita y Mike se sacude sobre su caja.
- **Escena 5, el final (18,4 s):**
  - el motel de Phoenix de noche, con el rótulo "PHOENIX, ARIZONA · 1947";
  - la habitación: Mike se atraganta y Olsen busca la jeringa;
  - la feria vacía: la jeringa olvidada sobre la mesa, la cámara se acerca y la pantalla se funde a negro;
  - Fruita hoy: la estatua de bronce, la gente disfrazada de pollo bailando y el cierre "Mike, el pollo sin cabeza · Historia real".
- **Total sin voces:** unos 58 s. Las voces de la fase 5 correrán los tiempos.
- **Correcciones propias:**
  - el rótulo de Phoenix tapaba el neón; ahora va debajo del letrero;
  - Olsen quedaba cortado en el borde de la habitación;
  - los banderines de Fruita tapaban los rótulos y se subieron.
- **Pregunta del usuario ("cuando se atragantó, ¿murió o no?"):** no quedaba claro, porque el fundido a negro solo lo sugería. El usuario eligió decirlo en la narración: *"Esa noche, Mike murió."* El narrador lo dice mientras la pantalla se funde a negro, y la escena 5 dura 1,8 s más. Se actualizó el guion.
  - **Lección general:** un hecho clave como una muerte no se deja solo a una transición visual; se dice o se muestra sin ambigüedad.

## Fase 5: resultado (2026-11-30)

- **Voces:** 11 frases de Damián (eleven_v4), **631 créditos**. Con `voces.mjs --reubicar`, el video quedó en **67,9 s**, por encima de los 60 s del objetivo.
  - El cálculo previo daba 55 a 58 s. Las pausas de las voces (Damián hace pausas largas en los "…") sumaron unos 8 s, sobre todo en las escenas 1 (+2,2 s), 3 (+1,8 s) y 5 (+2,4 s).
- **Música:** "Sneaky Snitch", de Kevin MacLeod (incompetech.com, CC BY 4.0). Suena continua, a volumen 0,26. Baja a 0,06 en la feria vacía (la muerte), sin cortarse, y vuelve en la fiesta de Fruita. **Hay que dar crédito al publicar.**
- **Efectos (8), 99 créditos:**
  - gallinas del corral, bullicio de feria, noche en el desierto y fiesta del pueblo (bucles de 5,2 s);
  - hachazo, flash de cámara, moneda y atragantarse.
- **Colocación:** `herramientas/ejemplos/mike/sonido.mjs` lee los tiempos reales: los cortes, la acción Hachazo, los flashes y las monedas (por su opacidad). Después del "¡TOC!" queda solo la música.
- **Gasto total de la fase:** 730 créditos (se estimaron 740).
- **Incidente:** `chatterbox_container` (ffmpeg) estaba detenido y las descargas fallaron. Se encendió y se repitieron, sin costo.
- **Corrección del usuario ("cuando lo alimentaba, el gotero no estaba ni cerca del cuello y el pollo miraba para el otro lado"):**
  - Mike ahora mira a Olsen (espejo) y es un poco más grande (1,2).
  - El gotero se sostiene como un lápiz: sale de la mano hacia el lado -x del antebrazo, así que con el brazo extendido apunta hacia abajo. La pose "Gotero" levanta el brazo para que la punta caiga sobre el cuello vendado.
  - Olsen va después de Mike en la lista, para que la mano y el gotero queden delante del cuello.
