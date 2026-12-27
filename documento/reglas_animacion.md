# Reglas de dibujo y animación (revisar antes de entregar)

Son correcciones que pidió el usuario. Cada regla es un error que ya pasó una vez.

**Cuándo leerlo:**
- Antes de crear personajes, escenas o animaciones.
- Otra vez antes de entregar: hay que revisar los cuadros renderizados contra cada regla.

**Cuándo agregar una regla:** cada vez que el usuario pida una corrección de este tipo.

**Formato de cada regla:**
- La regla.
- Dónde pasó.
- Cómo revisarla.

Las lecciones generales (guion, audio, forma de trabajar) van en `lecciones_creacion_contenido.md`.

## Personajes

### 1. De espaldas, los brazos van detrás del cuerpo

Si un personaje está de espaldas, sus brazos y sus manos se dibujan antes que el torso, para que el cuerpo los tape. Si los brazos quedan encima, parece que tiene las manos en la espalda o que el cuerpo está al revés.

Los detalles del frente tampoco se dibujan de espaldas: cara, cierre, bolsillos, botones.

- **Dónde pasó:** "Trece", 2026-12-15, en las escenas 2, 3 y 5, con la fila que entra a la cueva, los rescatistas y los campesinos.
  - **Cómo se arregló:** `dePie` en `herramientas/ejemplos/cueva/figuras.mjs` cambia el orden de las partes según `vista`.
- **Cómo revisar:**
  - En cada figura con vista de espaldas, el orden de las partes tiene que ser: piernas, brazos, torso, cabeza.
  - En un cuadro renderizado, ninguna mano debe verse sobre la espalda.
  - Esto vale para toda figura que pueda girarse: también hay que revisar las demás partes que dependen del lado desde donde se mira.

### 2. Una mano detrás de otra no debe parecer una sola mano con más dedos

Si dos manos o dos figuras iguales se superponen casi en el mismo lugar, sus partes se mezclan. En ese caso, unos dedos asomando entre otros se leen como una sola mano con ocho dedos.

Hay que separarlas bien, de modo que se vean dos muñecas y dos palmas, o mostrar una sola.

- **Dónde pasó:** "Trece", 2026-12-15, en la escena 4 (segundo 58 del video): las manos que reciben el agua que gotea.
  - **Cómo se arregló:** quedó una sola mano, en `manos()` de `herramientas/ejemplos/cueva/tramos.mjs`.
- **Cómo revisar:**
  - Contar los dedos en el cuadro renderizado: cada mano visible tiene 4 dedos y un pulgar.
  - Si hay dos manos, cada una tiene que tener su muñeca a la vista.
  - Lo mismo vale para cualquier figura repetida que quede casi encima de otra: pies, patas, personas en fila.

## Sonido

### 3. Efectos sintetizados sin agudos ásperos

Los efectos hechos con ruido sintetizado (respiración, salpicadura, lápiz, agua) o con tonos agudos (gotas) suenan "chillones" o "a lija" si dejan pasar mucho por encima de ~2000 Hz.

Hay que pasarlos por un pasa bajos (de 1300 a 1800 Hz según el efecto). Las gotas deben ser graves, un "plop" de 380 a 760 Hz, no campanas de 1250 Hz.

Si un efecto se repite muchas veces seguidas, conviene que sea suave.

- **Dónde pasó:** "Trece", 2026-12-15, en los efectos de dentro de la cueva.
  - **Cómo se arregló:** `herramientas/ejemplos/cueva/suave.mjs` genera las versiones "… suave".
- **Cómo revisar:** medir la energía por bandas de cada WAV antes de subirlo. Lo que pasa de 3 kHz debería ser apenas unos pocos por ciento del total, salvo que el efecto tenga que ser agudo a propósito.

### 66. La voz partida en trozos no repite ni corta sílabas

Cuando una toma de voz se parte en trozos (uno por subtítulo), cada corte va en el **silencio real** entre dos palabras: el punto más bajo de la onda. No se corta por los tiempos de palabra con márgenes. Además:

- un trozo termina exactamente donde empieza el siguiente, y nunca empieza antes de que termine el anterior: no se pisan;
- si entre dos frases no hay silencio (el corte queda por encima de -45 dB porque el narrador habla de corrido), la segunda va pegada a la primera, sin hueco, igual que en la toma.

- **Dónde pasó:** "El peor saltador", 2026-12-21 ("y y cambió"), y de nuevo en "Sin remitente", 2026-12-25 ("o o esperando" en 0:51, y la "o" en 0:18). La segunda vez, `remitente/voz.mjs` era una copia de `tornillo/voz.mjs`, que todavía cortaba con márgenes (`PRE = 40, POS = 120`).
- **Cómo se arregló:** en `remitente/voz.mjs`, las funciones `silencio()` y `cortesDe()` ponen los recortes contiguos en el silencio, y las frases que se dicen de corrido van pegadas. Para una historia nueva, copiar una `voz.mjs` que ya corte en el silencio: `remitente`, `vuelo143`, `alcatraz` o `nutty`. Nunca copiar las de `tornillo`, `rey` o `cueva`.
- **Cómo revisar:** antes de subir, para cada escena:
  - listar los clips de voz (`t` y `recorte`): ningún recorte se superpone con otro de la misma toma, y ningún clip empieza antes de que termine el anterior;
  - medir el nivel en cada corte: debe quedar por debajo de -45 dB, o ir pegado;
  - escuchar las uniones de frases que empiezan con una sílaba corta ("o", "y", "a").

### 4. Un segmento que apunta hacia arriba invierte su dibujo: la cabeza debe tener la cara adelante y el pelo arriba

Si una parte se dibuja "hacia abajo" desde su articulación y después se gira para que apunte hacia arriba (cuello → cabeza, cadera → torso), el giro de 180° invierte los dos ejes del dibujo. La barbilla queda arriba, el pelo abajo y la nariz atrás.

Hay que dibujar esas partes como se ven, con X hacia donde mira el personaje y la Y negativa hacia arriba, y pasarlas al segmento invirtiendo los ejes. Invertir uno solo no alcanza: deja la cara de lado pero de cabeza.

- **Dónde pasó:** Fosbury, 2026-12-16. La cabeza estaba girada 180° y parecía tener barba. El primer arreglo solo la volteó de lado, y el usuario lo volvió a marcar.
  - **Cómo se arregló:** `forma("cabeza")` en `herramientas/ejemplos/fosbury/cuerpo.mjs`.
- **Cómo revisar:** en un cuadro de cerca, la nariz mira hacia donde corre, el pelo está arriba y atrás y la barbilla abajo. Revisarlo también con el personaje dado vuelta, de espaldas o acostado.

### 5. Lo que pasa SOBRE un obstáculo tiene que verse por encima, con margen

Si un cuerpo salta sobre una barra, una cuerda o un muro, ninguna parte del cuerpo puede verse cruzándolo en el momento del cruce. La cadera, que es lo más bajo en un salto de espaldas, tiene que quedar unos 40 a 50 px por encima.

Los objetos en perspectiva que estarían "delante" (la mitad cercana de una barra) hacen que parezca que lo atraviesan.

Para que se lea "pasó por encima", el obstáculo se parte donde pasa el personaje. La mitad del lado de donde viene va detrás de él, y la mitad del lado adonde cae va delante. Así, al subir se ve delante y, al bajar, detrás, como si hubiera pasado al otro lado (pedido del usuario).

- **Dónde pasó:** Fosbury, 2026-12-16. La cintura atravesaba la barra en el gancho.
  - **Cómo se arregló:** `SOBRA` en `fosbury/gancho.mjs`, y la barra partida (`atras` y `delante`) en `salto()` de `fosbury/mundo.mjs`.
- **Cómo revisar:** renderizar el instante del cruce de cerca y mirar que haya aire entre el cuerpo y el obstáculo.

### 6. Correr: los pies pisan el suelo y el movimiento tiene las fases de una carrera real

Una carrera hecha con senos simples se ve rara. Tiene que tener estas fases:

- **Apoyo corto:** la pierna casi recta, de adelante hacia atrás.
- **Despegue:** el pie en punta.
- **Recogida:** la rodilla muy doblada, con el talón cerca del glúteo.
- **Estirada:** la pierna se estira adelante antes de tocar el suelo.

Además:
- Los brazos van opuestos a las piernas, con los codos a unos 90°.
- El torso va un poco inclinado hacia adelante.
- La altura de la cadera se calcula para que el pie DE APOYO toque el suelo: sin flotar ni hundirse.
- Entre un apoyo y el otro, los dos pies están en el aire y el cuerpo sube un poco. Si se apoya siempre el pie más bajo, el cuerpo se hunde justo en ese momento y la carrera se ve rara (`caderaCarrera`).
- Los brazos se balancean amplio, unos ±55°.
- El pie de apoyo no debe patinar: lo que barre la pierna en el apoyo tiene que ser parecido a lo que avanza el cuerpo.

- **Dónde pasó:** Fosbury, 2026-12-16 ("corre medio raro").
  - **Cómo se arregló:** las tablas `MUSLO`, `RODILLA` y `PUNTA`, más `apoyoCadera`, en `fosbury/cuerpo.mjs`.
- **Cómo revisar:** una hoja de 6 cuadros seguidos (cada 100 ms) con `--zona objeto:<torso>`. Mirar que siempre haya un pie en el suelo o los dos en el aire un instante, que el talón suba atrás y que nada se hunda.
- **Lo mismo al caer:** se apoya en la colchoneta el punto más bajo del cuerpo (los hombros), no la cadera (`bajoCuerpo`).

### 7. Los objetos protagonistas se dibujan con detalle

Si la historia gira alrededor de un objeto (la barra y la colchoneta del salto), no alcanza con formas planas: "no tienen buen aspecto".

Hay que darles los detalles que los hacen reconocibles: postes con base, escala y gancho; barra a franjas con brillo, sombra y una leve comba; colchoneta con frente redondeado, tapa, costuras, botones y sombra en el suelo.

- **Dónde pasó:** Fosbury, 2026-12-16.
  - **Cómo se arregló:** `salto()` en `fosbury/mundo.mjs`.
- **Cómo revisar:** mirar el objeto solo, de cerca, y preguntarse si se reconoce sin el personaje.

### 8. Formas del cuerpo redondeadas, sin esquinas

El torso, el short y los hombros se dibujan con curvas suaves. Un rectángulo o una cápsula con esquinas marcadas se ve rígido, como de maniquí.

Lo mismo vale para los objetos blandos, como la colchoneta: ninguna esquina debe salirse del contorno. Por ejemplo, una tapa en perspectiva más ancha que el frente.

- **Dónde pasó:** Fosbury, 2026-12-16: el torso tenía esquinas y a la tapa de la colchoneta se le salía una esquina.
  - **Cómo se arregló:** `forma("torso")` en `fosbury/cuerpo.mjs` y `col_tapa` en `fosbury/mundo.mjs`.
- **Cómo revisar:** mirar de cerca los contornos del personaje y de los objetos grandes.

### 9. Revisar las formas que puedan leerse con doble sentido, sobre todo en poses congeladas

En poses extremas, como el cuerpo arqueado boca arriba, las piezas de ropa que se superponen en la ingle (el short del torso y el de cada muslo) pueden formar un bulto que se lee como algo obsceno. Es peor si la imagen se congela o se repite, como en una medalla.

Una pelvis redonda no alcanza, porque también se lee como protuberancia (el usuario lo volvió a marcar). Hay tres cosas que sí funcionan:
- La cadera casi recta en esa pose: el arco sale de la espalda, la cabeza y las rodillas.
- El short angosto en la unión con el muslo.
- La pieza del short de cada muslo, del mismo ancho que el muslo y con la punta redondeada apenas por encima de la articulación. Si empieza por debajo, queda un corte de piel entre el short del torso y el de la pierna ("el short está como roto", tercera corrección).

La línea de arriba, de la espalda al muslo, tiene que quedar plana.

**La solución que mejor funcionó (idea del usuario):** la polera por encima del short. La camiseta es una pieza aparte que se dibuja después de las piernas y baja un poco de la cintura, así tapa la unión del short con el muslo. Sirve para cualquier personaje articulado con ropa en la cintura (`forma("polera")` en `fosbury/cuerpo.mjs`).

- **Dónde pasó:** Fosbury, 2026-12-16, en el segundo 0:04 del gancho: el arco congelado sobre la barra, que después aparece en la medalla.
  - **Cómo se arregló:** `forma("torso")` y `forma("muslo")` en `fosbury/cuerpo.mjs`, y el arco con la cadera un poco menos estirada.
- **Cómo revisar:** renderizar de cerca (`--zona objeto:<torso>,120`) cada pose que se congela o se usa como símbolo, y mirar la silueta como la miraría alguien que busca el chiste.

### 11. Un objeto partido por capas se mueve como una sola pieza

Si un objeto se parte en dos para que una mitad quede detrás del personaje y la otra delante (la barra, regla 5), al moverse tiene que seguir viéndose entero. Si cada mitad se anima por separado, se descuadran y parece que el objeto se rompe.

Cuando el objeto se mueve (se cae, lo empujan), las mitades desaparecen y aparece **una sola pieza entera** que hace el movimiento. Además, las claves de movimiento van en un objeto suelto con su punto de giro (`en`) en el lugar real, como los segmentos del saltador; no en un grupo anidado.

- **Dónde pasó:** Fosbury, 2026-12-16. Al botar la barra en las escenas 3, 4 y 8, la barra "se partía en 2".
  - **Cómo se arregló:** `salto(..., {cae})` en `herramientas/ejemplos/fosbury/mundo.mjs` devuelve `barra_cae`: la barra entera que cae.
- **Cómo revisar:** renderizar varios cuadros seguidos mientras cae (cada 200 ms) y mirar que siga siendo una línea continua.

### 12. Los momentos de triunfo, de frente a la cámara

Aunque toda la animación sea de perfil, cuando el personaje recibe un premio, festeja o le habla al público (podio, medalla, saludo), va **de frente**, con la cara y la sonrisa a la vista. De perfil se ve distante y no se lee como un triunfo.

- **Dónde pasó:** Fosbury, 2026-12-16, en la escena 10: Dick en el podio estaba de perfil.
  - **Cómo se arregló:** `frente()` en `herramientas/ejemplos/fosbury/cuerpo.mjs` dibuja al personaje quieto de frente, con las mismas medidas y colores, el brazo arriba saludando y la medalla al centro del pecho.
- **Cómo revisar:** en cada escena, buscar los momentos de premio o festejo y mirar si el personaje está de frente.

### 13. Las partículas de ambiente son sutiles: si se leen como objetos, sobran

El polvo, las motas o las chispas que dan atmósfera tienen que ser **chicas, de color casi neutro y tenues**, y titilar en vez de quedarse fijas. Si una partícula se reconoce como "una pelotita", distrae y no se entiende qué es.

- **Dónde pasó:** Enfield, 2026-12-16, en la prueba de calidad. El polvo en el haz de la linterna se veía como "pelotitas amarillas flotando", sobre todo las motas que pasaban cerca de la cámara en 3D y se agrandaban.
  - **Cómo se arregló** (`herramientas/ejemplos/enfield/prueba_pov2.mjs`):
    - radio de 0,5 a 0,95, color casi blanco y opacidad de 0,04 a 0,3 que titila;
    - en 3D, la mota desaparece si pasa a menos de ~200 px de la cámara.
- **Cómo revisar:** en una imagen quieta casi no se tienen que notar. Si en una captura se cuentan las partículas, son demasiadas o demasiado grandes.

### 14. Lo que está apoyado toca la superficie

Una radio, un termo o un monitor sobre una mesa tienen que tocarla: ni flotar ni hundirse. En 3D, la `caja` y el `cilindro` se apoyan por su **base** (`en` es la base, no el centro). Así que algo sobre una mesa va en `y = y_mesa - alto_mesa`. Un cilindro acostado va un radio más arriba. Una pantalla que no llega a la mesa lleva un pie.

- **Dónde pasó:** Cámara 4, 2026-12-17, en "Prueba: caseta". La radio flotaba unos 35 px sobre el escritorio (se había puesto como si `en` fuera el centro), y la linterna y el monitor 5 también quedaban en el aire.
  - **Cómo se arregló:** en `herramientas/ejemplos/camara4/escuela.mjs`, todo lo del escritorio va en `y = -E - 10`. La radio lleva una sombra de contacto, la linterna va acostada y el monitor 5 tiene un pie.
- **Cómo revisar:** mirar de cerca la línea donde cada objeto toca la mesa o el piso. No tiene que verse una franja de fondo debajo.

### 15. Los animales que cruzan la toma mueven las patas

Un animal que se desplaza **camina**: las patas alternan, el cuerpo sube y baja un poco y la cola se mueve. Una silueta quieta que se desliza se lee como un recorte. Si el animal es un susto o una falsa alarma, conviene que se detenga y haga algo, como mirar a la cámara con los ojos que brillan.

- **Dónde pasó:** Cámara 4, 2026-12-17, en la galería, CAM 2. El gato "parece muy estático": era una silueta rígida que se deslizaba.
  - **Cómo se arregló:** en `gato()` de `escuela.mjs` hay cuatro patas con pivote que alternan (un paso cada 420 ms), un rebote del cuerpo y la cola que se balancea. En `tramos` camina y entre tramos queda quieto. En `mira` se para en el centro de la toma y los ojos brillan.
- **Cómo revisar:** renderizar 4 o 5 cuadros seguidos mientras camina. Las patas tienen que cambiar de posición entre cuadros.

### 16. Al girar la cámara, nada desaparece y lo que se muestra se distingue

Cuando la cámara gira (primera persona), todo lo que estaba a la vista tiene que seguir ahí. Y lo que el giro quiere mostrar tiene que estar **en el centro, iluminado y con contraste**.

- **Para que nada desaparezca:** las piezas grandes (mesas, estantes, paredes) se parten en tramos de ~80 a 100. Lo que va pegado a una pared (una puerta, un cuadro) se ancla **a la misma altura** que los tramos de esa pared y un poco por delante de ella.
- **Para que se distinga:** en un cuarto oscuro, lo que se muestra necesita algo que lo despegue: una fuente de luz (la ventanita de la puerta), un color más claro que la pared o un borde.
- **Dónde pasó:** Cámara 4, 2026-12-17.
  - En "Prueba: caseta", el teléfono desaparecía al girar. El escritorio era una sola caja anclada en su centro y, al girar, contaba como más cercana.
  - En "0. Galería: caseta", al girar "no se distingue lo que está atrás". El giro apuntaba más allá de la puerta; la pared tapaba la puerta, porque su ancla estaba más alta, más cerca del ojo; y el abrigo era negro sobre una pared oscura.
  - **Cómo se arregló:**
    - el escritorio y el estante van en tramos de 80;
    - la puerta se ancló a media altura, como la pared, con una ventanita que deja pasar la luz del pasillo;
    - el abrigo es más claro y tiene borde;
    - el giro se detiene en -58°, con la puerta y el abrigo a la vista.
- **Problema de capa con objetos de pie** (Cámara 4, 2026-12-17, en "0. Galería: caseta" a la 1:02):
  - Lo que estaba sobre el escritorio (la radio, el termo) se dibujaba **encima de la silla**, que estaba más cerca. En la CAM 5, la radio tapaba al guardia sentado.
  - El motor ordena por el ancla: un objeto alto anclado en el piso, visto desde arriba, cuenta tan lejos como lo que está sobre la mesa.
  - **Cómo se arregló:**
    - la silla y el guardia se anclan a media altura; `anclaEn(obj, A)` en `escuela.mjs` sube el ancla sin mover el dibujo;
    - la cabeza del guardia va **dentro** del cuerpo, como una pieza con sus claves. Como objeto aparte se ordenaba distinto y desaparecía detrás de la radio.
- **Cómo revisar:** renderizar el principio, el medio y el final de cada giro. En cada cuadro, nombrar lo que se ve; si algo de la lista falta o no se reconoce, está mal.

### 17. Una mano en reposo lleva los dedos juntos y relajados

Una mano que no está haciendo un gesto (saludar, contar, frenar) va con los **dedos juntos**, apenas curvos hacia el centro y de largos distintos: el mayor es el más largo y el meñique, el más corto. El pulgar va pegado al costado. Los dedos abiertos en abanico, rectos y separados, con el pulgar como un palito, parecen de **maniquí**. Los pliegues y tendones van suaves; una línea oscura y dura se lee como un surco.

- **Dónde pasó:** Cámara 4, 2026-12-17, en "Prueba: caseta". La mano del guardia usaba `manoAbierta` de Enfield, y el usuario dijo: "los dedos separados no se ven bien estéticamente, parece una maniquí".
  - **Cómo se arregló:** con `manoRelajada()` en `herramientas/ejemplos/enfield/pantalla.mjs`:
    - los dedos se dibujan del meñique al índice, cada uno tapando el borde del vecino, y se afinan y curvan hacia la punta;
    - el dorso tiene nudillos redondeados;
    - el pulgar es más largo y despegado;
    - la mano está un poco inclinada (-8°).
  - `manoAbierta` quedó para las escenas de Enfield ya subidas.
- **Cómo revisar:** renderizar la mano ampliada (un recorte al doble). Los dedos tienen que tocarse en la base, y la silueta tiene que leerse como una mano de verdad, no como un guante inflado ni como un abanico.

### 18. Los objetos guardan proporción entre sí y no se atraviesan

Antes de armar un cuarto, conviene fijar **una escala** (por ejemplo, escritorio de 75 cm = 160 unidades, o sea unas 2,1 unidades por cm) y medir todo con ella:

| Objeto | Medida real | En unidades |
|---|---|---|
| Puerta | 2,0 × 0,85 m | 420 × 180 |
| Ojo de una persona de pie | 1,6 m | ~340 |
| Asiento de una silla | 45 cm | ~95 |

Además, dos objetos no ocupan el mismo lugar: una silla "delante" del escritorio va por delante del borde de la mesa, no a la misma profundidad. Algo que va pegado a otro objeto (una nota en un monitor) va **dentro de ese objeto**, como piezas planas, para que gire con él.

- **Dónde pasó:** Cámara 4, 2026-12-17, en "0. Galería: caseta" y "Prueba: caseta".
  - La silla vacía estaba a la misma profundidad que el borde del escritorio y parecía atravesarlo.
  - La puerta medía 300 × 120 junto a una mesa de 160, y se veía chica.
  - La nota amarilla quedaba en el aire, delante de la mesa.
  - **Cómo se arregló** (`herramientas/ejemplos/camara4/escuela.mjs` y `galeria.mjs`):
    - la puerta mide ahora 420 × 170;
    - la silla está en z 100 (la mesa empieza en z 150);
    - la nota es parte de `mon5()`, como polígonos planos en la esquina del marco. Una sub-pieza anidada dentro de un objeto girado se veía de canto.
- **Cómo revisar:** con la escala anotada, comparar a ojo la puerta, la mesa y la silla en un cuadro donde se vean juntas. Además, mirar desde otro ángulo que ningún objeto se meta en otro.

### 19. Lo que cuelga de una pared se ve entero delante de ella

Un objeto pegado a una pared (una puerta, un abrigo, un cuadro, un cartel) queda casi a la misma profundidad que el tramo de pared que tiene detrás. El pintor ordena por la **profundidad del punto de anclaje**, medida en la dirección en que mira la cámara (no por la distancia al ojo). Si el tramo de pared está anclado más al costado que el objeto, al girar la cámara puede quedar "más cerca" y taparle un pedazo.

- **Dónde pasó:** Cámara 4, 2026-12-17, "9. Final" (2:29–2:30 del capítulo). Al girar con la linterna, del abrigo colgado solo se veía la mitad, y a la puerta le faltaba la franja izquierda (la ventana quedaba pegada al borde).
- **Cómo se arregló** (`herramientas/ejemplos/camara4/escuela.mjs`, pared izquierda de la caseta): el tramo de pared que queda detrás de cada objeto va **anclado justo detrás de él, en su misma z**: el de la puerta en z 40 (cubre de -45 a 125) y el del abrigo en z 190 (de 125 a 300). Así la única diferencia de profundidad es la separación de la pared, y el objeto queda delante desde cualquier ángulo.
  - Anclar el tramo "más lejos" por el costado (z -190) fue peor: la pared tapó la puerta entera.
- **Cómo revisar:** recorrer el giro de cámara cada 500 ms y mirar que el objeto no pierda ningún pedazo (una ventana o un dibujo centrado ayuda a notarlo).

### 20. Lo que está fijo en el cuarto no gira con la mirada

En 3D, un objeto plano **sin giro** (`rot_y`/`rot_x` en 0) es un "cartón": el motor lo pone siempre de frente a la cámara. Sirve para personajes dibujados, pero no para lo que está fijo: paredes, monitores, cuadros, carteles o una pizarra. Si la cámara gira, parece que esas cosas se dan vuelta para mirar al que gira.

- **Dónde pasó:** Cámara 4, 2026-12-17. Cuando el guardia giraba la mirada hacia los monitores, parecía que los monitores giraban hacia él.
- **Cómo se arregló** (`herramientas/ejemplos/camara4/tomas.mjs`, `pov()`): las piezas planas fijas (paredes, monitores 1 a 4, plano, reloj, teléfono y las tapas de las pantallas) llevan `rot_y: 0.01`. Es un giro invisible, pero con él el motor las proyecta como planos de verdad, con perspectiva.
- **Volvió a pasar:** Cámara 4, 2026-12-17, el aula. La pared del fondo estaba hecha con tramos-cartón y las esquinas del fondo se veían mal. Ahora es un solo plano con `rot_y: 0.01`, con la pizarra aparte con su marco, un dintel sobre la puerta y zócalos (`aula4` en `camara4/escuela.mjs`).
- **Cómo revisar:** en una toma donde la cámara gira, mirar que lo que cuelga o está apoyado contra una pared se vea en perspectiva (como trapecio) y alineado con la pared, no de frente.

### 21. Un lugar se reconoce a primera vista

Cada toma tiene que decir qué lugar es sin explicarlo. Lo que no se entiende, el espectador lo lee como "algo raro", y en una historia de terror eso gasta la sorpresa antes de tiempo.

- Mirar la toma **en chico y con el filtro puesto**: ¿se sabe qué es y hacia dónde va?
- **Paredes, piso y techo con tonos distintos.** Si todo es del mismo gris, el lugar se lee como un túnel.
- Mostrar lo que hace reconocible al lugar (una escalera: pasamanos, descanso, adónde sigue) y que cada elemento del guion se vea. Si dice "la luna en la ventana", tiene que verse la luna.
- Las cámaras de seguridad van **altas y en una esquina**, mirando en diagonal. Una cámara baja y centrada aplana todo.
- Si el lugar sale también en otra parte (el dibujo chico de un monitor), que coincida.
- **El momento clave va grande.** Un gesto que remata la historia no puede quedar en un dibujo de pocos píxeles: se corta a una toma donde ocupe buena parte del cuadro. En Cámara 4, el guardia de la pantalla que levanta la cabeza (2:46) se leía como "un rectángulo que sube". Ahora es la escena 9b: la CAM 5 a pantalla completa se acerca sola hasta él, levanta la cabeza, se le asoma la cara y corte a negro.

- **Dónde pasó:** Cámara 4, 2026-12-17, CAM 3 (0:49). El usuario: "nunca entendí qué estoy viendo, ¿es una escalera de subida?, ¿qué hay al fondo?". La cámara estaba baja y centrada, las paredes y el techo eran del mismo gris (arriba se veía una cuña negra) y la ventana era un cuadrado oscuro.
- **Cómo se arregló** (`herramientas/ejemplos/camara4/escuela.mjs` `escalera()` y `tomas.mjs` CAMS.esc):
  - la cámara quedó alta, en la esquina derecha, mirando en diagonal;
  - la pared izquierda y el techo son más oscuros y los pasamanos más gruesos;
  - la ventana tiene vidrio claro, marco y luna, y su luz cae en el descanso;
  - en el descanso la escalera dobla a la izquierda, con una luz tenue que baja;
  - se rehízo el dibujo chico del monitor 3.

### 22. Cada cosa como es en ese lugar, y de noche es de noche

Lo que está en el lugar tiene que parecerse a lo que hay en ese tipo de lugar. Una pieza "de otro lado" o con la luz equivocada confunde aunque esté bien dibujada.

- **Del tipo de lugar.** En una escuela, las ventanas son anchas, altas y en franja, con marco de aluminio y varios vidrios, no la ventanita de casa con cruz. Las escaleras tienen franja antideslizante en el borde, pasamanos de tubo y paredes en dos tonos con zócalo.
- **De noche, las ventanas son oscuras.** Vidrio azul oscuro, poco halo y casi nada de luz en el piso. Una ventana clara con luna grande se lee como de día.
- **Que se vea adónde sigue.** Un pasillo o una escalera tienen que mostrar su salida (el tramo siguiente, una puerta). Nada debe cortar el paso: una baranda atravesada en el descanso hace que parezca un pasillo sin salida.
- **Si hay dudas, se prueban variantes.** Se arma un capítulo aparte con una escena corta por opción, se elige mirándolas y recién entonces se toca la historia.

- **Dónde pasó:** Cámara 4, 2026-12-17, CAM 3. Aun después de la regla 21, la escalera no se entendía. Los escalones se veían deformes, la ventana era de casa y parecía de día, y arriba parecía un pasillo sin salida.
- **Cómo se arregló** (`herramientas/ejemplos/camara4/escalera2.mjs`, `tomas.mjs` CAMS.esc):
  - se rehízo la escalera: una losa por escalón con franja clara, zócalo que sigue la pendiente y pasamanos con postes;
  - se puso una ventana de escuela oscura;
  - se sacó la baranda que cruzaba el descanso; el segundo tramo se ve a la izquierda.
  - El usuario eligió entre 4 variantes (ventana o letrero de SALIDA, cámara desde abajo o desde arriba) en el capítulo "Prueba escalera". Ganó ventana con cámara desde abajo.

## Lugares, luz y 3D

### 23. Un fondo enorme no invade los otros lugares de la escena

Cuando una escena tiene varios lugares separados (estaciones a 8000 de distancia, o `LUGAR` en `montar`), un fondo o una pared gigante de un lugar puede verse en otro y taparlo.

- **Dónde pasó:** Cámara 4, 2026-12-17, escena 7 (2:12–2:14). Los fondos negros de la escalera medían ±90000 y cubrían el pasillo de otra estación: se veía un negro con "algo como una puerta".
- **Cómo se arregló** (`herramientas/ejemplos/camara4/escalera2.mjs`): los fondos quedaron en ±3000, y la puerta del pasillo, en 140°.
- **Cómo revisar:** renderizar los cortes de **todos** los lugares de la escena después de agregar un fondo grande, no solo el lugar donde se agregó.

### 24. En 3D, lo que la cámara ya pasó se esconde

Una cara o pieza plana que queda detrás de la cámara, o a medias, se proyecta gigante y tapa el cuadro.

- **Dónde pasó:**
  - "27 horas", 2026-12-17, gancho 3D: al gatear por el tubo, un anillo ya pasado aparecía como una cara enorme.
  - Cámara 4: la cámara desde arriba de la escalera hacía explotar los escalones de atrás.
- **Cómo se arregló** (`herramientas/ejemplos/nutty/gancho_3d.mjs`, `ocultarDetras`): cada pieza lleva una clave de opacidad a 0 cuando la cámara la pasa. Las que ya están detrás en t = 0 no se crean (dos claves en el mismo instante no sirven).
- **Cómo revisar:** recorrer el movimiento de cámara cada 200–300 ms y buscar formas enormes que entran por un borde.

### 25. La roca natural no tiene bordes rectos ni formas regulares

Una peña, una cueva o un borde de roca hecho con rectángulos, cajas o una cúpula pareja se lee como otra cosa: un muro, una mina, un iglú.

- **Dónde pasó** ("27 horas", 2026-12-17):
  - El túnel 3D hecho con cajas parecía una mina.
  - Sobre la grieta del gancho quedaba un rectángulo, porque la roca terminaba en línea recta.
  - La peña de la entrada era una cúpula pareja y parecía un iglú.
- **Cómo se arregló:**
  - el túnel, con anillos de cuñas extruidas desparejas (`anillo` en `nutty/gancho_3d.mjs`);
  - los bordes de roca, con `borde()` (línea quebrada);
  - la peña, con bloques irregulares superpuestos, cada uno con su luz y su sombra (`bloque` en `nutty/lugares.mjs`).
- **Cómo revisar:** mirar el cuadro en chico y preguntarse a qué se parece. Si se nombra un objeto hecho por el hombre, la roca está muy regular.

### 26. La luz o el velo de un plano se apaga en el corte

Un velo de oscuridad (linterna) o una luz que pertenece a un plano tiene que irse en el corte de cámara. Si no, tapa u oscurece el plano siguiente.

- **Dónde pasó:** "27 horas", 2026-12-17, gancho en papel. El velo de la linterna de Josh tapaba la lámina del cerro cortado.
- **Cómo se arregló:** el velo lleva `opacidad` a 0 con `mantener` justo en el instante del corte (`velo` en `nutty/gancho_papel.mjs`).
- **Cómo revisar:** renderizar 100 ms después de cada corte y mirar que no quede nada del plano anterior.

### 27. El detalle tiene que caer donde hay luz

En escenas oscuras con linterna, lo que se dibuja fuera del haz no se ve. Si es importante (el techo bajo de una cueva), se mueve hacia la luz o se ilumina.

- **Dónde pasó:** "27 horas", 2026-12-17, gancho en papel. El techo bajo de la cámara quedaba más arriba de donde pasa la linterna y no se veía.
- **Cómo se arregló:** el techo bajó hasta el borde del haz (`TECHO` en `nutty/gancho_papel.mjs`). El espacio sigue siendo de gatear.
- **Cómo revisar:** con la escena renderizada, señalar cada detalle nuevo. Si no se encuentra en el cuadro, está fuera de la luz.

### 28. Con un filtro de estilo, revisar que las luces chicas sigan viéndose

Los filtros de imagen (acuarela, tramados) mezclan los colores vecinos. Una luz chica con `mezcla: "suma"` puede quedar como un punto blanco o desaparecer.

- **Dónde pasó:** "27 horas", 2026-12-17. Con acuarela, la luz de John al fondo de la cueva y las luces de los rescatistas casi no se veían.
- **Cómo se arregló:**
  - la luz de John pasó de radio 30 a 52, con el centro opaco;
  - las luces de los rescatistas pasaron de radio 3,6 a 5.
  - Además, el degradado radial de una parte con su propio `en` va con centro `[0, 0]`: con el centro en coordenadas del mundo, el halo no se veía.
- **Cómo revisar:** renderizar **con el filtro puesto** (el de la escena final), no sin él.

### 29. Nada oscuro justo detrás de una cabeza

Una forma oscura que asoma detrás de la cabeza de un personaje se lee como parte de él: pelo, un gorro, una sombra rara.

- **Dónde pasó:** "27 horas", 2026-12-17, escena 3. La boca negra de la cueva quedaba exactamente detrás de la cabeza de John y parecía pelo.
- **Cómo se arregló:** John pasó a un costado (x 250) y la boca de la cueva se ve al lado de su cabeza (`conJohn` en `nutty/escenas.mjs`).
- **Cómo revisar:** en cada plano con personajes grandes, mirar qué hay justo detrás de la cabeza y de las manos. Las formas no deben tocarse ni continuarse.

### 30. Una pieza chica tiene que leerse como lo que es

Un detalle de pocos píxeles con forma de caja y un círculo adentro puede parecer otra cosa.

- **Dónde pasó:** "27 horas", 2026-12-17, galería de la fase 3. La lámpara del casco era un rectángulo con un círculo y parecía una cámara de fotos pegada al casco.
- **Cómo se arregló:** quedó un foco redondo, con el aro oscuro y el centro claro (`cascoDe` en `cueva/figuras.mjs`).
- **Cómo revisar:** mirar el personaje al tamaño en que sale en el video, no ampliado.

### 31. Lo que se agarra, se toca

Las manos que sostienen algo (una cuerda, una herramienta) tienen que estar sobre ese objeto en todo momento. Si el objeto va en diagonal y las manos se mueven a lo largo de él, se mueven con la misma pendiente.

- **Dónde pasó:** "27 horas", 2026-12-17, las poleas. Los guantes jalaban la cuerda pero quedaban 30–60 px a la derecha de ella.
- **Cómo se arregló:** las manos quedaron centradas en la cuerda, y al jalar se mueven en x lo que manda la pendiente de la cuerda (0,116 por cada unidad en y). Está en `poleas` de `nutty/lugares.mjs`.
- **Cómo revisar:** renderizar el inicio, la mitad y el final del movimiento con `--zona` alrededor de las manos.

### 33. Un lugar nuevo nace de lo que ya se vio, y nadie aparece de golpe

Después de un corte, lo nuevo tiene que conectarse con el plano anterior: un hueco sale del pasaje por donde venía el personaje, y la luz sigue igual (si antes era oscuro con linterna, sigue oscuro). Una persona que va a estar en un lugar entra a cuadro o ya está ahí desde el plano anterior; no aparece entre un corte y otro.

- **Dónde pasó:** "27 horas", 2026-12-17, escena 4 ("El error", 0:45). Después de John gateando a oscuras, el tubo salía de la nada en una roca plana y bien iluminada. El tubo estaba vacío en "No era ese." y en el corte siguiente John aparecía adentro.
- **Cómo se arregló:** el tubo nace del piso del pasaje horizontal, y la linterna llega por el pasaje y después baja con oscuridad alrededor (`angosto` con `baja` en `nutty/lugares.mjs`). John ya está en el tubo desde "No era ese.", y los planos del tubo llevan `oscuro` (penumbra alrededor de su lámpara).
- **Cómo revisar:** renderizar 100 ms antes y 100 ms después de cada corte, y preguntarse: ¿de dónde salió esto? ¿Cambió la luz sin motivo? ¿Alguien apareció?

### 34. Una persona se lee como persona al tamaño del video

Una figura humana, aunque sea en silueta o sin cara, necesita lo que la hace reconocible: proporciones de ~7,5 cabezas, hombros más anchos que la cabeza, cintura, dos piernas separadas (con rodillas), pies en forma de L y ropa de tonos distintos arriba y abajo. Las tiras paralelas del mismo color se leen como barras, no como un cuerpo. Con un filtro de estilo, los contornos internos (por ejemplo, brazos encima del torso) pueden partir el cuerpo en franjas; mejor menos piezas con contorno oscuro.

- **Dónde pasó:** "27 horas", 2026-12-17, escena 4. John cabeza abajo en el tubo eran dos franjas azules con unas botas chicas: "muy mal dibujado".
- **Cómo se arregló:** `cabezaAbajo` en `nutty/lugares.mjs`: el cuerpo sigue la línea del tubo y tiene casco con lámpara, nuca, torso de hombros anchos (chaqueta azul), cinturón, piernas grises separadas, una rodilla doblada y botas en L con la suela arriba. Todas las partes llevan contorno oscuro. No tiene cara, por respeto.
- **Cómo revisar:** mirar el cuadro al tamaño real del video y en chico; si hay que explicar qué es, está mal. Después, `--zona objeto:<nombre>` para revisar las uniones.

### 35. Todo con la misma escala de metros: personas, muebles y cuartos

Antes de armar un lugar, se elige una escala (en 3D, 140 unidades = 1 m, como en Cámara 4) y se anotan en el código las medidas reales: la persona (~1,75 m), la puerta (~2 m), la cama (0,75 × 1,9 m, 0,4 m de alto) y el cuarto. Con esos números se dibuja todo. Una figura reutilizada de otra historia se mide antes de ponerla: hay que ver de dónde a dónde va su dibujo y escalarla.

- **Dónde pasó:** "La fuga de Alcatraz", 2026-12-17, prueba de estilo 3D. El guardia medía 382 unidades (2,7 m) en una celda de 2,1 m de alto; la cama era angosta y la cabeza falsa, grande. Al usuario le pareció que "el guardia es muy alto" y que había que vigilar las proporciones.
- **Cómo se arregló:** las medidas reales van en la cabecera de `alcatraz/gancho3d.mjs`. El guardia lleva `escala: 250 / 382`, con los pies en `y = 0` (`en = -150 × escala`); la cama mide 104 × 266 × 40 y la cabeza, ~23 cm.
- **Cómo revisar:** poner a la persona junto a una puerta o un mueble conocido y comparar alturas en un cuadro. Si alguien es más alto que la puerta, o la cama le llega a la cintura, está mal.

### 36. Las cosas funcionan como en la realidad, y la cámara se pone donde estaría una persona

Una reja de celda tiene marco, planchuelas y una puerta corrediza; una puerta se abre por algún lado. Si el guion dice que el guardia toca al preso, el guardia entra: no mete un brazo de 1 m entre los barrotes. Antes de dibujar un mecanismo, averiguar cómo funciona de verdad y mostrarlo en un estado que se entienda (por ejemplo, la puerta corrida y abierta). La cámara, salvo que el plano pida otra cosa, va a la altura de los ojos (~1,55 m) y no desde arriba.

- **Dónde pasó:** "La fuga de Alcatraz", 2026-12-17. Los barrotes iban del piso al techo, sin puerta, y "parecían subidos". El guardia tocaba desde afuera y la cámara miraba desde arriba ("no me parece la mejor").
- **Cómo se arregló:** `pano()` en `alcatraz/gancho3d.mjs`: dos paños con marco, cuatro planchuelas y siete barrotes, y la puerta corrida delante del paño fijo. El guardia está adentro, se inclina desde la cadera (`g_sup`) y toca. La cámara está en el pasillo, a 1,55 m, y mira por el hueco de la puerta.
- **Trampa del motor:** una `caja` se apoya por su **base** (`en y` es la parte de abajo), no por su centro. Puesta por el centro, todo queda levantado media altura: los barrotes "subidos" y la cama sobre patas largas. Cada paño de reja va en **un solo objeto** con sus piezas sólidas. Sueltas, la cama se ordenaba delante y tapaba la parte de abajo de la reja.
- **Cómo revisar:** preguntarse cómo se abre esto, por dónde entró la persona y desde dónde miraría alguien. Renderizar un cuadro sin los muebles para ver que las rejas y los marcos lleguen al piso.

### 37. En 3D nada aparece ni desaparece de golpe, y ninguna pared tapa lo que tiene delante

El motor ordena y oculta cada objeto por su **ancla**. Una pared ancha anclada lejos de la cámara desaparece entera cuando su ancla queda detrás de ella, aunque el resto se vea. Los tramos de pared anclados a media altura pueden quedar "más cerca" que la cama y taparla. Y unas rejas sueltas delante de un muro aparecen de a una al mover la cámara.

- **Dónde pasó:** "La fuga de Alcatraz", 2026-12-17, escenas 1 a 5:
  - segundo 4: la pared derecha de la celda tapaba la cama;
  - en el acercamiento a la cabeza desaparecía la pared del frente;
  - en el segundo 20 aparecían celdas en el piso de arriba;
  - en el segundo 48 un remo se dibujaba encima de las manos.
  
  El usuario pidió que el revisor vigile esto siempre.
- **Cómo se arregló:** en `alcatraz/mundo.mjs`:
  - las paredes de fondo de la celda llevan el **ancla corrida hacia atrás**: `lado(..., atras)` y el muro con `z + 200` y las partes con `z: -200`. Se dibujan en el mismo lugar, pero se ordenan como fondo;
  - los frentes anchos van en **tramos de 50** anclados en su centro (`planoTramos`);
  - el muro de arriba y sus rejas son **un solo objeto**. Con eso no alcanzó: el usuario volvió a ver aparecer las celdas en el segundo 21–22. **Las partes de un objeto también se ordenan por su ancla**, así que las rejas de los costados quedaban detrás del muro, que estaba anclado al centro. Ahora el muro va en un tramo por celda y cada reja va 2 u delante de su tramo.
- **Cómo revisar:** el validador (`reporte.mjs`) ahora marca `[salto3d]` y `[capas3d]` en las escenas 3D. Compara objetos enteros, no las partes de un mismo objeto, así que ese caso no lo ve: hay que **mirarlo en cuadros seguidos**. Cuenta las rejas, las ventanas o las celdas en el primer cuadro y en el último de cada movimiento: tiene que haber las mismas. Además, mirar dos o tres cuadros seguidos (cada 150–250 ms) en cada movimiento de cámara y preguntarse si falta o sobra algo de un cuadro al siguiente.

### 38. Una persona acostada se nota debajo de la manta

Una cama con alguien durmiendo (o con un muñeco que lo simula) muestra el bulto del cuerpo: hombros, cadera, rodillas y pies, y el borde de la sábana doblado bajo la cabeza. Unas cajas bajas encima del colchón se leen como una cama plana.

- **Dónde pasó:** "La fuga de Alcatraz", 2026-12-17, escena 1: "la cama está plana y debería una sábana mostrar que ahí alguien está durmiendo".
- **Cómo se arregló:** `mantaCuerpo()` en `alcatraz/mundo.mjs` es un perfil del cuerpo extruido a lo ancho de la cama, con `rot_y: 90`, más la franja de sábana.
- **Cómo revisar:** mirar la cama desde la cámara del plano. Tiene que verse la silueta de alguien acostado, no una superficie plana.

### 39. El pulgar va hacia adentro, y las manos sueltas salen antes de abrir el plano

En una mano vista de frente, el pulgar apunta hacia el centro del cuerpo o hacia lo que la mano agarra; la mano izquierda es el espejo de la derecha. Las manos que entran en un primer plano (sin brazo ni cuerpo) tienen que salir del cuadro antes de que la cámara se aleje: si no, quedan flotando separadas de todo.

- **Dónde pasó:** "La fuga de Alcatraz", 2026-12-17, escena 5:
  - segundo 40: el pulgar de la mano izquierda apuntaba para afuera;
  - segundo 48: al alejarse la cámara, las manos quedaban "muy separadas" y aparecía un remo.
- **Cómo se arregló:**
  - en `mano()` de `alcatraz/escenas.mjs`, el pulgar se espeja con el lado de la manga;
  - las manos bajan y se desvanecen antes del alejamiento;
  - el remo salió del taller (`taller({conRemo})`).
- **Cómo revisar:** en cada primer plano de manos, comparar las dos y contar dedos. En cada alejamiento, ver qué queda en el cuadro y si cada cosa tiene sentido ahí.

### 40. Quien duerme apoya la cabeza en la almohada, sin torcer el cuello

Una cabeza acostada va boca arriba (la cara al techo y la coronilla en la almohada) o de costado, con el cuerpo de costado también. Nunca va de frente a la cámara, girada hacia la reja: así parece alguien con el cuello torcido.

- **Dónde pasó:** Alcatraz, 2026-12-18, escena 9 (1:21). La cabeza falsa era un cartón vertical girado 90° que miraba a la reja.
- **Cómo se arregló:** en `celda()` de `alcatraz/mundo.mjs` la cabeza se acuesta con `rot_x: 70` y `rot: 180` (con `rot_x` negativo el cartón queda de espaldas y no se ve).
- **Cómo revisar:** hacer una toma de cerca de la cama y comprobar que la coronilla queda del lado de la almohada y la barbilla del lado de la manta.

### 41. Lo importante no queda detrás de un barrote grueso mientras la cámara se mueve

Si la cámara mira a través de una reja o un marco, nada importante (una cara, una mano, un objeto clave) puede quedar tapado por un poste grueso. Tampoco por un instante del movimiento. Un travelling paralelo a una fila de celdas iguales siempre termina pasando el poste por delante de cada cara, una por una.

- **Dónde pasó:** Alcatraz, 2026-12-18, escena 9 (1:21). En el travelling por las celdas, el poste doble del centro de la reja tapaba la cara de cada uno de los tres presos.
- **Cómo se arregló:** se cambió por una cámara quieta que gira. Su posición se calcula para que la línea a cada almohada pase entre los postes: con la cámara en x = CX(1) + 52 y z = −100, cada línea cruza la reja a 22–82 u del centro de su celda, y los postes están a 0 y ±102.
- **Cómo revisar:** renderizar cuadros cada 600–900 ms durante todo el movimiento y comprobar que cada cara se ve entera en todos. Si cruza un barrote, que sea uno fino.

### 42. Un niño en los hombros: sus piernas van detrás de la cabeza del padre y delante de su tronco

Cuando alguien lleva a otro sobre los hombros, el orden de las capas de adelante hacia atrás es este:
1. las manos del que carga, que sujetan las piernas;
2. su cabeza;
3. las piernas del que va arriba, que cuelgan a los dos lados del cuello sobre el pecho;
4. el tronco del que carga.

El torso del de arriba queda detrás de todo. Las piernas tienen que abrirse hacia los hombros para que se vean a los costados de la cabeza, pero sin exagerar: si es un niño, las piernas son cortas y van algo juntas.

Los brazos del que carga suben a sujetar las piernas: del hombro bajan al codo, que queda **por debajo de sus propias manos**, y vuelven a subir a las manos. Los brazos van un tono más oscuro que la ropa para que se lean sobre el pecho.

- **Dónde pasó:** "El traje nuevo del emperador", 2026-12-18, galería, segundo 0:33. Las piernas del niño estaban delante de la cabeza del padre, y la tapaban.
- **Cómo se arregló:** `ninoEnHombros()` en `rey/personajes.mjs` dibuja en este orden:
  1. el padre sin cabeza ni manos;
  2. el torso del niño;
  3. las piernas abiertas;
  4. la cabeza y las manos del padre.
- **Cómo revisar:** usar `--zona objeto:<nombre>` sobre la figura. Se tiene que ver la cabeza del padre entera, entre las dos piernas, y las manos sobre las piernas.

### 43. Al inclinarse, todo el torso gira junto: brazos, capa y cabeza; las piernas y la falda no

Cuando una figura se inclina (una reverencia, asentir, agacharse), gira **todo lo que va de la cadera para arriba**: el torso, la cabeza, los dos brazos, la capa y lo que lleve en las manos. Lo que va de la cadera para abajo queda firme: las piernas y, si es un vestido, la falda.

Si los brazos o la capa quedan fuera del grupo que gira, el torso se dobla y ellos se quedan colgando en el aire donde estaban. Si la falda está dentro, gira entera desde la cadera.

- **Dónde pasó:** "El traje nuevo del emperador", 2026-12-20:
  - en el segundo 0:26 (escena 3), los tejedores hacían la reverencia y los brazos y la capa se quedaban derechos;
  - en el 1:17 (escena 7), a la dama que asiente detrás del emperador le pasaba lo mismo.
- **Cómo se arregló:** en `perfil()` de `rey/personajes.mjs`, la capa y los brazos van en grupos (`_supa` y `_supb`) con el mismo pivote y las mismas claves de rotación que el torso (`_sup`). El vestido se partió en falda (fija) y corpiño (en el torso). La túnica larga de hombre (kurta, `falda` > 0,2) también: de la cadera para abajo es una pieza fija (`_fd`) y el torso termina en la cadera ("Un grano en la primera casilla", 2026-12-22, la reverencia de Sessa; lo encontró el revisor).
- **Cómo revisar:** renderizar el momento de máxima inclinación. Los hombros tienen que seguir unidos a los brazos, la capa tiene que colgar de la espalda y la falda tiene que quedar en el piso.

### 44. Un primer plano de un objeto tiene variedad; una mano que agarra es un puño entero

Un panel o una mesa en primer plano no se llena con la misma pieza repetida en filas: se mezclan cosas de distinto tamaño y tipo, y lo importante queda perdido entre ellas, sin destacar por el tamaño. Una mano que agarra algo es un solo puño: dedos de distinto ancho (el meñique más angosto) que se curvan hacia atrás, el dorso que los une y la muñeca unida a la manga. No son bandas sueltas iguales. **Del lado que se ve, solo hay cuatro dedos:** el pulgar queda del otro lado de lo que se agarra y no se ve (corrección del usuario, 2026-12-21).

- **Dónde pasó:** "El tornillo", 2026-12-21, gancho (fase 2). El panel tenía solo tornillos iguales en filas ("exagerado"), y la mano del destornillador era una pila de dedos planos, con la palma y la manga sueltas ("se ve raro").
- **Cómo se arregló:** en `tornillo/gancho.mjs` (`planoA`), el panel lleva un manómetro, un tubo con brida, tuercas grandes y chicas, un volante de válvula, una palanca y una placa, con tornillos de ranura entre todo; el tornillo bueno tiene el mismo tamaño que los demás. La mano es un puño con cuatro dedos curvos, el dorso, la muñeca y el puño de la manga; el pulgar se quitó porque iba por detrás del mango.
- **Cómo revisar:** renderizar el primer plano a tamaño completo. No tiene que haber una grilla de piezas iguales, y la mano tiene que leerse como una sola mano que sale de la manga, con cuatro dedos a la vista y sin pulgar.

### 45. Una cabeza que pasa por una reja va con el tronco inclinado hacia adelante, sin cuello suelto

Si la cabeza queda del otro lado de una reja (otro objeto, a otra profundidad), el tronco se inclina hacia ella. Visto de frente, el tronco se ve más corto, los hombros suben hasta la barbilla y la cabeza tapa el cuello. No se agrega una pieza de cuello: queda como un segundo cuello.

- **Dónde pasó:** "¿Cómo llegué aquí?", 2026-12-22, galería 3D del parque (0:04). Primero la cabeza se veía separada del cuerpo. Después, con un cilindro de cuello, "parece que tiene 2 cuellos".
- **Cómo se arregló:** `ninoFrente` en `herramientas/ejemplos/comollegue/mundo.mjs`, con `cabezaAparte`, mete el tronco en un grupo escalado desde la cintura (`INCLINA`: 0,8 de alto y 1,05 de ancho). También quita el cuello del cuerpo y baja la cabeza hasta los hombros.
- **Cómo revisar:** en el primer plano, la barbilla tiene que apoyar sobre el cuello de la remera, sin piel suelta entre la cabeza y los hombros, y el tronco tiene que verse acortado.

### 46. Un objeto en la mano guarda su ángulo y el puño va encima; el codo dobla hacia abajo

Al sostener algo (una botella que se vuelca), el brazo llega casi estirado y el codo dobla hacia abajo, como un brazo real; nunca queda por encima de la cabeza. El puño se dibuja encima del objeto, no tapado por él.

- **Dónde pasó:** "¿Cómo llegué aquí?", 2026-12-22, galería 3D del parque: la mujer del aceite tenía el codo levantado sobre la cabeza, y la botella le tapaba la mano.
- **Cómo se arregló:** en `mundo.mjs`, `deCostado` acepta `dobla1` y `dobla2` (hacia dónde dobla cada codo). `enPuno` contrarrota el objeto para que guarde su ángulo en el mundo y dibuja el puño encima.
- **Cómo revisar:** mirar el brazo en varios cuadros. El codo tiene que quedar por debajo de la línea hombro-mano, y el puño tiene que verse cerrado sobre el objeto.

### 47. La utilería exagerada para el humor es moderada: 1,5 a 2 veces la real

Un objeto agrandado "para que se note" no pasa de medio brazo. Un destornillador grande mide unos 28 a 35 cm, no tanto como el que lo lleva desde la mano hasta la cabeza.

- **Dónde pasó:** "¿Cómo llegué aquí?", 2026-12-22, galería 3D del desfile (0:43): los destornilladores de los compañeros eran enormes.
- **Cómo se arregló:** `destornillador` en `mundo.mjs` tiene `escala: 0.36` (unos 28 cm).
- **Cómo revisar:** en el cuadro renderizado, comparar el objeto con el antebrazo y la cabeza del personaje.

### 48. Un objeto que explica la historia se arma como el real, y el giro que lo resuelve se muestra a la altura de los ojos

Antes de dibujar un objeto del que depende el chiste o la solución, entender cómo está armado de verdad: qué piezas tiene, cómo se unen y qué lado se ve. Si una tela tiene dibujo de un solo lado, la otra cara es lisa (no un dibujo espejado "que se transparenta"). Cuando la solución es un giro, mostrarlo con el objeto entero y la cámara a tres cuartos, a la altura del objeto: que se vea qué pasa de delante a detrás. Un diagrama aparte explica menos que ver el objeto girar.

- **Dónde pasó:** "¿Cómo llegué aquí?", 2026-12-22, estandarte del desfile (escenas 7b a 10): la tela tenía escudo por los dos lados y la tela tapaba el palo; después agregué un diagrama visto desde arriba. El usuario explicó que la tela cuelga de la varilla con aros como una cortina, la varilla se atornilla al palo y el escudo está de un solo lado; lo más claro es ver el palo pasar de delante a detrás.
- **Cómo se arregló:** en `estandarte` (`mundo.mjs`) la cara de atrás es lisa con la costura, hay aros en la varilla y la tela cuelga 8 cm delante del palo. La escena 10 encuadra el estandarte a tres cuartos (`E10`, `M10`) y el giro dura 2,7 s. Se quitó el diagrama.
- **Cómo revisar:** renderizar el objeto antes, durante y después del giro desde la cámara de la escena y comprobar qué pieza tapa a cuál; preguntarle al usuario cómo era el objeto si la historia es suya.

### 49. Un vehículo grande se presenta entero antes del primer plano, y el detalle conserva una parte que lo identifique

Un trozo de avión (un ala que cruza el cuadro, un motor cortado) no se entiende solo: no se sabe de qué lado está ni si es un ala. Primero va un plano general con el vehículo entero y reconocible (nariz, ventanas, cola, ruedas en el piso). El primer plano usa el mismo dibujo ampliado y deja a la vista algo que lo identifique, como el fuselaje con sus ventanas o el tren. Nada queda suelto: cada pieza toca el avión o el piso.

- **Dónde pasó:** "Sin una gota" (Vuelo 143), 2026-12-23, galería de la fase 3, plano de Montreal (0:00). Había un ala gigante sin fuselaje, un motor cortado, carenas y un pilono sin apoyo, y la torre de control asomaba detrás del ala. El usuario no entendió de qué lado estaba el avión, si era un ala, y vio cosas flotando.
- **Cómo se arregló:** `avionTierra` (`vuelo143/lugares.mjs`) usa el perfil del 767 de `mundo.mjs` y le agrega el tren de nariz, el tren principal y la sombra en el piso. Montreal quedó en dos planos con el mismo dibujo: lejos (el avión entero, el camión conectado al ala, la terminal) y cerca (×4,5: arriba el fuselaje con las ventanas, el ala, el tren y el técnico con la varilla).
- **Cómo revisar:** mirar cada plano a tamaño de celular sin el título y preguntarse qué es y hacia dónde mira. Buscar piezas que no toquen nada.

### 50. Un contorno curvo no tiene picos: junto a un tramo largo van puntos intermedios

Una curva suavizada por puntos se pasa de largo cuando a un tramo corto le sigue uno muy largo: aparece un pico o una lámina fina que sale del contorno.

- **Dónde pasó:** "Sin una gota" (Vuelo 143), 2026-12-23. La nariz del 767 tenía un pico arriba, en todas las escenas. Al pasar del parabrisas al lomo, la curva iba de `[-232, -32]` a `[210, -32]` de un salto.
- **Cómo se arregló:** `perfil` (`vuelo143/mundo.mjs`): la nariz tiene más puntos y el lomo lleva puntos intermedios (`-200`, `-120`).
- **Cómo revisar:** renderizar la pieza de cerca (escala 4 o más) y recorrer el borde buscando picos o láminas.

### 51. Un brazo tiene grosor parejo, con la manga, la piel y una mano de su tamaño

Un trazo que se afina en las dos puntas (`tinta`) parece un tentáculo, no un brazo. El brazo se arma con `cinta`, de ancho casi constante: la manga hasta el codo y después el antebrazo de piel. La mano es del ancho de la muñeca y el dedo que señala es corto. Un brazo levantado no pasa mucho más arriba de la cabeza.

- **Dónde pasó:** "Sin una gota", 2026-12-23, escena 4 (1:12): el brazo del copiloto que señala.
- **Cómo se arregló:** `brazo` en `vuelo143/escenas1a4.mjs` arma la manga y el antebrazo con `cinta`, más el puño, el pulgar y el índice.
- **Cómo revisar:** renderizar el gesto de cerca y comparar el ancho del brazo con el cuello y la mano con la cabeza.

### 52. Si el guion dice que algo anda, en pantalla avanza

Unos chicos en bicicleta pedalean y avanzan; un auto en marcha se desplaza. Mover solo las piernas o las ruedas en el lugar se ve como si estuvieran quietos. Al hacerlos avanzar, revisar el último cuadro: no pueden terminar encima de otra cosa.

- **Dónde pasó:** "Sin una gota", 2026-12-23, escena 5 (1:31): los chicos pedaleaban sin moverse de su lugar.
- **Cómo se arregló:** `gimliCostado(..., {apartan: 200})`: los chicos parten 200 px antes y terminan en su lugar de siempre, sin chocar con el auto azul.
- **Cómo revisar:** renderizar el principio y el final del plano y mirar que la posición cambie y que no se pise con nada.

### 53. Acercar o alejar un objeto es un movimiento continuo: escala pareja, curva suave y sin cortes

Cuando algo se acerca o se aleja (el avión que llega, el que se va), el ancho y el alto crecen juntos (`escala_x` = `escala_y`) con una curva suave, en un solo plano. No se achata un eje para simular un giro: se ve como un estirón. No se corta a otro plano donde el objeto aparece con otro tamaño o en otro lugar.

- **Dónde pasó:** "Sin una gota", 2026-12-23. En la escena 6 (1:35), el avión crecía en alto y después en ancho, a saltos: tres planos con escalas distintas y el ancho achatado por el ladeo. En la escena 8 (2:20), el avión que se aleja cambiaba de tamaño y de lugar en el corte.
- **Cómo se arregló:** la escena 6 es un solo plano de 17 s: la escala sube con una curva que acelera, el ladeo entra y sale con `sv` y el ancho no se achata. En la escena 8, los dos planos finales son uno solo de 13,5 s: el avión deriva y se aleja hacia el sol achicándose con una curva suave. Las nubes tienen bolas de sobra (`antes`) para que la capa no se acabe.
- **Cómo revisar:** renderizar 6 a 8 cuadros a lo largo del plano y comparar el tamaño y la posición: tienen que cambiar de a poco, sin saltos y sin que cambien las proporciones.

### 54. Una pieza plegada o guardada va detrás del cuerpo que la guarda

El tren de aterrizaje plegado, una pata recogida o un brazo detrás de la espalda se dibujan antes que el cuerpo (capa de atrás). Si van delante, la pieza parece pegada encima.

- **Dónde pasó:** "Sin una gota", 2026-12-23, escena 7 (1:54): el tren de nariz plegado se veía encima del fuselaje.
- **Cómo se arregló:** `avionGimli` (`vuelo143/lugares.mjs`) pone el tren de nariz antes que el perfil. Bajado se ve bajo la panza; plegado se esconde y solo asoma la rueda.
- **Cómo revisar:** renderizar la pieza desplegada y plegada, y mirar qué tapa a qué.

### 56. Un símbolo visual va solo en las escenas donde el usuario lo quiere

Un símbolo que inventamos para la historia, como el hilo rojo, no se estira a todas las escenas. Va donde el usuario lo pide, y el resto se cuenta con acciones de los personajes.

- **Dónde pasó:** Sin remitente, 2026-12-24. El hilo rojo aparecía en las escenas 1 a 5, y el usuario lo quiere solo en la 1 y la 2.
- **Cómo revisar:** antes de dibujar, anotar en el plan en qué escenas va cada símbolo y comprobarlo en los cuadros.

### 57. Los personajes son expresivos: la cara cuenta lo que sienten

Cejas, ojos y boca cambian con la emoción: sonrisa grande, tristeza, sorpresa, ilusión. Una cara quieta y neutra en todas las escenas no sirve. Para las fábulas y reflexiones el usuario prefiere el diseño de personajes de "El tornillo" (`perfil()` de `rey/personajes.mjs`), antes que `comun/persona_luz.mjs`.

- **Dónde pasó:** Sin remitente, 2026-12-24, escenas 1 a 7 con `persona_luz`. Al usuario no le gustó el diseño y lo encontró poco expresivo.
- **Cómo revisar:** en cada escena, nombrar la emoción de cada personaje y mirar de cerca que la cara la muestre.

### 58. Una metáfora visual se entiende sin explicarla

Si para entender un objeto simbólico hace falta que la voz lo explique, no sirve. Hay que preferir una acción concreta de personas (alguien que extiende la mano esperando algo) antes que un objeto abstracto.

- **Dónde pasó:** Sin remitente, 2026-12-24, escena 4. La balanza con la caja y el espejo unidos por el hilo no se entendía.
- **Cómo revisar:** mirar la escena sin sonido y preguntarse si se entiende qué pasa.

### 59. En una rueda con rayos, los huecos entre rayos son transparentes

Entre los rayos se ve lo que hay detrás. No se rellena el interior de la rueda con un disco del color del fondo: la llanta es un aro, sin centro relleno.

- **Dónde pasó:** Sin remitente, 2026-12-24, la bicicleta del niño (escena 6). `bicicleta()` en `remitente/mundo.mjs` tapaba el interior con un disco oscuro.
- **Cómo revisar:** poner la rueda delante de algo claro (pasto, camino) y mirar que se vea entre los rayos.

### 60. Quien observa está de frente, con la cara a la vista, mirando la acción

Cuando el sentido de un plano es la reacción de alguien que mira (alegría, paz), esa persona va de frente o de tres cuartos, de modo que se le vea la cara entera, y con la mirada hacia lo que mira. No va de perfil.

- **Dónde pasó:** Sin remitente, 2026-12-24, escena 6. Quien mira al niño estaba de perfil y no se le veía la emoción.
- **Cómo revisar:** en el cuadro de la reacción, que se vean los dos ojos y la boca.

### 61. Una escena alegre de niños va de día y con gente alrededor

Un niño jugando o estrenando algo va en un lugar amigable: de día, con sol, otras familias, niños y movimiento. No va en una plaza de noche y vacía.

- **Dónde pasó:** Sin remitente, 2026-12-24, escena 6. El niño en bicicleta iba en una plaza nocturna y solitaria.
- **Cómo revisar:** que el lugar y la luz acompañen la emoción de la escena, no solo la paleta de la historia.

### 62. Las piernas van detrás del tronco y de la falda o el vestido

De perfil, las dos piernas se dibujan antes que el torso. La de adelante no tapa el borde de la remera, de la camisa ni del vestido: la tela cae por encima de la pierna.

- **Dónde pasó:** Sin remitente, 2026-12-24, con el reparto actual. `perfil()` (`rey/personajes.mjs`) pone la pierna de adelante después del torso, y la pierna de la madre tapaba el vestido amarillo.
- **Cómo se arregló:** `piernasAtras` en `remitente/papel.mjs` mueve la pierna de adelante justo detrás de la otra, antes del faldón y del torso.
- **Cómo revisar:** de cerca, mirar el borde de abajo de la ropa: tiene que quedar encima de las dos piernas.

### 63. Un objeto se pasa mano a mano, con los codos doblados

Para dar o recibir algo, las personas están cerca (a un paso) y las manos de las dos se juntan sobre el objeto. El codo se dobla hacia abajo; no se estira el brazo entero como un palo. Quien sostiene algo lo tiene frente al pecho, con las dos manos.

- **Dónde pasó:** Sin remitente, 2026-12-24. Los regalos pasaban de una persona a otra con los brazos rectos y estirados, y el objeto no estaba en las manos.
- **Cómo se arregló:** en `remitente/papel.mjs`, el brazo con codo (`conCodo`) y la cinemática inversa (`alcanza`): `persP` recibe `alcanza_d` / `alcanza_i`, una función que da el punto donde va la mano. En `remitente/escenas.mjs`, `sostiene` (manos a los costados del objeto) y `pase` (el objeto va del pecho de uno al punto medio y al pecho del otro, y cada mano lo acompaña). Las personas se acercaron (unos 245 px entre ellas).
- **Cómo revisar:** en los cuadros del pase, la mano de cada persona toca el objeto, los codos están doblados y nadie estira el brazo entero.

### 64. Una cortina tiene que parecer tela

Una cortina no es un tubo con degradado. Lleva pliegues verticales (franjas claras y oscuras), se junta en un lazo, abre abajo con un ruedo ondulado y cuelga de argollas en el barral. Con brisa, se mueve solo la parte de abajo y muy poco.

- **Dónde pasó:** Sin remitente, escena 2 (0:10), 2026-12-24. Las cortinas eran un solo polígono con degradado y parecían tubos.
- **Cómo se arregló:** `cortinas()` en `remitente/mundo.mjs`: 5 pliegues por cortina, lazo rojo con borla, ruedo en onda, argollas, y la parte de abajo gira 1,4° desde el lazo.
- **Cómo revisar:** de cerca, ¿se ven pliegues que se juntan en el lazo y un ruedo con ondas? Si se ven rayas parejas (persiana), bajar el contraste.

### 65. Las manos en primer plano son manos de verdad

En un plano de cerca, una mano lleva manga con puño, muñeca, palma, dedos doblados y pulgar. Lo que sostiene se ve entre el pulgar y el índice. El brazo entra en diagonal desde un costado y del tamaño correcto: no un palo con una pelota. Hay que variar las personas (piel, mangas, un reloj, un niño, un billete). El fondo da el lugar y la hora: si la escena es de día, es de día.

- **Dónde pasó:** Sin remitente, escena 6, plano del frasco, 2026-12-24. Las manos eran un rectángulo con un círculo, sobre un fondo negro vacío.
- **Cómo se arregló:** `manoCerca()` y `fondoFrasco()` en `remitente/mundo.mjs`: la plaza de día desenfocada y una mesa con mantel. La etiqueta del frasco lleva una bicicleta. Cada moneda cae desde los dedos a la ranura.
- **Cómo revisar:** en un cuadro grande, ¿se reconoce una mano que aprieta una moneda? ¿El brazo es más ancho que un palo? ¿El fondo dice dónde y cuándo pasa?

### 67. Lo que cuelga o se une a otra pieza nace dentro de ella

El extremo de algo que cuelga o va unido a otra pieza tiene que quedar **dentro** de esa pieza, en todo momento: un farol del brazo del poste, una lámpara del techo, un letrero de su cadena, una rama del tronco o un cable de su enchufe. Si queda un hueco, la pieza se ve flotando. El usuario dice que este error se repite mucho.

- **Dónde pasó:** "Mejoras v2 (pruebas)", 2026-12-26, escena "Fase B — Bicicleta al atardecer". La cadena del farol empezaba unos 100 px por encima del brazo del poste: el farol quedaba suelto en el aire. Se había puesto con un `en` escrito a mano y no se calculó desde el brazo.
- **Cómo se arregló:** el soporte se define una sola vez en una constante (`BRAZO`) y el punto de unión (`GANCHO`) sale de ella. El `en` y el `ancla` del objeto se calculan para que su punto de unión, que también es su `pivote`, caiga en el gancho. Así, al mecerse, gira sobre ese punto y no se despega. La cadena entra unos px dentro del brazo. Ver `herramientas/ejemplos/mejoras_v2/fase_b/generar.mjs`.
- **Cómo revisar:**
  - con `--zona objeto:<nombre>`, en varios tiempos (también en los extremos de un balanceo o una animación), mirar cada unión: no debe verse cielo ni fondo entre las dos piezas;
  - nunca poner a mano la posición de algo que va unido: debe salir de la constante del soporte.

## Textos

### 10. El texto de un globo o cartel va centrado en él

Un texto "texto" sin `vertical` pone la **primera línea** centrada en su punto: si tiene dos líneas o más, queda corrido hacia abajo dentro del globo.

En globos, carteles y etiquetas hay que usar `vertical: "centro"` y poner `en` en el centro exacto del globo (sin la cola). Además, nada más tiene que tocar el globo, como un contador o un poste.

- **Dónde pasó:** Fosbury, 2026-12-16, en los globos de burla de las escenas 1, 6 y 8. En la 8, además, el contador tocaba el borde del globo.
  - **Cómo se arregló:** `textoGlobo` en `herramientas/ejemplos/fosbury/util.mjs` usa `vertical: "centro"`, y el contador de la escena 8 subió.
- **Cómo revisar:** renderizar el globo de cerca (`--zona objeto:<globo>`) y mirar que el margen de arriba y el de abajo sean iguales, y que el de los lados también.

### 32. Las etiquetas quedan adentro del cuadro y no pisan lo importante

Una etiqueta pegada a un dibujo (una medida, "45 m") tiene que entrar entera en el cuadro, dentro de la zona segura, y no encima de algo que hay que ver.

- **Dónde pasó:** "27 horas", 2026-12-17, las variaciones del cerro. La etiqueta "45 m" quedaba cortada en el borde derecho, y al moverla quedó encima de una sala de la cueva.
- **Cómo se arregló:** la etiqueta va a la izquierda de la regla, calculada desde la posición de la regla (`MB.xr - 48`) y no con un número fijo.
- **Cómo revisar:** con el zoom final de la cámara, mirar que ningún texto toque un borde y que no tape una pieza clave.

### 55. Nada cruza todo el cuadro para tapar un corte

No se usa una nube (u otra mancha) que pasa por encima de toda la escena para disimular el paso de un plano a otro. El usuario la ve como algo de otro escenario que se mete en la escena. Entre planos va un corte directo (o un fundido corto si hace falta).

- **Dónde pasó:** Vuelo 143, 2026-12-24, escena 3 (de costado al avión de frente, 0:37 del capítulo). El `barrido` de `comun/luz.mjs` pasaba como una columna borrosa rosada que no tapaba todo y se notaba.
- **Cómo se arregló:** se quitó el barrido de la escena 3; queda corte directo.
- **Cómo revisar:** renderizar 0,5 s antes y después de cada corte entre planos y mirar que no cruce nada grande por delante de todo.
