# Planeación: "La ballena explosiva" (TikTok)

- **Formato:** TikTok vertical (9:16), 45 a 60 s, 5 escenas. Solo vertical.
- **Narrador:** Damián, con humor absurdo.
- **Guion:** [`guion_ballena.md`](guion_ballena.md).
- **Generadores:** `herramientas/ejemplos/ballena/`, con las piezas comunes de `herramientas/ejemplos/comun/papel.mjs` y `comun/estilos.mjs`.

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md).

## Reglas de esta historia

- **Historia real:** solo los datos de la tabla del guion.
- **Diseño propio:** no copiar el noticiero de 1970 ni dibujar a personas reales reconocibles.
- **Sin gore:** trozos de grasa caricaturescos.
- **Humor absurdo:** el chiste es el plan, no la gente.
- **El largo:** unos 58 s; si pasa de 60 s, se quita la frase opcional del parque.

## Fases

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado, con gancho en el segundo 0 (5 escenas, unos 58 s) | hecha |
| 2 | **Prueba de 3 estilos** con la ballena en la playa, la pizarra del plan y la lluvia de ballena sobre el auto. Después: la ballena (entera, estallando, los restos), trabajadores con casco y palas, el detonador, el público, el auto, gaviotas, la playa con dunas, la pizarra y el cartel del parque | hecha, a revisar (elegido: infografía plana) |
| 3 | Escenas 1 a 3 (gancho, el problema, el plan) | hecha |
| 4 | Escenas 4 y 5 (la explosión, el final) | hecha |
| 5 | Audio: voz de Damián, música de biblioteca con licencia libre (cómica) y efectos (olas, gaviotas, explosión, golpe sobre el auto, palas). Estimar los créditos antes de generar | hecha |
| 6 | Revisión completa y exportar (H.264 + AAC si el aviso lo pide) | hecha (el usuario la terminó, 2026-12-03) |

## Fase 2, prueba de estilos (2026-12-01)

- **Generador:** `herramientas/ejemplos/ballena/generar.mjs`. Todo se construye una vez y se viste con **cartoon cálido, acuarela e infografía plana** (`comun/estilos.mjs`).
- **Assets por estilo (16):** Ballena (Quieta, Oler, Sacudida), Explosión (Estallar), Detonador (Bajar), Auto de los 70 (Aplastarse), Gaviota (Quieta, Picotear, Volar, Comer con servilleta), Pizarra del plan (Dibujar: ballena → ¡BUM! → pedacitos → gaviotas → visto bueno), Trabajador con casco (Detonar, Palear), 4 personas del público (Cubrirse, Correr), Trozo chico, Trozo grande y los fondos playa, dunas y estacionamiento.
- **Persona común:** nueva opción `casco` (casco de obra) en `comun/papel.mjs`.
- **Escenas de prueba** (capítulo "Pruebas de estilo", 9 s): A, la playa y la explosión; B, la pizarra del plan; C, el trozo que aplasta el auto.
- **Elegido: infografía plana** (opción 3). Se sumaron, solo en ese estilo: Restos de ballena (con el cráter), Camioneta de Carreteras (escudo propio, Andar), dos trabajadores con pala (Palear), Turista y Reportero con cámara (Foto, con destello), 4 curiosos (Taparse la nariz, Cubrirse, Correr), cartel de carretera, cartel del parque con ballenita, montículo de arena, puntero de la pizarra y el fondo del parque.
- **Arreglos:** explosión más liviana (translúcida), las manos del trabajador sobre la manija del detonador, cartel de la promoción más grande ("¡OFERTA / BALLENA!").
- **Persona común:** nueva función `alcanzar([x, y])` en `comun/papel.mjs`: calcula los ángulos del brazo para que la mano llegue a un punto (nariz, cara, etc.).
- **Galería:** "0. Galería (plano)" (capítulo "Pruebas de estilo", 21 s, 7 planos).

## Fase 3, escenas 1 a 3 (2026-12-01)

- **Generador:** `herramientas/ejemplos/ballena/escenas.mjs` (después de `generar.mjs`). Capítulo "La ballena explosiva".
- **1. El gancho (8 s):** de cerca, el trabajador baja la manija; plano abierto, la ballena estalla y la imagen **se congela como un video en pausa** (destello, velo frío, ícono de pausa), con los trozos en el aire. Rótulos "1970 · Florence, Oregón" y "½ TONELADA DE DINAMITA".
- **2. El problema (16 s):** **rebobinado de VHS** (los trozos vuelven a la ballena y la nube se encoge, "3 DÍAS ANTES"); la cota "14 METROS"; "DÍA 1, 2, 3" con el olor que crece y los curiosos que retroceden; llega la camioneta, brota el cartel "PLAYA = CARRETERA" y se pinta la línea de la carretera en la arena.
- **3. El plan (7,6 s):** la pizarra se dibuja al ritmo de la frase (un paso cada 0,7 s) con el puntero; al final, corte a la gaviota con servilleta.
- **Comunes nuevos** (`comun/papel.mjs`): `rayasVHS` (velo y rayas de rebobinado) e `iconoVHS` ("pausa" o "rebobinar").
- **Sin tocar los assets:** la nube congelada y el ritmo de la pizarra van con `claves_partes` en la escena.
- **Largo:** con los tiempos estimados, las escenas 1 a 3 suman unos 31,6 s (el guion calculaba 27 s); la fase de audio los ajusta a la voz real.
- **Ajustes pedidos (2026-12-01):**
  - **El trabajador** ya no se inclina rígido al detonar. Da un paso como en una estocada: la rodilla de adelante se dobla con la espinilla vertical y la pierna de atrás queda en punta de pie.
  - **Sus manos** siguen la manija hasta abajo; las calcula `alcanzar` en el marco del cuerpo, que gira y baja.
  - **La gaviota** tiene bracitos de palo con tenedor y cuchillo, que se mueven por turnos al "Comer con servilleta".

## Fase 4, escenas 4 y 5 (2026-12-01)

- **4. La explosión (16,5 s):**
  - En las dunas, "A 400 METROS… «SEGUROS»". Suena un ¡BUM! a lo lejos, el público se espanta y mira arriba, y llueve ballena: unos corren, otros se cubren y el reportero sigue sacando fotos.
  - En el estacionamiento, el auto nuevo brilla y cae el trozo enorme (con temblor de cámara y el dueño espantado).
  - De cerca, la calcomanía "¡UNA OFERTA DEL TAMAÑO DE UNA BALLENA!".
- **5. El final (16 s):**
  - Se despeja el humo y las gaviotas se van volando del lomo. Aparecen "PLAN: FALLIDO" y la cota "TODAVÍA CASI 14 METROS".
  - Llegan dos trabajadores con pala y la arena tapa los restos, aunque el olor sigue saliendo.
  - Plano del parque de hoy (la frase opcional): el cartel, un turista que saca una foto y la gaviota con servilleta y cubiertos que llega a comer arriba del cartel.
- **Común nuevo:** `temblor(camara, t, dur, fuerza)` en `comun/papel.mjs`.
- **Largo estimado:** las 5 escenas suman unos 64 s. Si con la voz real pasa de 60 s, se corta el plano del parque (la frase opcional), que ya está separado al final de la escena 5.

## Fase 5, audio (2026-12-01)

- **Voz:** Damián (ElevenLabs, eleven_v4), 8 frases, una toma cada una: **738 créditos** (54,7 s de voz). Archivos en `ballena/voces/`; flujo de ElevenLabs "La ballena explosiva".
- **Efectos (9), 77 créditos:** olas (bucle), gaviotas que huyen, explosión cercana, explosión lejana, lluvia de trozos, auto aplastado, rebobinado VHS, pausa VHS y palas en la arena (bucle). La estimación previa de ElevenLabs decía 235 créditos; el cobro real fue de 77.
- **Música:** "Fluffing a Duck", de Kevin MacLeod (incompetech.com, **CC BY 4.0: hay que dar crédito al publicar**), a volumen 0,18 y continua en todo el video (el tema dura 67 s).
- **Gasto total:** 815 créditos.
- **Largo:** el usuario pidió "no escatimar". Se conserva el parque y se acortaron las pausas sin voz. El video dura **64 s**; las voces no dejan acortarlo más. Sin el parque quedaría en unos 57 s.
- **Colocación:** `ballena/sonido.mjs`, después de `voces.mjs --reubicar`. Lee las acciones (Estallar, Aplastarse, Volar, Palear), las caídas de los trozos y los cortes de cámara. Los efectos van a la mitad de su volumen (lección de "dinero").
