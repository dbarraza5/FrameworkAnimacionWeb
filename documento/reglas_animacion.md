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

## Textos

### 10. El texto de un globo o cartel va centrado en él

Un texto "texto" sin `vertical` pone la **primera línea** centrada en su punto: si tiene dos líneas o más, queda corrido hacia abajo dentro del globo.

En globos, carteles y etiquetas hay que usar `vertical: "centro"` y poner `en` en el centro exacto del globo (sin la cola). Además, nada más tiene que tocar el globo, como un contador o un poste.

- **Dónde pasó:** Fosbury, 2026-12-16, en los globos de burla de las escenas 1, 6 y 8. En la 8, además, el contador tocaba el borde del globo.
  - **Cómo se arregló:** `textoGlobo` en `herramientas/ejemplos/fosbury/util.mjs` usa `vertical: "centro"`, y el contador de la escena 8 subió.
- **Cómo revisar:** renderizar el globo de cerca (`--zona objeto:<globo>`) y mirar que el margen de arriba y el de abajo sean iguales, y que el de los lados también.
