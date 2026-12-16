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

## 2. Historia y guion

- **Solo historias de dominio público, reales u originales.** No recrear juegos ni obras existentes.
- **TikTok vertical:** el gancho va en el segundo 0. El usuario prefiere ganchos fuertes, por ejemplo mencionar que hubo muertos ("algunos murieron") desde el principio.
- **Si un objeto o símbolo aparece en pantalla (los zapatos rojos), explicarlo en el guion.** Si no, el espectador pregunta qué significa. Investigar si es histórico y decir cuando el dato no se sabe ("Nadie sabe por qué rojos.").
- **Medir el largo del guion en caracteres antes de animar.** Damián (eleven_v4) lee unos **13 caracteres por segundo**, y entre frases hay pausas de 0,3 a 0,8 s. Para 60 a 75 s, el guion debe tener como máximo unos 800 caracteres. En Dahmer, 1.166 caracteres dieron 2:03 y hubo que recortar.
- **Los hechos clave (una muerte, un desenlace) se dicen o se muestran sin ambigüedad.** En Mike, el fundido a negro después de que se atragantó solo lo sugería, y el usuario no entendió si había muerto. Se agregó *"Esa noche, Mike murió."*
- **Cifras inciertas con "~"** (~30, ~400) y nombres reales cuando existen (San Vito).

## 3. Estilo visual

- **Probar estilos en escenas cortas antes de decidir.** Al usuario le sirvió ver tres estilos lado a lado, y después pidió una variante ("papel recortado, pero siniestro").
- **En estilos oscuros, revisar el contraste de la ropa con el fondo.** Si la ropa se funde con el fondo y la cara es pálida, la cabeza parece flotar. Pasó dos veces en la misma escena, con dos personajes distintos. Revisar todos los personajes de cada fondo.
- **Las formas simples y claras pueden leerse como otra cosa.** Un camino recto y claro parecía un "triángulo" o un haz de luz. Dibujar los caminos serpenteantes, del color de la tierra y con detalles.
- **Todo lo que está en el fondo necesita algo que lo apoye.** Una catedral sin suelo "flota". Basta una franja simple de suelo.
- **Los detalles simbólicos deben insinuarse, no imponerse.** Los hilos de marioneta muy visibles distraían, así que se hicieron del mismo color y transparencia que la sombra. Un símbolo al principio y al final crea un eco que al usuario le gustó.
- **Cuidar la escala de los personajes frente a objetos grandes.** El gato de Sam ocupaba toda la proa del barco.
- **Los íconos culturales deben poder reconocerse.** El gorro de marinero tiene que ser pequeño, blanco y con franjas celestes; si no, parece un bote. Caras: bigotes simétricos, finos, cortos y que contrasten con el hocico; nariz centrada entre los ojos; nada de formas sueltas que parezcan otra cosa (un "triángulo rojo").
- **Manos que apuntan:** se dibuja el puño completo (los otros dedos doblados y el pulgar) y el índice hacia lo que se señala. Un dedo solo, saliendo de un puño liso, se leyó como el dedo del medio ("¿Qué es el dinero?").
- **Un primer plano necesita un fondo que se lea como fondo:** por ejemplo, luces desenfocadas. Un lugar ampliado hasta no reconocerse confunde.
- **El borde por defecto engrosa las partes finas.** Para líneas finas usar `borde: "rgba(0,0,0,0)"`.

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
- **Medir el audio generado:** duración real (puede diferir de la pedida: 71 s en vez de 75), silencios (`ffmpeg silencedetect`) y nivel por tramos. Alinear con la animación usando esos datos, no el prompt.

### Mezcla en el editor
- **TRAMPA: `bucle: true` con `recorte` repite el trozo hasta el final de la escena.** El recorte no corta el clip en el tiempo. Para que un sonido en bucle suene solo entre t0 y t1, poner copias seguidas sin bucle y la última recortada (función `tramo` en `ejemplos/baile/sonido.mjs`). Este error hizo que la multitud sonara durante la escena de las carretas.
- **La música no debe cortarse en todo el video.** Si un momento pide silencio dramático (los músicos paran), cortar el sonido de la escena (el tamboril), bajar la música con un fundido cruzado y seguir. Al usuario no le gustó que la música se detuviera.
- **Que la música termine con el final real del tema:** usar el último tramo de la pieza en la última escena, con un fundido cruzado desde el tramo anterior.
- **No tapar la música con la ambientación.** Un zumbido de ambientación más fuerte que una música mínima hace que "no se escuche nada". Dejar la ambientación baja (0,2–0,3) cuando hay música (0,6).
- **Después de crear sonidos nuevos, el editor abierto no los tiene.** Pedir que recargue con Ctrl+F5 antes de concluir que algo está mal.
- **Música de escena vs. banda sonora:** si en pantalla hay músicos tocando, su música (efecto en bucle) suena solo mientras se los ve.
- **Colocar el sonido con un script que lea los tiempos reales de la escena** (cortes de cámara, acciones, opacidades), después de `voces.mjs --reubicar`, que corre los tiempos. Nunca con tiempos fijos.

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

## 8. Lista de control antes de entregar una fase

1. ¿Validé cada escena con `reporte.mjs` y no hay errores?
2. ¿Rendericé los instantes clave y miré las imágenes (contraste, escala, cosas que flotan, bordes de capas)?
3. ¿Cada sonido en bucle termina donde debe? ¿Hay música en todo el video?
4. ¿Anoté las correcciones en la planeación y, si son generales, en este documento o en la guía?
5. ¿Revoqué la llave?
6. ¿Le dije al usuario qué no probé y cómo verlo?
