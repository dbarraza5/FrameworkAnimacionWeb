# Planeación: "¿Qué es el dinero?" (serie "Cosas que crees que entiendes", episodio 1)

- **Formato:** vertical 9:16, unos 4 minutos, 9 escenas.
- **Dónde se publica:** TikTok y YouTube. En YouTube va como video normal, porque Shorts acepta hasta 3 minutos.
- **Narrador:** Damián.
- **Guion:** [`guion_dinero.md`](guion_dinero.md). Lo escribió otra IA y está adaptado a lo que el editor puede animar.
- **Generadores:** `herramientas/ejemplos/dinero/`, con las piezas comunes de `herramientas/ejemplos/comun/` (papel.mjs y estilos.mjs).

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md).

## Reglas de esta historia

- **No se recorta la narración** (decisión del usuario). Mide unos 2.600 caracteres, lo que da unos 4 minutos.
- **El motivo visual son los hilos.** Rojo para una promesa o una deuda, dorado para el respaldo en metal. Se dibujan entre manos quietas. Para "pasar" un hilo de una persona a otra, uno se apaga mientras el otro aparece.
- **Diseño propio:** billetes, dólar y botón de suscribirse genéricos, sin copiar monedas reales ni logos de plataformas. Las personas reales (Nixon) solo aparecen como siluetas que no se parecen a nadie.
- **Los datos se verifican antes de producir** (ver la lista del guion). Los precios en siclos son de ejemplo y lo dicen en pantalla.
- **Es una serie:** el estilo elegido y los assets base (personas, hilos, billete, banco central) se reutilizan en los próximos episodios.

## Fases

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion adaptado a las capacidades del editor; duración medida | hecha |
| 2 | Prueba de estilos y assets en el estilo elegido (infografía plana) | hecha |
| 3 | Escenas 1 a 3 (gancho, antes del dinero, la promesa) | hecha |
| 4 | Escenas 4 a 6 (la medida, la moneda, el billete) | hecha |
| 5 | Escenas 7 a 9 (1971, lo que la sociedad te debe, el cierre) | hecha |
| 6 | Audio: voz de Damián (unos 2.600 créditos), música y efectos. Estimar antes de generar | hecha, a revisar |
| 7 | Revisión completa y exportar | pendiente |

## Fase 1: resultado (2026-11-30)

- **La narración original no cambió.** Lo visual que el editor no anima bien se cambió por algo equivalente (la tabla "Cambios respecto al original" está en el guion):
  - el mapa del mundo pasó a billetes con banderas abstractas;
  - la mina, a un montón de piedras con un solo brillito de plata;
  - el crisol, a una moneda que se pone naranja y se aplasta;
  - lo que "se transforma" en otra cosa, a fundidos.
- **Duración medida:** 2.609 caracteres, unos 3:45 a 4:00 con Damián, no 2:50. El usuario decidió no recortar.

## Fase 2, prueba de estilos (2026-11-30)

- **Generador:** `herramientas/ejemplos/dinero/generar.mjs`. Se construyen una vez las vecinas, el saco, la oveja, la jarra, la balanza (acción "Pesar"), la plata, el billete genérico, el banco central y los fondos (aldea, templo y oscuro), y se visten con cada estilo.
- **Estilo nuevo en el módulo común:** **pizarra**, en `comun/estilos.mjs`. Los fondos quedan en verde pizarra y el resto en tiza pastel con contorno claro.
- **Hilos:** la función `hilo()` del generador hace una curva entre dos puntos. Aparece de una punta a la otra (escala_x desde 0), puede brillar y se viste con el estilo.
  - Las personas tienen la acción "Dar": el brazo horizontal, con la mano en (71, -176) × escala desde el pie. Ahí se engancha el hilo.
- **La red:** puntitos (personas y casas) unidos con sus dos vecinos más cercanos, y uno de cada cinco con el centro. Así se lee como una red y no como un enredo.
- **Prueba en el proyecto "¿Qué es el dinero?"** (capítulo Pruebas): tres escenas de 9,6 s (papel recortado, cartoon con contorno y pizarra), con tres planos cada una: la promesa, el siclo y el billete sostenido por la red.
- **Correcciones propias:**
  - la oveja y la jarra quedaban bajo el cuadro del narrador y las etiquetas se salían; ahora van sobre la mesa;
  - la red tenía líneas largas que cruzaban todo el cuadro.

## Fase 2: estilo elegido (2026-11-30)

- **El usuario eligió el papel recortado y mantener el hilo** como metáfora, sin cambios. También se le ofrecieron una etiqueta "te debo" en el primer hilo y reemplazar el hilo por un papelito "te debo".
- **Assets en papel**, en `generar.mjs`:
  - **Personas** (18, con sombra):
    - de la aldea: vecinos 1 y 2, vecinas 1 y 2, feriantes 1 y 2, escriba y sacerdote;
    - de las monedas: comerciante, herrero (con martillo), clientes 1 y 2 y comerciante chino (sombrero cónico);
    - de hoy: banquero, panadera, niño, taxista, enfermera (cofia con cruz), pizzero y cliente de la pizzería.
  - **Acciones de las personas:** Dar, Cargar, Impaciente, Golpear, Pagar y las acciones base.
  - **Objetos:**
    - pizza (con vapor en bucle), mano con billete, papas, ovillo, gallina, vasija, canasta y viga;
    - tablilla ("Marcar": las marcas aparecen una a una), piedras con plata, manzana y plata ("Pudrirse"), plata partida ("Partir") y cebada;
    - yunque, moneda de electro con sello de león ("Girar" y "Fundirse"), saco de monedas de hierro, recibo con sellos y lingote;
    - billetes de cuatro países (banderas abstractas), gran dólar y televisor antiguo (silueta tras un atril);
    - pan, etiqueta de precio, calendario, imprenta (botón rojo), mano que apunta, tarjeta, lector, moneda de bloques, pantallita y botón de suscribirse (diseño propio).
  - **Fondos:** pizzería (horno de leña y pizarra con el menú), feria antigua (toldos y mantas), zigurat, taller de Lidia (fragua), casa de depósito china, bóveda, panadería (de madrugada) y ciudad de noche. A estos se suman los de la prueba: aldea, templo y oscuro.
- **Galería:** "0. Galería (papel)", en el capítulo Pruebas, con 11 lugares.
- **Correcciones propias:**
  - el botón de suscribirse tenía una punta; ahora tiene los dos lados redondos;
  - la escalera del zigurat sobresalía;
  - los rótulos de la galería no se leían.
- **El usuario quiso variar de estilo** (siempre se elegía el papel). Se le ofrecieron grabado de billete, infografía plana, juego de mesa clásico (original, sin copiar Monopoly, que es una marca registrada), cuaderno de apuntes y pizarra. Eligió probar la **infografía plana**.
  - Estilo nuevo en `comun/estilos.mjs`: **plano**. Colores más saturados y algo más claros, sin contorno, y un degradado suave en cada forma (más claro arriba, más oscuro abajo). Los fondos grandes quedan planos.
  - Prueba: "Prueba de estilo: Infografía plana", en el capítulo Pruebas, con los mismos tres momentos.

## Fase 2: estilo final (2026-11-30)

- **El usuario eligió la infografía plana.** Todos los assets pasaron a "(plano)", sin sombra de papel. Hay una galería nueva: "0. Galería (plano)", en el capítulo Pruebas.
- **`hilo()` pasó a `comun/estilos.mjs`,** para usarlo en las escenas y en otras historias.

## Fase 3: resultado (2026-11-30)

- **Generador:** `herramientas/ejemplos/dinero/escenas.mjs`, en el capítulo "¿Qué es el dinero?".
- **Escena 1, gancho (13,2 s):**
  - primer plano de la mano con el billete: la cámara se acerca a sus detalles, con "¿Por qué esto vale una pizza?";
  - la pizza humeante en el mostrador;
  - el plano se abre a la pizzería y la cubre un velo sepia: "hace miles de años…".
- **Escena 2, antes del dinero (12,2 s):**
  - en la feria, papas por lana y gallina por vasija, con los objetos cruzando de una persona a otra y el rótulo "Antes del dinero";
  - en la aldea, una vecina le pasa la canasta a la otra y nadie da nada a cambio.
- **Escena 3, la promesa (10 s):**
  - el saco de trigo pasa de una vecina a otra y aparece el hilo rojo;
  - dos vecinos suben la viga y aparece otro hilo;
  - la cámara se abre, aparece "Te debo una" y los dos hilos brillan en "semilla".
- **Corrección propia:** las parejas estaban tan juntas que el hilo era un garabato. Se separaron a 330, así que quedan ~140 entre las manos.
  - **Lección:** un hilo necesita espacio entre las manos extendidas.
- **Corrección del usuario sobre el gancho** ("me lo imaginé como alguien sentado en una pizzería que de repente se hace esa pregunta, y después entra el narrador; estos videos explican cosas que la gente cree saber"):
  - la escena 1 empieza con un cliente sentado a la mesa con su pizza; saca el billete, lo mira y piensa *"¿Por qué esto vale una pizza?"* (nube de pensamiento, sin voz por ahora);
  - después entra el narrador con el primer plano del billete, vuelve al cliente y termina con el velo sepia;
  - assets nuevos: Mesa de pizzería y Silla; el cliente tiene un billete en la mano y las acciones "Sentado" y "Mirar billete";
  - la escena dura ahora 15,2 s y se actualizó el guion.
- **Segunda corrección del gancho** ("no queda natural"): primero se cambió el guion y después la animación.
  - El usuario eligió entre 5 diálogos el de "el papá se confía": el niño pregunta *"Papá, ¿qué es el dinero?"*, el papá responde muy confiado y, ante *"¿Pero qué es?"*, se queda mirando el billete: *"…Buena pregunta."*
  - Después, el narrador: *"Todos creemos saberlo. Hasta que alguien nos pide que lo expliquemos."*
  - Animación: el papá (el cliente de la pizzería, con "Explicar sentado") y el hijo ("Hijo": "Sentado" y "Preguntar sentado") a la mesa, con globos de diálogo. La escena 1 dura ahora 22,2 s.
  - Faltan las voces del niño y del papá (fase de audio).

## Fase 4: resultado (2026-11-30)

- **Escena 4, la medida (30 s):**
  - la aldea, cubierta por una telaraña de 8 hilos entre 5 vecinos;
  - el templo: el escriba marca la tablilla, y la oveja y la jarra tienen un "?" encima (rótulo "Mesopotamia · hace ~5.000 años");
  - la plata y sus cualidades, que aparecen una a una (escasa, no se pudre, se divide, la aceptaban), y el sacerdote la recibe;
  - el siclo: la plata cae en la balanza, con los precios de ejemplo y "*valores de ejemplo";
  - en la aldea, un hilo con "3 siclos" que se paga con cebada, lana y aceite, y el hilo se corta en dos mitades que caen.
- **Escena 5, la moneda (18,2 s):**
  - el comerciante pesa plata mientras la fila de clientes se impacienta;
  - en el taller de Lidia, el herrero martilla y aparece la moneda; después la moneda grande gira ("Moneda = metal + sello");
  - la moneda se funde sobre las brasas.
- **Escena 6, el billete (21 s):**
  - en China, el comerciante llega con el saco sobre la cabeza, lo deja en el mostrador y recibe el recibo con sellos; un hilo dorado une el recibo con el saco;
  - en la bóveda, el banquero entrega tres billetes, cada uno con su hilo dorado a los lingotes;
  - un primer plano: "Billete = "tu metal está guardado"".
- **Correcciones propias:**
  - las etiquetas de las cualidades se pisaban; ahora van a distintas alturas;
  - la deuda de "3 siclos" se amontonaba sobre la balanza; pasó a la aldea;
  - la moneda fundida flotaba; ahora queda sobre las brasas;
  - el banquero quedaba cortado.
- **Corrección del usuario (primer plano del billete, 0:09: "el billete se ve muy mal, la mano igual y el fondo no se entiende"):**
  - **"Billete detallado":** genérico y de diseño propio, con guardas de líneas onduladas, roseta de guilloche, medallón con un edificio de columnas, "100" en las esquinas, número de serie, hilo de seguridad y marca de agua.
  - **"Mano con billete detallado":** manga de saco, puño de camisa, nudillos que asoman y el pulgar por delante del billete.
  - **"Fondo primer plano":** luces cálidas desenfocadas (bokeh) sobre un fondo oscuro, para que se lea como un acercamiento. Antes era la pared de la pizzería vista de muy cerca.
  - **La cámara** empieza con el billete entero y se acerca a la roseta.
  - **Lección:** en un primer plano, el fondo tiene que leerse como fondo desenfocado. Un fondo de lugar ampliado no se entiende.
- **Correcciones del usuario (ronda de detalles), aprobadas primero en el guion:**
  1. **"0:41: arriba de la casa hay una viga flotando".** La viga sube desde el suelo hasta el techo de la casa (TECHO = el techo de la casa 2 de la aldea).
  2. **"0:46: personas con hilos mientras habla de Mesopotamia y las tablillas".** La escena 4 empieza directamente con el escriba y la tablilla, justo cuando se nombran las tablillas.
  3. **"0:51: no explica por qué querían comparar una oveja con aceite".** Frase nueva: *"Pero si alguien te prestaba una oveja y tú le devolvías aceite… ¿cuántas jarras valía la oveja? Necesitaban una medida común."* La imagen muestra "1 oveja = ¿? jarras": una oveja, un "=" y jarras que aparecen de a una, con un "?".
  4. **"Los hilos definitivamente hay que sacarlos, se ven mal".**
     - Se reemplazaron por **globos de deuda**: una nube de pensamiento con el objeto que se debe, sobre quien lo recibe, que desaparece al pagar. Asset "Globo de deuda".
     - Para el respaldo en metal, el signo **"="** entre el papel y el metal.
     - En la escena 3, la cámara se abre y muestra la aldea llena de globos de deuda: demasiadas deudas para recordarlas, lo que conecta con las tablillas.
     - Las escenas 7 a 9 del guion ya están descritas sin hilos (el "=" se borra en 1971, el billete sostenido por manos, los globos de pan en la panadería).
- **Corrección del usuario ("1:50: haz mejor la bóveda y los billetes, con más detalles"):**
  - **"Fondo bóveda detallada":** muros de bloques; una puerta redonda de acero con marco, anillos, 16 pernos, bisagras y un volante de 6 rayos con su centro dorado; estantes con pilas de lingotes; una lámpara con su haz de luz y piso de baldosas.
  - **"Billete detallado país A/B/C":** el billete detallado con una banderita abstracta en la esquina.
  - **"Pila de lingotes":** una pirámide de 6 lingotes brillantes sobre una mesita.
  - En el primer plano final, el rótulo va en color claro para que se lea sobre la pared oscura.

## Fase 5: resultado (2026-11-30)

- **Escena 7, 1971 (27,4 s):**
  - billetes de tres países "=" el dólar (con un "$") "=" la pila de lingotes;
  - el televisor de 1971, con una silueta que no se parece a nadie;
  - el "=" del oro se tacha con una ✕ roja y los lingotes se hunden y se apagan;
  - el billete queda sostenido por 9 manos que se levantan (asset nuevo: "Mano alzada 1-4"), con el banco central detrás y los rótulos "Antes: confiabas en tu vecino" → "Hoy: confías en el país y sus instituciones".
- **Escena 8, lo que la sociedad te debe (23,8 s):**
  - la panadera reparte pan al niño, al taxista y a la enfermera, y sobre cada uno aparece un globo de deuda con un pan;
  - los globos vuelan a su mano y ahí aparece un billete;
  - el billete se funde en una tablilla ("te debemos") y vuelve a ser billete.
- **Escena 9, cierre (32,8 s):**
  - el papá paga y el billete pasa al pizzero;
  - las preguntas, una imagen por pregunta: la etiqueta de precio sube (contador de $1.000 a $1.990) mientras el calendario pasa de 2015 a 2025; el dedo baja hacia el botón "IMPRIMIR" y duda; la tarjeta entra al lector y salen puntos de luz por la ciudad; la moneda de bloques rodeada de pantallitas, con un "?" en el centro;
  - el botón "Suscríbete", de diseño propio.
- **Total sin voces:** unos 3:21. Con las voces quedará en unos 4 minutos.
- **Correcciones propias:** la fila billetes = dólar = oro quedaba cortada; el "1971" grande se pisaba con el rótulo; el contador del año tapaba el cuadro del narrador.
- **Correcciones del usuario:**
  - **"0:40: aparece una viga en el suelo y después arriba de la casa; mejor quítala".** Se quitó la viga. Ahora un vecino le pasa una vasija al otro, aparece el globo de deuda con la vasija y la vasija baja al suelo.
  - **"El papá sostiene el billete muy cerca de la cara, parece un vaso".** En "Mirar billete" lo sostiene a la altura del pecho y baja la cabeza para mirarlo. "Explicar sentado" también lo baja.
- **Corrección del usuario ("la mano está hacia arriba en vez de hacia abajo, y parece que levanta el dedo del medio"):**
  - "Mano que apunta" se rehízo: la manga entra desde arriba, el puño tiene tres dedos doblados y el pulgar al costado, y el índice apunta hacia abajo, con la punta en (0, 0).
  - El dedo baja hasta quedar justo encima del centro del botón y duda.
  - "IMPRIMIR" pasó al costado del botón.
  - **Lección:** un dedo extendido sin los otros dedos doblados ni el pulgar puede leerse como un gesto ofensivo. Hay que dibujar siempre el puño completo.
- **Corrección del usuario sobre el cierre** ("¿quién hace esas preguntas al final? Salen sin contexto"): se discutió primero y el usuario eligió la opción C4 ("ahora te toca a ti") con las cuatro preguntas originales.
  - Narración nueva: *"Ahora te toca a ti. La próxima vez que alguien te pregunte qué es el dinero, ya sabes qué responder. Pero si te pregunta: …(las 4 preguntas)… …Mejor suscríbete, porque eso viene en los próximos episodios. Esto recién empieza."*
  - En la escena 9 se agregó un plano cerrado del papá, satisfecho, para "Ahora te toca a ti" (6,2 s). El billete desaparece cuando lo recibe el pizzero. Se actualizó el guion.

## Fase 6: resultado (2026-12-01)

- **Voces (50 frases), 2.943 créditos:**
  - Damián, el narrador: 46 frases;
  - el niño: voz de Bobby (de dibujo animado), porque ElevenLabs no tiene voces de niño reales en español;
  - el papá: voz de José de Jesús.
- **Duración:** con `voces.mjs --reubicar`, el video quedó en **4:28**. La escena 1 creció de 22 a 34 s porque los diálogos del niño y el papá se alargaron.
- **Música:** "Wallpaper", de Kevin MacLeod (incompetech.com, CC BY 4.0), a volumen 0,2. Dura 3:40, así que `musica()` la reinicia con un fundido cruzado de 1,5 s al llegar al final; pasa en la escena 9. **Hay que dar crédito al publicar.**
- **Efectos (8), 66 créditos:**
  - ambiente de pizzería y mercado antiguo (bucles de 5,2 s);
  - martillo acuñando, monedas, "zas" (la ✕ de 1971), caja registradora (el billete en la mano de la panadera y el pago en la pizzería), pitido de tarjeta y pop del botón.
- **Gasto total:** 3.009 créditos (se estimaron 3.050).
- **Colocación:** `herramientas/ejemplos/dinero/sonido.mjs` lee los cortes, las opacidades (la plata que cae, el billete de la panadera), las claves (el saco que cae, la tarjeta que entra) y el texto "✕".
- **Corrección del usuario ("los efectos suenan muy alto"):** en `sonido.mjs`, el factor `EFECTOS = 0.5` multiplica el volumen de todos los efectos. La música y las voces no cambiaron.
- **Corrección del usuario ("el dedo que apunta debe ser el que está al lado del pulgar; parece el meñique"):** el índice pasó al lado del pulgar (punta en (16, 0)) y los otros tres dedos doblados quedaron del lado opuesto. La mano se reubicó para que la punta siga sobre el centro del botón. **Lección:** en una mano, el índice va siempre junto al pulgar.

## Versión horizontal 16:9 para YouTube (2026-12-01)

- **Pedido del usuario:** "una versión de pantalla completa para YouTube". El video dura 4:28 y no entra como Short, así que va como video normal en 16:9.
- **Cómo se hizo, sin rehacer la animación:**
  - Los fondos se ensancharon de 920 a 2200 (X0/X1 = ±1100 en `generar.mjs`). En el vertical no cambia nada.
  - `herramientas/ejemplos/dinero/horizontal.mjs` lee cada `escena_N.voces.json`, con las voces, la música y los efectos ya colocados, y escribe `escena_N.horizontal.json`:
    - cámara de 1280×720, con el mismo centro y zoom × 0,72 (mínimo 0,8, para no ver el borde de los fondos);
    - en los planos a nivel del suelo, la cámara se corre para que los pies queden por encima de la franja del narrador;
    - `AJUSTES` permite corregir a mano un tramo de una escena.
  - No se usó `formatos` dentro de la escena porque `voces.mjs --reubicar` corre los tiempos de la escena base y no los del parche.
- **Capítulo "¿Qué es el dinero? (horizontal)":** 9 escenas, con las mismas voces, música y efectos.
- **Si la versión vertical cambia,** hay que volver a correr `horizontal.mjs` y subir las escenas horizontales.

### Corrección: cierre "Suscríbete" más vivo (vertical y horizontal)
- Pedido: "la parte final… del suscríbete me parece muy plano, muy aburrido".
- Escena 9, plano C rehecho: luz cálida detrás del botón; los objetos del episodio (pizza, billete, moneda, tablilla, lingotes, globo de deuda, saco) entran volando y giran alrededor del botón; monedas caen como confeti; el botón entra con rebote; la mano baja, aprieta (el botón se hunde), suelta destellos y cambia a "¡Suscrito! ✓"; el papá y el niño saludan a los lados; título de la serie arriba y "Próximo episodio: ¿Por qué todo sube de precio?".
- Composición subida (cámara y = 690) para que nada quede bajo la caja del narrador.
- `voces --reubicar` corre los tiempos por tramos y desataba los textos del cierre: `sonido.mjs` los re-ata al clic y al final de la escena.
- Horizontal (pedido: "parece vacío los laterales"): `horizontal.mjs` tiene `COMPOSICION[n]` para cambios solo de 16:9. En el cierre: órbita más ancha y más baja (no tapa el título), papá y niño más afuera y más grandes, confeti en todo el ancho, pila de lingotes y saco a cada lado, y billetes que suben flotando por los costados.
