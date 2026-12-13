# Planeación: "Tarra y Bella" (TikTok)

- **Formato:** TikTok vertical (9:16), 45 a 60 s, 5 escenas.
- **Narrador:** Damián, en tono tierno.
- **Guion:** [`guion_tarra.md`](guion_tarra.md).
- **Generadores:** `herramientas/ejemplos/tarra/`, con las piezas comunes de `herramientas/ejemplos/comun/papel.mjs`.
- **Proyecto:** "Tarra y Bella".

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md).

## Reglas de esta historia

- **Historia real con final feliz:** la muerte de Bella no se cuenta.
- **Solo datos verificados** (ver la tabla del guion).
- **El largo:** la narración tiene unos 560 caracteres, con frases cortas. En Vesna, las voces más 0,8 s por frase llevaron el video de 75 a 85 s; aquí son unas 9 frases, así que quedan unos 50 a 55 s.
- **El audio suena en todo el video;** los bucles de un tramo van como copias sin bucle.
- **Animales expresivos y redondeados** que se lean bien en el celular. Bella es de color crema, para que contraste con el pasto verde.

## Fases

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado, con gancho en el segundo 0 (5 escenas, unos 55 s) | hecha |
| 2 | **Prueba de 3 estilos** en escenas cortas (pedido del usuario): cartoon cálido, papel recortado luminoso y acuarela suave. Después: Tarra (elefanta asiática gris), Bella (mestiza crema y esponjosa), la cuidadora, el santuario (prados, estanque, granero), la oficina con la reja y el atardecer | hecha |
| 3 | Escenas 1 a 3 (gancho, amistad, panza) | hecha |
| 4 | Escenas 4 y 5 (espera, reencuentro) | hecha |
| 5 | Audio: voces de Damián, música tierna (de biblioteca con licencia libre), y efectos (pasos de elefanta, ladridos suaves, trompeteo alegre, pájaros, lluvia). Estimar los créditos antes de generar | hecha, a revisar |
| 6 | Revisión completa y exportar (y convertir a H.264 + AAC antes de publicar) | pendiente |

## Fase 1: resultado (2026-11-27)

- **Guion en 5 escenas,** de unos 55 s.
  - **Gancho:** la pata gigante que baja… y rasca la panza de la perrita.
  - **Cierre:** *"la amistad… no se mide en tamaño"*.
- **Datos verificados en la web:** CBS News, Britannica, dvm360, Huffington Post y MPR.
- **No se usan** los detalles del reencuentro que no se pudieron confirmar.

## Fase 2, prueba de estilos (2026-11-27)

- **Generador:** `herramientas/ejemplos/tarra/generar.mjs`. Tarra, Bella y el prado del santuario se construyen **una vez** y se "visten" con cada estilo, con una función por estilo que transforma las partes:
  - **Cartoon cálido:** colores un poco más saturados y contorno marrón.
  - **Papel recortado luminoso:** sin contorno, colores más claros y cálidos, la sombra de papel corrida y un grano suave.
  - **Acuarela suave:** colores translúcidos y, debajo de cada forma, una **mancha** de la misma forma, más grande y pálida, que hace de borde corrido de pintura y se mueve con la forma. Tiene grano de papel.
- **Tarra:** elefanta asiática de oreja chica y redonda, con trompa en tres tramos y cuatro patas con uñas. Acciones: Quieto, Caminar, Rascar, Bajar la pata y Trompa arriba.
- **Bella:** mestiza color crema y esponjosa. Acciones: Quieto (mueve la cola), Caminar, Correr, Panza arriba (patalea) y Acostada.
- **Prueba en el proyecto "Tarra y Bella"** (capítulo Pruebas), 6,5 s cada una: la pata gigante baja despacio y le rasca la panza a Bella, y después se abre el plano al prado con el título.
- **Trampa encontrada (y anotada):** una clave `y` en una parte que tiene `en` **reemplaza** su posición en lugar de sumarse. El cuerpo de Tarra quedaba en el suelo. Se arregló animando un grupo que tiene la forma adentro.

## Fase 2: estilo elegido (2026-11-27)

- **El usuario eligió el estilo 2, papel recortado luminoso.**
- **Assets nuevos en ese estilo:**
  - **Cuidadora (papel):** la persona del módulo común con camisa verde del santuario y coleta. Acciones extra: Acariciar y Cargar. Lleva su sombra.
  - **Camita (papel)** de Bella.
  - **Lluvia (papel):** gotas que caen en bucle, para los días que pasan.
  - **Fondos:**
    - *oficina afuera:* el edificio de madera de dos pisos, la ventana de la oficina arriba y **la reja** de madera delante;
    - *oficina adentro:* ventana, estante con libros y un cuadro de un elefante;
    - *prado al atardecer:* cielo naranja y sol bajo.
- **Galería:** "0. Galería (papel)", en el capítulo Pruebas.
- **Corrección del usuario ("pelotas sobre el lomo"):** eran tres círculos de pelo esponjoso en el lomo y tres en la cabeza. Se quitaron; queda un mechón chico en la coronilla. También se corrigió la panza, que salía sobre el lomo, y el brillo de los ojos, que no se veía: el `en` de una parte hija es relativo al del padre.

## Fase 3: resultado (2026-11-27)

- **Generador:** `herramientas/ejemplos/tarra/escenas.mjs`, en el capítulo "Tarra y Bella".
- **Escena 1, el gancho (7,2 s):** primer plano de la pata gigante que baja y le rasca la panza a Bella; corazones de papel; el plano se abre al prado con "TARRA Y BELLA".
- **Escena 2, la amistad (12,5 s):**
  - Bella llega sola por el prado hasta Tarra, que levanta la trompa, con el letrero "SANTUARIO DE ELEFANTES · TENNESSEE";
  - un montaje de tres planos, uno por palabra: **comer** (Tarra con su pasto, Bella con su plato), **pasear** (las dos caminando) y **siesta** (bajo el árbol, con unas "Z").
- **Escena 3, la panza (7 s):** Bella llega, se tira panza arriba y Tarra le rasca la barriga; corazones.
- **Correcciones propias al revisar los renders:**
  - las "Z" se salían del cuadro;
  - en "comer", Tarra pisaba el pasto en lugar de comer con la trompa;
  - los planos quedaban bajo el cuadro del narrador.
- **Corrección del usuario ("en la siesta, cerrarles los ojos; el entorno se ve vacío"):**
  - nueva acción **Dormir** en las dos: el ojo se cambia por una rayita curva y respiran lento. Tarra duerme de pie (así duermen los elefantes) con la cabeza baja; Bella, echada;
  - el prado ahora tiene dos capas de colinas con arbolitos, una cerca de madera, un camino de tierra, un cartel, fardos de paja, arbustos, más flores, matas de pasto que se mecen, mariposas y pájaros. El atardecer hereda todo.

## Fase 4: resultado (2026-11-27)

- **Escena 4, la espera (15,3 s):**
  - adentro de la oficina: Bella acostada en su camita y la cuidadora acariciándola;
  - afuera: Tarra junto a la reja, mirando la ventana. Pasan los días: sol, lluvia (cielo gris y gotas), noche con luna y la ventana encendida, y otra vez sol. Tarra sigue ahí.
- **Escena 5, el reencuentro (14,2 s):**
  - Bella sale por la puerta despacio, Tarra levanta la trompa, Bella corre los últimos pasos y se tira panza arriba; Tarra le rasca la barriga, con corazones;
  - el prado al atardecer, las dos juntas, con "Tarra y Bella · Historia real".
- **Total sin voces:** unos 56 s. Las voces (fase 5) correrán los tiempos.
- **Corrección propia:** la luz de la ventana quedaba bajo el velo de la noche aunque tenía un `plano` mayor. Entre objetos sueltos de la escena manda el orden de la lista: la luz tiene que ir después del velo.
- **Corrección del usuario ("la perrita no queda a la altura de la pata cuando le rasca la panza"):** en "Panza arriba", Bella flotaba sobre el pasto y quedaba demasiado lejos, así que la pata caía junto a su cabeza. Se bajó a Bella hasta el suelo (y -46 → -4) y se la acercó a Tarra en las escenas 1, 3 y 5. En la 5 también se bajó la cámara, porque Bella quedaba bajo el cuadro del narrador.

## Fase 5: resultado (2026-11-27)

- **Voces:** 10 frases de Damián (eleven_v4), **559 créditos**. Con `voces.mjs --reubicar` el video quedó en **59,5 s** (escena 2: +1,9 s; escena 5: +0,7 s).
- **Música:** "Heartwarming", de Kevin MacLeod (incompetech.com, CC BY 4.0). Suena continua en todo el video, a volumen 0,35, y termina con un fundido de 2,5 s. **Hay que dar crédito al publicar.**
- **Efectos:** pájaros del prado y lluvia suave (bucles de 5,2 s), la perrita feliz (ladridos y jadeo) y el barrito alegre. Costaron **60 créditos**.
  - La estimación de ElevenLabs decía 180 créditos (y 310 para la lista completa). El usuario eligió la versión reducida, sin pasos ni grillos.
  - **Lección:** la estimación de `estimate_only` puede ser hasta 3 veces el cobro real, así que conviene comparar con el cobro y no solo con la estimación.
- **Colocación:** `herramientas/ejemplos/tarra/sonido.mjs` lee los tiempos reales: los cortes, las acciones (Trompa arriba, Panza arriba, Correr) y las capas de lluvia y noche.
  - La oficina por dentro queda solo con música.
  - Afuera suenan pájaros, después lluvia, la noche queda en silencio y vuelven los pájaros.
- **Corrección del usuario ("el remate lo podríamos cambiar"):** eligió la opción 3, la de contraste sin cifras: *"Una gigante y una perrita callejera… eligieron lo mismo: estar juntas."* Se regeneró solo esa frase (70 créditos). La escena 5 dura ahora 17,9 s y el video, unos 62 s. También se actualizó el guion.
