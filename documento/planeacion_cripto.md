# Planeación: "¿Qué son las criptomonedas?" (serie "Cosas que crees que entiendes", episodio 2)

- **Formato:** vertical 9:16, 9 escenas. Duración: ver la fase 1.
- **Narrador:** Damián, como en el episodio 1.
- **Estilo:** infografía plana. Es la serie del episodio 1 y se reutilizan sus assets: los hilos rojos, la imprenta del banco central, la pizzería y la pizza, el botón de suscribirse y las personas base.
- **Guion:** [`guion_cripto.md`](guion_cripto.md), del usuario, guardado tal como lo entregó.
- **Generadores:** `herramientas/ejemplos/cripto/`, con las piezas comunes de `herramientas/ejemplos/comun/` y los assets de `dinero/`.

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md), [`guia_armar_escenas.md`](guia_armar_escenas.md) y la planeación del episodio 1 ([`planeacion_dinero.md`](planeacion_dinero.md)).

## Reglas de esta historia

- **Tono neutral:** la centralización (el registro y el banco) se muestra como un avance útil y el bitcoin como otra forma de llevar la cuenta. No hay villanos.
- **Sin tecnicismos:** no se explican la minería ni el código.
- **Personas reales:** no se nombran ni se dibujan con su cara. Satoshi es una figura de signos de pregunta y el programador de la pizza es "un programador de Florida", sin rasgos reconocibles.
- **Sin marcas:** las cajas de pizza, las monedas ₿ y los gráficos son genéricos, sin logos de pizzerías ni de casas de cambio.
- **Personajes bíblicos (Booz, los ancianos y el pariente):** ropa sencilla de la época, sin iconografía religiosa. La cita "Testigos somos" es de la Reina-Valera 1909, de dominio público.
- **Las cifras de precio se actualizan el día de publicación:** los "600 millones" del cierre y "la mitad que en su máximo" de la escena 8.

## Fases

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir.

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion guardado, datos verificados, duración medida y lo visual adaptado al editor | hecha (recorte aprobado y pasado al guion) |
| 2 | Assets nuevos en infografía plana (ver la lista) y galería para revisar | hecha |
| 3 | Escenas 1 a 3 (gancho, la casa del abuelo, la puerta de la ciudad) | hecha |
| 4 | Escenas 4 a 6 (la entidad central, Satoshi, la puerta del tamaño del mundo) | hecha |
| 5 | Escenas 7 a 9 (los 21 millones, el reloj de arena y la montaña rusa, el cierre) | hecha |
| 6 | Audio: voz de Damián (unos 2.600 créditos), música y efectos. Estimar antes de generar | hecha, a revisar |
| 7 | Revisión completa y exportar | pendiente |

## Fase 1: resultado (2026-12-03)

- **Datos:**
  - **Rut 4, verificado en la Reina-Valera 1909:**
    - 4:1, Booz sube a la puerta;
    - 4:2, toma "diez varones de los ancianos de la ciudad";
    - 4:7–8, el gesto de quitarse el calzado (el texto dice "zapato", no "sandalia");
    - 4:11, "Testigos somos", dicho por el pueblo que estaba en la puerta con los ancianos.
  - **Los demás datos** ya venían marcados en el guion.
- **Duración medida:** la narración tiene **2.605 caracteres**, casi lo mismo que el episodio 1. Damián lee a unos 13,5 caracteres por segundo (medido en "La ballena explosiva"), así que hay unos **3:15 de voz** y, con las pausas, un video de **unos 3:30**, no de 2:40.

  | Escena | Caracteres | Voz estimada | Guion |
  |---|---|---|---|
  | 1. Gancho | 204 | 15 s | 13 s |
  | 2. La casa del abuelo | 241 | 18 s | 13 s |
  | 3. La puerta de la ciudad | 336 | 25 s | 23 s |
  | 4. La entidad | 253 | 19 s | 16 s |
  | 5. Satoshi | 182 | 13 s | 12 s |
  | 6. Del tamaño del mundo | 381 | 28 s | 21 s |
  | 7. 21 millones | 164 | 12 s | 10 s |
  | 8. De muchos a uno | 381 | 28 s | 22 s |
  | 9. Cierre | 463 | 34 s | 30 s |

- **Lo visual que conviene adaptar (propuesta; la narración no cambia):**

  | Guion | En el editor |
  |---|---|
  | Los píxeles se transforman en adobe, polvo y caminos de tierra | Rebobinado VHS (rayas, velo, ícono; ya existe en `comun/papel.mjs`) con el contador de años hacia atrás; fundido de la pantalla futurista al pueblo |
  | Las generaciones anteriores en transparencia sobre la casa | Siluetas semitransparentes (padre joven, abuelo, bisabuelo) que aparecen una sobre otra |
  | La fila de ancianos que da la vuelta al planeta | Un planeta plano (círculo con continentes abstractos) rodeado por un anillo de asientos con computadores; la cámara se aleja de la fila hasta ver el anillo completo |
  | Las burbujas de recuerdo | Globos de pensamiento con la misma miniatura (dos manos y la sandalia) sobre cada testigo |
  | Todas las tablillas se escriben al mismo tiempo | Las tablillas son un solo asset con una línea que aparece; todas las instancias la muestran en el mismo instante |
  | La montaña rusa del precio | El gráfico del precio dibujado como riel, con un carrito que lo recorre siguiendo la línea (sube y baja) |
  | El contador de dólares que gira como tragamonedas | El contador de cifras del episodio 1 (`contador`), rápido y con frenado al final |
  | Satoshi, una figura de signos de pregunta | Una persona plana cuyo cuerpo y cabeza son signos "?" grandes |

- **Assets nuevos (fase 2):**
  - **Fondos:** sala futurista, pueblo de adobe, puerta de Belén, ciudad con el edificio de columnas, planeta con el anillo de testigos, casa de Florida, fondo negro del cierre.
  - **Personajes:** niño, forastero, Booz, pariente, ancianos (×10, con variantes), gente del pueblo, archivero, figura de Satoshi, programador, repartidor, pasajero de la montaña rusa.
  - **Props:**
    - del pueblo y la puerta: cartel "MÍA", sandalia, burbuja de recuerdo, tablilla;
    - de la ciudad: libro gigante, edificio con letreros;
    - de Satoshi y la cadena: documento 31/10/2008, bloque con candado, computador-testigo, moneda ₿ genérica;
    - del cierre: cofre con el 21.000.000 y candado, riel y carrito de la montaña rusa, cajas de pizza, llave dorada y alcantarilla, vitrina de monedas, letrero "solo efectivo o tarjeta".
  - **Se reutilizan del episodio 1:** hilos rojos, imprenta del banco central, pizzería, botón de suscribirse y personas base.

## Decisiones del usuario (2026-12-03)

- **Duración:** recortar a unos 2:40.
- **Formato:** solo vertical.
- **Adaptaciones visuales:** aprobadas y agregadas al guion.

## Recorte aprobado (2026-12-03), ya pasado al guion

Son 2.605 → **1.920 caracteres**: unos 2:22 de voz y un video de unos **2:36**. Se mantienen las ideas de todas las escenas. Lo que sale:
- las enumeraciones que ya se ven en pantalla ("dinero digital, computadores, códigos", "ahí vivió tu padre, y antes tu abuelo");
- en la escena 6, "Nadie puede decir esa moneda es mía…";
- en la escena 8, el resumen largo del reloj de arena, que pasa a "De muchos testigos, a uno solo… y de vuelta a muchos";
- en el cierre, los 41 dólares (el guion ya preveía cortarlos).

| Escena | Narración propuesta | Caracteres |
|---|---|---|
| 1 | Las criptomonedas parecen lo más moderno que existe. Pero la idea que las hace funcionar tiene miles de años. Para entenderla, hay que viajar al pasado. | 152 |
| 2 | Antes no existían registros ni notarios. ¿Cómo sabías que tu casa era tuya? Porque todo el pueblo lo sabía. Si un extraño decía "esta casa es mía", los vecinos se reían. No había papeles: había memoria. | 202 |
| 3 | En el libro de Rut, Booz quería comprar el terreno de una familia. Fue a la puerta de la ciudad, sentó a diez ancianos y cerró el trato delante de todo el pueblo. Y la gente respondió: "Testigos somos". La prueba no estaba en una oficina: estaba en todos los que la vieron. | 273 |
| 4 | Pero las ciudades crecieron y ya no podíamos conocer a todos. Así que empezamos a confiar en una entidad que guarda la memoria por todos: el registro anota de quién es tu casa, y el banco, cuánto dinero tienes. | 210 |
| 5 | En 2008, alguien que firmaba como Satoshi Nakamoto propuso otra forma: un dinero digital sin nadie en el centro. Hasta hoy, nadie sabe quién es. | 144 |
| 6 | Su idea: volver a la puerta de la ciudad, pero del tamaño del mundo. Cada compra se anuncia, y miles de computadores la anotan en el mismo libro, con páginas selladas una tras otra: eso es el blockchain. Para mentir, tendrías que convencer a la mayoría de los testigos. | 269 |
| 7 | Y hay una regla en el código: nunca existirán más de 21 millones de bitcoins. Nadie puede imprimir más… ni siquiera su creador. | 127 |
| 8 | De muchos testigos, a uno solo… y de vuelta a muchos. Pero algo no cambia: un bitcoin vale lo que otros estén dispuestos a dar por él. Por eso su precio es una montaña rusa: hoy vale la mitad que en su máximo histórico. | 219 |
| 9 | En 2010, un programador de Florida pagó dos pizzas con diez mil bitcoins. Hoy valdrían unos 600 millones de dólares, y miles de testigos vieron esa compra. Pero… ¿qué pasa si pierdes tu clave? ¿Quién es realmente Satoshi? ¿Y por qué casi nadie paga una pizza con bitcoin? Si quieres saberlo, suscríbete. Esto recién empieza. | 324 |

## Fase 2: resultado (2026-12-03)

- **Proyecto:** "¿Qué son las criptomonedas?", 71 assets y la galería "0. Galería (plano)" (capítulo "Pruebas de estilo", 9 planos de 3 s). Generador: `herramientas/ejemplos/cripto/generar.mjs`.
- **Reutilizados del episodio 1 (copiados por nombre):** tablilla, banco central, imprenta, pizza, botón de suscribirse, mano que apunta, fondos (aldea, ciudad, oscuro, pizzería), vecinas, enfermera y moneda de bloques.
- **Las personas del episodio 1** (vecinos, feriantes, escriba, banquero, panadera, niño, taxista, pizzero) se rearmaron con las mismas recetas y las acciones nuevas de la serie: "Sentado", "Sentado mano arriba", "Mano arriba", "Brazos cruzados", "Negar", "Dar", "Comer", "Agarrarse" y "Brazos arriba".
- **Nuevos:**
  - **Personas:** niño del pueblo, padre joven, abuelo, bisabuelo, forastero, Booz, pariente, ancianos 1 a 4, archivero, programador, repartidor, pasajero y la figura de Satoshi (la cabeza y el torso son signos "?").
  - **Objetos con acciones:**
    - moneda bitcoin genérica ("Girar");
    - tablilla de testigo y computador testigo ("Anotar", "Rechazar", "Mano arriba");
    - anillo de testigos alrededor del planeta ("Anotar": todas las tablillas a la vez);
    - bloque con candado ("Sellar");
    - documento de Satoshi ("Dibujar": el círculo de testigos alrededor de la moneda);
    - libro gigante ("Anotar");
    - cofre del límite ("Forcejear": el candado no cede);
    - cofre bitcoin ("Cerrar para siempre").
  - **Objetos fijos:**
    - del pueblo y la puerta: burbuja de recuerdo, sandalia, cartel "MÍA", terreno, banco de piedra;
    - de la ciudad, la red y el precio: edificio de la memoria (con tres placas), planeta, carrito y riel del precio (los puntos están en `cripto/riel.mjs`);
    - del cierre: cajas de pizza, llave dorada, alcantarilla, vitrina de monedas y letrero.
  - **Fondos:** futurista, pueblo, puerta de Belén, archivo, espacio y casa de Florida.
- **Común nuevo:** opción `barba` (y `barbaLarga`) en la persona de `comun/papel.mjs`.
- **Los textos** ("MÍA", las placas, "31/10/2008", "21.000.000", "solo efectivo o tarjeta") van en la escena, no dibujados en el asset.

## Fase 3: resultado (2026-12-03)

- **Generador:** `herramientas/ejemplos/cripto/escenas.mjs`. Capítulo "¿Qué son las criptomonedas?". Usa la narración recortada, con una frase por cuadro de narrador. Los tiempos están estimados (13,5 caracteres por segundo) y se ajustarán a la voz real.
- **1. Gancho (15 s):**
  - la pantalla futurista con monedas ₿ que giran, "¿Dinero del futuro?";
  - la cámara se acerca a una moneda y se rebobina como un VHS (2026 → 1900 → 500 → 0 → 1000 a. C.);
  - aterriza con un velo sepia en el pueblo de adobe, "Una idea de hace miles de años".
- **2. La casa del abuelo (17,6 s):**
  - el niño frente a la casa, "Sin papeles";
  - se acerca la cámara y aparecen en transparencia el padre, el abuelo y el bisabuelo;
  - los vecinos frente a sus casas;
  - entra el forastero y planta "MÍA"; los vecinos se cruzan de brazos y niegan, y el forastero se va;
  - un hilo rojo de cada vecino a la casa, "Con memoria".
- **3. La puerta de la ciudad (22,6 s):**
  - Booz señala el terreno, "Belén · Libro de Rut, cap. 4";
  - los diez ancianos se sientan uno a uno en el banco y se junta la gente;
  - plano cerrado del trato: el pariente le pasa la sandalia a Booz;
  - "Testigos somos": todos levantan la mano;
  - diez burbujas de recuerdo y diez hilos rojos al terreno, "La verdad, repartida entre todos".
- **Las vecinas del episodio 1** también se rearmaron con las acciones de la serie.

## Fase 4: resultado (2026-12-03)

- **4. La entidad (17,4 s):**
  - el pueblo se funde en la ciudad y la gente cruza sin conocerse, "Ya no podemos conocer a todos";
  - el edificio de la memoria (Registro, Notaría, Banco), con un hilo rojo de cada persona que entra por su puerta, "De muchos testigos → a uno solo";
  - en el archivo, el archivero y el libro gigante que anota.
- **5. Satoshi (12,7 s):**
  - en lo oscuro, la figura de signos "?" mira dos ventanas: el edificio y los ancianos de Belén, "Satoshi Nakamoto = ¿?";
  - dibuja el documento (31/10/2008) con los testigos alrededor de la moneda;
  - se desvanece y nace el primer bloque, que brilla y se sella, "2009: nace el bitcoin".
- **6. Del tamaño del mundo (22,3 s):**
  - la puerta de Belén con diez computadores en el banco; la cámara se aleja y aparece el planeta con el anillo de testigos, "De uno solo → de vuelta a muchos";
  - una persona le paga una moneda a otra, todas las tablillas anotan a la vez (en la fila y en el anillo), "Todos anotan lo mismo";
  - cuatro bloques se sellan y se encadenan, "Blockchain = cadena de bloques";
  - un computador queda en rojo y los demás levantan la mano, "Para mentir: convencer a la mayoría".
- **Entorno:** Docker Desktop estaba apagado; se inició y se levantaron frontend, backend y mongo.

## Fase 5: resultado (2026-12-03)

- **7. 21 millones (11 s):**
  - la imprenta del episodio 1 y el cofre con el 21.000.000;
  - una mano baja y tira del candado, que no cede; Satoshi también prueba y se encoge de hombros.
- **8. De muchos a uno (18 s):**
  - el reloj de arena acostado hecho de hilos rojos: los vecinos, el edificio y los computadores, con "Antes: todo el pueblo", "Después: una entidad" y "Bitcoin: de vuelta a todos";
  - la moneda al centro y cuatro personas que ofrecen por ella, "Vale lo que otros den por él";
  - la montaña rusa: el carrito recorre el riel, con el pasajero que levanta los brazos al subir y se agarra al bajar; aparecen la línea del máximo y "HOY ≈ ½".
- **9. Cierre (28 s):**
  - en Florida, el repartidor entrega las dos cajas: "10.000 BTC" y "2010: 10.000 bitcoins = 2 pizzas";
  - el contador de dólares sube de $41 a $600.000.000, el repartidor queda boquiabierto y detrás una fila de testigos levanta la mano;
  - la llave cae por la alcantarilla y el cofre queda encadenado;
  - Satoshi se da vuelta y desaparece;
  - en la pizzería, la vitrina de monedas y el letrero "solo efectivo o tarjeta";
  - un hilo rojo cruza la pantalla y aparece el botón de suscribirse; la mano lo aprieta y cambia a "¡Suscrito! ✓", como en el episodio 1.
- **Lección:** la fuente del editor no tiene el símbolo ₿ (sale un cuadro con "20BF"). En los textos va "BTC"; el símbolo dibujado de las monedas es un asset y sí se ve.
- **Largo estimado:** las 9 escenas suman unos 165 s (2:45). La voz real lo ajusta en la fase 6.

## Cambio pedido: sin hilos rojos (2026-12-03)

- **Pedido del usuario:** "eso de los hilos rojos quítalo". Se quitaron de todo el episodio.
- **Lo que los reemplaza:**
  - escena 2: la burbuja de la casa sobre cada vecino (asset nuevo, "Burbuja de la casa");
  - escena 3: quedan solo las burbujas de recuerdo;
  - escena 4: cada persona le entrega su tablilla al edificio (vuela hasta la puerta);
  - escena 8: las tablillas viajan de los vecinos al edificio, y sobre cada computador aparece su copia;
  - escena 9: el botón aparece sin el hilo.
- **También en los assets:** el anillo de testigos ya no tiene la red de hilos, y los rayos del documento de Satoshi pasaron a gris.
- **El guion** lo registra en "Cambios respecto al original".

## Fase 6: resultado (2026-12-04)

- **Voz:** Damián (ElevenLabs, eleven_v4), 34 frases con una toma cada una: **1.895 créditos** y 137 s de voz. Los archivos están en `cripto/voces/`; el flujo de ElevenLabs se llama "¿Qué son las criptomonedas?".
- **Duración con la voz real** (`voces.mjs --reubicar`): **2:52** (172,5 s).
- **Música:** "Wallpaper", de Kevin MacLeod (incompetech.com, **CC BY 4.0: hay que dar crédito al publicar**), la misma del episodio 1. Se copió del proyecto del episodio 1, sin descargarla de nuevo. Va a 0,18 y suena de punta a punta.
- **Efectos:**
  - **copiados de otros proyectos, sin costo:** rebobinado VHS ("ballena"), monedas y pop del botón ("dinero");
  - **nuevos (10), 115 créditos:** ambiente de pueblo, de ciudad y futurista (bucles de 5,2 s), multitud que asiente, pluma, candado que se sella, candado que no cede, montaña rusa, tragamonedas y llave en la alcantarilla.
- **Gasto total:** 2.010 créditos (se estimaron 2.020). Quedan 2.508 hasta la renovación (alrededor del 20 de diciembre).
- **Colocación:** `cripto/sonido.mjs` lee las acciones (Anotar, Sellar, Forcejear, "Sentado mano arriba", "Cerrar para siempre"), los cortes de cámara, la caída de la llave, el contador y el botón. Los efectos van a la mitad de su volumen.
- **Lección:** al insertar código con `String.replace`, un "$$" en el texto nuevo se convierte en "$". Así el contador perdió su signo. Para insertar código conviene usar `split`/`join`.
- **Corrección pedida (2026-12-04):** el usuario dijo que el ambiente "Futurista" sonaba como "un chillido molesto". Se quitó de las escenas 1 y 5; el sonido queda en el proyecto, pero ya no se usa.
