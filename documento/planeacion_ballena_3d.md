# "La ballena explosiva" en 3D (dic-2026)

**Objetivo:** rehacer en 3D la historia ya terminada en 2D ([`planeacion_ballena.md`](planeacion_ballena.md), [`guion_ballena.md`](guion_ballena.md)), usando lo que hace el 3D proyectado ([`planeacion_3d.md`](planeacion_3d.md)).

**Forma de trabajar:** una fase a la vez. Al terminar cada fase, el usuario la revisa y recién entonces se pasa a la siguiente.

## Propuesta

- **Mismo guion, mismo audio:** la voz de Damián (8 frases), los 9 efectos y la música ("Fluffing a Duck", de Kevin MacLeod, CC BY 4.0, con crédito al publicar) **se reutilizan tal cual**. **No se gastan créditos.** La imagen se ajusta a los tiempos reales de la voz.
- **Mismo formato:** vertical 9:16, unos **64 s**, 5 escenas en el capítulo "La ballena explosiva (3D)".
- **Mismas reglas:** historia real, solo los datos verificados del guion; diseño propio; sin gore (trozos caricaturescos); humor que se ríe del plan, no de la gente.
- **Estilo:** infografía plana, la paleta elegida en la versión 2D (colores vivos, sin contorno), llevada a volúmenes con luz.

## Qué cambia en 3D, escena por escena

| Escena | En 2D | En 3D |
|---|---|---|
| 1. El gancho | Detonador de cerca; la ballena estalla y la imagen se congela | La cámara arranca **pegada a la manija del detonador** y sale volando hacia atrás hasta ver la playa entera (travelling en `z` y `mira`). La ballena estalla y se congela; con la imagen en pausa, la cámara **gira alrededor de los trozos quietos en el aire** (órbita): el momento "bullet time" |
| 2. El problema | Rebobinado VHS; cota de 14 m; el olor crece; llega la camioneta | El rebobinado devuelve los trozos a la ballena **en 3D**. Una cámara baja pasa a lo largo del cachalote (sólido) para mostrar los **14 m**. Las líneas de olor suben en profundidad (partículas). La camioneta (sólido con ruedas) llega por la playa y el cartel "PLAYA = CARRETERA" se levanta como un pop-up (`rot_x`) |
| 3. El plan | La pizarra se dibuja | La pizarra de frente (cartón), con un leve giro de cámara para dar profundidad. Al final, la gaviota con servilleta se da vuelta (frente y reverso) |
| 4. La explosión | Dunas, ¡BUM!, lluvia de ballena; el auto aplastado | La cámara está **detrás del público en las dunas** y la ballena a lo lejos (paralaje real). En el ¡BUM!, una **columna de humo** (esferas que crecen y partículas) y trozos con **trayectorias 3D** que vuelan hacia la cámara. El trozo enorme cae sobre el auto (sólido) y lo aplasta (escala), con temblor de cámara y sombras |
| 5. El final | Se despeja el humo, gaviotas, palas, parque | Las gaviotas se van volando **hacia el fondo** (`z`). Los restos con las palas y la arena (sólidos). El parque de hoy con el cartel y el turista, de atardecer (luz con claves) |

**Mezcla de técnicas:**
- **Sólidos con luz y sombras:** la ballena, la camioneta, el auto, las dunas, los trozos, la columna de humo y el detonador.
- **Cartones:** las personas, las gaviotas, la pizarra y los carteles. Se reutilizan los assets planos de la versión 2D, con luz (`luz.cartones`).
- **Rótulos en pantalla** ("1970 · Florence, Oregón", "14 METROS", "PLAN: FALLIDO") y el **efecto VHS:** hoy en 3D se proyectarían como cualquier objeto. Hace falta una mejora general del motor: objetos **"en pantalla"**, que no pasen por la cámara 3D (como un HUD). Va en la fase 2.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | **Propuesta** (este documento) | **aprobada** |
| 2 | **Prueba de estilo 3D:** la ballena (sólido) en la playa con dunas, la camioneta, el auto, dos personas cartón y una gaviota, con luz y sombras. Más la mejora del motor "objetos en pantalla" para rótulos y VHS | **aprobada** |
| 3 | **Escenas 1 a 3** (gancho con "bullet time", el problema y el plan), revisadas en memoria | **aprobada** (con las mejoras 2 y 6) |
| 4 | **Escenas 4 y 5** (la explosión con trayectorias 3D, el auto, el final y el parque) | **hecha, a revisar** |
| 5 | **Audio:** reutilizar las voces, los efectos y la música de la versión 2D y colocarlos con los tiempos de las escenas 3D (`sonido.mjs` adaptado). Sin créditos nuevos | pendiente |
| 6 | **Guardar y exportar:** subir a un proyecto (necesita una llave de autoría del usuario) y exportar el MP4 (H.264 + AAC) desde el editor | pendiente |

**Antes de cada fase:** releer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) (bucles que cierran, acciones de una sola vez con `false`, contraste, cortes de cámara con `mantener`) y la sección 3D de la guía.

### Resultado de la fase 2 (2026-12-04)

**Hecho:**
- **Mejora del motor (general): objetos en pantalla.** `pantalla: true` en un objeto hace que no pase por la cámara 3D, con coordenadas de la pantalla (px del cuadro, 0,0 arriba a la izquierda) y dibujado encima de todo. Sirve para franjas de rótulos, velos y rayas de VHS. Está en el compilador, el descompilador, una prueba nueva y la guía. Toda la suite pasa: 150 de 150. Regresión visual: 1124 de 1124 iguales.
- **`herramientas/ejemplos/tres_d/ballena/estilo/generar.mjs`**, en vertical 9:16 y con la paleta de la infografía plana:
  - **el cachalote:** perfil de costado extruido, de unos 14 m (~1960 px; 1 m ≈ 140 px), con ojo, boca y vientre de cartón sobre el costado;
  - **el entorno:** mar y arena (suelos), dunas extruidas;
  - **los vehículos:** la camioneta de Carreteras y el auto (cajas con ruedas de cilindro);
  - **los cartones:** **los assets planos de la versión 2D** (trabajador, detonador, curioso, público, gaviota, cartel), copiados en `asset_01…06.json`;
  - **la luz:** sol de la tarde con sombras y luz también en los cartones;
  - **el rótulo:** "1970 · FLORENCE, OREGÓN", con la franja en pantalla y el texto anclado al cuadro.
- **Ajustes de composición:**
  - la cámara a la altura de los ojos y cerca, para que las personas se vean grandes en el vertical;
  - la ballena más lejos y más clara;
  - el sol del lado que ilumina el costado de la ballena.

**No se probó:** el editor en el navegador.

**Para decidir en la fase 3:** el cartel verde de la versión 2D no tiene letras. "PLAYA = CARRETERA" iría como texto pegado al cartel (`dialogos` con `quien`).

### Resultado de la fase 3 (2026-12-04)

**Hecho:**
- **`tres_d/ballena/version2d.json`:** de la versión 2D guardada en la base, las duraciones de las 5 escenas, los subtítulos del narrador y los rótulos (con los tiempos de la voz real) y los clips de sonido. Las escenas 3D usan esos mismos tiempos, así la fase 5 reutiliza el audio sin moverlo.
- **`tres_d/ballena/mundo.mjs`:** las piezas de la playa en 3D:
  - la playa (mar, arena, dunas);
  - el cachalote extruido y `lomo(u)` (un punto del lomo en el mundo);
  - la camioneta y el auto;
  - los **trozos con trayectorias 3D** (esferas y cajitas de piel y grasa caricaturescas, sin gore) y la **nube** (un cúmulo de esferas que crecen desde el lomo).
- **19 assets planos** de la versión 2D, copiados como `asset_01…19.json`.
- **`tres_d/ballena/escenas.mjs`**, en vertical, con un objeto invisible "objetivo" al que mira la cámara:
  1. **El gancho** (9 s): de cerca, el trabajador baja la manija y la cámara sale volando hacia atrás. Estalla a 0,96 s (bola de fuego, nube y 26 trozos), con temblor. A 1,78 s se congela, con destello, velo frío, "PAUSA" e ícono en pantalla. Después la cámara **orbita alrededor de los trozos quietos** ("bullet time").
  2. **El problema** (17 s): el **rebobinado** devuelve los trozos por su camino, la nube se encoge y la cámara desanda la órbita, con rayas e ícono de VHS en pantalla. La cámara recorre el cachalote con la **cota de 14 m** en 3D sobre el lomo. Siguen "DÍA 1, 2, 3", el olor que crece desde el lomo (partículas a su profundidad) y los curiosos que retroceden. Por último, el plano abierto: llega la camioneta, el cartel brota como un pop-up (`rot_x`) con "PLAYA = CARRETERA" pegado y se pinta la línea en la arena.
  3. **El plan** (6,8 s): la pizarra (cartón) se dibuja paso a paso con el puntero. Con el corte, la gaviota con servilleta, de espaldas, se da vuelta (`rot_y`).
- **Ajustes durante la revisión:**
  - la nube pasó de una fila de esferas iguales ("collar de perlas") a un cúmulo;
  - el recorrido de la ballena se alejó y se bajó, porque antes solo se veía una pared gris;
  - el olor se agrandó;
  - el texto del cartel quedó pegado al cartel;
  - la línea de la carretera se acercó, para que no quede bajo el subtítulo.

**No se probó:**
- el editor en el navegador;
- el audio (fase 5).

### Mejoras pedidas por el usuario (2026-12-04): la 2 y la 6 de la lista propuesta

- **(2) Humo suave y arena en la explosión, congelados en la pausa y rebobinados.**
  - Mejora general del motor: el **reloj de las partículas** (`reloj: [[t_escena, t_efecto], ...]`, `Fisica.tiempoDeEfecto`). Un tramo plano congela y uno que baja rebobina. Está en el compilador (solo partículas, tiempos en aumento), el descompilador, una prueba nueva y la guía.
  - En la escena 1, `[[1780, 1780]]` congela el humo y la arena con la imagen. En la escena 2, `[[0, 1780], [1200, 960]]` los rebobina junto con los trozos.
- **(6) Encuadres por encima del subtítulo.** La cámara apunta por debajo del tema: en el primer plano del detonador, en el plano abierto, en la órbita (330 px) y en el recorrido y el plano abierto de la escena 2. La acción queda en la mitad de arriba y la franja del narrador no la tapa. La pizarra de la escena 3 ya quedaba bien.
- **Arreglo encontrado al revisar:** la camioneta se veía al principio de la escena 2 (en la órbita); ahora está oculta hasta que entra.
- **Pruebas:** toda la suite pasa, 151 de 151. Regresión visual: 1124 de 1124 iguales (la primera corrida se cortó porque Docker se reinició; se repitió entera).

### Resultado de la fase 4 (2026-12-04)

**Hecho:** `tres_d/ballena/escenas45.mjs`, con los mismos tiempos de la versión 2D:
4. **La explosión** (16,2 s):
   - en las dunas, "A 400 METROS… «SEGUROS»": el público en primer plano y la ballena **muy lejos** (z = 9500). A 2,56 s, ¡BUM!: una columna de esferas y humo a lo lejos (paralaje real) y el público se espanta y mira arriba;
   - la cámara **mira al cielo**: llueven 22 trozos alrededor, cada uno con su sombra en la arena que crece al caer. Unos corren, otros se cubren y el reportero sigue sacando fotos;
   - corte al estacionamiento: el auto nuevo brilla (destello con `suma`) y el trozo enorme cae y lo aplasta (escala del auto, polvo, temblor). Al final, de cerca, la calcomanía con "¡UNA OFERTA DEL TAMAÑO DE UNA BALLENA!" sobre la estrella.
5. **El final** (15 s):
   - se despeja la nube y las gaviotas se van volando **hacia el fondo**. Aparecen "PLAN: FALLIDO" y la cota "TODAVÍA CASI 14 METROS";
   - dos trabajadores palean mientras un **montículo de arena crece y tapa la ballena**, y el olor sigue saliendo;
   - el **parque de hoy**, con la luz de la tarde: el cartel con "PARQUE MEMORIAL DE LA BALLENA EXPLOSIVA", el turista que saca una foto y la gaviota con servilleta que llega volando a comer arriba del cartel.

**Ajustes durante la revisión:**
- la cámara del estacionamiento se acercó;
- el texto del primer plano va sobre la estrella (rojo sobre el trozo rosado no se leía);
- trozos de la lluvia más grandes;
- letras del cartel del parque más grandes;
- los textos pegados a objetos centrados (también el "PLAYA = CARRETERA" de la escena 2).

**No se probó:**
- el editor en el navegador;
- el audio (fase 5).

### Correcciones del usuario (2026-12-04)

1. **"Los periodistas están mirando hacia la derecha y la ballena está en el fondo."**
   - **Causa:** los personajes planos de la versión 2D están dibujados mirando a la derecha, pero la ballena lejana estaba al fondo y al centro.
   - **Arreglo:** la ballena (y su columna de humo) va **a la derecha del cuadro**, hacia donde miran, y el público del lado izquierdo. En el ¡BUM! la cámara encuadra la columna junto a la ballena.
   - **Lección:** al pasar personajes planos a 3D, ubicar lo que miran del lado hacia el que están dibujados.
2. **"Los pedazos de carne son bolas."**
   - **Arreglo:** `trozoSolido(k, r, lados)` en `mundo.mjs`: pedazos irregulares extruidos (piel gris en las caras grandes y grasa rosada en el borde), con forma fija por trozo. Dan tumbos en 3D (`rot_x`, `rot_y` y rotación) y terminan acostados en la arena.
   - **Dónde:** la explosión, la lluvia, los restos y el trozo enorme (12 lados, rosado).
3. **"Pulir los errores."** Encontrados y corregidos:
   - **Las ruedas** estaban giradas sobre el eje equivocado (rotación 2D, sobre z) y desde el costado se veían de canto, como rectángulos negros. Ahora se acuestan con `rot_x` 90 y tienen taza afuera. Afectaba a la camioneta, al auto y a la prueba de estilo.
   - **Después del rebobinado** quedaban un manchón de humo y granos de arena: el reloj de las partículas paraba justo cuando nace la primera. Ahora para 50 ms antes.
   - **En la escena 4:** el público quedaba cortado al empezar y en el ¡BUM! la cámara miraba la arena.
   - **La calcomanía** se aplastaba con el auto y los textos se enciman: ya no cuelga del auto, baja con la ventanilla y es más grande, y la cámara de cerca se acercó.
   - **Una franja blanca** abajo del primer plano (el piso recortado por `cerca`): en esa escena `cerca: 8`.
4. **"El auto se ve muy simple."**
   - **Arreglo:** `sedan()` en `mundo.mjs`, un sedán de los 70 con perfil propio extruido: paragolpes, capó, parabrisas, techo, luneta y baúl. Lleva ventanillas, parante, franja cromada, línea de puerta y manija en los dos costados; paragolpes de cromo, faros, luces traseras, tazas y antena. Se aplasta con la escala desde el piso.

**Pruebas:** toda la suite pasa, 151 de 151 (esta ronda no tocó el motor).

**Aviso del entorno:** hoy Docker Desktop se reinició solo dos veces y detuvo los contenedores. Se levantaron con `docker start db_mongo_docker backend_container frontend_container`.
