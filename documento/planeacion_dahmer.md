# Planeación: "Se lo devolvieron" (el caso Dahmer, TikTok)

- **Formato:** TikTok vertical (9:16), 75 a 85 s, 6 escenas.
- **Narrador:** Damián, sobrio.
- **Guion:** [`guion_dahmer.md`](guion_dahmer.md).
- **Generadores:** `herramientas/ejemplos/dahmer/`.
- **Proyecto:** "Se lo devolvieron".

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md).

## Reglas de esta historia

- **Es un caso real con víctimas y familias vivas.** El usuario pidió la versión fuerte (2026-11-26):
  - la narración dice los hechos con crudeza: la cabeza, los cráneos, el barril y las fotos;
  - la imagen muestra objetos en penumbra, nunca restos: ni sangre, ni cuerpos, ni partes;
  - el interior del cuarto es negro, con moscas y un parpadeo confuso.
- **No convertir a Dahmer en un personaje atractivo.** Va como una figura alta y pálida, sin rasgos, sin primeros planos "fascinantes" y sin música que lo glorifique.
- **Konerak, siempre con respeto:** envuelto en la manta que le ponen las jóvenes, nunca desnudo en pantalla.
- **Nombrar a las víctimas:** Konerak Sinthasomphone y Tracy Edwards.
- **Solo datos verificados** (ver la tabla del guion). Lo que no está confirmado no se dice.

## Fases

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado, con gancho en el segundo 0 (6 escenas, unos 80 s) | **aprobada** |
| 2 | Estilo y personajes: papel recortado siniestro con paleta fría y urbana de 1991 y luces de patrulla. Personajes: Konerak con la manta, las tres jóvenes, la silueta de Dahmer sin rasgos, dos policías, Tracy Edwards con esposas y 17 siluetas para el conteo. Fondos: esquina con farol y teléfono público, interior de la patrulla con radio, sala del 213 con la puerta entreabierta, escalera y pasillo, tribunal. Objetos: patrulla, manta, placas, martillo del juez | pendiente |
| 3 | Escenas 1 a 3 (gancho, la huida, nadie las escuchó) | hecha, a revisar |
| 4 | Escenas 4 a 6 (el cuarto de al lado, la captura, el desenlace). Assets nuevos: refrigerador, estante, barril, cajón con Polaroid, moscas y la cara de un policía en primer plano | hecha, a revisar |
| 5 | Audio: voces de Damián, música de relato de terror sobria (biblioteca con licencia libre, que suene en todo el video) y efectos (sirena lejana, radio, puerta, pasos, martillo del juez). Estimar los créditos antes de generar | hecha, a revisar |
| 6 | Revisión completa y exportar | pendiente |

## Fase 1: resultado (2026-11-26)

- **Guion en 6 escenas.** El gancho es la devolución del chico y el cierre es "Nadie les creyó".
- **Datos verificados en la web.** Dos correcciones respecto de la primera idea:
  - las jóvenes que llamaron eran **tres**;
  - los policías **entraron** al departamento, con un cuerpo en el cuarto de al lado.
- **Lo que no se usa por no estar confirmado:** los nombres de las jóvenes y el monto del acuerdo.
- **Edición del usuario (2026-11-26):**
  - El usuario reescribió el guion y se combinó con la propuesta:
    - el gancho nombra a Dahmer en el segundo 0 y cierra con "Esa misma noche, lo mató.";
    - se recuperó el cuerpo en el cuarto de al lado;
    - se agregó la escala (12 antes y 4 después);
    - el cierre es "Nadie las escuchó", del usuario.
  - **Corrección:** en la propuesta decía "cinco más", pero Konerak fue la víctima 13 de 17, así que son **cuatro**.
  - La frase de la radio se confirmó con la prensa de 1991. Lo no confirmado (los nombres de las jóvenes y la amenaza de arresto) no se usa.

## Fase 2: resultado (2026-11-26)

- **Generador:** `herramientas/ejemplos/dahmer/generar.mjs`. Escribe 31 assets, dos galerías y la escena "Prueba de estilo: Se lo devolvieron" (6 s), en el capítulo Pruebas del proyecto "Se lo devolvieron".
- **Estilo:** papel recortado siniestro, directo, sin pasar por el transformador del baile.
  - Colores planos, sin bordes ni tramas, y ojos como huecos negros.
  - Noche azul gris. La única luz cálida es el sodio de los faroles, y además están las luces de la patrulla.
  - Las figuras llevan una sombra de papel: una variante "(sombra)" de cada una, desplazada detrás.
- **Personajes:**
  - Konerak: envuelto en la manta y descalzo. Hay también una variante sin manta, vestido.
  - Las tres jóvenes, con pelo afro, coleta y largo.
  - Dahmer: alto, pálido y **sin rasgos**.
  - Dos policías con gorra, placa y cinto.
  - Tracy Edwards: con unas esposas que se mecen colgando de una muñeca.
  - Un vecino.
- **Tonos de piel:** cada personaje tiene el suyo. En el siniestro del baile todos eran pálidos, pero acá el racismo es parte de la historia.
- **Contraste:** la ropa va en tonos medios para que no se funda con la noche, que fue la lección del baile. El uniforme es un azul más claro que el cielo.
- **Acciones:** Quieto, Caminar, Correr, Tambalearse, Señalar, Insistir, Explicar, Callar, Reír, Teléfono, Hacer señas, Guiar, Mano en el hombro, Espanto, Mirar alrededor y Radio.
- **Objetos:**
  - Patrulla de 1991 con barra de luces roja y azul que alterna, halos y ruedas.
  - Silueta para el conteo de víctimas.
  - Placa, martillo del juez y manta en el suelo.
- **Fondos:**
  - Esquina con edificios de ladrillo, farol de sodio con su cono, teléfono público, vereda y calle.
  - Interior de la patrulla, con la radio y su lucecita.
  - Sala 213, con persianas, sillón, pecera, lámpara y **la puerta entreabierta y negra**.
  - Escalera con la puerta 213, cuyos números se dibujan con una función general de 7 segmentos.
  - Tribunal.

## Fase 3: resultado (2026-11-26)

- **Generador:** `herramientas/ejemplos/dahmer/escenas.mjs`. Las escenas van en el capítulo "Se lo devolvieron":
  - 1 `6b08587a961a03f716e6dd6a`;
  - 2 `6b085881961a03f716e6ddc2`;
  - 3 `6b085885961a03f716e6de50`.
- **Escena 1, el gancho (8,6 s):**
  - el policía lleva a Konerak hasta Dahmer, que lo espera mirándolo;
  - Dahmer se da vuelta y se lo lleva con la mano en el hombro;
  - el policía vuelve a la patrulla y la patrulla se va;
  - "SE LO DEVOLVIERON" en rojo y fundido a negro.
- **Escena 2, la huida (14 s):**
  - primer plano de los pies descalzos bajo el farol;
  - llegan las tres jóvenes y una llama desde el teléfono público;
  - llega la patrulla, con las luces barriendo la escena;
  - Dahmer aparece, explica y le pone la mano en el hombro.
- **Escena 3, nadie las escuchó (16 s):**
  - las tres insisten y el policía levanta la mano;
  - corte al interior de la patrulla: un agente habla por radio, el otro se ríe, y junto a la radio se escribe la frase (traducida) y "(risas)".
- **Correcciones propias al revisar los renders:**
  - **El cuadro del narrador tapaba media pantalla.** La narración ahora va en **una frase por cuadro** y la cámara está más abajo: la acción ocupa la mitad de arriba y la patrulla va pegada a la vereda.
  - **El suelo de los fondos no llegaba al borde inferior.** Se alargó.
  - **El policía volvía caminando de espaldas.** Se agregó una copia en espejo.
  - **El agente de la patrulla quedaba cortado.**

## Fase 4: resultado (2026-11-26)

- **Escenas:**
  - 4 `6b085c86961a03f716e6e7f3`;
  - 5 `6b085c8d961a03f716e6e87f`;
  - 6 `6b085c91961a03f716e6e969`, que se llama "6. El desenlace" para no repetir el nombre de la 3.
- **Objetos nuevos (versión fuerte, nunca restos):**
  - refrigerador que se abre con luz fría y vacío;
  - armario entreabierto en negro;
  - barril azul con vapor;
  - cajón visto desde arriba con 9 Polaroid boca abajo;
  - moscas;
  - puerta 213 que se abre;
  - Fondo cocina.
- **Escena 4 (19 s):**
  - la sala 213: un agente se tapa la nariz y hay moscas en el marco;
  - la cámara entra al hueco negro de la puerta, con un parpadeo de 80 ms de una mancha confusa;
  - el conteo: 12 siluetas, la de Konerak ("Konerak, 14") se enciende y se apaga, 4 más y "17" en rojo.
- **Escena 5 (21 s):**
  - Tracy corre esposado y hace señas a la patrulla;
  - los policías suben la escalera y la puerta 213 se abre;
  - cortes secos, uno por frase: el refrigerador (que corta a negro al abrirse), el armario, el barril y las Polaroid;
  - la cara del policía con el reflejo frío.
- **Escena 6 (18 s):**
  - el martillo del juez golpea;
  - las dos placas se van ("1991 · DESPEDIDOS") y vuelven ("1994 · REINCORPORADOS con salarios atrasados");
  - la esquina vacía con la manta en el suelo bajo el farol;
  - "Konerak Sinthasomphone, 1976 – 1991" y negro.
- **Función general nueva:** `camaraPlanos` en `escenas.mjs`, que arma la cámara a partir de una lista de planos con cortes secos.
- **Duración total aproximada:** 8,6 + 14 + 16 + 19 + 21,2 + 18,2 = **97 s**. Las voces la van a ajustar.
- **Correcciones del usuario a la fase 4:**
  - **El refrigerador:** al abrirse se ve la **silueta negra de una cabeza de perfil** en el estante, sin ningún detalle, recortada contra la luz fría. Es una sola, como dice la narración y la fuente. El corte a negro llega 1,4 s después de abrir.
  - **El tribunal "no se entendía", solo se distinguía el mazo.** Ahora tiene:
    - el estrado como objeto aparte (delante del juez), con sello, placa y paneles;
    - el **juez** de toga negra detrás, en la tarima, que señala mientras el mazo golpea dos veces;
    - **Dahmer con el mono naranja de preso**, de pie frente al estrado;
    - banderas a los costados, la baranda del público y el letrero "CORTE DEL CONDADO DE MILWAUKEE · 1992".
  - **Lección general:** un lugar se reconoce por su **disposición** (quién está dónde) y por su ícono más fuerte, que aquí es el mono naranja. Un fondo de paredes con un solo objeto no alcanza.
- **Corrección del usuario:** el refrigerador "se volvía a abrir". La acción "Abrir" se repetía en bucle, y a la puerta 213 le pasaba lo mismo. Ahora es de una sola vez (`[t, "Abrir", false]`). La cabeza se redibujó como un perfil natural (cráneo redondo, frente, ceja, nariz, labios, mentón y cuello cortado), con un filo de contraluz frío en la nuca. **Lección:** las acciones que pasan una vez (abrir, caer, golpear) van con `false`.
- **Corrección del usuario (1:02):** al levantar las dos manos, Tracy las tenía las dos detrás de la cabeza. El brazo delantero se dibujaba antes que la cabeza. Ahora va después en todas las personas, salvo Konerak con la manta.
- **Pedido del usuario (el remate, desde 1:29):** reemplaza a la esquina vacía con "Nadie las escuchó". Se eligió la opción **A, "el dato que indigna"**:
  - una placa crece sobre negro con un brillo dorado mientras el narrador dice que uno de los agentes llegó a presidir el sindicato de policías (dato verificado: Balcerzak, 2005–2009);
  - corte seco a negro y "Konerak tenía 14 años." en blanco.
  - La escena 6 dura 19,4 s.
  - **Para la fase 5:** "Konerak tenía 14 años." es solo texto en pantalla. Conviene que el narrador también lo diga: es un clip de voz más, colocado a mano sobre el negro.
- **Corrección del usuario (el remate, otra vez):**
  - El dato del sindicato pasa a la misma narración de las placas, en dos frases, y una placa queda brillando en dorado.
  - **Remate nuevo, "la radio otra vez":** la frase de la radio se escribe, se borra letra por letra y en su lugar se escribe "Konerak tenía 14 años."
  - Hay una función general nueva, `borrar()`, para textos que se borran hacia atrás.
  - La escena 6 dura 23,4 s.
- **Corrección del usuario (la patrulla se veía chica):** ahora va casi al doble (escala 1,8), baja en la calle y entrando por el borde izquierdo, con el frente y la barra de luces a la vista y las luces que barren la escena (escenas 1, 2, 3 y 5).
- **Corrección del usuario (no se entendía que la radio estaba dentro de la patrulla):** se rehízo "Fondo patrulla", visto desde el asiento de atrás:
  - parabrisas con parantes y espejo retrovisor;
  - afuera, la calle de noche con edificios, farol y asfalto;
  - el capó con el reflejo de las luces roja y azul que alternan;
  - el tablero con relojes verdes, el volante y la radio al centro con el micrófono y el cable en espiral;
  - la escopeta vertical entre los asientos.

  Los respaldos con apoyacabezas son un asset aparte, "Asientos patrulla", en primer plano. En la escena 3 los agentes van sentados (el conductor se ríe y el acompañante habla por radio); en el remate, los asientos están **vacíos**. **Lección:** un interior se reconoce por sus objetos característicos (volante, parabrisas, radio), no por un rectángulo oscuro con un aparato.
- **Corrección del usuario (la toma dentro de la patrulla):** ahora es **de perfil, desde la ventana del copiloto**.
  - Assets: "Fondo patrulla perfil" (la noche, el techo interior, la ventana del conductor, el parabrisas con el capó, el tablero con la radio, el volante de canto y los apoyacabezas) y "Ventana patrulla" (en primer plano: la puerta blanca con la franja azul, el escudo, la manija, la goma, los parantes y el espejo).
  - En la escena 3, el copiloto (cerca, escala 1,6) habla por radio y el conductor (más lejos, escala 1,3) se ríe. Del cuerpo solo se ve de la cintura para arriba, porque la puerta tapa el resto.
  - El remate usa la misma toma con los asientos vacíos.
  - "Fondo patrulla" (de frente) y "Asientos patrulla" quedan en el proyecto, pero ya no se usan.
- **Corrección del usuario (con una imagen de referencia):** la patrulla ahora se ve **en 3/4, desde afuera por la ventana del copiloto**, de noche y en papel recortado.
  - El auto mira a la izquierda y los agentes también.
  - El marco tiene el parante delantero en diagonal, el techo con la barra de luces roja y azul que alternan, el parante trasero y el espejo lateral.
  - Adentro: el tablero con relojes verdes, el volante redondo con rayos, la radio con pantallita, teclado de 3 x 4 y cable en espiral, el retrovisor, la ventana del otro lado con la calle y el farol, y los dos asientos con apoyacabezas. La luz del farol entra cálida.
  - La puerta blanca lleva **POLICE** en letras de palo, con la función general `letras()`.
  - La transcripción va en el cielo, sobre el techo.
  - **Lección:** cuando el usuario manda una referencia visual, copiar su encuadre (ángulo, qué se ve y en qué orden) y sus íconos (barra de luces, POLICE, volante, radio con teclado), adaptados al estilo.
- **Corrección del usuario:** la toma en 3/4 "quedó muy mal". Se **volvió a la versión detallada de frente**, desde el asiento de atrás ("Fondo patrulla" y "Asientos patrulla"), en las escenas 3 y 6. "Fondo patrulla perfil" y "Ventana patrulla" quedan en el proyecto, pero no se usan. **Lección:** en papel recortado plano, una perspectiva de 3/4 copiada de un render 3D no funciona. Mejor las vistas frontales o de perfil puro.
- **Pedido del usuario (0:31):** dentro de la patrulla, los policías ahora están **sentados de espaldas, mirando al frente**, vistos desde el asiento de atrás. Asset nuevo `asset_policia_espaldas` ("Policía 1/2 de espaldas"): nuca con la gorra vista de atrás, orejas, hombros y la espalda del uniforme. Acciones:
  - Quieto;
  - Reír, con los hombros que se sacuden;
  - Radio: el codo sube al costado y el micrófono llega a la cara, con el antebrazo detrás de la cabeza.

  Las cabezas asoman sobre los apoyacabezas.

## Fase 5: resultado (2026-11-26)

- **Voces (Damián, eleven_v4):** 22 frases, 1.166 créditos. Se ubicaron con `voces.mjs --reubicar`.
  - "Konerak tenía 14 años." es un clip aparte ("voz narrador konerak14") que suena sobre la radio del remate.
  - Las escenas duran 10,4 / 16,9 / 18,6 / 23,3 / 26,8 / 27,6 s, **123,5 s en total**. Las voces reales duran más que las ventanas estimadas.
- **Efectos (9, con `duration_seconds`), 174 créditos:**
  - en bucle: noche de ciudad, sirena lejana, moscas, latido;
  - sueltos: radio policial (estática y clics, sin voces), pasos en la escalera, puerta que se abre, refrigerador, mazo.
- **Música:** "Darkest Child" de Kevin MacLeod (CC BY 4.0, **hay que darle crédito**). Se copió del proyecto del baile, sin descargar nada nuevo. Suena continua en todo el video, y la escena 6 usa el final del tema con un fundido cruzado.
- **`herramientas/ejemplos/dahmer/sonido.mjs`:** coloca cada sonido leyendo los momentos reales de cada escena: los cortes, la luz de la radio, la puerta, el refrigerador, los golpes del mazo y el texto final. Los bucles de un tramo usan copias sin bucle.
- **Créditos de la fase:** unos **1.340**.
- **Corrección del usuario (el remate en la patrulla):** "no convence la pausa larga ni el dato de la edad". Se eligió **"la radio en un destello"**:
  - después de la frase del sindicato, 2 s en la patrulla vacía: se prende la radio y la frase aparece entera de golpe, con "(risas)";
  - **corte seco a negro y silencio**: la música, el ambiente y la radio se cortan con el negro, y no hay narrador.
  - Se quitaron el borrado letra por letra y "Konerak tenía 14 años."; el clip "voz narrador konerak14" queda en el proyecto sin usar.
  - La escena 6 dura 20,2 s.
