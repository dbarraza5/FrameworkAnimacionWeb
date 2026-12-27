# Lecciones para crear contenido animado (para IA)

Errores que ya se cometieron al crear historias con este editor y cómo evitarlos. Leerlo antes de empezar una historia nueva, junto con [`guia_armar_escenas.md`](guia_armar_escenas.md), que tiene el detalle técnico.

Cada lección dice **qué pasó**, **la regla** y, cuando hace falta, **cómo comprobarlo**.

---

## 1. Forma de trabajar con el usuario

- **Una fase a la vez.** Se escribe un plan en `documento/planeacion_<historia>.md` con fases (guion, estilo, escenas, audio, revisión y exportación). Al terminar cada fase hay que parar y esperar a que el usuario la revise. Un "ok, sigamos" aprueba seguir, no cambiar documentos del usuario.
- **Anotar cada corrección del usuario en la planeación**, con la causa y la lección general. Muchas correcciones se repiten de una historia a otra, como el contraste en estilos oscuros o los bucles que no cierran.
- **Respuestas cortas, en español.** Cuando haya que elegir, dar una recomendación, no una lista larga de opciones.
- **Preferir mecanismos generales.** Si algo falla, arreglarlo en el motor o en una función reutilizable (`tramo`, `hilos(padre)`, el mínimo común múltiplo de los bucles del compilador) y no con un parche para ese caso.
- **No decir "listo" sin haber mirado.** Renderizar los instantes clave con `render_memoria.mjs --hoja` y revisar la imagen. Avisar con claridad qué no se pudo probar, como el audio, que no se puede escuchar desde Node.
- **Al entregar, informar:** los ids subidos, cómo verlo (por ejemplo, "recarga con Ctrl+F5") y qué quedó sin probar.

- **Antes de decidir algo visual, mostrar variantes.** Primero como imágenes sueltas (rápido y sin tocar la base). Si el usuario lo pide, después en el editor, en un capítulo de prueba con una escena corta por opción. En "27 horas" la decisión se tomó en tres pasos:
  1. el gancho en 3D y en papel: ganó papel;
  2. siete filtros de arte: ganó acuarela;
  3. tres cortes del cerro: ganó el bloque de papel.

  Cada elección se anota en la planeación en el momento.
- **Antes de entregar una fase se puede lanzar el agente `revisor-animacion`** (`.claude/agents/`). Renderiza, corre el validador y compara contra `reglas_animacion.md`, sin tocar nada.

## 2. Historia y guion

- **Solo historias de dominio público, reales u originales.** No recrear juegos ni obras existentes.
- **TikTok vertical:** el gancho va en el segundo 0. El usuario prefiere ganchos fuertes, por ejemplo mencionar que hubo muertos ("algunos murieron") desde el principio.
- **Si un objeto o símbolo aparece en pantalla (los zapatos rojos), explicarlo en el guion.** Si no, el espectador pregunta qué significa. Investigar si es histórico y decir cuando el dato no se sabe ("Nadie sabe por qué rojos.").
- **Medir el largo del guion en caracteres antes de animar.** Damián (eleven_v4) lee unos **13 caracteres por segundo**, y entre frases hay pausas de 0,3 a 0,8 s. Para 60 a 75 s, el guion debe tener como máximo unos 800 caracteres. En Dahmer, 1.166 caracteres dieron 2:03 y hubo que recortar.
- **Los hechos clave (una muerte, un desenlace) se dicen o se muestran sin ambigüedad.** En Mike, el fundido a negro después de que se atragantó solo lo sugería, y el usuario no entendió si había muerto. Se agregó *"Esa noche, Mike murió."*
- **Un texto grande que resume la voz no pierde las palabras que le dan el sentido** ("solo", "también", "no", "más"). En "El tornillo" la voz decía *"¿Tú cobras solo lo que haces… o también lo que sabes?"*, pero en pantalla quedó *"¿COBRAS LO QUE HACES… O LO QUE SABES?"*, que parece elegir una cosa o la otra. Al usuario le sonó raro. Se puso igual a la voz.
- **Cifras inciertas con "~"** (~30, ~400) y nombres reales cuando existen (San Vito).

- **Persona real que murió, con familia viva:** se escriben reglas de respeto en el guion antes de animar y se revisan en cada fase. En "27 horas" fueron estas:
  - se dice su nombre, pero no se nombra a la esposa ni a la hija;
  - no se inventan frases;
  - es una figura simple, sin copiar su cara;
  - cabeza abajo se muestra solo en silueta oscura;
  - la placa lleva líneas, no un texto inventado;
  - no se copia la película sobre el caso.
- **Si el usuario dice que la secuencia va "muy rápida", faltan momentos de la historia.** Alargar las escenas no lo arregla: el público se aburre. En Alcatraz, con 1:58 de un máximo de 3:00, se agregaron pasos verificados en fuentes (el techo, el plan, la búsqueda y el cierre de la prisión). Se propone el guion nuevo y se espera su aprobación.

## 3. Estilo visual

- **Probar estilos en escenas cortas antes de decidir.** Al usuario le sirvió ver tres estilos lado a lado, y después pidió una variante ("papel recortado, pero siniestro").
- **En estilos oscuros, revisar el contraste de la ropa con el fondo.** Si la ropa se funde con el fondo y la cara es pálida, la cabeza parece flotar. Pasó dos veces en la misma escena, con dos personajes distintos. Revisar todos los personajes de cada fondo.
- **Las formas simples y claras pueden leerse como otra cosa.** Un camino recto y claro parecía un "triángulo" o un haz de luz. Dibujar los caminos serpenteantes, del color de la tierra y con detalles. Volvió a pasar en "27 horas" (2026-12-17): un sendero ancho y recto hacia la cueva parecía una carretera.
- **Todo lo que está en el fondo necesita algo que lo apoye.** Una catedral sin suelo "flota". Basta una franja simple de suelo.
- **Los detalles simbólicos deben insinuarse, no imponerse.** Los hilos de marioneta muy visibles distraían, así que se hicieron del mismo color y transparencia que la sombra. Un símbolo al principio y al final crea un eco que al usuario le gustó.
- **Cuidar la escala de los personajes frente a objetos grandes.** El gato de Sam ocupaba toda la proa del barco.
- **Los íconos culturales deben poder reconocerse.** El gorro de marinero tiene que ser pequeño, blanco y con franjas celestes; si no, parece un bote. Caras: bigotes simétricos, finos, cortos y que contrasten con el hocico; nariz centrada entre los ojos; nada de formas sueltas que parezcan otra cosa (un "triángulo rojo").
- **Manos que apuntan:** se dibuja el puño completo (los otros dedos doblados y el pulgar) y el índice hacia lo que se señala. Un dedo solo, saliendo de un puño liso, se leyó como el dedo del medio ("¿Qué es el dinero?").
- **Un primer plano necesita un fondo que se lea como fondo:** por ejemplo, luces desenfocadas. Un lugar ampliado hasta no reconocerse confunde.
- **El borde por defecto engrosa las partes finas.** Para líneas finas usar `borde: "rgba(0,0,0,0)"`.
- **Estilo por defecto desde el 2026-12-23: "vector con luz".** El usuario sentía gastado el papel recortado y eligió este estilo entre tres pruebas (vector con luz, siluetas a contraluz y gráficos animados: `ejemplos/estilos/`). Usa lo que el motor ya traía y casi no usábamos:
  - degradados en cada forma;
  - resplandor con `mezcla: "suma"`;
  - rayos de sol con `mezcla: "pantalla"`;
  - capas a distinta profundidad, que corren y crecen a distinto ritmo y llevan `desenfoque` lejos y cerca;
  - luz de borde a contraluz;
  - vineta;
  - una cámara que siempre se acerca un poco.

  Sin textura de papel. Piezas en `comun/luz.mjs` y personas en `comun/persona_luz.mjs`.

- **Los filtros de estilo del motor permiten probar arte sin redibujar.** Son estos: acuarela, cómic (semitono + contorno), grabado (líneas), tintas planas (paleta sin tramado + contorno), pixel art, duotono con tramado y película vieja (`pantalla`). Se aplican con `escena.estilo` sobre una escena ya hecha: `herramientas/ejemplos/nutty/prueba_arte.mjs` copia el gancho con siete estilos. Los valores de partida están en la cabecera de `src/Clases/EditorEvento/Estilo.js` y en `herramientas/ejemplos/arte/`.
- **En escenas oscuras, los filtros de pocos tonos se comen el dibujo.** Con grabado y tintas planas, las capas de roca se juntaban en un solo tono. Hubo que subir el `brillo` (~0,2) y el `contraste` (1,4–1,6). La acuarela, en cambio, apaga las luces chicas (regla 28).

- **"Como en otra historia" se refiere a la técnica, no a sus personajes.** En Sin remitente (2026-12-24), el usuario pidió "el diseño de la historia del tornillo". Reutilicé esos mismos personajes de época (vestidos largos, rodete, bigote, delantal) en una historia actual, y aclaró que quería el estilo de animación (papel recortado, caras expresivas). El reparto se diseña de nuevo para la época de cada historia.

## 4. Animación

- **En 3D, los personajes planos miran hacia donde están dibujados.** Lo que miran va de ese lado del cuadro, no al fondo. En la ballena 3D, el público dibujado de perfil a la derecha "miraba a la nada" con la ballena al centro del fondo.
- **En 3D, evitar las bolas para cosas que no son redondas.** Los trozos de carne como esferas se leían como bolas: pedazos irregulares extruidos, con dos colores y tumbos en 3D (`trozoSolido` en `ejemplos/tres_d/ballena/mundo.mjs`).
- **Los objetos de primer plano necesitan detalle.** Un auto de dos cajas "se ve muy simple": perfil propio, cromados, faros, ventanillas, tazas (`sedan`).
- **Ruedas en 3D:** un vehículo que avanza en `x` lleva las ruedas acostadas con `rot_x: 90` (eje a lo largo de `z`). Con `rotacion: 90` se ven de canto.
- **Si varios personajes hacen lo mismo, darles variación.** Un baile distinto para cada uno y desfasados. Una multitud idéntica se ve falsa.
- **Las caídas humanas son "de trapo", no "de maniquí".** Primero ceden las rodillas, después cae con gravedad, los brazos y la cabeza quedan flojos y atrasados, y al final hay un rebote amortiguado. Variar el tipo de caída: de espaldas, de bruces, como títere sobre una rodilla.
- **Los personajes tienen que estar dentro de los objetos, no encima.** Un marinero "sentado en el aire" sobre un bote estaba mal. Lo que se dibuja "dentro" va en una parte anterior a la que lo tapa.
- **Lo que se sostiene (una cuerda en la mano, un balde) se cuelga de un gancho vacío con `girar: false`**, para que siga al personaje y no gire con él.
- **Los barcos necesitan barandas**, o parecen submarinos.
- **El `en` de una parte hija es RELATIVO al `en` de su padre** (no al origen del asset). Un brillo del ojo, una panza o una mancha dentro de una forma con `en` van con coordenadas chicas (p. ej. `[2, -3]`). Con coordenadas absolutas quedan lejos o fuera de la forma (la panza de Bella salía sobre el lomo).
- **Una clave `x`/`y` en una parte que tiene `en` REEMPLAZA su posición, no se suma.** Si una forma ubicada con `en` tiene que moverse (respirar, saltar), anima un grupo y deja la forma adentro (en Tarra, el cuerpo aparecía en el suelo).
- **Las acciones que pasan una sola vez** (abrir, caer, golpear, señalar) **van con `false`**: `[t, "Abrir", false]`. Si no, al terminar vuelven a empezar (el refrigerador "se volvía a abrir").
- **Un lugar se reconoce por quién está dónde y por su ícono más fuerte** (el juez detrás del estrado y el acusado con mono naranja). Un fondo de paredes con un objeto suelto no se entiende.
- **Las acciones deben coincidir con la narración.** Si el narrador dice "cerró los ojos", el personaje los cierra.

## 5. Cámara, escenas y bucles visuales

- **Corte de cámara:** poner una clave en `t-1` con `"mantener"` y el salto en `t`. Si no, la cámara se desliza.
- **Separar los lugares de una misma escena más que el objeto móvil más ancho** (`LUGAR = 4000`). Si no, las olas o la gente de un lugar aparecen en otro.
- **Un bucle visual debe desplazar una forma periódica exactamente un período.** Si no cierra, parpadea al reiniciarse. Los assets duran el mínimo común múltiplo de sus bucles, y el compilador avisa si no cierra.
- **Dibujar las capas que se desplazan más anchas que la vista durante todo el recorrido.** Si no, se ve el borde, como la ola que "se acabó" en el segundo 21.
- **Entre objetos sueltos de una escena, lo que va encima de un velo (noche, lluvia) tiene que ir DESPUÉS en la lista.** En Tarra, una ventana encendida con `plano` mayor quedó oscurecida bajo el velo de la noche hasta que se movió más abajo en la lista.
- **Revisar con `render_memoria.mjs` en varios instantes**, sobre todo en los cortes, el inicio y el final de cada escena y donde el usuario marcó algo.
- **El GIF de revisión tiene 256 colores.** Si el usuario ve "parpadeo" o "franjas", comparar con un cuadro PNG en tamaño completo para separar la compresión del dibujo. Desde "Desplegable", el GIF usa una sola paleta para todo el video (`herramientas/lib/gif.mjs`). Antes, una paleta por cuadro hacía parpadear los degradados.
- **En 3D, lo que se apoya sobre otra cosa** (hojas sobre una página, ventanas sobre una pared) se ordena por su altura sobre el plano, no por el centro. Hacer que se toquen sin atravesarse: a 1 px alcanza.
- **Un grupo que camina no puede compartir la misma animación: parece un desfile.** Dar a cada persona su ritmo, desfase, camino y gesto, y que alguno se detenga, corra o se dé vuelta (en "Trece": `camina.des`, `camina.brazos` y `mira` de `dePie`).
- **Mirar a qué se parece una forma, además de lo que es.** Una boca de cueva con estalactitas parejas parecía una boca con dientes que se comía a los niños. En historias reales con víctimas, evitar esas metáforas.
- **Si el gancho adelanta un hecho, la historia tiene que volver a mostrarlo en su momento.** En "Trece", el rescate pasaba de las bombas a las cartas sin mostrar que los buzos ya habían llegado, y el usuario perdió el hilo.
- **El narrador habla desde el segundo 0** en videos cortos: unos segundos de ambiente sin voz hacen perder espectadores.

- **Para repetir un plano de otra escena, leerlo del JSON generado**, no copiar el código. En "27 horas", la escena 5 toma la lámina 1 del gancho filtrando sus objetos de `escena_gpapel.json`. `montar` le corre los tiempos y el lugar.

- **Ancho de los subtítulos en vertical (720 px):** con la letra sans, una línea mide unos 0,52 × tamaño por letra. A 40, una línea de más de 29 letras toca los bordes y se corta en TikTok o Shorts. Usar tamaño 36 (unas 32 letras), partir las líneas largas y calcular los rótulos con `min(36, 1120/largo)`. Pasó en Vuelo 143, fase 6: cinco subtítulos y la pregunta final llegaban de x 4 a x 716.

## 6. Audio

### ElevenLabs (créditos del usuario)
- **Nunca reintentar una generación a ciegas:** cada llamada cobra. Usar `generations_count: 1`.
- **Estimar antes de gastar en grande y confirmar** si el costo supera lo estimado. La música cuesta unos 15 créditos/s, los efectos unos 3,3/s y la voz unos 1.100 por 75 s.
- **La estimación (`estimate_only`) de los efectos puede ser hasta 3 veces el cobro real:** en Tarra estimó 180 créditos y cobró 60, unos 3,3 por segundo. Si la estimación supera lo que se dijo al usuario, avisarle de todos modos y después informar el cobro real (`credit_costs`).
- **Los efectos siempre con `duration_seconds` y `loop` explícitos.** Si no, salen demasiado cortos.
- **El modelo de música se desvía.** Un tema "medieval oscuro" con secciones detalladas terminó en rock con voces. Para música de fondo de terror conviene:
  1. música de biblioteca con licencia libre y conocida (Kevin MacLeod, CC BY: dar crédito en la publicación), o
  2. bucles del modelo de **efectos** (no mete voces ni batería), o
  3. si se usa el modelo de música, un prompt simple, sin secciones, e instrumental.
- **Antes de generar música, ofrecer música libre conocida.** En "El tornillo" el usuario prefirió un tema de Kevin MacLeod ("de esa que usan mucho en este tipo de videos") a gastar unos 1.900 créditos en el modelo de música. Mostrar varios temas en un HTML local para escucharlos (`<audio>` con la URL de incompetech, sin descargar) y bajar solo el elegido. Anotar el crédito CC BY en el plan.
- **Un tema más corto que el video se alarga uniendo dos tramos con un fundido de 3 s** (ffmpeg `acrossfade`), de modo que el final real del tema caiga al final del video. Evitar unirlo justo donde el tema ya está terminando (sus silencios finales).
- **Al cortar una toma larga de voz en frases, cortar en el silencio real, no por los tiempos de palabra con margen** ("El peor saltador", 2026-12-21). Con 0,15 s de margen después de la última palabra, el corte se llevaba el comienzo de la frase siguiente, y el usuario oyó "y y cambió", un "por" raro y "así" repetido. Además, los tiempos de palabra de ElevenLabs llegan unos 40 ms tarde. Buscar el punto más bajo de la forma de onda entre las dos palabras y comprobar el nivel en cada corte antes de subir.
  - **Volvió a pasar en "Sin remitente"** (2026-12-25, "o o esperando"): `remitente/voz.mjs` se copió de `tornillo/voz.mjs`, que todavía cortaba con márgenes (40 ms antes y 120 ms después). Copiar siempre una `voz.mjs` que corte en el silencio (`vuelo143`, `alcatraz`, `nutty` o ahora `remitente`). Hay dos reglas más: los trozos no se pisan, y si entre dos frases no hay silencio real (más de -45 dB, habla seguida), la segunda va pegada a la primera, igual que en la toma.
- **Mejor todavía: una toma por escena como un solo sonido, cortada solo donde una frase debe esperar a su imagen** ("La fuga de Alcatraz", 2026-12-21, `alcatraz/voz.mjs`). Los clips de la misma toma usan `recorte` seguidos; si quedan pegados (sin hueco), la unión no se oye aunque el corte caiga sobre sonido. Comparar la espera con la primera palabra de la frase, no con el corte.
- **Transcribir (speech-to-text) es caro: unos 5,6 créditos por segundo** (2:30 de voz costó 845). Siempre con `estimate_only` primero y avisando al usuario. Sirve para revisar que la voz armada no repite ni corta palabras, pero para un control rápido alcanza con medir el nivel en cada corte.
- **Medir el audio generado:** duración real (puede diferir de la pedida: 71 s en vez de 75), silencios (`ffmpeg silencedetect`) y nivel por tramos. Alinear con la animación usando esos datos, no el prompt.

### Mezcla en el editor

- **Medir la música descargada antes de fijar su volumen** ("Trece", 2026-12-21). "Lightless Dawn" viene grabada a −30 dB de media (pico 0,2), y con el volumen de siempre el fondo quedó 20 a 26 dB debajo de la voz. Subirle la ganancia al archivo (igual en todos los tramos) y dejar el volumen de la escena por debajo de 1.
- **TRAMPA: `bucle: true` con `recorte` repite el trozo hasta el final de la escena.** El recorte no corta el clip en el tiempo. Para que un sonido en bucle suene solo entre t0 y t1, poner copias seguidas sin bucle y la última recortada (función `tramo` en `ejemplos/baile/sonido.mjs`). Este error hizo que la multitud sonara durante la escena de las carretas.
- **La música no debe cortarse en todo el video.** Si un momento pide silencio dramático (los músicos paran), cortar el sonido de la escena (el tamboril), bajar la música con un fundido cruzado y seguir. Al usuario no le gustó que la música se detuviera.
- **Que la música termine con el final real del tema:** usar el último tramo de la pieza en la última escena, con un fundido cruzado desde el tramo anterior.
- **No tapar la música con la ambientación.** Un zumbido de ambientación más fuerte que una música mínima hace que "no se escuche nada". Dejar la ambientación baja (0,2–0,3) cuando hay música (0,6).
- **Después de crear sonidos nuevos, el editor abierto no los tiene.** Pedir que recargue con Ctrl+F5 antes de concluir que algo está mal.
- **Música de escena vs. banda sonora:** si en pantalla hay músicos tocando, su música (efecto en bucle) suena solo mientras se los ve.
- **Colocar el sonido con un script que lea los tiempos reales de la escena** (cortes de cámara, acciones, opacidades), después de `voces.mjs --reubicar`, que corre los tiempos. Nunca con tiempos fijos.

- **Música que no se oye por ser casi toda bajo** (Vuelo 143, 2026-12-23): la muestra de ElevenLabs Music ("deep pulsing synth bass") tenía -15 dB en total pero -27 dB sobre 150 Hz; con volumen 0,1 el usuario no la oía. Medir la energía sobre 150 Hz, no solo el total. Arreglo: paso alto (~140 Hz) y normalizar a -20 dB RMS antes de mezclar (`vuelo143/musica.mjs`). En el prompt, evitar pedir "deep bass" como protagonista.
- **Un sonido subido con otra llave no se puede reemplazar** (409 "no lo creo esta llave"): si cambia el audio, subirlo con un nombre nuevo (p. ej. "musica2_N") y apuntar las escenas a ese nombre. Revisar la salida de `subir-sonido` antes de subir las escenas.

## 7. Herramientas y entorno

- Usar `MSYS_NO_PATHCONV=1` con `docker exec` en Git Bash.
- **En Windows no hay Python:** usar `node` para transformar archivos.
- **No confiar en `| tail -1` para saber si algo falló.** El código de salida de una tubería es el del último comando, así que un error queda oculto. Buscar "ERROR" o "ACTUALIZADO" en la salida completa.
- **Llaves de autoría:** se crean por fase y se revocan al terminar (`backend/herramientas/llave_fase.js`; al terminar, `llave_fase.js revocar`). Nunca se muestran.
- **No mostrar claves ni el email del usuario, ni subir material privado a repositorios públicos** (adaptaciones de Asimov, Refugio, Ferro, P.U.L.S.E.).
- **Descargas de internet:** pedir permiso explícito, indicando el nombre, el origen y el tamaño. Revisar la licencia y anotar el crédito.
- **El MP4 que exporta el navegador puede no abrirse en Windows ni subirse a TikTok.** Si el navegador no tiene codificador AAC, el audio sale en Opus, y el H.264 de WebCodecs trae parámetros raros. Antes de publicar, recodificar con ffmpeg (en `chatterbox_container`): `ffmpeg -i in.mp4 -c:v libx264 -preset medium -crf 19 -profile:v high -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart out.mp4`.
- **Arreglado en el motor (2026-11-28):** `Mp4.js` ahora prefiere H.264 High (con el codificador de la tarjeta de video) antes que Baseline. Al terminar, el mensaje dice el formato ("H.264 High + AAC") y avisa si el audio salió en Opus, que pasa en navegadores sin AAC, como Opera. Si aparece ese aviso, exportar desde Chrome o Edge o convertir con ffmpeg.
- **La exportación MP4 (WebCodecs) solo funciona en localhost o https.** El botón muestra el motivo cuando no está disponible.
- **Exportar sin navegador** (2026-12-25, a pedido del usuario): `herramientas/exportar.sh`, todo dentro de Docker. Ya sale H.264 High + AAC, así que no hace falta recodificar.

- **Nombres de escena repetidos entre proyectos:** `render.mjs` y `reporte.mjs` con un nombre toman la primera que encuentran, que puede ser de otra historia ("0. Galería" existe en "Trece" y en "27 horas"). Para revisar desde la base, usar el **id**.
- **Cambiar una función compartida con otra historia** (por ejemplo `dePie` de `cueva/figuras.mjs`, que usa "27 horas"):
  - la opción nueva va apagada por defecto;
  - después se regenera la otra historia y se compara el JSON con el que da la versión anterior de la función (`cmp`);
  - al probar, no sobrescribir los JSON guardados del repo: el `galeria.json` de "Trece" ya estaba más viejo que su generador.
- **`borde(x0, x1, ...)` de `cueva/mundo.mjs` solo avanza de izquierda a derecha.** Con x0 > x1 devuelve un solo punto. Para el otro sentido: `borde(a, b, ...).reverse()`.
- **`capa(n, ...)` crea dos piezas, `n` y `n + "_s"`.** Si otra pieza del mismo objeto ya se llama `n`, los nombres chocan: usar otro nombre (`n + "_p"`).
- **Las piezas que dibujan los generadores quedan copiadas en cada escena** ("El peor saltador", 2026-12-21: la colchoneta estaba 8 veces en 5 escenas). El usuario no puede cambiarlas a mano en un solo lugar, y la pestaña de assets queda vacía. Si el usuario ajusta una pieza en el editor:
  - leer la escena con `descompilar --id` y compararla con el JSON generado, con los campos ordenados (el descompilador cambia el orden y agrega `"lineal"`, pero eso no es un cambio);
  - pasar solo lo que cambió a la función del generador, para que valga en todas las escenas y no se pierda al regenerar;
  - para historias nuevas, ofrecer de entrada las piezas que se repiten (utilería, lugares) como assets con instancias, así el usuario las cambia una sola vez en el editor.
- **Medir el rendimiento del editor con la ventana visible.** Chrome baja a 1 fps las pestañas o ventanas que no se ven, y las mediciones salen inválidas.
- **En 3D, los fondos grandes de un lugar no deben medir más que la distancia entre lugares** (regla 23). Las estaciones de "Cámara 4" están a 8000.
- **Una escena no puede pasar de 16 MB en la base** (límite de MongoDB). Al subir, falla con `offset is out of bounds` u `object to insert too large`. El documento guardado pesa unas **9 veces el JSON** del generador, así que conviene que el JSON quede por debajo de 1,5 MB. Pasa con multitudes animadas repetidas en varios planos ("El traje nuevo del emperador", escenas 9 a 11). Cómo bajarlo, sin que cambie lo que se ve:
  - quitar de cada plano lo que la cámara nunca muestra (`recorta` en `rey/escenas2.mjs`);
  - borrar las claves repetidas y dejar una de cada dos en las listas largas (`aligera`).

- **Antes de volver a subir escenas desde el generador, comprobar que el usuario no las cambió en el editor** ("La fuga de Alcatraz", 2026-12-21). `descompilar` da otro formato y `fecha_actualizacion` no es confiable. Lo que sirve: `autoria.mjs compilar` del JSON local y comparar con el documento de la base (`eventos`, exportado con mongosh) usando `diferencias()` de `herramientas/lib/comparar.mjs`. Vacío = no hay cambios del usuario que se pierdan.

## 8. Lista de control antes de entregar una fase

1. ¿Validé cada escena con `reporte.mjs` y no hay errores?
2. ¿Rendericé los instantes clave y miré las imágenes (contraste, escala, cosas que flotan, bordes de capas)?
3. ¿Cada sonido en bucle termina donde debe? ¿Hay música en todo el video?
4. ¿Anoté las correcciones en la planeación y, si son generales, en este documento o en la guía?
5. ¿Revoqué la llave?
6. ¿Le dije al usuario qué no probé y cómo verlo?
7. ¿Rendericé con el filtro de estilo final puesto (acuarela, tramado...)? Sin él, las luces y los colores engañan.
8. Si cambié una función compartida con otra historia, ¿comprobé que esa historia sale igual?
9. ¿Revisé con el id, y no con el nombre, las escenas de la base?
10. ¿Miré de cerca cada unión (lo que cuelga, se apoya o va enganchado) con `--zona objeto:<nombre>`, también en los extremos de un movimiento? Es un error que se repite mucho (regla 67).
11. ¿Repasé el inventario de la guía (sección 0.1) al armar cada lugar y cada escena, y anoté en el plan qué recursos usa? Lo que no se usa tiene que ser una decisión, no un olvido.
