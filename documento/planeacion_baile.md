# Planeación: "La epidemia de baile" (TikTok)

> Pedido el 2026-11-25. Hecho histórico (Estrasburgo, 1518). El guion es propio: [guion_baile.md](guion_baile.md).

**Decisiones del usuario:**
- Formato: vertical 9:16, 1080×1920.
- Tono: misterio inquietante.
- Estilo: grabado medieval animado.
- Narrador: Damián.
- Duración: de 60 a 75 s.

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion con gancho en el segundo 0 (6 escenas, unos 70 s) | hecha, a revisar |
| 2 | Estilo y personajes (ver el detalle abajo) | hecha, a revisar |
| 3 | Escenas 1 a 3 (gancho, Frau Troffea, contagio) | hecha, a revisar |
| 4 | Escenas 4 a 6 (la cura, el precio, sin respuesta) | hecha, a revisar |
| 5 | Audio: voces, música medieval que se vuelve obsesiva y efectos (estimación antes de generar; en los efectos, siempre con `duration_seconds`) | hecha, a revisar |
| 6 | Revisión completa y exportar | pendiente |

**Fase 2, en detalle:**
- **Estilo de grabado:** pergamino, tinta con tramas y paleta apagada; el rojo queda reservado para los zapatos.
- **Personajes que bailan:** Frau Troffea, vecinos y vecinas. Ropa de 1518, rig con acciones de baile rígido (como marionetas), agotarse, caer y mirar.
- **Otros personajes:** médicos, músicos (tambor, flauta y gaita), carpinteros y la carreta.
- **Fondos:** calle de noche, plaza con la catedral, escenario de madera, camino a las montañas y santuario con velas.

**Lecciones de Sam que se aplican desde el comienzo:**
- separar los lugares de cada escena más que el objeto más ancho que se mueva;
- bucles que cierren con la duración del asset (el compilador ya lo hace solo);
- colgar de un gancho con `girar: false` lo que va en las manos;
- el orden de dibujo de lo que va "adentro".

**Estimación de ElevenLabs** (se confirma antes de generar). Te quedan unos 14.650 créditos.

| Qué | Créditos |
|---|---|
| Voces: unos 560 caracteres con indicaciones, a unos 1,5 por carácter | unos 1.000 |
| Música, 70 s | 700 a 1.800 (las estimaciones de música salieron más altas que lo cobrado) |
| Unos 8 efectos, con duración | unos 150 |
| **Total** | **unos 2.000 a 3.000** |

**Datos verificados (2026-11-25):**
- **El escenario:** se levantó frente al mercado de caballos, con flautas, tambores y cuernos.
- **El santuario de San Vito:** era una gruta en las colinas sobre Saverne (Vosgos). Allí les dieron una crucecita y zapatos rojos, y los hicieron rodear una figura de madera del santo.
- **Las cifras:** no coinciden entre fuentes; las de muertos, todavía menos.

## Fase 2: resultado (2026-11-25)

- Proyecto **"La epidemia de baile"**. Generador: `herramientas/ejemplos/baile/generar.mjs`. Son 19 assets.
- **Estilo de grabado** (general, reutilizable):
  - `tramado`: líneas de tinta paralelas recortadas a cualquier polígono convexo (Cyrus-Beck);
  - `trazo`: una polilínea con grosor;
  - contorno de tinta en todo, paleta de pergamino (sepia, ocre, gris, verde y azul apagados) y rojo solo para los zapatos.
- **Personas de 1518:** Frau Troffea, Vecina, Vecino, Vecino viejo, Médico (con libro), Médico joven, Tamborilero (con tambor), Flautista y Carpintero (con martillo).
  - Llevan falda larga o toga que se mece, tocado, bonete, capucha, birrete y barba, y cara de grabado sin expresión.
  - Acciones: Quieto, Caminar, **Bailar** (golpes de marioneta), **Bailar frenético**, **Agotada**, **Caer**, Espanto, Señalar, Discutir, Tambor, Flauta, Martillar y Sentado.
- **Objetos:**
  - Zapatos rojos y Zapato rojo;
  - Vela (llama que tiembla en bucle);
  - Escenario (tablado, escalera y banderolas, con enganche `tablado`);
  - Carreta con caballo que camina (enganche `carga`);
  - Figura de San Vito.
- **Fondos:** calle de noche (casas de entramado y luna), plaza (con la catedral de Estrasburgo), camino a los Vosgos y gruta de San Vito (altar, luz de velas).
- **Galerías** (capítulo "Pruebas"): personajes `6b07878fa7f2cb091c7dd951` y fondos y objetos `6b078795a7f2cb091c7dd999`. Validador sin avisos.

## Prueba de estilos (a pedido del usuario, 2026-11-25)

El grabado se veía fino y con mucho detalle para una pantalla de celular. Se probaron tres estilos más con **la misma escena corta** (6 s, plaza): Frau Troffea baila, dos vecinos se contagian, el viejo mira espantado y los zapatos rojos están al frente. Están en el capítulo "Pruebas":

| Estilo | Escena |
|---|---|
| Teatro de sombras | `6b078a1da7f2cb091c7e15dd` |
| Papel recortado | `6b078a20a7f2cb091c7e161d` |
| Danza macabra | `6b078a24a7f2cb091c7e1665` |

- **Teatro de sombras:** las figuras son siluetas negras y la ciudad, una silueta rojo oscuro (con todo negro, las figuras se perdían). El cielo es una tela iluminada de atrás, roja y ámbar.
- **Papel recortado:** colores planos, sin tinta, y una sombra de papel translúcida desplazada detrás de cada figura.
- **Danza macabra:** dos tintas (papel, sepia y negro según la luz del color original), tramas negras y figuras más grandes.

**Herramienta general:** `estilos.mjs` tiene un transformador de estilo, `transformar(asset, {f, quitar, borde})`. Toma assets hechos y escribe variantes cambiando cada color (también en degradados), contornos y tramas, sin redibujar nada.
- **Papel recortado siniestro** (a pedido del usuario: "papel, pero que dé mal rollo"), escena `6b078c60a7f2cb091c7e605f`:
  - colores enfermos (desaturados, oscuros y fríos, con tinte verdoso) y piel pálida grisácea;
  - **ojos como huecos negros** (sin párpado ni brillo) y boca de rendija;
  - cielo de anochecer con el horizonte amarillo verdoso y una luna enfermiza;
  - sombras de papel más oscuras y largas, niebla de papel que se arrastra en dos capas, una viñeta oscura y caras pálidas que aparecen en las ventanas mirando;
  - los zapatos rojos quedan por encima de la niebla, como único color vivo.

  El transformador ahora acepta `geom(p)` para cambiar formas por nombre de parte (los ojos).

**Estilo elegido por el usuario: papel recortado siniestro.** `estilos.mjs` convierte todo, salvo los zapatos, que siguen rojos. Las velas y la luz de la gruta conservan su calidez y la luna queda enfermiza. Cada persona tiene además su "sombra siniestra" para el efecto de papel.

## Fase 3: resultado (2026-11-25)

**Variedad en el baile** (pedido del usuario: que no bailen todos igual):
- tres bailes nuevos: **Bailar giro** (brazos en molino), **Bailar saltos** (brincos con los brazos tiesos y sacudidas de cabeza) y **Bailar balanceo** (lento, flojo, brazos colgando, cabeza caída);
- con Bailar, Bailar frenético y Agotada, son seis;
- cada bailarín tiene otro baile, otro momento de entrada y algunos van en espejo.

**Gente nueva para la multitud:** Vecina joven, Mozo y Anciana.

Escenas en el capítulo "La epidemia de baile" (`escenas.mjs`):
- **"1. El gancho"** `6b079026a7f2cb091c7f2f5e` (6,5 s): la calle de noche. Frau Troffea baila sola y su **sombra gigante baila en la pared**. Aparecen caras pálidas en las ventanas. "1518" y "BAILARON HASTA MORIR" están en pantalla desde el cuadro 0.
- **"2. Frau Troffea"** `6b07902ba7f2cb091c7f3026` (12 s):
  - la plaza: ella baila y los vecinos miran espantados, el viejo señala, y las caras van apareciendo en las ventanas;
  - pasan **tres noches** (la luz baja y vuelve, con "Día 2", "Día 4" y "Día 6");
  - al final, se agota.
- **"3. El contagio"** `6b079030a7f2cb091c7f3136` (12 s):
  - llegan seis vecinos caminando y cada uno se contagia con su baile;
  - al fondo aparece de a poco una multitud de 12, con otros bailes;
  - un contador "1 → ~30 → ~400" (el último en rojo), y la cámara se abre.

Además, las tres escenas tienen niebla de papel en dos capas y viñeta. Validador sin avisos. GIF de revisión: `baile_escenas_1a3.gif` (scratchpad).

**Herramienta:** `subir_assets.sh` (scratchpad) actualiza por nombre lo que ya existe y crea lo nuevo; la llave se revoca al terminar. Para las escenas todavía no encuentra el id en el catálogo (otro formato de línea).
- **Corrección del usuario (segundo 7: el cuadro del narrador "convulsiona" cada vez que entra una palabra):** la causa está en el motor (`Dialogos.js`).
  - Para que el cuadro se vea del mismo tamaño en el video, la letra se escala con el zoom (`k`), y las líneas se cortaban midiendo con esa letra escalada.
  - En el navegador, las medidas de una fuente no escalan exacto, así que con la cámara en zoom (la escena 2 se acerca mientras habla) una palabra cambiaba de línea de un cuadro al siguiente.
  - **Arreglo general:** las líneas se cortan siempre al tamaño base (sin zoom) y solo se dibujan escaladas; vale para los globos, el narrador y los textos con `ancho`.
  - En Node no se reproducía (node-canvas escala la fuente exacta: 0 saltos con y sin el arreglo), así que falta confirmarlo en el editor.

## Fase 4: resultado (2026-11-25)

- **"4. La cura"** `6b079387a7f2cb091c7f35d2` (14 s):
  - los dos médicos discuten y aparece "SANGRE CALIENTE" en rojo, escribiéndose junto a ellos;
  - corte al escenario frente al mercado: el carpintero martilla, el tamborilero y el flautista tocan arriba y los bailarines suben de a uno (cada uno con su baile);
  - un viejo mira espantado desde abajo.
- **"5. El precio"** `6b07938ca7f2cb091c7f3696` (13,5 s):
  - el frenesí en el escenario, con un temblor leve de cámara; caen tres, uno de ellos abajo. En "empezaron a caer" la música se corta (los músicos se quedan quietos) y los que quedan se agotan;
  - dos carretas con bailarines sentados van por el camino a los Vosgos;
  - la gruta de San Vito: la figura del santo y las velas. Aparecen los **zapatos rojos** sobre el altar y la cámara se acerca.
- **"6. Sin respuesta"** `6b079392a7f2cb091c7f373a` (14 s):
  - la calle vacía de noche con un zapato rojo en el suelo y una cara en la ventana;
  - las preguntas aparecen de a una ("¿Histeria colectiva?", "¿Hambre y miedo?" y "¿Una maldición?"), y después "Historia real · 1518";
  - al final, **la sombra vuelve a bailar en la pared sin nadie que la proyecte**, se apaga y todo funde a negro.
- Validador sin avisos. GIF de revisión: `baile_escenas_4a6.gif` (scratchpad). **Duración total antes de las voces:** unos 72 s.
- **Correcciones del usuario a la fase 4:**
  1. **La catedral parecía flotar.** Se agregó un suelo simple de plaza lejana bajo ella (de y −150 a 0, con un borde), entre las casas.
  2. **Segundo 42 (el escenario):** tres personas más bailan abajo, en la plaza: el vecino (giro), la vecina joven (saltos) y la anciana (balanceo), desfasados.
  3. **Caer "como trapo, no como maniquí":** la caída se rehízo.
     - Primero ceden las rodillas (0,3 s) y después se desploma con gravedad, con los brazos y la cabeza flojos que se quedan atrás.
     - Al tocar el suelo da un rebote amortiguado; los miembros siguen moviéndose un poco y queda tirado, desarmado.
     - Dura 1,6 s (antes era un giro rígido de todo el cuerpo).
- `subir_assets.sh` ya encuentra también las escenas en el catálogo (las líneas de escena tienen otro espaciado).
- **Corrección del usuario (caídas distintas):** dos caídas más, así cada uno cae distinto.
  - **"Caer adelante":** de bruces; ceden las rodillas, el torso se va hacia adelante y los brazos caen por delante.
  - **"Caer títere":** como si le cortaran los hilos, se desploma casi en seco sobre una rodilla, con la otra pierna doblada, el torso volcado y la cabeza y los brazos colgando y meciéndose.

  En la escena 5: Frau Troffea cae hacia atrás como trapo, la vecina joven de bruces, y la vecina y el vecino de abajo como títeres. A la caída de trapo se le bajaron los brazos para que quedaran tirados en el suelo.
- **Pedido del usuario (contexto de los zapatos rojos):** el narrador agrega "Nadie sabe por qué rojos." al final de la escena 5, que pasa a durar 15 s.
  - **Lo real:** la crónica cuenta que en la gruta les daban una crucecita y zapatos rojos y los llevaban alrededor de la figura del santo, y la razón del rojo no se conoce.
  - **Hipótesis:** San Vito, que se creía que castigaba y curaba con el baile; bendecir los pies; el rojo de los mártires.
- **Corrección del usuario (escena 5, el camino):**
  - **Una cabeza "flotando":** el mozo de la segunda carreta tenía la ropa casi del gris de las montañas. Ahora va el vecino viejo, de ropa azul oscuro.
  - **Un "triángulo" en el medio del camino:** era el camino, un trapecio recto y claro que en el siniestro parecía un haz de luz. Ahora es un sendero que serpentea, del color de la tierra y con piedras.

  **Lección general:** en estilos oscuros, revisar el contraste de la ropa con el fondo. Si la cara es pálida y la ropa se funde, la cabeza parece flotar.
- **Corrección del usuario (segundo 52):** la de ropa que se fundía con las montañas era Frau Troffea, en la primera carreta (vestido gris). Ahora va la anciana, de ropa oscura.
- **Pedido del usuario (1:11, simbología):** la sombra que vuelve a bailar en la pared al final tiene **hilos de marioneta**.
  - Son tres hilos pálidos que salen de las dos manos y de la cabeza y suben fuera de cuadro.
  - Están colgados con enganche y `girar: false`, así que siguen el baile y siempre van rectos hacia arriba.
  - Es una función general: `hilos(padre)` en `escenas.mjs`.
- **Corrección del usuario (los hilos se notaban demasiado):** ahora son del mismo color y transparencia que la sombra (`rgba(4,4,6,0.6)`, con la opacidad de la sombra que heredan); se adivinan, no se imponen. A pedido del usuario, también están en la sombra del gancho (escena 1), así el principio y el final hacen eco.

## Fase 5: resultado (2026-11-26)

- **Voces (Damián, eleven_v4):** 8 frases, ubicadas con `voces.mjs --reubicar`. Las escenas duran 10,2 / 12,5 / 10,0 / 11,6 / 15,9 / 14,0 s, **74,2 s en total**. Las pausas del narrador son todas de 600 ms o menos, así que no hubo que recortar.
- **Efectos (8, con `duration_seconds`):**
  - En bucle: pasos de baile, viento nocturno, multitud bailando, carretas, gruta y una ambientación oscura (zumbido grave con susurros).
  - Sueltos: martillazos y caída.
- **Música (eleven_music_v2, instrumental, 71 s):** zumbido inquietante, luego tamboril y flauta solos, que se vuelven obsesivos hasta el frenesí. Después viene un corte seco, un coro fúnebre y la flauta sola que se apaga.
  - El silencio del corte (50,58 s del tema) cae justo cuando los músicos paran en la escena 5. Para eso, el tema se corre 1,97 s, lo que además salta su silencio inicial.
  - En la escena 6 la música termina a los 8,9 s. La sombra con hilos baila solo con pasos, viento y zumbido.
- **`herramientas/ejemplos/baile/sonido.mjs`:** coloca los efectos y la música leyendo los tiempos reales de cada escena: los cortes de cámara, las caídas (`Caer…`), el momento en que paran los músicos y la opacidad de la sombra. Se puede volver a correr.
- **Créditos:** voces 1.106, efectos 229, música 1.125, unos **2.460** en total.
- **Corrección del usuario (la música no gustó):** desde el segundo 26 el tema se volvía rock y tenía voces. Se eligió la opción A: **sin música de fondo**.
  - La única música es la de la escena: un tamboril y una flauta medievales, un efecto de 10 s que costó 33 créditos.
  - Suena solo mientras se ve a los músicos en el escenario, desde la escena 4 (6,5 s) hasta la escena 5 (4,3 s). Sigue sin salto entre las dos escenas y se corta en seco cuando paran.
  - Se subió un poco la ambientación oscura en las escenas 2 a 4.
  - "Música: Epidemia de baile" queda en el proyecto, pero no se usa.
- **Pedido del usuario (música de terror de relato):** el usuario pidió música "como de historia de terror contada junto a una fogata"; la fogata fue solo una referencia, no se agregan sonidos de fuego.
  - Son dos bucles de 20 s del modelo de efectos (134 créditos), así no hay riesgo de rock ni de voces:
    - **"Música: Terror tenso"** (drone, caja de música desafinada, cuerdas) en las escenas 1 a 3.
    - **"Música: Terror oscuro"** (drone, chelos disonantes, piano grave) en la escena 4 hasta que aparecen los músicos, en la 5 desde 0,7 s después de que paran, y en la 6.
  - Mientras tocan los músicos solo suena su tamboril.
- **Corrección del usuario (no se escuchaba la música):** la música de terror quedaba tapada por la ambientación oscura. Además, el editor no tenía cargados los sonidos nuevos porque estaba abierto desde antes de crearlos; se arregla recargando.
- **Pedido del usuario (música conocida de relatos de terror, sin copyright):** se eligió **"Darkest Child" de Kevin MacLeod** (incompetech.com), con licencia CC BY 4.0.
  - **Hay que darle crédito** en la publicación: *"Darkest Child" Kevin MacLeod (incompetech.com), Licensed under Creative Commons: By Attribution 4.0*.
  - Va continua desde el inicio del tema hasta que aparecen los músicos (escena 4).
  - Mientras tocan los músicos suena solo el tamboril.
  - Desde que paran, entra el final del tema (212–237 s), así el video termina con el cierre real de la pieza.
  - Volumen 0,6, con la ambientación oscura en 0,2.
  - Los bucles "Terror tenso" y "Terror oscuro" quedan en el proyecto, pero no se usan.
- **Corrección del usuario (sonidos de más):** la multitud seguía sonando en el camino de las carretas. La causa: en el motor, `bucle` con `recorte` repite el trozo hasta el final de la escena. `tramo` ahora pone copias seguidas sin bucle. Lo mismo arregló los pasos de las escenas 3 y 6 y las carretas, que seguían sonando dentro de la gruta. Quedó anotado en la guía.
- **Corrección del usuario (la música no debe detenerse):** "Darkest Child" suena en todo el video.
  - Con los músicos baja a 0,3, en un fundido cruzado, y el tamboril va encima.
  - Cuando paran se funde (1,2–1,5 s) con el final del tema, que cierra el video.
