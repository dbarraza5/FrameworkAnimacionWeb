# Planeación: "Sam, el gato insumergible" (TikTok)

> Pedido el 2026-11-25. Es una leyenda de 1941, contada como "¿historia o leyenda?". El guion es propio: [guion_sam.md](guion_sam.md).

**Decisiones del usuario:**
- Formato: vertical 9:16, 1080×1920.
- Estilo: cartoon con humor.
- Duración: de 45 a 60 s.
- Narrador: Damián, con tono irónico.

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion con gancho en el segundo 0 (5 escenas, unos 55 s) | hecha, a revisar |
| 2 | (hecha, a revisar) Mundo y personajes. **Sam:** gato cartoon blanco y negro, con las acciones quieto, dormir, flotar en tabla, sacudirse, comer, parpadear y mirar a cámara. **Marineros:** uno alemán de fondo y dos ingleses. **Barcos:** Bismarck, Cossack y Ark Royal, con partes que se inclinan y se parten. **Mar:** olas en capas. **Efectos:** torpedo, explosión y humo. **Fondos:** mar abierto, cubierta, bote de rescate y ventana de Belfast | pendiente |
| 3 | Escenas 1 a 3 (gancho, Bismarck, Cossack) | hecha, a revisar |
| 4 | Escenas 4 y 5 (Ark Royal, tierra firme) | hecha, a revisar |
| 5 | Audio: voces (Damián irónico y los marineros), música y efectos (estimación antes de generar) | hecha, a revisar |
| 6 | Revisión completa y exportar a 1080×1920 | pendiente |

**Se reutiliza de Bobbie:**
- `zona_segura` de TikTok;
- textos desde el cuadro 0;
- `pasos`, la boca con la voz y `sonido.mjs`, que reparte la música con `recorte`.

**Estimación de ElevenLabs:** se confirma antes de generar.

| Qué | Créditos |
|---|---|
| Voces | unos 800 |
| Música, 55 s | unos 550 |
| Unos 6 efectos | unos 100 |
| **Total** | **unos 1.450** (quedan unos 17.800) |

## Fase 2: resultado (2026-11-25)

- Proyecto **"Sam, el gato insumergible"**. Generador: `herramientas/ejemplos/sam/generar.mjs`. Son 21 assets.
- **Sam:** gato cartoon blanco y negro con cara de fastidio (párpados a media altura, con `formas` para parpadear y abrir los ojos). Tiene tres posturas en el mismo asset (sentado, de pie y dormido), que se prenden y apagan con la opacidad. Acciones:
  - Sentado, Parpadear y Mirar;
  - Mojado (pelo en puntas, orejas gachas, gotas y temblor) y Sacudirse;
  - Caminar y Comer;
  - Dormir y Abrir ojo.

  Enganches `cabeza` y `cabeza_pie` para la **Gorra de Sam**.
- **Marineros:** "Marinero" (gorra blanca) y "Marinero viejo" (barba y gorro de lana). Usan el rig de Bobbie con la cabeza más grande (`escala` 1,3) y cuello marinero. Acciones: Quieto, Caminar, Sacar (tirar de una soga), Señalar, Sorpresa, Suspirar, Sentado y Remar.
- **Barcos** (línea de flotación en y = 0, sin banderas):
  - **Bismarck:** cuatro torretas, con las acciones Disparar (con fogonazo) y Arder (llamas que tiemblan). Enganche `canon`, para que Sam duerma sobre el cañón.
  - **Cossack:** el casco está en dos mitades; la acción **Partirse** las dobla en V, con fogonazo.
  - **Ark Royal:** cubierta de vuelo, isla y tres biplanos.
- **Objetos:**
  - Tabla (acción Flotar, enganche `encima`);
  - Bote (acción Remar, enganches `asiento` y `proa`);
  - Balde con soga, Torpedo (con hélice y burbujas), Pescado y Cartel (el texto va en la escena).
- **Mar:** "Olas gris", "Olas día" y "Olas noche". Son la capa de adelante y tapan el casco bajo el agua; la cresta y la espuma se mueven en bucle con `formas`.
- **Fondos:** mar gris (tormenta), mar de día (con el Peñón de Gibraltar), mar de noche (luna y reflejo), cubierta del destructor y ventana en Belfast (alféizar al sol en y = 0).
- **Galerías** (capítulo "Pruebas"): personajes `6b073fcea7f2cb091c7bdf83`, barcos `6b073fd6a7f2cb091c7bdfc3` y fondos `6b073fdea7f2cb091c7be021`. Validador sin avisos.
- **Editor:** con la primera versión, la galería de personajes congeló la pestaña. Sam tenía 7.588 claves (una cada 50 ms en todas las pistas). `armarAcciones` ahora quita las claves del medio que repiten el valor de sus vecinas, con el mismo resultado: Sam pasó a 1.100 y los marineros de 2.662 a 1.057. Falta confirmarlo en el editor con la sesión iniciada.

**Correcciones del usuario a la fase 2 (2026-11-25): el gato.**
- **Bigotes:** ahora son trazos finos que se afinan y se curvan hacia abajo (función `bigote`), con tres puntitos en la almohadilla. Se quitaron los del lado lejano, que cruzaban la cara. Cuando está mojado, se caen.
- **Mojado:** se rehízo. Antes eran puntas sueltas; ahora tiene:
  - el cuerpo más flaco (`escala_x` 0,86) y la cola flaca tirada en el suelo (`formas`);
  - un flequillo pegado sobre la frente, la barba blanca y el cachete en mechones que gotean, y un brillo de agua;
  - orejas de avión y cara de harto (párpado con la forma "harto");
  - gotas que caen de la barbilla, el pecho y la cola, y un charco.

  "Sacudirse" suelta un anillo de gotas y le devuelve el pelo a su lugar.
- **Cabeza:** el cráneo es un poco más grande, porque el párpado se salía del contorno y dejaba una muesca negra.
- **Segunda corrección (orejas y bigotes):** la cabeza se dibuja de tres cuartos mirando a la derecha.
  - **Lo cercano:** la oreja grande con el interior rosado, arriba a la izquierda, y el ojo más grande.
  - **Lo lejano:** la oreja que asoma por detrás, a la derecha; el ojo más angosto, junto a la nariz.
  - **Bigotes:** a los dos lados del hocico; los cercanos, largos hacia la izquierda, y los lejanos, cortos hacia la derecha. Cada lado tiene sus puntitos. Al mojarse caen los dos lados (`s_bigotes` y `s_bigotes_i`).
  - Antes, la oreja con el interior rosado quedaba sobre la frente.
- **Tercera corrección (bigotes más cortos y finos):** son un 35 % más cortos y la mitad de gruesos, y no tienen borde: el borde por defecto de las partes los engordaba. Cada pelo lleva debajo una sombra gris fina, corrida medio punto, para que se lea sobre el hocico blanco; sobre el pelo negro se ve el blanco.
- **Cuarta corrección (la nariz):** era un triángulo rosado con borde rojizo pegado al borde del hocico, y no se entendía qué era. Ahora es una nariz de gato redondeada y chica, dentro del hocico, sin borde y con un brillo, y abajo tiene la boca en "ω". El gato dormido tiene la misma nariz.
- **Quinta corrección:** la nariz y la boca quedan centradas entre los dos ojos y debajo de ellos (antes estaban en la punta del hocico). Los puntitos de los bigotes son más chicos (radio 0,32), tres a cada lado de la boca, y los bigotes salen desde ahí.
- **Sexta corrección:** la nariz se corrió un poco a la derecha (x 25,5) y se quitó la boca dibujada.

## Fase 3: resultado (2026-11-25)

Escenas en el capítulo "Sam", generadas con `herramientas/ejemplos/sam/escenas.mjs`:
- **"1. El gancho"** `6b07522ca7f2cb091c7ce70c` (7 s): "3 BARCOS HUNDIDOS" y "1 GATO" en pantalla desde el cuadro 0. Sam empapado sobre una tabla. Detrás, el Bismarck arde y se inclina, con humo. **Gag:** Sam se sacude, se seca… y un golpe de agua lo vuelve a mojar. La cámara se abre de a poco.
- **"2. El Bismarck"** `6b075234a7f2cb091c7ce76a` (13,5 s):
  - el acorazado entero ("Mayo de 1941 · Atlántico Norte");
  - la cámara se acerca hasta Sam, que duerme sobre un cañón ("…y un gato");
  - la batalla: dispara, columnas de agua, impactos con temblor, fuego y humo, y se hunde inclinándose;
  - la cámara baja a la tabla con Sam ("vieron algo flotando").
- **"3. El Cossack"** `6b075239a7f2cb091c7ce877` (14,5 s):
  - un marinero sube el balde con Sam adentro ("¡Es un gato!", y se sorprende);
  - en la cubierta, Sam come pescado con gorra entre dos marineros;
  - de noche ("Octubre de 1941"), el torpedo llega, hay un fogonazo y una columna de agua, el barco se parte en dos y se hunde;
  - Sam otra vez en una tabla, con la misma cara.

Validador sin avisos. GIF de revisión en el scratchpad (`sam_escenas_1a3.gif`).

**Lecciones:**
- **Cortes de cámara:** "mantener" solo no sostiene el plano. Hay que poner la clave de justo antes del corte (`[t - 1, valor, "mantener"]`, `[t, nuevo]`); si no, la cámara se desliza hacia el plano siguiente.
- **Fondos repetidos:** no deben superponerse con otro lugar de la escena. El segundo fondo del mar tapaba al Bismarck de la parte A, así que la parte B se movió más a la derecha.
- **Mar adelante (`marDelante`):** un rectángulo con el degradado del mar de fondo, delante de los barcos lejanos. Tapa el casco bajo la línea de flotación y lo que se hunde.
- **Corrección del usuario (escena 2):** Sam era enorme al lado del Bismarck (ocupaba toda la proa). Ahora mide un 24 % de lo que medía (escala 0,3 dentro del barco): en el plano general es una manchita sobre el cañón, y el acercamiento llega a zoom 9 para verlo dormir.
- **Corrección del usuario (el gorrito):** no se distinguía (era una franja blanca chica y plana). Ahora es un gorro de marinero clásico, más grande y ladeado (−14°). Tiene:
  - copa blanca redonda con pliegue y sombreado;
  - cinta azul marino con un ancla dorada y dos colitas al viento;
  - ala blanca enrollada;
  - contorno gris, para que se separe de la cabeza negra.
- **Segunda corrección del gorrito:** el típico gorro de marinero es más chico, con franjas celestes y forma de bote. Ahora tiene:
  - una cúpula blanca chica;
  - el ala enrollada en forma de bote: alta en las puntas y curva abajo, de alto parejo;
  - dos franjas celestes (`#7cc6ee`) que siguen la curva del ala (`franjaBote`, entre el borde de arriba y el de abajo).

  No tiene cinta ni colitas. Se agrandó el alto del ala porque el borde de las partes engorda las piezas, y con franjas finas se juntaban.

## Fase 4: resultado (2026-11-25)

- **"4. El Ark Royal"** `6b07573aa7f2cb091c7d01ef` (14,2 s):
  - el portaaviones con el Peñón detrás ("Noviembre de 1941 · Mediterráneo");
  - en la cubierta, un cartel "SAM, EL INSUMERGIBLE" baja y se balancea sobre Sam (con gorra), que levanta la vista, mientras el marinero lo señala;
  - "Tres semanas después…": llega el torpedo, hay fogonazo, columna de agua y temblor, y el barco se escora y echa humo;
  - llega el bote de rescate remando hasta la tabla; el marinero viejo se para, suspira y dice "¿Otra vez tú?". El Ark Royal se hunde a lo lejos.

  El texto del cartel es un diálogo con `quien: "cartel"`.
- **"5. Tierra firme"** `6b07573ea7f2cb091c7d029c` (13,5 s):
  - Belfast ("Belfast · hasta 1955"): Sam duerme al sol en el alféizar, con polvo que brilla en el rayo de luz;
  - la cámara se acerca y, en "¿Pasó de verdad?", Sam abre un ojo;
  - cierre: "¿Historia o leyenda?" y "Leyenda de 1941", en color oscuro, para que se lea sobre el cielo claro.
- Validador sin avisos. GIF de revisión: `sam_escenas_4a5.gif` (scratchpad).
- **Duración total antes de las voces:** 7 + 13,5 + 14,5 + 14,2 + 13,5 ≈ **63 s**. Las voces la ajustan en la fase 5.
- **Corrección del usuario (escena 4):** el marinero del bote parecía sentado en el aire, sobre la borda. Ahora va 40 más abajo, con los pies en el fondo del bote, y con `capa: -1` se dibuja detrás del casco. Sentado se ve adentro remando, y al pararse la borda le tapa las piernas. La cámara se corrió a la izquierda para que no se corte el bote.
- **Corrección del usuario (escena 5):** cuando el narrador dice "…nunca le importó", Sam vuelve a cerrar el ojo. Para eso, Sam tiene una acción nueva, "Cerrar ojo" (una vez), y después sigue durmiendo. Se colocó en `T_CIERRA` (`T_OJO + 4100`); en la fase 5 se ajusta a la voz real.

## Fase 5: resultado (2026-11-25)

- **Voces** (ElevenLabs eleven_v4, flujo `GmKkKGYax8DSxHK35nAg`), 1.273 créditos:
  - narrador **Damián**, con la indicación "dry, deadpan, subtly ironic documentary narration";
  - marinero joven **Isaak** ("¡Es un gato!");
  - marinero viejo **Solomon** ("¿Otra vez tú?").

  Son 11 líneas y la boca de los marineros se mueve con su voz.
- **Tiempos:** los tramos se ajustaron a la duración real de cada voz, midiendo las pausas del audio:
  - el acercamiento a Sam cae en "…y un gato";
  - el cartel baja en "Sam, el insumergible";
  - el torpedo pega en "…partió";
  - Sam cierra el ojo en "…nunca le importó".

  **Duración final: 76,3 s.** La narración sola dura unos 59 s, así que la meta de 45 a 60 s no se alcanza con este guion.
- **Música:** "Música: Sam", 77 s, orquestal cómica con el arco de la historia (eleven_music_v2, 1.155 créditos; la estimación decía 1.925). `sonido.mjs` la reparte por escena con `recorte`.
- **Efectos** (8 × 17 créditos): Oleaje, Tormenta en el mar, Cañonazo, Explosión de torpedo, Chapuzón, Remos, Maullido y Ronroneo. `sonido.mjs` los coloca leyendo los momentos reales: fogonazos, columnas de agua, el balde, las remadas y la voz del viejo. Hay un maullido de queja en cada gag.
- **Pendiente:** sin `duration_seconds`, el modelo de efectos generó clips de menos de 1 s. Ronroneo (7 s), Maullido y Chapuzón sirven; Oleaje, Tormenta, Cañonazo, Torpedo y Remos hay que regenerarlos con duración (10 s en bucle, 10 s en bucle, 3, 4 y 6 s). Los nodos ya están configurados en el flujo (estimación de unos 330 créditos) y falta la confirmación del usuario. Al subirlos con el mismo nombre se reemplazan solos en las escenas.
- **Total gastado en ElevenLabs:** unos 2.560 créditos.
- **Lección:** en efectos de sonido, pasar siempre `duration_seconds` (y `loop` en los ambientes).
- **Efectos regenerados (con permiso del usuario):** Oleaje y Tormenta (10 s, en bucle), Cañonazo (3 s), Explosión de torpedo (4 s) y Remos (6 s), por 109 créditos (la estimación decía 330). Se subieron con el mismo nombre y las escenas los toman solos. Los remos son ahora un solo clip mientras el bote se acerca.
- **Total gastado en ElevenLabs en Sam:** unos 2.670 créditos.
- **Corrección del usuario (olas que parpadean al cerrar el bucle):** antes, la ola se interpolaba entre 4 formas y volvía a la forma base, así que "latía" y podía saltar en el cierre. Ahora:
  - la cresta es periódica, con período de 800 (ondas de 400 y 160);
  - cada capa se desliza exactamente un período en x y se repite, así que el último cuadro es idéntico al primero y la ola no se deforma;
  - la capa de atrás se mueve más lenta (9 s) y en sentido contrario a la de adelante (6 s);
  - la capa cubre 2.600 de ancho, para que corrida un período siga tapando todo.

  **Lección general:** para un bucle de algo que avanza (agua, nubes, pasto), conviene que la forma sea periódica y desplazarla un período, en vez de interpolar formas.
- **Segunda corrección de las olas:** en el editor seguían parpadeando al cerrar el bucle. La causa no era la forma: un asset sin `duracion` dura 1000 ms y el editor lo reinicia cada segundo, cortando los bucles de sus partes (2,4 s antes; 6 y 9 s después). Arreglo:
  - las olas vuelven a la forma de la primera versión (ondas de ~816 y ~326, puntos cada 80), ahora periódica (1.632) y desplazada un período;
  - la capa de adelante tarda 4,8 s y la de atrás 9,6 s, y el asset dura 9,6 s (`duracion`).
- **Motor (general):**
  - un asset sin eventos ni `duracion` toma el mínimo común múltiplo de sus bucles (hasta 120 s);
  - si la `duracion` no cierra con un bucle, el compilador avisa. Tiene prueba; son 124 pruebas.
  - El aviso encontró el mismo salto en unos 30 assets de otros proyectos: Ciudad en ruinas (estrellas, niebla, zombis), el río de Bobbie, Lía, la lluvia, la gaviota y otros. Se arreglan solos si se vuelven a compilar sin `duracion`, o poniéndoles una que cierre; no se tocaron.
- **Tercera corrección de las olas (la ola "se acaba", segundo 21):** en la batalla había dos instancias de olas superpuestas para cubrir el paneo. Como el agua es algo transparente, donde se pisaban se veía más oscuro, y el borde se veía avanzar. Ahora hay una sola instancia por lugar, y cada capa cubre siempre de −1300 a 1300 (antes de −900 a 900), así que alcanza para cualquier paneo.
- **Cuarta corrección de las olas (segundos 10, 32, 36, 48 y 52: olas que entran tarde o aparecen donde no hay mar):** cada escena tiene varios lugares, uno al lado del otro, separados por 1.200 a 2.200. Las olas en movimiento alcanzan unos 2.900 a cada lado, así que se metían en el lugar vecino: las de la batalla en el Bismarck de cerca, las del rescate en la cubierta, etc. Ahora los lugares están a `LUGAR = 4000` entre sí.

  **Lección general:** en escenas con varios lugares, separarlos más que el alcance del objeto más ancho que se mueva.
- **Corrección del usuario (el balde "cortado"):** no era a propósito. Sam se dibujaba por delante del cuerpo del balde, y la soga no llegaba a las manos. Ahora:
  - **El balde** se dibuja en este orden: soga, asa, boca oscura, `balde_hueco` (ahí va el enganche "dentro") y, después, el cuerpo y el aro. Lo enganchado se dibuja junto con su parte, así que el cuerpo lo tapa y solo asoma la cabeza.
  - **La soga:** el balde cuelga de la mano del marinero a través de un gancho vacío con `girar: false`. Así cuelga siempre hacia abajo aunque gire el antebrazo; colgado directo de la mano, el desplazamiento giraba con el brazo y el balde salía volando.
  - **La subida:** la soga se acorta de 205 a 95 mientras tira, y el balde termina en alto frente a su cara cuando grita "¡Es un gato!".
  - **El marinero** tiene `capa: 50` (delante de las chimeneas) y ya no hace "Sorpresa".

  **Lección general:** para algo que cuelga de una mano a cierta distancia, usar un gancho vacío con `girar: false` y colgar el objeto del gancho.
- **Corrección del usuario (el Cossack parecía un submarino):** en el primer plano del rescate solo se veía el casco liso con ojos de buey. Se le agregó:
  - **barandas** (función `baranda`, general): candeleros cada 24 y dos pasamanos que siguen la línea de la cubierta, también en la subida de la proa;
  - **salvavidas** rojos y blancos;
  - un **bote salvavidas** en sus pescantes sobre la caseta de popa;
  - dos **ventiladores**.

  Van dentro de cada mitad, así que se parten con el barco.
- **Corrección del usuario (segundo 40: "vigas grises" fijas mientras se hunde el Cossack):** no eran del barco, sino el reflejo de la luna del "Fondo mar noche", hecho con franjas claras largas en el agua. Con la luna fuera de cuadro parecían vigas flotando. Se reemplazaron por destellos chicos y suaves, como en los otros mares.
