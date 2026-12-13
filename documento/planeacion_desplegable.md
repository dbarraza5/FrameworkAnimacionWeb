# "Desplegable": animación corta en 3D (dic-2026)

**Objetivo:** una animación corta, **original**, que muestre todo lo que hace el 3D proyectado ([`planeacion_3d.md`](planeacion_3d.md)).

**Forma de trabajar:** una fase a la vez. Al terminar cada fase, el usuario la revisa y recién entonces se pasa a la siguiente.

## Propuesta

**Un libro desplegable (pop-up) que cobra vida sobre un escritorio de noche.** Encaja con el 3D que tenemos:
- las páginas y las figuras de papel son **cartones** que se levantan y giran (`rot_x`, `rot_y`, frente y reverso);
- las casitas son **sólidos** con luz;
- la lámpara del escritorio es **la luz de la escena**, y su cambio da el paso del día a la noche;
- el papel proyecta **sombras** sobre el libro.

**Formato:** horizontal 16:9 y unos **35 segundos**, en una sola escena con cortes de cámara. Se puede hacer una versión vertical después.

**Sin narrador:** solo un globo corto, música y efectos (fase 4).

## Guion (fase 1)

| Tramo | Tiempo | Qué pasa | Qué muestra del 3D |
|---|---|---|---|
| 1. El escritorio | 0–5 s | Oscuro. Se enciende una lámpara: la luz sube y aparece un libro cerrado (una caja fina) sobre la mesa. La cámara se acerca despacio. | Luz con claves (intensidad y ambiente), sólidos, travelling en `z`, sombras sobre la mesa |
| 2. Se abre | 5–10 s | La tapa gira sobre el lomo y se abre. Dos páginas pasan volando, con un dibujo distinto en el frente y en el reverso. | `rot_y` con pivote en el lomo, `cara: "frente"` / `"atras"`, jerarquía (las páginas cuelgan del libro) |
| 3. Se despliega | 10–18 s | Del papel se levantan, uno tras otro, árboles y un cartel (de acostados a parados). Suben tres casitas de papel (sólidos) y un puente (extruido). La cámara gira alrededor del libro. | `rot_x` de 90 a 0, de a uno; sólidos que crecen; `extruir`; órbita con `mira`; sombras que aparecen |
| 4. Adentro del cuento | 18–28 s | La cámara baja y entra entre las casitas. Un avión de papel cruza entre ellas dejando una estela. Una vecina de papel lo ve pasar, se da vuelta (se ve su reverso) y dice "¡Otra vez ese avión!". La luz de la lámpara se vuelve anaranjada, como un atardecer. | Cámara a ras del suelo, paralaje, partículas a su profundidad, giro de un cartón, globo que sigue en 3D, luz con dirección animada |
| 5. Buenas noches | 28–35 s | Baja la luz; se encienden las ventanas de las casitas y aparecen luciérnagas. La cámara se aleja (zoom de lente con `fov`) y el libro se cierra solo. Se apaga la lámpara. | Zoom de lente (`fov`), mezcla `suma` para las ventanas, partículas, `rot_y` de la tapa al revés, apagado de la luz |

**Estilo:** papel recortado de colores cálidos sobre una mesa de madera, de noche. Dentro del libro, el papel claro y con bordes del mismo color, para que se lean las siluetas.

**Lecciones que se aplican:**
- todo lo del fondo apoyado en algo (la mesa, el libro);
- contraste de la vecina con el fondo;
- las acciones que pasan una vez no van en bucle;
- revisar con `render_memoria` en cada tramo y en cada corte.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | **Guion y propuesta** (este documento) | **aprobada** |
| 2 | **Prueba de estilo:** el libro abierto con dos figuras y una casita, en una hoja de cuadros, para elegir los colores | **aprobada: paleta cálida** |
| 3 | **Animación** de los 5 tramos en una escena (generador en `herramientas/ejemplos/tres_d/desplegable/`), revisada en memoria | **hecha, a revisar** |
| 4 | **Sonido:** música suave (~35 s) y efectos (lámpara, papel, avión). Costo aproximado en ElevenLabs: ~525 créditos de música y ~100 de efectos, a confirmar antes de generar | pendiente |
| 5 | **Guardar y exportar:** subir la escena a un proyecto (necesita una llave de autoría del usuario) y exportar el MP4 desde el editor | pendiente |

### Resultado de la fase 2 (2026-12-04)

**Hecho:**
- **`herramientas/ejemplos/tres_d/desplegable/mundo.mjs`:** las piezas, reutilizables en la fase 3, cada una con su paleta: pared, mesa, lámpara, libro abierto, árbol, cartel y casita (pentágono extruido con ventana y puerta de cartón).
- **`desplegable/estilo/generar.mjs`:** el libro abierto con una casita, dos árboles y un cartel, en dos paletas: **cálido** (madera, tapa roja, papel crema) y **azul** (noche fría, tapa azul, papel gris azulado). La cámara gira un poco, para ver volumen y sombras.
- **Ajustes:**
  - la cámara más cerca y alta;
  - la luz más de frente (la cara delantera de la casita quedaba oscura);
  - la mesa lisa (el damero parecía baldosa);
  - el brazo de la lámpara hacia la pantalla;
  - la lámpara sin sombra, porque es la luz.
- **Mejora del motor (general):** un objeto con `piso: true` se ordena por su punto más lejano, como el `suelo`. Así el libro queda detrás de las figuras paradas en sus páginas. Está en la guía.

**Recomendación:** la paleta **cálida**. Da la sensación de cuento antes de dormir, y su luz anaranjada combina con el atardecer del tramo 4. La azul puede quedar para el tramo 5 (noche), cuando baja la luz.

**Pendiente de decidir:** en la fase 3, el encuadre final de la lámpara, que en la prueba queda cortada arriba.

### Resultado de la fase 3 (2026-12-04)

**Hecho:**
- **`herramientas/ejemplos/tres_d/desplegable/generar.mjs`:** la escena "Desplegable", de 35 s, con los 5 tramos del guion:
  1. **El escritorio:** se enciende la lámpara (claves de la luz y el foco con `suma`) y la cámara se acerca al libro cerrado.
  2. **Se abre:** la mitad derecha gira sobre el lomo (rotación 2D, que es el giro sobre el eje z). Dos hojas sueltas pasan con un color distinto en cada cara (`caras: {arriba, abajo}` de una caja fina).
  3. **Se despliega:** 3 árboles, un cartel, 3 casitas, un puente en arco y la vecina se levantan de a uno, de acostados a parados (`rot_x` de 90 a 0), con sombras. La cámara orbita.
  4. **Adentro del cuento:** la cámara baja a la altura de las figuras. El avión de papel (extruido) cruza con su estela. La vecina, de espaldas (`cara: "atras"`), se da vuelta (`rot_y` de 180 a 360) y dice "¡Otra vez ese avión!". La luz pasa a atardecer (dirección baja).
  5. **Buenas noches:** baja la luz y se encienden las ventanas (`suma`) con luciérnagas. Las figuras se acuestan y desaparecen, el libro se cierra, la cámara se aleja con zoom de lente (`fov` de 45 a 62) y se apaga la lámpara.
- **La cámara mira a un objeto invisible, "objetivo",** que se mueve con claves: así se cambia a dónde apunta sin cortes. El reporte avisa que "objetivo" nunca entra en cuadro, y es a propósito.
- **Mejora del motor (general):** `luz: {cartones: true}`, para que la luz también oscurezca los cartones; sin eso, de noche los árboles y la vecina seguían brillantes. Hay una prueba nueva. Toda la suite pasa: 149 de 149. Regresión visual: 1124 de 1124 iguales.
- **Revisión:** hojas de cuadros en los 5 tramos y en los cortes, y el GIF completo. Se ajustó la altura y la distancia del avión, que pasaba por el borde del cuadro.

**No se probó:**
- el editor en el navegador;
- el MP4 (se hace en la fase 5);
- el sonido (fase 4).

**Límites a la vista:**
- la lámpara queda cortada arriba en los tramos 2 a 4, por el encuadre bajo;
- con el libro abierto, las casitas acostadas se ven como bloques rojos un instante antes de levantarse.

### Corrección del usuario (2026-12-04): "parpadeo y franjas raras de fondo"

**Causas:**
1. **El GIF de revisión** armaba una paleta de 256 colores distinta en cada cuadro. Los degradados y las caras sombreadas cambiaban de tono de un cuadro a otro, y eso daba franjas que parpadeaban. El dibujo del motor estaba limpio; el MP4 del editor no tiene ese problema.
2. **Un parpadeo real del motor:** las hojas sueltas, apoyadas a 1 px sobre la página, se ordenaban por el centro de cada cara. Como la página es más grande, al moverse la cámara el orden cambiaba y se veía un salto de color (por ejemplo, a los 19,5 s).

**Arreglos (generales):**
- **`herramientas/lib/gif.mjs`:** el GIF usa **una paleta para todo el video**, sacada de una muestra de cuadros repartidos. Lo usan `render.mjs` y `render_memoria.mjs`.
- **`ImprimirAnimacion.dibujarSolidos`:** dos caras paralelas que se tapan se ordenan por su altura sobre ese plano (la que está más afuera va adelante), no por la distancia de su centro.

**Lecciones:**
- Para revisar el movimiento, mirar el GIF sabiendo que tiene 256 colores. Ante franjas o parpadeos, comparar con un cuadro PNG en tamaño completo para separar lo que es de la compresión de lo que es del dibujo.
- Las cosas apoyadas sobre otras (hojas, calcomanías, ventanas) no deben depender del orden por centro.
