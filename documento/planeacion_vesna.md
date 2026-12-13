# Planeación: "Cayó desde 10.000 metros" (Vesna Vulović, TikTok)

- **Formato:** TikTok vertical (9:16), 60 a 75 s, 6 escenas.
- **Narrador:** Damián, con tono de asombro y suspenso.
- **Estilo:** papel recortado, con paleta de los años 70.
- **Guion:** [`guion_vesna.md`](guion_vesna.md).
- **Generadores:** `herramientas/ejemplos/vesna/`.
- **Proyecto:** "Cayó desde 10.000 metros".

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md).

## Reglas de esta historia

- **Historia real con víctimas** (27 muertos): la explosión es un destello y piezas de papel; no se muestran cuerpos ni heridas.
- **Solo datos verificados** (ver la tabla del guion).
- **Para no pasar de 75 s:** narración en frases cortas, una por cuadro. Las voces reales duran más que lo estimado; en Dahmer pasamos de 104 s a 123 s.
- **El audio tiene que sonar en todo el video.** Los bucles que duran solo un tramo se arman con copias sin bucle.
- **Exportar el MP4 en Chrome o Edge,** con la aceleración de hardware activa; si no, recodificarlo con ffmpeg.

## Fases

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado, con gancho en el segundo 0 (6 escenas, unos 74 s) | hecha, a revisar |
| 2 | Estilo y personajes: Vesna (uniforme celeste de JAT, 1972), la otra azafata, Bruno Honke, médicos y periodistas. Objetos: el DC-9 de JAT (rojo, blanco y azul) que se parte en piezas, el trozo de fuselaje, el carrito, el contador de altura, el libro de récords con la medalla, la caja negra y los recortes. Fondos: el cielo de invierno con montañas, la cabina, la ladera nevada con árboles, el hospital y la mesa con periódicos | hecha, a revisar |
| 3 | Escenas 1 a 3 (gancho, Vesna, la caída) | hecha, a revisar |
| 4 | Escenas 4 a 6 (rescate, récord, giro) | hecha, a revisar |
| 5 | Audio: voces de Damián, música, y efectos (viento de altura, motor, explosión sorda, silbido de la caída, golpe en la nieve, viento, monitor del hospital, página que se pasa). Estimar los créditos antes de generar | hecha, a revisar |
| 6 | Revisión completa y exportar | pendiente |

## Fase 1: resultado (2026-11-26)

- **Guion en 6 escenas**, de unos 74 s.
  - **Gancho:** *"A diez mil metros, una bomba… Solo una sobrevivió."*
  - **Giro:** la teoría de 2009, desmentida, y *"el récord sigue siendo suyo"*.
- **Datos verificados en la web:** Guinness, Wikipedia, AOL y All That's Interesting.
- **Quedan por confirmar:** la ladera nevada con árboles, la lista exacta de fracturas y los días de coma (el guion dice solo "días").
- **Recorte por largo:** la primera versión de la narración tenía 1.008 caracteres, unos 90 s con las pausas. Se recortó a **749** (unos 57 s de voz y alrededor de 70 s en total). Salieron el carrito, la lista de fracturas y el nombre del aldeano; el dato de McCartney se mantuvo. **Lección:** medir los caracteres del guion antes de seguir. Damián lee unos 13 por segundo; para 60 a 75 s, el guion debe tener como máximo unos 800.
- **Corrección del usuario (el giro necesita cuidado):** Guinness reconoce los 10.160 m, pero la investigación de 2009 cuestiona la altura y la bomba.
  - El gancho ya no afirma la bomba: "un avión estalla en el aire".
  - El giro presenta las dos versiones: la oficial (bomba a 10.000 m) y la de 2009 (derribado por error a 800 m). Las autoridades la negaron y Guinness mantuvo el récord.
  - Cierra con el misterio real: *"la única testigo no podía aclararlo: Vesna nunca recordó la caída"*. Por eso se sacó "No recordaba nada" de la escena 4.
  - **Lección:** en un caso disputado, el gancho no afirma lo que el giro va a poner en duda, y el cierre no da por cierta ninguna versión.

## Fase 2: resultado (2026-11-26)

- **Módulo común nuevo:** `herramientas/ejemplos/comun/papel.mjs`, para no copiar código entre historias. Trae:
  - utilidades: trazo, rect, aro y degradados;
  - acciones con claves (`conAcciones`);
  - el esqueleto de una **persona de perfil**, con pelo corto, moño, melena, canoso, etc.; falda y medias; gorrito de azafata; gorro de lana; pañuelo y botones; ojos normales, huecos o ninguno; accesorios en las manos;
  - acciones base: Quieto, Caminar, Señalar, Explicar, Espanto, Saludar, Mirar arriba y Arrodillarse;
  - la sombra de papel, los dígitos de 7 segmentos y las letras de palo.
- **Generador:** `herramientas/ejemplos/vesna/generar.mjs`. Escribe 26 assets, dos galerías y la escena "Prueba de estilo: Cayó desde 10.000 metros" (6 s), en el capítulo Pruebas del proyecto.
- **Personajes:**
  - Vesna: uniforme de azafata de los 70, con chaqueta, falda, gorrito, pañuelo rojo y moño;
  - Vesna con muletas;
  - Vesna mayor;
  - la otra azafata;
  - Bruno Honke: abrigo y gorro de lana.
- **Acciones propias:** Subir, Empujar (el carrito), Muletas y Sonreír.
- **Objetos:**
  - el **DC-9 de JAT** (blanco con franja azul y roja, cola roja, "JAT"), con dos acciones: "Volar" y "Estallar", en la que un destello separa cuatro piezas que giran y caen entre papelitos;
  - el trozo de fuselaje que cae girando, con una silueta en una ventana;
  - la escalerilla y el carrito;
  - el libro de récords con 10160 y el sello, y la medalla;
  - la cama de hospital con el monitor y el pulso;
  - la maleta y el avión de combate, para el giro.
- **Fondos:**
  - cielo alto con sol y mar de nubes;
  - cielo de caída, con nubes que suben en un bucle exacto;
  - ladera nevada con pinos y copos;
  - pista con la terminal y la torre;
  - cabina con ventanillas;
  - hospital;
  - papel.

## Fase 3: resultado (2026-11-26)

- **Generador:** `herramientas/ejemplos/vesna/escenas.mjs`. Las escenas van en el capítulo "Cayó desde 10.000 metros":
  - 1 `6b08d40f961a03f716e7b568`;
  - 2 `6b08d41a961a03f716e7b5b0`;
  - 3 `6b08d424961a03f716e7b614`.
- **El módulo común suma piezas de escena:** `fig` (persona con sombra), `camaraPlanos`, `narrador`, `titulo`, `vineta`, `plano` (color de pantalla completa) y **`contador()`**, un texto que cambia de valor, como la altura que baja.
- **Escena 1, el gancho (9,2 s):**
  - el DC-9 cruza el cielo alto y estalla en piezas de papel, con un destello y la cámara que tiembla;
  - corte al trozo que cae girando entre nubes que suben, con la altura bajando desde 10.160 m;
  - "CAYÓ DESDE / 10.000 METROS".
- **Escena 2, Vesna (12 s):**
  - sube la escalerilla del DC-9 hasta la puerta y saluda, con "VESNA VULOVIĆ / AZAFATA · 22 AÑOS";
  - sobre papel, las dos azafatas con su cartel "VESNA": el boleto "VUELO 367" pasa de la otra a ella, la otra la señala y Vesna se espanta.
- **Escena 3, la caída (14 s):**
  - Vesna empuja el carrito por la cabina; destello blanco y temblor;
  - el trozo cae girando con la altura bajando;
  - el trozo se clava de costado en la ladera nevada, con una ráfaga de nieve, "0 m" y fundido a blanco.
- **Correcciones propias al revisar los renders:**
  - el contador de altura se veía tenue y tapaba el título;
  - la puerta del avión no coincidía con la escalerilla;
  - los carteles tapaban las cabezas;
  - el fondo de la pista se cortaba, así que ahora va en dos copias.

## Fase 4: resultado (2026-11-26)

- **Escenas:**
  - 4 `6b08d689961a03f716e7b8bb`;
  - 5 `6b08d692961a03f716e7b929`;
  - 6 `6b08d69c961a03f716e7b96f`.
- Duración total antes de las voces: **78,8 s**. Las voces la van a ajustar.
- **Escena 4, el rescate (12 s):**
  - el trozo clavado en la ladera mientras nieva;
  - Bruno Honke llega por la nieve y se arrodilla, y del trozo asoma una mano con la manga del uniforme;
  - en el hospital, la cama con el monitor y un calendario que pasa los días desde el 27 de enero de 1972.
- **Escena 5, el récord (11,4 s):**
  - Vesna camina con muletas;
  - sobre papel, el libro de récords se abre con "LA CAÍDA MÁS ALTA SOBREVIVIDA SIN PARACAÍDAS / 10.160 m";
  - la medalla baja y se balancea, con "1985 · PAUL McCARTNEY". McCartney no se dibuja, solo se nombra.
- **Escena 6, el giro (20,2 s):**
  - dos carteles enfrentados: VERSIÓN OFICIAL ("UNA BOMBA", la maleta, 10.160 m) y 2009 ("¿DERRIBADO?", el caza, 800 m);
  - el sello de Guinness cae sobre el oficial, con "RÉCORD VIGENTE";
  - Vesna mayor mira el cielo nevado, con "Vesna Vulović, 1950 – 2016" y fundido a blanco.
- **Mejora general del motor:** los textos aceptan **`salida`**, los ms del desvanecimiento final (220 por defecto; 0 = de golpe), igual que `entrada`. Los valores de un contador duran unos 120 ms, y con el desvanecimiento fijo nunca se veían enteros. `contador()` ahora usa `salida: 0`. Cambios en `Dialogos.js` y `Compilador.js`; pasan las 124 pruebas.

## Fase 5: resultado (2026-11-26)

- **Voces (Damián, eleven_v4):** 15 frases, 832 créditos. Las voces suman 66,5 s.
- **Tiempos:** se apretaron para que cada frase empiece justo después de la anterior, pero el video quedó en **85,4 s** (12,1 / 12,1 / 12,1 / 11,6 / 11,4 / 26,1). `--reubicar` deja unos 0,6 s de margen al final de cada frase y son 15 frases. **Lección:** con 15 frases, los márgenes suman unos 10 s más que la voz sola. Para 60 a 75 s hay que calcular voces + 0,8 s por frase + los remates.
- **Efectos (8, con `duration_secs`), 146 créditos:**
  - en bucle: motor en altura, viento de caída, viento de montaña y monitor;
  - sueltos: explosión sorda, golpe en la nieve, pasos en la nieve y libro que se abre.
- **Música:** "Ice Flow" de Kevin MacLeod (CC BY 4.0, **hay que darle crédito**), descargada de incompetech.com (5,7 MB). Suena continua en todo el video, a volumen 0,22 porque el tema es fuerte (−12 dB), con fundido al final.
- **`herramientas/ejemplos/vesna/sonido.mjs`:** coloca cada sonido leyendo los momentos reales de cada escena: la explosión, el destello de la cabina, el golpe en la nieve, los cortes y el libro.
- **Créditos de la fase:** **978**.
