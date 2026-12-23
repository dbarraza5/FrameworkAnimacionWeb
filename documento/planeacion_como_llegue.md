# Planeación: "¿Cómo llegué aquí?"

Short vertical (1080 × 1920, ~1:37) sobre hacerse la pregunta correcta antes de "cortar los fierros". Guion del usuario, revisado: `documento/guion_como_llegue.md` (versión 3).

## Decisiones del usuario

- **No es personal:** el desfile se cuenta en tercera persona ("un chico").
- **El camión se queda.**
- **Estilo:** 3D simple, como Alcatraz: acabado **E1** de la fase 2 (elegido 2026-12-22, "me gusta la e1").
- **Voz:** un solo narrador. **Ritmo:** rojo y cámara rápida en el caos; blanco y negro y silencio en cada pausa.
- Todas las escenas van en un solo capítulo.

## Fases

| # | Fase | Estado |
|---|---|---|
| 1 | Guion | Aprobado (v3, 2026-12-22) |
| 2 | Gancho en 3D: prueba de estilo en tres acabados | Aprobada: E1 (2026-12-22) |
| 3 | Mundo: los tres lugares (reja, puente, desfile) y los personajes | Aprobada (2026-12-22) |
| 4 | Escenas 1 a 5 (el niño) | Aprobada (2026-12-22) |
| 5 | Escenas 6 a 11 (camión, desfile, cierre en bucle) | **Hecha, a revisar** |
| 6 | Ambientación y revisión | — |
| 7 | Audio (narrador, efectos, música) | — |
| 8 | Exportar | — |

## Fase 2: resultado (2026-12-22)

Generador: `herramientas/ejemplos/comollegue/gancho3d.mjs`. Cubre las escenas 1 a 3 del guion (0:00–0:24) en tres acabados.

- **E1, como Alcatraz:** cartones con luz y viñeta.
- **E2, cómic:** luz plana, colores vivos y contorno automático.
- **E3, luz suave de tarde:** luz cálida de costado y resplandor.

Cada acabado tiene dos escenas: **"a"** (0–16 s) y **"b"** (16–24 s).

**Escena "a":**
- Primer plano del niño con pánico.
- La cámara se aleja y se ve el cuerpo del otro lado de la reja.
- Caos en rojo:
  - una mujer le vuelca aceite en el pelo;
  - un hombre, sentado en el piso, tira de sus piernas;
  - el bombero corta con la amoladora un barrote lejos de la cabeza y saltan chispas.

**Escena "b":** pausa en blanco y negro. Todo queda congelado y el niño mira a cámara. Una regla mide la cabeza (17 cm), otra mide el hueco entre los barrotes (12 cm), y la de la cabeza baja hasta el hueco: no entra.

**Medidas** (regla 35, 140 u = 1 m): niño de 1,25 m; cabeza de 17 cm de ancho; reja de 1,5 m con barrotes cada 14 cm, que dejan 12 cm libres. Los adultos van de perfil.

**Cosas del motor que se aprendieron:**
- La cabeza va **18 u delante** de la reja. Con 6 u, los barrotes se dibujaban delante de la cara.
- En las partes, las claves `x`/`y` **reemplazan** su `en`. Por eso la pupila va dentro de un grupo ubicado en el ojo.
- El blanco y negro es una escena aparte, con paleta de grises y `tramado: "ninguno"`. Lleva **contraste 1,35**, porque si no la remera naranja y el pasto daban el mismo gris.
- El rojo es un velo en pantalla con `mezcla: "multiplicar"`.

**Decisión del usuario (2026-12-22):** el acabado **E1** (como Alcatraz) para todo el video.

**En la base:** proyecto "¿Cómo llegué aquí?" (6b2ae44be663204b405b98e1), capítulo "Fase 2: prueba de estilo".

| Escena | Id |
|---|---|
| E1 a | 6b2ae455206c87a970575a1f |
| E1 b | 6b2ae458206c87a970576553 |
| E2 a | 6b2ae45a206c87a970577115 |
| E2 b | 6b2ae45c206c87a970577c49 |
| E3 a | 6b2ae45d206c87a97057880b |
| E3 b | 6b2ae45f206c87a97057933f |

Validador: 0 errores en las seis; solo avisos de dos tramos de reja y un árbol que no entran en cuadro. La llave se revocó.

## Fase 3: resultado (2026-12-22)

Piezas en `herramientas/ejemplos/comollegue/mundo.mjs`, todas a 140 u = 1 m. Las poses se manejan desde afuera con funciones del tiempo. La galería sale de `galeria.mjs`: tres escenas de 15 s en las que la cámara para en cada cosa con un rótulo.

- **Parque:**
  - la reja y el niño trabado, con la cabeza como objeto aparte;
  - el mismo niño afuera y sonriendo;
  - el niño de perfil, que es como pasa de costado entre los barrotes;
  - la mujer del aceite, el hombre que tira y el bombero.
- **Puente:**
  - un paso elevado de 3,60 m de altura libre, con vigas, baranda, cartel de altura y columnas;
  - el camión con caja: la caja de 1,1 a 3,65 m se encajó 5 cm, y las ruedas se aplastan con `baja(T)`;
  - la grúa, el obrero con el martillo neumático (vertical), el ingeniero con casco y tablilla, y **una chica con mochila**, que es "alguien tranquilo".
- **Desfile:**
  - una calle con fachadas, banderines, vallas y público, que aplaude o mira;
  - el abanderado con el estandarte en tres estados: enrollado, al revés (escudo espejado y apagado, con el asta delante) y al derecho;
  - los compañeros con destornilladores enormes.

**Elegido por mí, a confirmar:** "alguien tranquilo" del camión es una chica de unos 10 años, como en la leyenda. El escudo es inventado: estrella, libro y un cuadro rojo, sin texto.

**Trampas del motor:**
- En la cara `atras` de un plano girado, una parte con `en` propio se ordena por su ancla y puede quedar detrás del fondo. La estrella del escudo desaparecía. Las piezas chicas sobre un fondo van con coordenadas absolutas.
- El motor no espeja la cara de atrás: el reverso hay que dibujarlo ya espejado.

**En la base:** capítulo "Fase 3: galería".

| Escena | Id |
|---|---|
| Galería 1: el parque | 6b2ae9e9206c87a970579fe7 |
| Galería 2: la calle bajo el puente | 6b2ae9eb206c87a97057aea0 |
| Galería 3: el desfile | 6b2ae9ec206c87a97057b6dd |

Validador: 0 errores. La llave se revocó.

### Variante 2D de papel recortado (pedida por el usuario, 2026-12-22)

Es la misma galería en 2D, para comparar con el 3D E1. Son los mismos personajes de `mundo.mjs`, puestos planos con una escala por lugar: parque 1,2, puente 0,5 y desfile 1,0. Llevan sombra de papel y el filtro `papel`.

- **Lugares:** se redibujaron en [`papel.mjs`](../herramientas/ejemplos/comollegue/papel.mjs):
  - la reja de frente;
  - el camión y la grúa de costado, bajo el tablero del puente;
  - la calle del desfile con fachadas, banderines y vallas;
  - el estandarte plano en sus tres estados.
- **Generador:** `galeria_papel.mjs`, que arma tres escenas con `montar`, una toma por cosa.
- **Capítulo:** "Fase 3: galería en papel recortado".

| Escena | Id |
|---|---|
| Galería papel 1: el parque | 6b2af1a8206c87a97057e3b4 |
| Galería papel 2: la calle bajo el puente | 6b2af1af206c87a970582b38 |
| Galería papel 3: el desfile | 6b2af1b6206c87a970586884 |

**Decidido (2026-12-22):** el usuario sigue en 3D (E1); la variante de papel queda descartada.

### Correcciones del usuario a la galería 3D (2026-12-22)

- Parque, 0:04: la cabeza del niño se veía separada del cuerpo. Un cuello agregado quedó como un segundo cuello. Ahora el tronco se inclina hacia la reja y la cabeza apoya sobre los hombros (regla 45).
- La mujer del aceite: el brazo se veía raro. Ahora el codo dobla hacia abajo y el puño va sobre la botella (regla 46).
- Desfile, 0:43: los destornilladores eran enormes. Ahora miden unos 28 cm (regla 47).
- Las tres escenas se actualizaron en la base (mismos ids, con respaldo automático).
- El usuario aprobó la fase 3 ("ok sigamos", 2026-12-22).

## Fase 4: resultado (2026-12-22)

Generador: `herramientas/ejemplos/comollegue/escenas1a5.mjs`, con las piezas de `mundo.mjs` y la cámara de la prueba E1. Escenas 1 a 5 del guion, de 0:00 a 0:35. Los subtítulos tienen el texto de la voz; el audio va en la fase 7.

| Escena | Tiempo | Qué pasa |
|---|---|---|
| 1 | 0:00–0:07 | Primer plano del niño con pánico. La cámara se aleja y se ve el cuerpo del otro lado. |
| 2 | 0:07–0:16 | **Rojo.** La mujer del aceite, el hombre que tira de los pies y el bombero que corta un barrote lejos de la cabeza. |
| 3 | 0:16–0:24 | **Blanco y negro.** Todo congelado. La regla mide la cabeza (17 cm) y el hueco (12 cm), y la de la cabeza baja hasta el hueco: no entra. |
| 4a | 0:24–0:30,4 | **Blanco y negro.** Rebobinado (◀◀ y rayas): los adultos salen hacia atrás. En el pasado, el niño llega caminando, se para de costado y pasa el cuerpo entre los barrotes; la cabeza queda afuera. Adelanto (▶▶) al presente: se agacha, se pone de costado, desliza el cuerpo y sale. |
| 4b | 0:30,4–0:32 | Vuelve el color. El niño, afuera y entero, levanta los brazos y sonríe. Los adultos bajan los brazos. |
| 5 | 0:32–0:35 | Giro rápido de cámara: el puente con el camión trabado, que forcejea. |

**Cómo se resolvió el paso entre los barrotes:**
- El niño de perfil (`chicoPerfil` con `cabezaAparte`) tiene la cabeza como objeto aparte.
- El cuerpo pasa a z = FZ + 8, detrás de los barrotes. La cabeza se detiene en FZ − 18, delante.
- En la escena 4, la cámara va de tres cuartos, para que el paso hacia adentro se vea de costado. De frente casi no se notaba.

**Elegido por mí, a confirmar:**
- El rebobinado muestra primero a los adultos yéndose hacia atrás y después al niño.
- En la salida, los adultos quedan congelados en blanco y negro hasta que vuelve el color.
- En la escena 5, el camión forcejea un poco.

**En la base:** capítulo "Escenas 1 a 11".

| Escena | Id |
|---|---|
| Escena 1: la cabeza entre los barrotes | 6b2afc4a206c87a9705988b9 |
| Escena 2: el caos | 6b2afc4c206c87a97059942e |
| Escena 3: la pregunta | 6b2afc4d206c87a970599fa9 |
| Escena 4a: metió el cuerpo | 6b2afc4e206c87a97059abb2 |
| Escena 4b: sale entero | 6b2afc4f206c87a97059bbc5 |
| Escena 5: no es el único caso | 6b2afc50206c87a97059cba2 |

Validador: 0 errores; solo avisos de piezas que no entran en cuadro. La llave se revocó.

El usuario aprobó la fase 4 ("sigamos", 2026-12-22).

## Fase 5: resultado (2026-12-22)

Generador: `herramientas/ejemplos/comollegue/escenas6a11.mjs`. Reutiliza el parque de `escenas1a5.mjs`, que ahora exporta sus piezas y escribe sus escenas solo cuando se corre directamente. Son las escenas 6 a 11 del guion, de 0:35 a 1:37. El video completo dura **1:37**, repartido en 18 escenas.

| Escena | Tiempo | Qué pasa |
|---|---|---|
| 6a | 0:35–0:43,5 | **Rojo.** El obrero rompe el asfalto (saltan piedras), la grúa y dos ingenieros que señalan el puente. La chica tranquila mira. |
| 6b | 0:43,5–0:49 | **Blanco y negro.** Todo congelado. La chica camina hasta la cabina y señala arriba: un círculo marca dónde se encajó la caja, con el rótulo "5 cm". Después señala la rueda. |
| 6c | 0:49–0:53 | Vuelve el color. «Desinflen las llantas»: sale aire de las ruedas, el camión baja y pasa. |
| 7a | 0:53–0:55,5 | Antes del desfile, en la calle vacía, el chico enrolla el estandarte y, enrollado, lo da vuelta sin darse cuenta. |
| 7b | 0:55,5–1:02 | El desfile: lo desenrolla en cámara lenta mientras el público aplaude… ¡Puf! Aparece el revés, con el escudo espejado y apagado, y el asta delante. El público se calla. |
| 8 | 1:02–1:09 | **Rojo.** Los compañeros se ríen, lo señalan y vienen corriendo con destornilladores. |
| 9 | 1:09–1:24 | **Blanco y negro.** Todos congelados. El chico apoya el asta y se cruza de brazos. Rebobinado (◀◀): la tela se enrolla, el rollo gira y se abre de frente; adelanto (▶▶) y vuelve al revés. Se enciende el foco. |
| 10 | 1:24–1:29 | Vuelve el color. Media vuelta al asta y el escudo queda al frente. Los compañeros, con la boca abierta y los destornilladores en el aire. El público aplaude. |
| 11a–c | 1:29–1:30,5 | Tres cortes de medio segundo, con un destello: el niño sale, el camión pasa, el estandarte gira. |
| 11d | 1:30,5–1:37 | La imagen de la escena 1 (el niño entre los barrotes). La cámara termina exactamente en el encuadre del principio, para que el video empalme en bucle. Título: "¿CÓMO LLEGUÉ AQUÍ?". |

**Diferencia con el guion:** el editor no tiene pantalla partida. Las tres franjas de la escena 11 quedaron como tres cortes muy rápidos seguidos.

**Elegido por mí, a confirmar:**
- La causa del revés: el chico da vuelta el estandarte ya enrollado (escena 7a), y el rebobinado de la escena 9 lo muestra.
- La chica señala la rueda de adelante.
- En la pausa, el chico apoya el asta en el piso para cruzarse de brazos.

**En la base:** capítulo "Escenas 1 a 11".

| Escena | Id |
|---|---|
| Escena 6a: el camión trabado | 6b2b0675206c87a97059cebb |
| Escena 6b: ¿por cuánto se trabó? | 6b2b0677206c87a97059d9c4 |
| Escena 6c: desinflen las llantas | 6b2b0678206c87a97059e4c7 |
| Escena 7a: enrolla el estandarte | 6b2b067a206c87a97059efca |
| Escena 7b: el escudo miraba hacia atrás | 6b2b067e206c87a9705a18c7 |
| Escena 8: los destornilladores | 6b2b0683206c87a9705a41c4 |
| Escena 9: ¿cómo quedó esto así? | 6b2b0688206c87a9705a6ac7 |
| Escena 10: media vuelta al palo | 6b2b068c206c87a9705a93f4 |
| Escena 11a: el niño sale | 6b2b068f206c87a9705abcf1 |
| Escena 11b: el camión pasa | 6b2b0690206c87a9705accd4 |
| Escena 11c: el estandarte gira | 6b2b0691206c87a9705ad7dd |
| Escena 11d: ¿cómo llegué aquí? | 6b2b0694206c87a9705b00e0 |

Validador: 0 errores; los avisos son todos de piezas que no entran en cuadro. La llave se revocó.

### Ajuste del estandarte según la explicación del usuario (2026-12-22)
- Cómo es: la tela tiene el escudo de **un solo lado** (atrás es lisa), cuelga de la varilla horizontal con aros como una cortina, y la varilla se atornilla al palo. Lo armó bien; al enrollarlo perdió la referencia y lo desenrolló girado 180°: el público veía la tela lisa con el palo por delante.
- Dibujo: cara de atrás lisa con costura, aros en la varilla, la tela 8 cm delante del palo.
- Escena 10: la cámara pasa a tres cuartos, a la altura de la tela, y el giro dura 2,7 s (84,9 a 87,6 s); se ve el palo pasar de delante a detrás. Se probó y se quitó un diagrama visto desde arriba.
- Escena 11c: el corte muestra el final del giro (86,8 s), con la misma cámara.
- El foco de la escena 9 se movió a la izquierda de la cabeza (tapaba el escudo).
- Resubidas 7a, 7b, 8, 9, 10 y 11c (mismos ids; respaldo versión 2). Regla 48.
