# Planeación: "Un grano en la primera casilla" (la leyenda del ajedrez y el trigo)

> Pedido el 2026-12-22. El usuario quería otra historia como "El traje nuevo del emperador" o "El tornillo", "algo que nos enseñe o nos vuele el cerebro". De siete propuestas eligió **la del ajedrez y los granos de trigo**. Guion: [guion_ajedrez.md](guion_ajedrez.md).

**Decisiones:**
- **Obra:** leyenda de dominio público (Sessa y el rey de la India). Personajes, palacio y textos son propios.
- **Formato:** vertical 9:16, menos de 3 min (meta ~2:15), con el gancho en el segundo 0.
- **Sonido:** narrador **Damián**, música libre (Kevin MacLeod, CC BY) y efectos de ElevenLabs, como en El tornillo. Se confirma en la fase de audio.
- **Estilo:** se decide en la fase 2, con variantes.

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md), [`reglas_animacion.md`](reglas_animacion.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md). Se trabaja **una fase a la vez** y el usuario revisa cada una.

## Reglas de esta historia

- **Los números son los protagonistas:** cada cifra en pantalla se lee entera y es exacta (ver "Los números" en el guion). Nada de cifras redondeadas sin "~" o "casi".
- **El crecimiento se tiene que sentir:** la primera mitad del tablero crece despacio y la segunda explota. La escala visual (puñado, saco, granero, la Tierra, el universo) es la que hace el efecto.
- **Es una leyenda:** se cuenta con "cuentan que" y se dicen los dos finales.
- **La India antigua con respeto:** sin estereotipos ni caricaturas.
- **No se copia** ninguna ilustración ni video conocido de la leyenda.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion: gancho, escenas, narración, largo y números comprobados | **aprobada** (2026-12-22: "esta bien continuemos") |
| 2 | Prueba de estilo: el gancho (el grano y la montaña de trigo) en 3 variantes | **aprobada** (2026-12-22): **papel recortado** |
| 3 | Mundo y personajes: el palacio, el tablero y las piezas antiguas; el rey, Sessa, los cortesanos y los contadores | **aprobada** (2026-12-22: "ok sigamos") |
| 4 | Escenas 1 a 6 | **aprobada** (2026-12-22: "sigamos con lo que sigue") |
| 5 | Escenas 7 a 11 | **aprobada** (2026-12-22: "ok sigamos con la revision y ambientacion") |
| 6 | Ambientación (agente ambientador) y revisión (revisor-animacion) | **hecha** (2026-12-22) |
| 7 | Voz del narrador (ElevenLabs), música libre y efectos; ajuste de tiempos a la voz real | no se hizo: el usuario cerró la historia sin audio (2026-12-22) |
| 8 | Exportar a 1080×1920 | no se hizo |

## Fase 1: resultado (2026-12-22)

- **Guion v1** en [guion_ajedrez.md](guion_ajedrez.md): 11 escenas, unos 1.310 caracteres de voz. A 13 caracteres por segundo, más las pausas entre frases, son ~2:00 de voz, y ~2:15 con las pausas de imagen.
- **Números comprobados:** 2⁶⁴ − 1 granos; las casillas 10, 20 y 32; el peso; la cosecha mundial de la FAO; el tiempo para contarlos. El cálculo está en el guion.
- **Aprobado** por el usuario el 2026-12-22 ("esta bien continuemos").

## Fase 2: resultado (2026-12-22)

- Proyecto nuevo **"Un grano en la primera casilla"** (6b2aa269c5b54f7d24c6fd52), capítulo **"Fase 2: prueba de estilo"**:
  - **E1. Papel recortado** (6b2aa274206c87a9704cff46): capas con sombra de papel y textura.
  - **E2. Miniatura india** (6b2aa27d206c87a9704d9110): tintas planas de madera y oro, contorno fino y un marco dorado con puntos rojos pegado a la pantalla, como una pintura de corte.
  - **E3. Acuarela** (6b2aa282206c87a9704de248): lavados suaves sobre papel.
- **El mismo dibujo en los tres:** `herramientas/ejemplos/ajedrez/gancho.mjs`. Solo cambian el filtro de imagen, las sombras y el marco.
- **Qué se ve (9 s):**
  - A (0–4,5 s): el tablero de madera, un poco girado, con un elefante del ajedrez antiguo fuera de foco. Un grano cae, gira, rebota dos veces y queda quieto en la casilla, bajo una luz cálida.
  - B (4,5–9 s): el salón del palacio (columnas, friso, lámparas, piso de piedra). Una montaña de trigo crece con chorros que caen de arriba y se sale del cuadro por arriba. Los granos ruedan por el piso y tres personas chiquitas miran hacia arriba.
- **Narración** (subtítulos; la voz va en la fase 7): las dos frases del gancho.
- **Revisado:** validador sin errores (los avisos son piezas fuera de cuadro) y render desde la base igual al local.
- **Correcciones mías antes de entregar:**
  - el grano era muy chico; la montaña tapaba todo el cuadro y no se veía el palacio;
  - los brillos de la montaña parecían recortes y los chorros, palos;
  - en la miniatura, la paleta pasaba la madera a rojo y los degradados a anillos verdes: se dejó una paleta de madera y oro, sin textura de papel ni luz de viñeta.
- **Elección del usuario (2026-12-22):** "vamos por el papel recortado" (E1). E2 y E3 quedan en el capítulo como estaban.

## Fase 3: resultado (2026-12-22, aprobada)

Galería en el capítulo **"Fase 3: lugares y personajes"**, en papel recortado, con un rótulo por plano:
- **`0a. Galería: el palacio y la corte`** (6b2aa6c4206c87a9704e7c83, 13,5 s):
  - el salón del trono: friso tallado, nicho con cortinas rojas, celosías con rayos de luz, columnas, lámparas, piso de losas rojas, y el trono con la sombrilla real;
  - el rey (corona alta, kurta roja, chal dorado, collar) y un sirviente que le ofrece una bandeja de frutas;
  - Sessa (sabio mayor, barba y pelo blancos, chal azafrán) que entra caminando con la caja del juego, y dos cortesanos con turbante.
- **`0b. Galería: el juego, el trigo y la Tierra`** (6b2aa703206c87a9704f3c76, 27 s):
  - las piezas del chaturanga de lado, marfil y oscuras: soldado, caballo, elefante, carro, consejero y rey;
  - el tablero desde arriba con 1, 2, 4… 64 granos contados uno por uno y montones desde la casilla 8 (la cámara se acerca a la primera fila);
  - dos contadores con hojas de palma, sacos y una carreta llena de trigo;
  - el rey y Sessa en la mesa baja con las piezas, Sessa con un puñado de trigo;
  - los campos de trigo; la Tierra y las estrellas.
- **Código:** `herramientas/ejemplos/ajedrez/` → `personajes.mjs` (usa `perfil()` del emperador), `lugares.mjs` y `galeria.mjs`. Las piezas del gancho (columna, lámpara, grano) vienen de `gancho.mjs`.
- **Las casillas se cuentan en serpentina**: la fila de abajo de izquierda a derecha y la siguiente al revés (`casillaXY`).
- **Revisado:** validador sin errores (los avisos son piezas fuera de cuadro) y render desde la base igual al local.
- **Correcciones mías antes de entregar:**
  - el tablero salía a rayas: el color de la casilla se calculaba antes de la serpentina;
  - las piezas oscuras no se veían sobre la mesa oscura;
  - la sombra de la Tierra formaba un segundo disco.
- **Sin probar:** la reproducción en el editor (solo cuadros sueltos).

## Fase 4: resultado (2026-12-22, aprobada)

Seis escenas en el capítulo **"Escenas 1 a 11"** (1:09 en total). La narración va como subtítulos con tiempos estimados; se ajustan a la voz en la fase 7.

| Escena | Id | Largo | Qué se ve |
|---|---|---|---|
| 1. El gancho | 6b2aba22206c87a970501c5a | 9 s | el aprobado en la fase 2: el grano que cae y la montaña de trigo |
| 2. El rey | 6b2aba2c206c87a97050ae24 | 10 s | el rey sentado en el trono, aburrido; tres sirvientes le ofrecen frutas, un tambor y joyas, y él dice que no con la mano |
| 3. El juego | 6b2aba31206c87a97050e080 | 17 s | Sessa entra con la caja y hace una reverencia; pone las piezas en la mesa baja; de cerca, el rey de marfil se queda solo y las piezas oscuras lo rodean (brillo rojo de jaque); el rey de verdad abre los ojos y sonríe |
| 4. El premio | 6b2aba38206c87a970512c50 | 9 s | el rey abre los brazos; detrás aparecen, recortados en papel sobre palitos, un cofre de oro, un mapa y un palacio |
| 5. El pedido | 6b2aba3a206c87a9705146ee | 16 s | Sessa señala el tablero; desde arriba, su dedo toca las casillas 1 a 4 y caen 1, 2, 4 y 8 granos; una luz recorre el resto hasta la casilla 64 y la cámara se aleja |
| 6. La risa | 6b2aba3c206c87a970516fea | 8 s | el rey y los cortesanos se ríen a carcajadas, Sessa no; dos sirvientes traen un saco entre los dos y lo apoyan junto a la mesa |

- **Código:** `herramientas/ejemplos/ajedrez/escenas1.mjs` (usa `personajes.mjs`, `lugares.mjs` y `gancho.mjs`). Nuevo: `sentar()` (el rey sentado en el trono), `rie()` y `sonrie()`, la mano que señala vista desde arriba (`dedo`), el tablero de cerca en perspectiva y la mesa con piezas que caen a su casilla.
- **Revisado:** validador sin errores (los avisos son piezas fuera de cuadro), cuadros de cada plano y render desde la base igual al local.
- **Correcciones mías antes de entregar:**
  - en la escena 4, los objetos que aparecen con escala 0 hacían desaparecer todo lo que se dibujaba después (anotado en la guía, trampas);
  - el trono detrás de la mesa se veía como un palo dorado detrás del rey: se sacó de los planos de la mesa;
  - los sirvientes estaban pegados al rey; las piezas comidas volaban hasta afuera del cuadro; el saco quedaba a la altura de las rodillas;
  - los subtítulos tapaban la mano en el plano del tablero: ahí van arriba.
- **Sin probar:** la reproducción en el editor (solo cuadros sueltos).

## Fase 5: resultado (2026-12-22, aprobada)

Cinco escenas más en el capítulo **"Escenas 1 a 11"** (1:08). Con la fase 4, la historia dura **2:17**. Los contadores de casillas y granos van como texto grande arriba; la narración, como subtítulos con tiempos estimados.

| Escena | Id | Largo | Qué se ve |
|---|---|---|---|
| 7. Las casillas | 6b2abdb0206c87a97051b155 | 17 s | CASILLA 10 / 512: Sessa con el puñado en la palma · CASILLA 20 / 524.288: el saco se llena con un chorro y se hincha · CASILLA 32 / 2.147.483.648: una fila de carretas de trigo, tiradas por sirvientes, cruza el salón |
| 8. La otra mitad | 6b2abdb9206c87a970521ddf | 15 s | el tablero desde arriba: la primera mitad llena, la cámara sube por la segunda vacía · la casilla 33 (4.294.967.296) se enciende y su montón tapa más que todo lo anterior; la 34 (8.589.934.592), el doble · los contadores se ríen, hacen cuentas, se detienen y se miran con los ojos grandes y una gota de sudor |
| 9. La cuenta | 6b2abdc4206c87a97052bfe1 | 13 s | 18.446.744.073.709.551.615 escrito cifra por cifra sobre el tablero lleno, "≈ 18 trillones" · la Tierra con campos que se doran año tras año y un contador de años hasta "casi 1.000 años" |
| 10. Contarlos | 6b2abdc6206c87a97052e221 | 9 s | el dedo pasa un grano por segundo del montón a la fila (1, 2, 3, 4) · la cámara se aleja de la Tierra hasta las estrellas y el contador apenas pasa a 6; "585.000 millones de años" |
| 11. Cierre | 6b2abdc9206c87a970530ebd | 14 s | el rey y Sessa en silencio frente al tablero; detrás, en papel sobre palitos, una medalla de consejero y una espada (los dos finales) · los granos se duplican en espiral (1… 256) con "ahorros · deudas · contagios" · un grano solo en la primera casilla, con una luz suave, y "AL PRINCIPIO NO SE NOTA NADA." |

- **Código:** `herramientas/ejemplos/ajedrez/escenas2.mjs` (usa lo de `escenas1.mjs`).
- **Revisado:** validador sin errores (los avisos son piezas fuera de cuadro y objetos que aparecen después), cuadros de cada plano y render desde la base.
- **Correcciones mías antes de entregar:**
  - la mano dibujada aparte con el puñado parecía un zapato: se cambió por Sessa de cerca con el puñado en la palma;
  - el chorro sobre el saco era grueso como un palo; las carretas se veían chicas;
  - las hojas de palma de los contadores giraban con el brazo y se cruzaban como palos: ahora quedan derechas;
  - el número grande y los granos contados se veían chicos.
- **Sin probar:** la reproducción en el editor (solo cuadros sueltos).

## Fase 6: resultado (2026-12-22)

**Ambientación** (agente ambientador, en `salon()` de `lugares.mjs`, nombres `amb_`). Se ve en las escenas 2 a 8 y 11:
- en la pared: guirnaldas de flores bajo el friso y dos nichos con lamparitas de aceite (sobre las celosías);
- en el piso: alfombra plana a rayas bajo la mesa, cántaro de barro y pie de lámpara de bronce a la izquierda; pebetero con humo muy suave, vasija llena (purna-ghata) con hojas y abanico de cola de yak (chamara) a la derecha.
- Fuentes: Bana, *Harshacharita* (chowries, guirnaldas, vasijas); Kalidasa, *Meghaduta* (incienso en los palacios); sello gupta con la vasija llena (LACMA); lámpara de barro de Sarnath. La alfombra, las lámparas y el cántaro son genéricos (no hay fuente de lo que había dentro de la sala).
- `salon({sin})` saca la utilería de la derecha en los planos donde pasan personajes (`AMB_DERECHA`, `AMB_PEBETERO`).

**Revisión** (agente revisor): 15 puntos. Corregidos:
1. Escena 7: "CASILLA 32" y su número quedaban sobre las lámparas → bajaron a la zona oscura del nicho.
2. Escena 7: nadie tiraba de las carretas y se veía una sola → cada sirviente agarra la vara; son 7 carretas más juntas, con la cámara más abierta.
3. Escena 3: el rey pasaba de sentado a de pie en el corte → se levanta del trono en el plano 3A, después de la reverencia de Sessa; el plano de la mesa encuadra a los dos enteros.
4. Sessa se inclinaba entero, como una tabla → en `perfil()` (`rey/personajes.mjs`) la túnica larga queda firme de la cadera para abajo (regla 43).
5. Escena 2: el tambor y el joyero flotaban → los sirvientes están separados y cada uno lo sostiene derecho en la mano.
6. La utilería nueva quedaba entre los pies de los personajes → se saca en esos planos.
7. Escena 6: los sirvientes del saco tapaban a Sessa y al final agarraban el aire → pasan por detrás de la mesa y sueltan el saco al apoyarlo.
8. Escena 9: el contador de años parpadeaba → sin desvanecido entre números.
9. Escena 2: rey cortado y subtítulo de 3 líneas sobre el regazo → cámara más abierta, subtítulo en 2 líneas.
10. Escena 4: el brazo cruzaba la cara → abre los brazos a los costados.
11. La manga que cuenta parecía un cigarrillo → pliegues y borde bordado; Sessa señala con el índice en la escena 5.
12. Escena 11: textos sobre los granos y plano vacío al empezar → espiral más chica, palabras más arriba, el primer grano sale enseguida.
13. Escena 9: el número largo, un poco más chico.
14. Escena 8: los contadores quedaban cortados al final → cámara más abierta.
15. Escena 6: el corte con el mismo encuadre → otro encuadre; escena 11: la espada cruzaba la lámpara → corrida.
- **No se cambió:** el bigote blanco del contador mayor (dudoso) y la mancha marrón de las piezas oscuras juntas.
- **Revisado:** validador sin errores en las 11; cuadros de cada corrección; las escenas no tenían ediciones del usuario antes de volver a subirlas (fecha de actualización = fecha de creación). Subidas las escenas 2 a 11 (respaldo: versión 1).
- **Sin probar:** la reproducción en el editor.

## Historia cerrada (2026-12-22)

El usuario la dio por cerrada **sin audio por ahora** ("demos por cerrado sin audio por ahora"). Quedan 11 escenas (2:17) en el capítulo "Escenas 1 a 11", con la narración solo como subtítulos de tiempos estimados. Si se retoma: fase 7 (voz de Damián, música libre, efectos; ajustar los tiempos a la voz) y fase 8 (exportar).
