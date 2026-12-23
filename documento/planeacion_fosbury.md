# Planeación: "El peor saltador", Dick Fosbury y el salto de espaldas

> Pedido el 2026-12-16. Historia real. Guion: [guion_fosbury.md](guion_fosbury.md), adaptado del original del usuario.

**Antes de empezar cada fase**, leer:
- [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md)
- [`reglas_animacion.md`](reglas_animacion.md)
- [`guia_armar_escenas.md`](guia_armar_escenas.md)

Se trabaja **una fase a la vez** y el usuario revisa cada una.

## Propuesta

- **Formato:** vertical 9:16, ~2:30 y tope de 2:55.
- **Estilo: cartel deportivo de los años 60.**
  - Colores planos con pocas tintas, grano de impresión y trama de puntos en las sombras.
  - Cielo claro y estadio en tonos crema.
  - Todos los saltadores en gris; Dick es el único en color.
  - Es distinto del Everest y de "Trece": luminoso, de día y gráfico.
- **Los saltos se ven de perfil, como siluetas claras.**
  - El Flop se tiene que entender por la forma: la carrera en curva, el giro, el cuerpo arqueado como un puente y la caída.
  - De perfil es más legible y evita los cuerpos "de maniquí" de la prueba de pelea (ver `experiencia_pelea_anime.md`).
  - Las tomas desde los ojos de Dick son simples: la barra que crece y el cielo.
- **Audio:**
  - Narrador Damián (eleven_v4).
  - Música sintetizada con el estilo de la época.
  - Pocos efectos y suaves (ver la regla 3 de `reglas_animacion.md`).
  - Un latido y la colchoneta en la escena 8.
- **Créditos de ElevenLabs:**
  - ~1.600 caracteres a 0,5 créditos cada uno son ~800 créditos.
  - Hoy quedan ~497 y se renuevan el 2026-12-20, así que las voces van después de esa fecha.

## Reglas de esta historia

- **Persona real** (Dick Fosbury murió en 2023): figura sencilla, sin copiar su cara y sin imitar su voz.
- **No se inventan frases ni reacciones del público.** Las burlas en pantalla son las documentadas.
- **Sin anillos olímpicos, logos, uniformes reales ni nombres de diarios.** Un estadio genérico y el texto "Juegos de México, 1968".
- **No se nombra al entrenador ni a los rivales.**

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion adaptado: largo medido, datos revisados y cambios explicados | **aprobada** (2026-12-16) |
| 2 | Prueba de estilo y del salto: el gancho (~10 s) con el Flop de perfil | **aprobada** (2026-12-16) |
| 3 | Mundo y personajes: estadio, colegio, foso, colchonetas, saltadores grises, Dick a dos edades, contador, globos | **aprobada** (2026-12-16) |
| 4 | Escenas 1 a 5 | **aprobada** (2026-12-16) |
| 5 | Escenas 6 a 10 | a revisar |
| 6 | Audio: voz (después del 2026-12-20), música y efectos | hecha (2026-12-21), a escuchar |
| 7 | Subir y exportar a 1080×1920 | pendiente |

**El riesgo principal es el salto.** Por eso va en la fase 2, antes de dibujar todo lo demás. Si el Flop no se ve bien de perfil, se ajusta el estilo antes de seguir.

## Fase 2: resultado (2026-12-16)

- **Proyecto** "El peor saltador (Fosbury)", capítulo "Fase 2: prueba del gancho":
  - "1. El peor saltador (gancho)": 10,2 s, con subtítulos estimados y sin sonido.
  - "Prueba: el salto completo": 7,6 s, el Flop entero 2,5 veces más lento y con la cámara casi fija.
- **Código:** `herramientas/ejemplos/fosbury/`.
  - `cuerpo.mjs`: el saltador como esqueleto. Cada segmento es un objeto con claves `x`, `y` y `rotacion` calculadas por cinemática directa. Las poses del Flop están en `FLOP`.
  - `mundo.mjs`: el estadio, la barra en perspectiva (el poste cercano va adelante y la barra se parte en el plano del saltador), la colchoneta, los globos y la medalla.
  - `gancho.mjs`: las dos escenas.
- **Cómo funciona el giro del Flop:**
  - `f` cambia de 1 a -1, el lado hacia donde mira. Al cambiar, se intercambian los brazos y las piernas de cerca y de lejos, y la cabeza cambia por la versión que mira al otro lado.
  - Después, `b` gira el cuerpo entero.
- **Gancho:** la carrera va a velocidad normal, el apoyo y el vuelo 3 veces más lentos, y la imagen se congela sobre la barra. Corte a la medalla con la silueta del arco.
- **Errores corregidos antes de entregar:**
  - La cabeza mostraba la cara hacia atrás: el segmento apunta hacia arriba e invierte los lados.
  - El poste cercano tapaba la caída.
  - Los globos se salían del cuadro.
  - El título se encimaba con los globos.
- **Sin probar:** la reproducción en el navegador. No hay sonido todavía.

**Correcciones del usuario a la fase 2 (2026-12-16):**
1. **"Corre medio raro":** la carrera se rehízo con las fases reales (apoyo, despegue, recogida del talón, estirada), los codos doblados y los pies apoyados en el suelo (`apoyoCadera`). Regla 6.
2. **"La colchoneta y la barra no tienen buen aspecto":**
   - La colchoneta ahora tiene frente redondeado, tapa, costuras, botones y sombra.
   - Los postes tienen base, escala y gancho.
   - La barra va a franjas rojas y blancas, con brillo y comba.
   - Regla 7.
3. **"La cintura atraviesa la barra":** la cadera pasa 48 px por encima (`SOBRA`) y la barra va entera detrás del saltador. Al caer se apoya en los hombros (`bajoCuerpo`). Regla 5.
4. **"La cabeza está girada 180°":** estaba dibujada al revés para un segmento que apunta hacia arriba. Se dibuja como se ve y se invierten los dos ejes. Regla 4.

**Segunda ronda de correcciones (2026-12-16):**
1. **"Sigue corriendo algo raro":** al estar los dos pies en el aire, el cuerpo se hundía, porque siempre se apoyaba el pie más bajo. Ahora sube un poco en ese momento (`caderaCarrera`) y los brazos se balancean más.
2. **Torso más redondo y colchoneta:** el torso y el short son curvas suaves, y la tapa de la colchoneta ya no se sale de los bordes.
3. **Pasar la barra:** la barra se parte donde pasa Dick. La mitad del lado de la carrera va detrás y la del lado de la colchoneta delante: al subir se ve delante y al bajar detrás.
- Las reglas 5 y 6 se actualizaron y se agregó la 8.

**Tercera corrección (2026-12-16):** en el arco congelado (0:04) el short formaba un bulto en la ingle. Ahora la pelvis es un disco liso, el short de los muslos empieza bajo la cadera y el arco es un poco menos extremo. Regla 9.

**Cuarta corrección (2026-12-16):** en el 0:06 todavía se veía una protuberancia redonda (el disco de la pelvis). Se quitó el disco, se angostó el short en la unión con la pierna y, en el arco, la cadera queda casi recta (torso -12, muslos 186-188). La línea de la espalda al muslo queda plana.

**Quinta corrección (2026-12-16):** al angostar el short quedó un corte de piel entre el short del torso y el de la pierna. Ahora la pieza del muslo empieza apenas por encima de la cadera, con el mismo ancho del muslo y la punta redondeada.

**Idea del usuario (2026-12-16):** la polera por encima del short. La camiseta es otra pieza que se dibuja después de las piernas y baja un poco de la cintura, así que tapa la unión. Se usa también en la silueta de la medalla.

### Fase 3 (2026-12-16): galería

- Escena "0. Galería" (6b22a38da0b0c875ed85812b), capítulo "Fase 3: lugares y personajes", 36 s, 8 planos: colegio 1963 (Dick de 16 salta de tijera sobre postes de madera y virutas; entrenador con gorra y libreta), la tijera y el rodillo ventral sobre arena (con polvo), virutas → espuma, personajes (Dick 16 y 21, dos entrenadores, saltador gris, obrero), objetos (recorte "¡FLOP!" con el pez en el bote, calendario, contador 2,24 m, pizarra, globo), la final de 1968 y la vista desde los ojos de Dick.
- Código: `galeria.mjs`; `salto.mjs` (salto genérico, cualquier técnica); `cuerpo.mjs` con TEC_TIJERA, TEC_VENTRAL y ropa larga (`manga`, `largo`); `mundo.mjs` con foso, polvo, colegio, contador, recorte, pezBote, calendario, pizarra y ojos.
- Dick de 16 y de 21 tienen el mismo tamaño; los distingue la ropa (verde del colegio / naranja).

### Fase 4 (2026-12-16): escenas 2 a 5

- Capítulo "Fase 4: escenas 2 a 5" (la 1 es el gancho de la fase 2). Código: `escenas_a.mjs`. Subtítulos con tiempos estimados; sin sonido.
  - "2. Así se saltaba antes" (12,5 s): fila gris, la tijera sobre arena, el rodillo ventral sobre virutas (con polvo) y el pictograma tachado.
  - "3. El peor del equipo" (11 s): Dick de 16 bota la barra (cae al suelo), los compañeros se ríen, el entrenador se tapa la cara con la libreta, contador 1,50 m en rojo con una cruz.
  - "4. El invento y el miedo" (19 s): tijera 1,60 → tijera echada atrás 1,70 → de espaldas 1,80 → duda y bota la barra a 1,90 → vista desde sus ojos (la barra crece y, al girar, solo cielo).
  - "5. La suerte" (10 s): dos obreros empujan la colchoneta sobre el foso de virutas; Dick cae de espaldas, rebota y sonríe.
- **Cambio de orden en la escena 4:** el guion ponía la duda antes del primer salto de espaldas. Se invirtió para que coincida con la narración ("hasta pasar de espaldas" y después "lo difícil… era el miedo"); la escena termina en el cielo y la 5 empieza la caída feliz en la espuma.
- Nuevo: `salto(..., {cae, colchonAparte})`, `pictograma`, `ojos(..., {lugar: "colegio"})`, `persona`, `camina`, `rie`, gorra, libreta y sonrisa en `cuerpo.mjs`.

### Fase 5 (2026-12-16): escenas 6 a 10

- Capítulo "Fase 5: escenas 6 a 10". Código: `escenas_b.mjs` (ayudas comunes en `util.mjs`). Subtítulos con tiempos estimados; sin sonido. Duración total de las 10 escenas: ~2:31.
  - "6. Las burlas" (20 s): caen dos recortes ("el saltador más flojo del mundo", con la foto del arco; "como un pez en un bote"); el entrenador de la universidad le muestra el rodillo ventral en la pizarra y Dick asiente; salta de espaldas igual y aparecen los globos. Título "Fosbury Flop".
  - "7. México 1968" (13,5 s): los finalistas grises calientan; Dick pasa 2,16 y 2,20 al primer intento; los grises salen de a uno y quedan dos.
  - "8. El último salto" (22 s): 2,24 m; falla dos veces (la barra cae); se balancea; vista desde sus ojos y ~3 s de cielo; desde fuera cae en la colchoneta, la barra queda, los globos explotan en confeti y la cámara tiembla. "ORO · RÉCORD OLÍMPICO".
  - "9. El secreto y después" (16 s): el salto 6 veces más lento con un punto brillante en el centro del cuerpo, que pasa ~19 px bajo la barra mientras la cadera va 30 px por encima (arco más hondo solo en esta escena); la fila gris se da vuelta y queda en color; calendario 1972 → 1980 → 1993; contador 2,45 m.
  - "10. Cierre" (17 s): Dick de 16 frente a la barra, con miedo; se da vuelta y respira hondo; fundido al Dick del podio con la medalla; fundido a negro.
- El centro del cuerpo se calcula con masas aproximadas de cada segmento (no es una animación inventada): con el arco del gancho pasaría apenas 13 px bajo la cadera, por eso la escena 9 usa un arco más hondo.
- Nuevo: `confeti`, `podio`, `medallaPecho` en `mundo.mjs`; `ventana` y `textoGlobo` en `util.mjs`.

**Correcciones del usuario a la fase 5 (2026-12-16):**
1. **"Cuando se cae la barra se parte en 2":** ahora cae una sola barra entera (regla 11).
2. **"Explicar mejor el centro de masa, como una pizarra":** la escena 9 empieza con una pizarra (8,2 s). Arriba, "ANTES": la figura del rodillo ventral recta sobre la barra y el centro del cuerpo por ENCIMA. Abajo, "FLOP": la espalda arqueada y el centro ¡por DEBAJO! Un punto recorre cada camino. Se quitó la cámara ultralenta del salto real. La escena dura 16,5 s.
- También: los textos de los globos van centrados (regla 10), y las 10 escenas están en un solo capítulo, "El peor saltador" (la galería y la prueba van en "Pruebas").
3. **Reflexión final:** el usuario eligió la opción C. Narración: "Lo que todos llamaban el peor salto del mundo hoy es la única forma de saltar. A veces, lo que parece un error… es solo algo que nadie se había atrevido a probar." En pantalla: "El peor salto del mundo…" → "…hoy es el único." Se cambiaron el guion y la escena 10.
4. **"En el podio debe estar de frente":** Dick del podio ahora es una figura de frente (`frente()` en `cuerpo.mjs`), sonriendo, saludando y con la medalla en el pecho. Regla 12.

### Voces de prueba con Chatterbox (2026-12-16, pedido del usuario)

- **Para qué:** escuchar los tiempos antes de la voz final de ElevenLabs (fase 6, después del 20-dic). No cuesta créditos.
- **Cómo:** `voz_local.mjs` en `herramientas/ejemplos/fosbury/`, con `chatterbox_container` encendido (se apaga al terminar).
  - `generar`: un WAV por subtítulo (37 líneas, ~30 s de cálculo cada una), voz de referencia `zorro.wav` (masculina grave), exageración 0,55.
  - `revisar`: las tomas con una pausa interna de 0,9 s o más, o con menos de 9 o más de 21 letras por segundo, se repiten hasta 2 veces y se elige la mejor (`voces/local/elegidas.json`). Se repitieron 15; "…y se dio vuelta." se generó sin los puntos suspensivos del principio, que confundían al modelo.
  - `armar`: escribe `escena_N.voz.json` con los clips ("Voz local …", recortados al tramo con voz) y los subtítulos ajustados a cada voz.
- **Ojo:** los generadores (`gancho.mjs`, `escenas_a.mjs`, `escenas_b.mjs`) escriben las escenas SIN voz. Después de cambiar una escena, correr `voz_local.mjs armar` y subir los `.voz.json`.
- **Sin probar:** no las escuché (solo medí pausas y velocidad). Pueden tener palabras mal dichas.

### Fase 6 (2026-12-21): voz y efectos con ElevenLabs

Pedido: "quiero poner sonido y musica a El peor saltador".

- **Voz:** Damián (`BPwS5yO6aXvwg8auqNwS`, eleven_v4), una toma por escena (10 tomas, **807 créditos**). Cada toma se cortó en las frases de sus subtítulos con los tiempos de cada palabra (`voces/el/`, `elegidas.json`, `frases.json`). `VOZ_FUENTE=el node voz_local.mjs armar` arma los `escena_N.voz.json` con los sonidos "Voz EL escN_k".
- **Escenas alargadas para que entre la voz:**
  - 1: `MED` 7000 → 7600 (el salto congelado dura 0,6 s más) y `FIN` 10200 → 11600.
  - 2: 12500 → 13000.
  - El capítulo dura ~2:34.
- **Marcas:** los generadores anotan en `marcas.json` los momentos de cada acción (`marca()` en `util.mjs`): despegue, caída, barra que cae, papeles, globos, miedo, explosión.
- **Efectos (21, `eleven_text_to_sound_v3`, ~110 créditos):** estadio, colegio, pasos, impulso, caída en arena y en espuma, barra que cae, risas, arrastre de la colchoneta, papel, tiza, globo que aparece, latido, respiración, ovación, globos que explotan, calendario, marcador, medalla, viento y la decepción del público. `ambiente.mjs` los pone con las marcas y escribe `escena_N.audio.json` y `sonidos/subir.txt` ("Fosbury: x").
- **Mezcla medida con `mezcla.mjs`:** voz −13/−14 dB; fondo entre −27 y −42 dB, de 14 a 29 dB por debajo (la ovación del oro es lo más alto). Pico 0,96.
- **Se subieron** 58 sonidos y las 10 escenas (respaldo automático).
- **Música:** el usuario eligió "The Builder" (Kevin MacLeod, `fosbury/musica/`). El tema dura 1:58, así que se alargó: se pegó otra vez desde los 20 s, con un fundido de 3 s, y se cortó en 154,1 s, con un fundido final en el negro del cierre. Va partido en un tramo por escena (`sonidos/musica_N.wav`, "Fosbury: musica_N"), con `MUSICA = 0.18`. Medido: la voz en −13 dB y el fondo entre −27 y −36 dB. Crédito para la descripción: "Music: The Builder by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Falta:** que el usuario escuche. Después, exportar (fase 7).

**Ajuste del usuario en el editor (2026-12-21): la colchoneta.** El usuario achicó a mano la colchoneta de la escena 1 (tapa al 84 % de ancho y 10 px más abajo, frente al 95 %, vivo al 96 %, desde el centro) y pidió replicarla en las demás. Se leyó con `descompilar`, se comparó con el generado (solo cambiaban `col_tapa`, `col_frente` y `col_vivo`) y el ajuste pasó a `salto()` en `mundo.mjs`. Así vale para las 8 colchonetas (escenas 1, 5, 6, 7 y 8) y sobrevive si se regenera. Se subieron de nuevo 1, 5, 6, 7 y 8.

**Corrección del usuario (2026-12-21): voces que se repetían.** En 0:09 se oía "y y cambió", en 0:17 un "por" raro y en 0:34 "así" dos veces. Era un error del corte de la voz, no del editor: cada frase se cortaba con 0,15 s de margen después de la última palabra, y en esas uniones la frase siguiente empieza antes, así que el corte se llevaba su comienzo. Además, los tiempos de palabra de ElevenLabs llegan unos 40 ms tarde. Ahora cada unión se corta en el punto más silencioso de la forma de onda entre las dos palabras (`silencio()` en el script de cortes). Se rehicieron las 37 frases ("Voz EL escN_kc"), se comprobó que todos los cortes caen en silencio y se subieron las 10 escenas.

**Revisión del capítulo completo (2026-12-21, pedido del usuario).**
- **Voz:** se exportó solo la voz de la mezcla (`mezcla.mjs` escribe `sonidos/voz_previa.wav`) y se transcribió con ElevenLabs (scribe, **845 créditos**). La transcripción coincide palabra por palabra con el guion: no quedan palabras repetidas ni cortadas.
- **Validador:** 0 errores en las 10 escenas después de dos correcciones.
  - **Escena 8:** el cartel "2,24 m" y los dos globos de burla aparecían durante el plano de Dick esperando y salían cortados a la derecha. Ahora aparecen con el corte a la barra (2,8 s).
  - **Escena 9:** el primer subtítulo era demasiado ancho; ahora va en tres líneas.
  - Se subieron 8 y 9.
