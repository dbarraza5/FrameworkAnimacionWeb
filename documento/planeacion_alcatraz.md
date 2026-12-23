# Planeación: "La fuga de Alcatraz" (1962)

> Pedido el 2026-12-17. Historia real. El usuario quería algo fuera del terror y eligió Alcatraz entre cinco propuestas (Guerra del Emú, Opportunity, Alcatraz, Mona Lisa, Wojtek). Guion: [guion_alcatraz.md](guion_alcatraz.md).

**Decisiones del usuario:**
- **Ángulo:** el plan paso a paso. El gancho son las cabezas falsas en las camas; después se cuenta cómo lo prepararon durante meses, y el final es el misterio: nunca los encontraron.
- **Sonido:** al principio **sin sonido, con subtítulos**, como "27 horas". El 2026-12-21 el usuario pidió **narrador (Damián) + efectos + música**, y eligió la música "Hitman". Los subtítulos siguen.
- **Formato:** vertical 9:16, menos de 3 min (meta ~2:20), con el gancho en el segundo 0. Son las mismas que en las otras historias; el usuario no las cambió.

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md), [`reglas_animacion.md`](reglas_animacion.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md). Se trabaja **una fase a la vez** y el usuario revisa cada una.

## Reglas de esta historia

- Son personas reales y fueron presos (ladrones de bancos). **Se cuenta el ingenio del plan, sin convertirlos en héroes.** Se dice qué eran, sin juzgar.
- **No se inventan diálogos ni pensamientos.** Lo que no se sabe (si sobrevivieron, la hora exacta de salida) se dice como duda.
- **No se copian sus caras de las fotos de la ficha policial.** Son figuras simples que se distinguen por el pelo y la ropa.
- **No se copia la película *Escape from Alcatraz* (1979)** ni su puesta en escena. Todo sale de los hechos documentados.
- **Las cabezas falsas no deben parecer cabezas cortadas.** Se tienen que ver de papel y jabón: pintadas, con costuras y sin sangre. Cuando una se cae, tiene que quedar claro que es un muñeco.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado: gancho en el segundo 0, largo medido y fuentes | **aprobada** (2026-12-17, v2 con cambios tomados de ChatGPT) |
| 2 | Prueba de estilo: el gancho (~10 s) en 2 o 3 estilos para elegir | **aprobada** (2026-12-17): **E5, 3D simple sin filtro** |
| 3 | Mundo y personajes del estilo elegido: la isla, el bloque de celdas, la celda con la rejilla, el pasillo de servicio, el techo, la costa; Morris, los Anglin, West, el guardia; las cabezas, la balsa | **aprobada** (2026-12-17, "sigamos") |
| 4 | Escenas 1 a 5 | **aprobada** (2026-12-17, "sigamos con las otras escenas") |
| 5 | Escenas 6 a 10 | **hecha, a revisar** |
| 6 | Audio: voz, efectos y música | **hecha (2026-12-21), a escuchar** |
| 7 | Exportar a 1080×1920 | pendiente |

## Fase 2: resultado (2026-12-17)

- Proyecto **"La fuga de Alcatraz"** (nuevo), capítulo **"Fase 2: prueba de estilo"**. Es el mismo gancho de 9 s, sin sonido, en tres estilos:
  - **E1. Papel recortado** (6b247caeafa88a79a79169ce)
  - **E2. Documental 1962 (película vieja)**, en grises cálidos con grano, parpadeo y viñeta (6b247cafafa88a79a791705c)
  - **E3. Cómic noir (semitono y tinta)** (6b247cb0afa88a79a79176ea)
- **Código:** `herramientas/ejemplos/alcatraz/gancho.mjs`. Es una sola toma desde el pasillo, a través de los barrotes:
  - el brazo del guardia toca la cabeza en la almohada;
  - la cabeza cae, rebota y rueda;
  - la cámara baja y se acerca a ella, y aparece "ERA DE MENTIRA." con el rótulo "Alcatraz · 12 de junio de 1962".
- **Corrección propia (regla 9, formas con doble sentido):** el borde blanco del cuello hueco parecía una aureola. Ahora el hueco es oscuro y del color de la piel, con un filo fino de yeso, y la mejilla tiene un pedazo roto que deja ver el yeso y el papel.
- **Sin probar:** la reproducción en el editor; solo se revisaron cuadros sueltos.
- **El usuario pidió "un estilo de la Cámara 4".** Alcatraz no tenía cámaras en 1962, así que eligió el look de Cámara 4 **con rótulos de época**: sin "CAM" ni "REC", solo el lugar, la fecha y la hora.
  - **"E4. Estilo Cámara 4 (rótulos de época)"** (6b247f2eafa88a79a7917d7f), en `alcatraz/gancho3d.mjs`:
    - mundo 3D de cartones con el filtro `CCTV` de `camara4/tomas.mjs`;
    - cámara alta en el pasillo, frente a la celda;
    - la celda (1,5 × 2,7 m), con el lavabo y la rejilla al fondo, la cama a la derecha y los barrotes de frente;
    - el guardia, a la derecha de la puerta, mete el brazo;
    - la cabeza cae y rueda; hay un salto de señal y un acercamiento en dos pasos hasta la cabeza;
    - rótulos "BLOQUE B · ALCATRAZ", "12 JUN 1962" y la hora, que llega a 07:00:00 con "ERA DE MENTIRA.".
  - **Ajustes propios al revisar los cuadros:**
    - el guardia tapaba la cama y lo corrí;
    - la cámara en diagonal hacía que los barrotes taparan la cama; ahora está de frente;
    - la manta era más clara y le agregué una luz en la celda para que se distinga con el filtro;
    - saqué los barrotes de la celda vecina que estaban en primer plano.
  - **Pendiente si se elige:** a 200 px de ancho la paleta muestra puntos de color, por el tamaño (igual que en Cámara 4). Hay que revisarlo a 720.
- **Aclaración del usuario:** de Cámara 4 le gustaba que **"estaba en 3D y era simple"**, no el filtro de vigilancia.
  - **"E5. 3D simple (sin filtro)"** (6b24806aafa88a79a7918439):
    - el mismo mundo 3D de cartones, en color y limpio, con viñeta suave y luz cálida;
    - la cámara se mueve libre (entra hacia la celda, sigue la caída y se acerca a la cabeza);
    - sin reloj ni saltos de señal.
  - **Ajuste de la celda para las dos versiones 3D:** la cama pasó a la pared izquierda y el guardia a la izquierda de la puerta, con el brazo derecho que llega a la cabeza. La cabeza cae a la derecha, al piso libre. El lavabo y la rejilla quedaron a la derecha del fondo. Así el guardia ya no tapa la cama.
  - Se volvió a subir la E4 con la celda nueva (respaldo: versión 1).
- **Correcciones del usuario a E4/E5 (2026-12-17):** "las proporciones las tienes que vigilar", "el guardia es muy alto y está afuera de la celda", "los barrotes parecen subidos: ¿cómo funcionan? Debería tener puerta", "el ángulo desde arriba no me parece el mejor". Quedaron como **reglas 35 y 36** de `reglas_animacion.md`.
  - **Escala de 140 u/m** escrita en el código:
    - celda de 1,5 × 2,7 × 2,1 m;
    - cama de 0,75 × 1,9 m, 40 cm de alto, contra la pared derecha;
    - guardia de 1,78 m;
    - cabeza de ~23 cm.
  - **Reja de verdad:** dos paños con marco, planchuelas y barrotes, y la puerta corrediza abierta delante del paño fijo, con su riel arriba.
  - **El guardia entra** a la celda, se inclina desde la cadera y toca la cabeza en la almohada. La cabeza cae al piso libre y rueda hacia la puerta.
  - **La cámara** está en el pasillo, a la altura de los ojos (1,55 m), y mira por el hueco de la puerta.
  - **Trampa del motor:** la `caja` se apoya por su base. Las había puesto por el centro, y eso levantaba los barrotes y la cama.
  - Las dos versiones se volvieron a subir: E4 con respaldo en la versión 2 y E5 en la versión 1.
- **Elección del usuario (2026-12-17):** "ahora sí me gusta más" y después **"e5"**. Se sigue con el 3D simple, en color, sin filtro y con la cámara libre.

## Fase 3: resultado (2026-12-17)

- Código: `herramientas/ejemplos/alcatraz/mundo.mjs` (lugares y personajes a 140 u/m) y `galeria.mjs` (la galería).
- **"0. Galería de lugares y personajes"** (6b248617afa88a79a7918dca), capítulo **"Fase 3: lugares y personajes"**. Son 27 s, con una estación cada 3 s:
  1. **Bloque B:** cuatro celdas en fila con los presos adentro, el piso de arriba con su baranda y las lámparas.
  2. **Los cuatro y el guardia** contra una pared con marcas cada 50 cm. Morris mide 1,70 m, John 1,78, Clarence 1,80, West 1,75 (más ancho) y el guardia 1,78. Se distinguen por el pelo, el alto y el cuerpo, **sin caras reales**. Llevan camisa celeste y pantalón azul oscuro.
  3. **La rejilla de ventilación** debajo del lavabo, en tres estados: normal, agujereada y tapada con cartón pintado.
  4. **La cabeza falsa** en la almohada, con el bulto bajo la manta.
  5. **El pasillo de servicio** detrás de las celdas: ~1 m de ancho, caños y una lámpara.
  6. **El taller de arriba:** vigas, impermeables en el piso, la balsa ovalada de 1,8 × 4,2 m, la concertina, un remo, los chalecos y las cuatro cabezas sobre una caja.
  7. **El techo de noche:** el ventilador con la tapa sacada, la torre con el reflector que barre y las luces de la ciudad.
  8. **La isla** de lejos: la roca, el bloque de celdas, el faro, la torre de agua y dos haces sobre el agua.
  9. **La costa noreste:** rocas, la planta eléctrica con su chimenea y la balsa en el agua.
- **Trampas encontradas:**
  - una cámara a menos de `cerca` (20) de una pared, o pegada a una pared lateral, hace que esa pared tape toda la pantalla;
  - si un lugar mira hacia z negativo, necesita también un fondo negro detrás de la cámara;
  - con celdas contiguas, las paredes de los costados tapan los fondos: para verlas juntas hace falta una cámara lejana con poco campo (fov 13).
- **No probado:** la reproducción dentro del editor.

## Fase 4: resultado (2026-12-17)

- Código: `herramientas/ejemplos/alcatraz/escenas.mjs` (usa `mundo.mjs`, y la escena 1 sale de `gancho3d.mjs`). Capítulo **"Escenas 1 a 10"**: las dos fases de escenas van juntas, como pidió el usuario en Nutty Putty. Duran 50 s en total:

| # | Escena | Id | Qué se ve |
|---|---|---|---|
| 1 | Gancho (9 s) | 6b249316afa88a79a791b2c3 | La E5 aprobada, con "Alcatraz, 12 de junio de 1962" chico arriba |
| 2 | Alcatraz (8 s) | 6b249317afa88a79a791b5f5 | La isla de noche; la cámara se acerca, los reflectores barren el agua y se ve la ciudad |
| 3 | Los cuatro (9 s) | 6b249317afa88a79a791b9a7 | Plano general del bloque; corte a un travelling frente a cada celda, con el nombre debajo y la luz de la celda que se enciende |
| 4 | Las rejillas (14 s) | 6b249319afa88a79a791d0e3 | La rejilla de cerca y una cuchara que raspa (caen pedacitos); sacan la rejilla y el agujero crece con el taladro de motor de aspiradora; lo tapan con un cartón pintado. Corte: Morris toca la concertina y las notas salen por el pasillo |
| 5 | Las cabezas (10 s) | 6b24931aafa88a79a791df30 | Las manos moldean una cabeza de yeso gris, la pintan con un pincel y le pegan el pelo; la cámara se aleja y se ven las cuatro cabezas en fila en el taller |

- **Trampas** (anotadas en la guía): las cosas pegadas a una pared necesitan 3 a 5 u de separación, o una cámara a su altura, porque si no la pared las tapa; y las claves x / y de una parte son desplazamientos.
- **No probado:** la reproducción dentro del editor.
- **Correcciones del usuario (2026-12-17)** a las escenas 1 a 5:
  - 0:04, la pared encima de la cama y la cama plana;
  - en el acercamiento desaparecía parte de la pared;
  - 0:20, aparecían celdas arriba;
  - 0:40, el pulgar izquierdo hacia afuera;
  - 0:48, las manos separadas y un remo.
  
  Quedaron como las **reglas 37, 38 y 39**. Se volvieron a subir las cinco escenas (el respaldo es la versión 1).
- **Pedido del usuario:** que el revisor vigile lo que aparece o desaparece de golpe y las capas. Se hizo así:
  - `saltosYCapas3d()` en `herramientas/lib/revisiones.mjs` agrega `[salto3d]` y `[capas3d]` al validador;
  - el agente `revisor-animacion` lo revisa siempre, con cuadros seguidos en cada movimiento de cámara.
  
  Probado: en la versión vieja de la escena 1 marca la pared sobre la manta y la pared que desaparece a los 5,8 s. En las escenas nuevas no marca nada de eso.
- **Segunda corrección (2026-12-17):** "en el segundo 0:21 y 0:22 aparecen las demás celdas". Unir el muro y las rejas en un objeto no alcanzó, porque las partes también se ordenan por su ancla. Ahora el muro va en un tramo por celda, con la reja 2 u delante. Se volvieron a subir las escenas 3 y 4 (respaldo: versión 2). La regla 37 y el revisor ahora piden contar elementos en los cuadros de cada movimiento.

## Fase 5: resultado (2026-12-17)

- Código: `herramientas/ejemplos/alcatraz/escenas2.mjs`. Usa las ayudas que exporta `escenas.mjs`; `armar()` ahora acepta `tres_d` y `estilo` por escena. El capítulo **"Escenas 1 a 10"** queda completo: dura 1:58.

| # | Escena | Id | Qué se ve |
|---|---|---|---|
| 6 | La balsa (12 s) | 6b24a135afa88a79a792453b | El taller en penumbra. Los impermeables se juntan en la balsa, que se cierra, y aparecen los chalecos. La concertina hace de fuelle. |
| 7 | La noche (14 s) | 6b24a136afa88a79a7924c8d | El bloque de noche, con las cabezas en las almohadas y el bulto bajo la manta. Corte al mapa del edificio: tres puntos salen por la rejilla, suben por el pasillo de servicio, salen por el ventilador, cruzan el techo y bajan por el caño. |
| 8 | West (7 s) | 6b24a138afa88a79a7925a74 | La rejilla de West: una mano tira y no sale. West solo, de espaldas en su celda, y las otras camas con las cabezas. |
| 9 | El agua (13 s) | 6b24a139afa88a79a79267eb | La balsa con tres siluetas se aleja de la costa mientras el reflector barre el agua. Corte a la mañana: la cabeza en el suelo, y un recorrido por tres camas vacías hasta West. |
| 10 | El misterio (22 s) | 6b24a13aafa88a79a79274f9 | La bahía de día: el remo, los chalecos y el paquete flotan. Después, tres cabezas sobre negro que se apagan una por una. Al final, la isla desde arriba y "¿ESCAPARON?". |

- **Validador:** 0 errores, y ningún `[salto3d]` ni `[capas3d]`. Se arregló un falso aviso de capas: el muro del piso de arriba tiene sus partes a z −199 y −201, y ahora se toma el promedio.
- **La luz por tiempo:** la luz de `tres_d` acepta claves de `intensidad` y `ambiente`. La escena 9 pasa de noche a mañana en el corte.
- **No probado:** la reproducción dentro del editor.

## Fase 5 v3: resultado (2026-12-18)

El usuario vio la secuencia muy rápida. No quiso alargar las escenas ("el público se aburre"): faltaban momentos de la historia. Aprobó el guion v3 (`guion_alcatraz.md`), que tiene 14 escenas y dura **2:34**. Todas están en el capítulo nuevo **"Escenas 1 a 14"**, en orden. "Escenas 1 a 10" quedó vacío, porque los capítulos no se pueden borrar.

| # | Escena | Id | Cambio |
|---|---|---|---|
| 7 | El techo (9 s) | 6b24a671afa88a79a792b069 | Nueva. El ventilador del techo de noche: los 12 remaches se van uno a uno; la tapa se levanta, queda el hueco negro y la tapa cae al piso. |
| 8 | El plan (10 s) | 6b24a676afa88a79a792b2e5 | Nueva. Mapa de la bahía visto desde arriba (Alcatraz, Angel Island a 3 km, tierra firme y San Francisco). La ruta se dibuja en rayas, un punto la recorre y al final aparece un auto. |
| 9, 10, 11 | La noche, West, El agua | ids de las antiguas 7, 8 y 9 | Solo se renumeraron. |
| 12 | La búsqueda (8 s) | 6b24a680afa88a79a792b435 | Nueva. Dos lanchas cruzan la bahía con su estela y pasa un avión. |
| 13 | Lo que encontraron (15 s) | 6b24a13aafa88a79a79274f9 (la antigua 10) | El "paquete" pasa a ser la billetera envuelta en plástico. Siguen las tres cabezas que se apagan. |
| 14 | El final (16 s) | 6b24a687afa88a79a792b564 | Nueva. El bloque vacío de noche, las luces se apagan; texto del cierre (1963). Después, la isla desde arriba y "¿ESCAPARON?". |

- **Validador:** 0 errores. Solo quedan avisos de objetos que nunca entran en cuadro.
- **Render desde la base:** el de las escenas 7 y 14 coincide con el render en memoria.
- **No probado:** la reproducción dentro del editor.

## Ambientación (2026-12-18)

Lo hizo el agente nuevo **ambientador** (`.claude/agents/ambientador.md`). Volví a subir las escenas 3, 4, 5, 6, 7, 9, 10, 11 y 14.

- **Celdas:** siguen el reglamento de 1956 (fuente: alcatrazhistory.com/regpage2.htm).
  - **Sin pósteres ni fotos:** el reglamento prohibía pegar cualquier cosa en las paredes, y no permitía marcos.
  - **Los objetos de la celda:**
    - dos estantes con libros y artículos de aseo;
    - perchas con toalla, saco, impermeable o bata;
    - mesa y asiento plegables, papelera e inodoro;
    - la frazada extra doblada al pie de la cama, y los zapatos.
  - **El estuche de acordeón:** solo en las celdas de Morris y West (Wikipedia).
  - **Variantes por celda:** cada una tiene su variante en `ENSERES` (`mundo.mjs`). En los planos cercanos de la rejilla y en la escena 14 van con `enseres: false`.
- **Bloque:** las celdas vecinas a los costados (`celdasVecinas()`).
- **Taller:** cañerías de vapor, madera terciada, impermeables y una revista.
- **Techo:** salidas de ventilación.
- **Corrección de datos:** en la escena 11, la cabeza en el suelo está en la celda de **Clarence**, con su pelo. Según Wikipedia, la cabeza cayó al intentar despertarlo; antes la escena mostraba la de Morris.
- **Pendiente:** la escena 1 (`gancho3d.mjs`) no tiene estos enseres. El ambientador propone el inodoro, el segundo estante, la frazada al pie y los zapatos.

## Fase 6: audio (2026-12-21, a escuchar)

Pedido del usuario: "quiero poner sonido y música a la fuga de alcatraz". Eligió narrador + efectos + música, y la música **"Hitman"**; dio permiso para descargarla (8,0 MB, incompetech.com).

- **Voz:** Damián (`BPwS5yO6aXvwg8auqNwS`, eleven_v4). Es una toma por escena (14 tomas, **791 créditos**), y los números van escritos en letras ("mil novecientos sesenta y dos", "cincuenta", "tres kilómetros", "sesenta"). Archivos: `voces/el/escena_N.wav` y `palabras.json` (el tiempo de cada palabra).
  - `voz.mjs` arma `escena_N.voz.json`. Cada toma es **un solo sonido** ("Alcatraz voz N"). Las frases siguen el ritmo de la toma, y se separan con `recorte` solo cuando una tiene que esperar a su imagen; el corte va en el silencio real. Los subtítulos de abajo se ajustan a la voz. Los nombres, "ERA DE MENTIRA." y "¿ESCAPARON?" no se mueven.
  - Se dicen también los cuatro nombres y los dos títulos grandes. Los rótulos del mapa no se leen.
- **Escenas alargadas para que quepa la voz** (en los generadores):
  - **2:** de 8 a 8,5 s (`T2`).
  - **3:** de 9 a 10 s. Los nombres aparecen cuando el narrador los dice (`n3 = [4180, 5460, 6660, 8180]`).
  - **13:** de 15 a 17 s. El corte a las cabezas pasa de 8 a 9,8 s y cae en "El FBI concluyó".
  - El capítulo pasa de 2:34 a **2:37**.
- **Efectos:** 25 de ElevenLabs (eleven_text_to_sound_v3, **194 créditos**), en `sonidos_el/`. Están normalizados en `sonidos/`: los fondos a −22 dB de media y los golpes a −3 dB de pico.
  - Fondos: bloque de noche, mar, viento, taller, bahía, remos y raspado.
  - Golpes: la cabeza que cae, un golpe grave para los dos títulos, la sirena de niebla, el clic de las luces (en los nombres y en las luces que se apagan), el taladro, el cartón, la concertina, modelar, el pincel, la tela, el fuelle, 12 remaches, la tapa, el marcador del mapa, el auto, la rejilla de West, las lanchas y el avión.
  - `ambiente.mjs` arma `escena_N.audio.json` con los tiempos de los generadores.
- **Música:** "Hitman" (3:20), un tramo seguido por escena (`sonidos/musica_N.wav`), que entra suave en la 1 y se apaga en los últimos 3,5 s de la 14. Va a 0,12.
  - **Crédito para la descripción:** "Music: Hitman by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Mezcla:** medida con `mezcla.mjs`. La voz queda entre −13 y −14 dB, el fondo de 15 a 19 dB por debajo, y el pico en 0,90.
- **Antes de subir:** comparé las 14 escenas de la base con el generador (compiladas, con `diferencias()`) y eran iguales; no había cambios del usuario.
- **Subido:** 53 sonidos (14 voces, 25 efectos, 14 de música) y las 14 escenas (hay respaldos automáticos). En la base, los 115 clips apuntan a sonidos listos.
- **Validador:** 0 errores en las 14 escenas. Revisé con renders las escenas 3 y 13.
- **No probado:** escucharlo en el editor, ni transcribir la mezcla (para no gastar créditos sin preguntar).
