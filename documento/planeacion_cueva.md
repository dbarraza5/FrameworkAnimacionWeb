# Planeación: "Trece", el rescate de la cueva Tham Luang (2018)

> Pedido el 2026-12-14. Historia real. Guion: [guion_cueva.md](guion_cueva.md) (fase 1).

**Decisiones del usuario:**
- Gancho: opción 1, la voz en la oscuridad ("¿Cuántos son?" "Trece.").

- Estilo: aprobado con la prueba del gancho (papel recortado oscuro, luz de linterna).

**Propuesto al revisar la fase 1:**
- Formato: vertical 9:16, menos de 3 min (tope 2:55, para que YouTube lo tome como Short).
- Estilo: papel recortado en 2D, como el Everest, pero oscuro: casi todo negro y azul profundo, y la luz cálida de las linternas como único color fuerte.
- Audio: narrador, y dos voces solo en el gancho.

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md). Se trabaja **una fase a la vez** y el usuario revisa cada una.

## Reglas de esta historia

- **Personas reales, y los niños eran menores.** Figuras sencillas, sin copiar sus caras y sin nombrarlos. No se imita la voz de nadie.
- **No es una versión de las películas ni de los documentales** sobre el rescate: ni sus planos, ni su música, ni sus diálogos.
- **No se inventan frases.** Las del gancho están grabadas; las cartas se resumen.
- **No se culpa al entrenador.** Los padres no lo hicieron.
- **Las muertes se dicen claramente y se muestran sin cuerpos:** una luz que se apaga.
- **Cifras inciertas con "~"** y la fuente en el guion.

## Ideas visuales que se repiten

- **La montaña cortada por la mitad:** es el mapa de la historia. Muestra dónde están, hasta dónde llega el agua y cómo avanza cada luz.
- **Una luz es una persona.** Trece en la repisa; una que se apaga (Saman); trece que salen; y dos más al final.

**Riesgo a cuidar:** en tanta oscuridad, las figuras se pueden fundir con el fondo. Cada silueta lleva un borde de luz.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado, con gancho en el segundo 0, largo medido y fuentes | **aprobada** (2026-12-14) |
| 2 | Prueba de estilo: solo el gancho (~10 s), sin voces finales | **aprobada** (2026-12-14) |
| 3 | Mundo y personajes: cueva, montaña cortada, niños, entrenador, buzos, entrada, bombas, arrozales | **aprobada** (2026-12-14) |
| 4 | Escenas 1 a 5 | **aprobada** (2026-12-14) |
| 5 | Escenas 6 a 10 | **hecha, a revisar** |
| 6 | Audio: voces (con la estimación de créditos antes de generar), música y efectos | hecha, a revisar (escuchar en el editor) |
| 7 | Subir al proyecto y exportar a 1080×1920 | pendiente |

## Fase 2: resultado (2026-12-14)

- **Escena "1. Trece (gancho)"**, 17 s, en el proyecto "Trece (cueva Tham Luang)", capítulo "Fase 2: prueba del gancho" (id 6b203afabe142eaf75eed3cf).
- **Código:** `herramientas/ejemplos/cueva/` (`mundo.mjs`: piezas; `gancho.mjs`: escena; `sonido.mjs`: efectos sintetizados).
- **La linterna:** un velo casi negro con un agujero de luz (degradado radial) que sigue la pista `K` de `gancho.mjs`. De ahí salen también los haces, el reflejo, las sombras y el momento en que cada niño levanta la cabeza.
- **Los niños:** de frente y sentados, con las rodillas bajo la camiseta. Todos comparten la misma cara simple, con cansancio.
- **Sin probar:** el sonido (no se puede escuchar desde Node) y la reproducción en el navegador.

## Fase 3: resultado (2026-12-14)

- **"0. Galería"**, 46,5 s, capítulo "Fase 3: lugares y personajes" (id 6b203e94be142eaf75ef632a): diez planos con rótulo, sin sonido.
- **Código** en `herramientas/ejemplos/cueva/`: `figuras.mjs` (personas, bicicleta, bomba, foco, buzo que nada, carta), `lugares.mjs` (entrada, montaña cortada, rescate, arrozales, padres, túnel, máscara) y `montar.mjs` (une planos con tiempos propios en una escena).
- **La montaña cortada** recibe el nivel del agua como claves (`agua: [[t, y]]`) y las luces como puntos que siguen `tunelY(x)`.
- **Aviso conocido:** las hojas de arriba no entran en cuadro en el plano de las bicicletas, por el acercamiento. No afecta.

## Fase 4: resultado (2026-12-14)

- **Escenas 1 a 5** en el capítulo "Fase 4: escenas 1 a 5": gancho (17 s, sin cambios, movido desde la fase 2), Las bicicletas (17,8 s), El agua (13 s), Nueve días (17,2 s), Afuera (12 s). Total: 77 s.
- **Código:** `escenas.mjs` (planos, textos y tiempos), `tramos.mjs` (la boca vista desde adentro, el pasillo con agua, la repisa que se apaga, las manos, la meditación) y `repisa.mjs` (la repisa y los trece, sacados del gancho; su JSON sale idéntico).
- **Los tiempos son estimados** (13 caracteres por segundo). En la fase 6 se ajustan `dur`, `sub` y `alto` a la voz real. Las escenas 2 a 5 todavía no llevan sonido.
- **Subidas (arreglado el 2026-12-14):** actualizar una escena grande tardaba de 1 a 17 min y congelaba el servidor (y el dashboard), porque `runValidators` validaba las miles de figuras una por una. Ahora el backend valida todo de una vez (`backend/lib/validarCambios.js`) en la autoría y al guardar desde el editor: la escena 2 tarda 20 s y la 10, 17 s, y lo guardado es idéntico.
- **Cambio pedido al revisar (2026-12-14): el gancho se narra desde el segundo 0**, para atrapar al que mira. Frase elegida: "Doce niños y su entrenador llevan nueve días perdidos en esta cueva. Nadie sabe si siguen vivos." La escena 1 pasa de 17 a 18,8 s (total de las cinco: 78,8 s).

## Fase 5: resultado (2026-12-14)

- **Escenas 6 a 10** en el capítulo "Fase 5: escenas 6 a 10": Las cartas (17 s), Saman (16 s), El plan (16,4 s), Uno por uno (15,4 s), Las luces (18,7 s).
- **Total de las diez: 2:42** (162,3 s). El usuario recordó que no puede pasar de 3 min; el tope sigue en 2:55, así que la voz tiene unos 12 s de margen.
- **Código:** planos nuevos en `tramos.mjs` (repisa con agua, el buzo que se hunde con el niño, la mano que escribe, la luz que se apaga) y montaje en `escenas.mjs`.
- **Fuente que faltaba** ("ninguno sabía bucear, y venía más lluvia"): anotada en el guion.
- **Créditos de ElevenLabs el 2026-12-14:** quedaban 1.353; se renuevan el 20 de diciembre. Todas las voces son ~1.580 caracteres.
- **Capítulo único (2026-12-14):** las diez escenas están en el capítulo "Trece", en orden, para exportar un solo video. Los capítulos de las fases 2, 4 y 5 quedaron vacíos.
- **Corrección de continuidad (2026-12-14):** el usuario notó un salto entre las bombas (escena 5) y las cartas (escena 6). La 6 empieza ahora con dos buzos que avanzan por el túnel ("Al noveno día, dos buzos llegaron por fin hasta ellos") y retoma la imagen del gancho; las cartas dicen "Cuatro días después". La escena pasa de 17 a 23 s y el total a **2:48**.
- **Cuatro correcciones del usuario (2026-12-14):**
  1. *Caminaban como en un desfile:* ahora cada niño tiene su ritmo, desfase, camino y gesto (unos conversan, uno alumbra el techo, otro se detiene, otro llama, otro corre). `dePie` acepta `camina.des`, `camina.brazos` y `mira`. También en la entrada (`fila13`) y en el pasillo con agua.
  2. *La boca de la cueva parecía una boca con dientes:* forma ancha e irregular, sin estalactitas en el borde, con enredaderas y rocas (escenas 2, 3, 5 y 10).
  3. *Las manos (0:55):* rehechas de costado, con pulgar, dedos y muñeca.
  4. *Las dos luces del final:* suben hasta el cielo y se vuelven estrellas que titilan (`estrella` en `tramos.mjs`).

## Fase 6: voces (2026-12-14)

- **El usuario pidió intentarlo aunque los créditos fueran justos.** La voz costó 0,5 créditos por letra (con el descuento del 50 % del MCP): **845 créditos** en total, y quedan unos 508.
- **Narrador:** Damián (`BPwS5yO6aXvwg8auqNwS`, eleven_v4), el mismo del Everest, con una toma por escena. Son 1:59 de voz.
- **Gancho:** el buzo con Marco Ruiz y el niño con Chuysito. Son voces genéricas que no imitan a nadie.
- **Archivos:**
  - `voces/tomas/escena_N.wav` (24 kHz, mono), `buzo.wav` y `niño.wav`, más los mp3 originales.
  - `voces/tomas/frases.json`: inicio y fin de cada frase, sacados de los tiempos por palabra de ElevenLabs.
  - Los WAV se convirtieron con el ffmpeg de `chatterbox_container`, que después se volvió a detener.
- **En el proyecto:** sonidos "Voz: escena 1" a "Voz: escena 10", "Voz: buzo" y "Voz: niño".
- **Cómo se colocan (`voz.mjs`):**
  - Cada frase es un clip con `recorte` que empieza donde empieza su subtítulo.
  - Los subtítulos se ajustan a cuándo se dice cada parte, sin cruzar los cortes de plano.
  - Si una frase pisaría a la anterior, se corre.
- **Cambios de duración:** el plano 2 de la escena 6 pasa a 7 s (+0,8 s) y el último de la 9 a 5,6 s (+0,6 s). **Total: 2:50** (169,7 s).
- **El ambiente del gancho** baja de 0,7 a 0,45 para que no tape la voz.
- **Música:** `musica.mjs`, sintetizada y sin créditos.
  - Es una sola pieza en re menor para las escenas 2 a 10, con colchones de cuerdas y una cuerda pulsada que suena a koto.
  - Se abre a mayor en la llegada de los buzos, en el rescate (una nota por cada uno que sale) y en el final.
  - Se corta en "Música: escena N", con la misma ganancia, para que no haya saltos.
- **Efectos:** al final de `sonido.mjs` (lluvia, trueno, corriente, aire, bomba, burbujas, lápiz, grillos y viento).
  - Los sonidos del gancho quedan idénticos (mismo md5).
  - Se colocan por plano en `ambiente.mjs`, con copias seguidas en vez de `bucle`.
- **Mezcla de prueba:** `mezcla.mjs` escribe `sonidos/mezcla_previa.wav` (todo el video, 2:50) y mide los niveles.
  - La voz queda entre 10 y 15 dB sobre el fondo en todas las escenas, y el pico es 0,94 (no satura).
  - En la escena 10 la música sube a 0,55 porque el final quedaba muy bajo.
- **No probado:** cómo suena en el editor y en el MP4 exportado.
- **Dos cambios del usuario (2026-12-14):**
  - En la escena 7, "Murió por unos niños que no conocía" sonaba frío. Ahora dice "Dio su vida por ellos." y costó 11 créditos.
    - Es el sonido "Voz: escena 7b": la toma original hasta 7,48 s, más la frase nueva.
    - El original queda en `escena_7_original.wav`.
  - Se quitó "¿Tú habrías entrado?": no quedaba claro si hablaba de los niños o de los buzos.
    - El video termina en "Y dos dieron la vida por ellos.", que repite a propósito la frase de la escena 7.
    - Los últimos 4 s quedan con música, las estrellas y los nombres.
- **Los efectos sintetizados no convencieron al usuario:** se bajaron al 60 % en todas las escenas, gancho incluido (`EFECTOS` en `ambiente.mjs`). La música y el ambiente del gancho quedan igual.
- **Personas de espaldas (2026-12-15):** las manos se veían encima del cuerpo.
  - Ahora `dePie` dibuja los brazos detrás del torso cuando `vista` es "espalda".
  - De espaldas tampoco se ven el cierre ni el bolsillo del impermeable.
  - Cambiaron y se subieron las escenas 2, 3 y 5.
- **Manos de la escena 4 (2026-12-15):** la segunda mano estaba justo detrás de la primera y parecía una sola mano con ocho dedos. Quedó una sola mano. Se subió la escena 4.
- **Efectos de dentro de la cueva (2026-12-15):** al usuario le sonaban "chillones" o "a lija".
  - `suave.mjs` les corta los agudos y hace una gota más grave.
  - Se subieron como "Cueva: gota/respiración/salpicadura/lápiz/corriente/burbujas suave", y las escenas 1 a 9 ya usan esas versiones.
- **Lluvia de la escena 9 (2026-12-16):** al usuario le sonaba a ruido blanco y pidió quitarla. Se quitó de toda la escena 9, que antes la tenía de 2:18 a 2:25 y desde 2:25 hasta el final.

## Audio nuevo: efectos de ElevenLabs y música libre (2026-12-21, a escuchar)

Pedido del usuario: "ahora el rescate de los 13 niños", después de poner el audio de Alcatraz. La voz (Damián) no cambia.

- **Música:** "Lightless Dawn" (Kevin MacLeod, CC BY 4.0). La eligió el usuario en una página de prueba con 10 temas, y dio permiso para descargarla (15,2 MB, incompetech.com): `musica/lightless_dawn.mp3`.
  - Reemplaza la música sintetizada de `musica.mjs`. Es un tramo seguido por escena, de la 2 a la 10, como "Música (LD): escena N".
  - Entra en 2 s en la escena 2 y se apaga en los últimos 4 s de la 10. El gancho sigue sin música.
  - El tema está grabado muy bajo (−30 dB de media, pico 0,2), así que el archivo lleva +12 dB y en la escena va a 0,23. La escena 10 ya no sube a 0,55.
  - **Crédito para la descripción:** "Music: Lightless Dawn by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Efectos:** los 13 sintetizados se cambian por efectos de ElevenLabs (eleven_text_to_sound_v3, **124 créditos**). Son ambiente, respiración, salpicadura, gota, lluvia, corriente, aire, bomba, viento, grillos, trueno, burbujas y lápiz.
  - Se pidieron suaves y graves, porque los anteriores sonaban "chillones", "a lija" y "a ruido blanco".
  - Tienen la misma duración y el mismo nivel que los que se usaban (las versiones "suaves" donde las había). Los fondos se igualaron por la media; si eso los saturaba, quedaron más bajos.
  - Están en `sonidos_el/` (originales) y `sonidos_el_norm/` (los que se suben), con los nombres "Cueva (EL): x". Los nombres viejos los creó otra llave y no se pueden reemplazar.
  - Los tiempos y volúmenes de cada clip son los mismos de antes: el cambio está en `SUAVE` (`ambiente.mjs`). Los archivos sintetizados quedan en `sonidos/` como respaldo.
- **Gancho:** el ambiente sube de 0,45 a 0,8, porque el de ElevenLabs es más bajo.
- **Mezcla (`mezcla.mjs`):** la voz queda entre −13 y −14 dB, el fondo entre 14 y 19 dB por debajo, y el pico en 0,88. La mezcla anterior quedó en el scratchpad de la sesión.
- **Antes de subir:** comparé las 10 escenas de la base con el generador (compiladas, con `diferencias()`) y eran iguales.
- **Subido:** 22 sonidos y las 10 escenas (hay respaldos automáticos). En la base, los 154 clips apuntan a sonidos listos y ninguno es sintetizado.
- **No probado:** escucharlo en el editor.
