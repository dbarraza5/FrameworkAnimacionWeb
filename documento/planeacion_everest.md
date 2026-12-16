# Planeación: el desastre del Everest de 1996

> Pedido el 2026-12-11. Historia real (10 y 11 de mayo de 1996), con guion propio: `guion_everest.md` (fase 1).

**Decisiones del usuario:**
- Formato y duración: vertical 9:16, de 2 a 3 min.
- Audio: narrador y personajes (ElevenLabs).
- Estilo: ilustrado frío y dramático. Azules y blancos; la nieve y el viento son protagonistas; las personas, con trajes de colores fuertes para distinguirlas.
- **Estilo elegido (2026-12-11): papel recortado frío, en 2D** (entre papel, acuarela, duotono y 3D). La historia se hace en 2D con `comun/estilos.mjs` "papel", sombra de papel en las capas y `escena.estilo.papel`. La prueba 3D y el sólido `terreno` quedan como prueba del motor.
- Enfoque: toda la tragedia. El ascenso, el retraso en la cumbre, la tormenta, Rob Hall y Doug Hansen, y Beck Weathers, que sobrevive.

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md).

Se trabaja **una fase a la vez** y el usuario revisa cada una antes de seguir. Cada fase va en su propio proyecto o capítulo de pruebas.

## Reglas de esta historia

- **No es una versión de la película "Everest" (2015).** El guion sale de los hechos reales, no de la película. No se usan su música, sus diálogos, sus planos ni el aspecto de sus actores.
- **Personas reales, algunas vivas** (Beck Weathers, Jon Krakauer, las familias). Se cuentan con respeto. No se inventan culpables y no se dicen cosas que no estén verificadas.
- **Las muertes se dicen sin ambigüedad**, pero la imagen no muestra cuerpos en detalle: siluetas que la nieve cubre, una linterna que se apaga, la radio en silencio.
- **Nombrar a quienes murieron:** Rob Hall, Andy Harris, Doug Hansen, Yasuko Namba y Scott Fischer. Mencionar también a los tres alpinistas de la policía india que murieron en la cara norte (en total fueron 8).
- **Frases reales (la radio de Rob Hall con su esposa, Jan Arnold):** se parafrasean o se citan cortas, como cita verificada. No se inventan diálogos que parezcan reales.
- **Cifras inciertas con "~"** y las fuentes anotadas en el guion (Krakauer, Boukreev y Weathers dieron versiones distintas en algunos puntos).

## Escenas (idea inicial; se cierra en la fase 1)

1. **Gancho:** la cumbre a 8.849 m, el reloj marca las 2 de la tarde. "Ese día, 8 personas no volvieron."
2. **Los equipos:** el campamento base. Rob Hall (Adventure Consultants) y Scott Fischer (Mountain Madness) guían a clientes que pagaron ~65.000 dólares.
3. **El ascenso nocturno:** la fila de linternas sube desde el Collado Sur; los atascos en el Escalón Hillary; las cuerdas que no estaban puestas.
4. **La hora límite:** la regla de bajar a las 2. Llegan tarde, muchos después de las 3; Doug Hansen, pasadas las 4.
5. **La tormenta:** las nubes suben desde abajo, la luz se va, viento y nieve. Grupos perdidos a cientos de metros de las carpas.
6. **Rescates:** Anatoli Boukreev sale solo varias veces y trae de vuelta a tres personas.
7. **Rob Hall:** se queda con Doug Hansen en la Cumbre Sur. Andy Harris sube a ayudarlos y desaparece. La última llamada por radio con su esposa embarazada.
8. **Beck Weathers:** lo dan por muerto dos veces, se despierta y llega solo al campamento. Luego lo rescata un helicóptero a una altura récord.
9. **Cierre:** los nombres, la montaña en calma. Pregunta al público.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado en la web, con gancho en el segundo 0 y largo medido. Tabla de datos con sus fuentes | **aprobada** |
| 2 | **Prueba de estilo 3D y mejora del motor "terreno"** (ver la sección 3D), más **3 estilos en 2D** | **aprobada** (elegido: papel recortado frío, 2D) |
| 3 | Mundo y personajes **en papel recortado 2D**: alpinistas con traje de pluma, máscara, linterna frontal y mochila, uno por color (Hall, Fischer, Hansen, Weathers, Harris, Namba y Boukreev), con acciones (caminar en la nieve, subir con cuerda, acurrucarse, caer, levantarse, radio). Sherpas y el operador de radio. Lugares: campamento base, Collado Sur con carpas, ladera con la fila, cumbre con banderas, Cumbre Sur. Objetos: reloj, radio, tanques y helicóptero | **aprobada** |
| 4 | Escenas 1 a 4 (gancho, equipos, ascenso, hora límite), revisadas en memoria | **aprobada** (con los detalles del 2026-12-13) |
| 5 | Escenas 5 a 9 (tormenta, rescates, Rob Hall, Beck Weathers, cierre) | **hecha, a revisar** |
| 6 | Audio: voces (con la estimación de créditos antes de generar), música sobria que suene en todo el video, efectos (viento, ventisca, crampones en el hielo, radio, respiración con oxígeno, helicóptero) y la boca con la voz | pendiente |
| 7 | Guardar y exportar: subir a un proyecto (necesita una llave de autoría) y "Ver y exportar" a 1080×1920 | pendiente |

**Herramientas que se usan:** el 3D proyectado ([`planeacion_3d.md`](planeacion_3d.md)): sólidos con luz, cartones, sombras, `mira`, `pantalla: true` para los rótulos. También `pasos` (IA-5), enganches para linternas y piolets (IA-4), el validador (IA-2) y las notas del editor (IA-6). Partículas de nieve y viento, con poco `suave`.

## En 3D (pedido del usuario, 2026-12-11)

El usuario pidió que esta historia sea **una de las pruebas del 3D**, como "La ballena explosiva (3D)" ([`planeacion_ballena_3d.md`](planeacion_ballena_3d.md)). Es la primera historia que nace en 3D, sin una versión 2D previa. Se trabaja en la rama `feature/animacion-3d`.

**Mezcla de técnicas (como en la ballena):**
- **Sólidos con luz y sombras:** la montaña, las cornisas, las carpas, los tanques, el helicóptero.
- **Cartones** (planos, con sus acciones 2D): los alpinistas, los sherpas y las banderas de oración.
- **En pantalla** (`pantalla: true`): los rótulos (altura, hora, nombres), el reloj y la franja del narrador.

**Lo que suma el 3D a cada escena:**

| Escena | Qué aporta el 3D |
|---|---|
| 1. La regla | La cámara vuela alrededor de la cresta de la cumbre mientras la fila sigue subiendo (órbita con `mira`) |
| 2. Los equipos | Travelling entre las carpas del campamento base, con la montaña al fondo (paralaje real) |
| 3. El ascenso | Plano desde arriba de la fila de linternas en la ladera de noche; la cámara baja hasta el tramo sin cuerdas |
| 4. Tarde en la cima | La luz cambia con la hora (dirección e intensidad con claves) |
| 5. La tormenta | Las nubes (sólidos claros) suben desde el valle y tapan la montaña; la luz cae a casi nada |
| 6. Rescates | Cámara baja, detrás de Boukreev, que se mete en la ventisca hacia el fondo (`z`) |
| 7. Rob Hall | Cámara quieta y lejana en la Cumbre Sur; al final se aleja hasta que la luz desaparece |
| 8. Beck Weathers | Weathers camina hacia la cámara; el helicóptero (sólido) entra entre las paredes del valle |
| 9. Los nombres | La montaña entera al amanecer, con una órbita lenta |

**Mejora general del motor (propuesta para la fase 2): primitiva `terreno`.** Hoy los sólidos son caja, cilindro, esfera, suelo y extruir. Una montaña con extruir queda como una placa recortada, plana de los costados. La propuesta: `solido: {terreno: {ancho, fondo, cuadros, alturas}}`, una malla de alturas (una tabla de números o picos con radio y altura) que se compila a triángulos con luz por cara. Es general: sirve para montañas, dunas, colinas o el fondo del mar. Mismas reglas que el resto del 3D: opcional, con pruebas y regresión visual sin cambios.

**Límites a cuidar:**
- **Sin z-buffer:** los alpinistas de cartón tienen que quedar apenas sobre el terreno, sin atravesarlo, y el terreno se ordena como piso.
- **La nieve y el viento** (partículas) van a la profundidad de su efecto, no por toda la escena: hacen falta varios emisores a distintas `z`.
- **Rendimiento:** un terreno con muchos triángulos es caro de proyectar. Se mide en la fase 2 y se elige la cantidad de cuadros.

**Estimación inicial de ElevenLabs:** voz unos 2.500 a 3.500 créditos (2–3 min), música unos 2.000 a 2.700 y efectos unos 300. Se confirma con el usuario antes de generar.

## Fase 1: resultado (2026-12-11)

- **Guion:** [guion_everest.md](guion_everest.md), "La otra mitad del camino", en 9 escenas.
- **Largo:** 1.629 caracteres de narración y 124 de personajes, unos 2:40 a 3:05. La primera versión tenía 2.314 y se recortó: las cifras y los nombres pasaron a la pantalla.
- **Personajes con voz:** Rob Hall (una cita de Krakauer) y Beck Weathers (una línea dramatizada).
- **Correcciones a la idea inicial:** Hall nunca fijó una sola hora para dar la vuelta (la una o las dos). Hansen sí llegó a la cima, cerca de las 16:00.
- **Decisión del usuario:** opción A. La frase de Hall a su esposa la cuenta el narrador, sin su voz.

## Fase 2: resultado (2026-12-11)

**Mejora general del motor: sólido `terreno`** (`src/Clases/Tres/Solidos.js`):
- Malla de alturas con luz por cara: `alturas` (tabla), `picos` (suave o cono), `ruido` (con semilla), `bandas` de color por altura y `roca` para las caras empinadas.
- `alturaTerreno(def, x, z)` da la altura de la superficie dibujada, para apoyar personas y cosas encima.
- Se ordena como el `suelo`, por su punto más lejano (`Proyeccion.js`). El compilador acepta sus campos y no lo cuenta en el aviso de "sólidos que se atraviesan".
- **Pruebas:** 2 nuevas en `tres.test.mjs` (geometría, alturas, colores y errores; dibujo con luz, orden, compilador y descompilador). Toda la suite pasa: 153 de 153. Regresión visual: 1124 de 1124 iguales.
- Documentado en la guía (sección 3D, sólidos).

**Escena de prueba** `herramientas/ejemplos/tres_d/everest/estilo/generar.mjs` ("Everest 3D: estilo", 6 s, vertical):
- **la cresta:** un terreno de 48 × 48 cuadros con una tabla calculada. Es una V que sube hasta la cumbre, tiene costillas de roca en la ladera sur y, abajo de los 2.900, un mar de nubes plano y blanco;
- **los picos lejanos:** otro terreno al norte, más pálido, cuyos picos asoman sobre las nubes. Todos son **más bajos que la cumbre**, como en la realidad;
- **las banderas de oración** en la cima, que se mecen;
- **Hall (rojo) y Hansen (azul):** cartones con la acción "Subir" que caminan por la cresta siguiendo `alturaTerreno`;
- **la nieve:** un penacho que sale de la cumbre y ráfagas a ras de la cresta;
- **la cámara:** arriba y al sur, mirando hacia abajo, con un travelling lento;
- **la luz:** sol frío y alto, también sobre los cartones;
- **el rótulo en pantalla:** "EVEREST · 10 DE MAYO DE 1996 / 8.849 m · 14:00", visible desde el cuadro 0.

**Alpinista** (`herramientas/ejemplos/tres_d/everest/mundo.mjs`, `alpinista(nombre, color)`): traje de pluma acolchado del color de cada uno, capucha con piel, gafas, máscara con tubo, linterna frontal, mochila con la botella de oxígeno, arnés, polainas, botas con crampones y piolet. Acciones: "Subir" (paso lento e inclinado) y "Quieto" (respira).

**Lección (anotada en la guía):** el cielo tiene que estar más lejos que el borde lejano de todos los terrenos. Si no, se dibuja después y los tapa: los picos lejanos aparecían y desaparecían según la posición de la cámara.

**No se probó:**
- el editor en el navegador ni su velocidad: son unos 11.000 triángulos entre los dos terrenos (48 × 48 y 56 × 56 cuadros). En Node, cada cuadro tarda menos de 1 s;
- la escena guardada en la base (falta la llave).

## Fase 2, prueba de estilos en 2D (pedido del usuario, 2026-12-11)

El usuario pidió crear el proyecto y probar **3 estilos en 2D**, como en las historias anteriores, además de la prueba 3D.

- **Proyecto creado:** "La otra mitad del camino (Everest 1996)", con `fase_proyecto.js` y una llave temporal, que ya se revocó.
- **Generador:** `herramientas/ejemplos/everest/generar.mjs`. Todo se dibuja una vez y se viste con cada estilo:
  - **Papel recortado frío:** `comun/estilos.mjs` "papel", más una sombra de papel en cada capa del fondo y `escena.estilo.papel` (grano y fibras).
  - **Acuarela fría:** `comun/estilos.mjs` "acuarela" y `escena.estilo.acuarela` (bordes que respiran).
  - **Duotono con tramado:** los colores base y `escena.estilo` con una paleta de 3 tonos (azul noche, azul medio, blanco hielo) y Bayer 4.
- **Assets (24, ocho por estilo):** los alpinistas Hall, Hansen, Amarillo, Naranja y Morado, y los fondos cresta, collado y cumbre sur.
- **Escenas** (capítulo "Pruebas de estilo", 9,6 s cada una, tres planos):
  - **A, la cresta a las 14:00:** Hall y Hansen suben; hay banderas, el penacho de nieve y el rótulo desde el cuadro 0;
  - **B, el Collado Sur de noche en la tormenta:** tres alpinistas con la linterna encendida se alejan de las carpas iluminadas sin verlas, con ventisca y velo;
  - **C, la Cumbre Sur al amanecer:** Hall acurrucado, botellas de oxígeno vacías y la nieve que lo va cubriendo.
- **La prueba 3D** también quedó guardada: "Everest 3D: estilo", en el capítulo "Prueba 3D".
- **Alpinista** (`tres_d/everest/mundo.mjs`, común al 2D y al 3D):
  - acción nueva "Sentado";
  - un haz de linterna apagado (`haz`), que se enciende con `claves_partes: {haz: {opacidad: [[0, 1]]}}`.
- **Correcciones mientras se revisaba:**
  - las rocas de la cresta parecían losas flotando: ahora nacen pegadas al filo;
  - el haz era un bloque blanco: ahora es un degradado que se apaga;
  - Hall sentado flotaba: en la acción "Sentado" los pies suben, así que la instancia va unos 65 px más abajo;
  - el texto del narrador no alcanzaba a escribirse: ahora tiene más velocidad.
- **Verificado:** las tres escenas y la 3D se renderizaron desde la base.
- **No se probó:** el editor en el navegador ni su velocidad (el duotono y la acuarela son filtros de imagen y pueden bajar los cuadros por segundo).

## Fase 3: resultado (2026-12-12)

- **Generador:** `herramientas/ejemplos/everest/generar.mjs`, con las piezas en `everest/mundo.mjs`. La prueba de estilos de la fase 2 pasó a `everest/estilos/`.
- **Estilo:** papel recortado frío. `comun/estilos.mjs` "papel" y, en cada capa de los fondos, una sombra de papel corrida, salvo en el cielo, las capas grandes y las luces.
- **Assets subidos (29)** al proyecto "La otra mitad del camino (Everest 1996)":
  - **9 alpinistas:** Hall (rojo), Fischer (amarillo), Hansen (azul), Harris (verde), Boukreev (negro), Weathers (naranja), Namba (violeta) y dos sherpas (granate y oliva).
    - Todo cuelga de "todo" (pivote en los pies), así que pueden caer y quedar tendidos.
    - **Acciones:** Quieto, Subir, Caminar, Cuerda (la mano en la cuerda fija), Sentado (acurrucado con las rodillas arriba), Radio sentado, Caer (una vez, "de trapo"), Tendido, Levantarse (una vez) y Tambalearse (con los brazos rígidos adelante).
    - **Partes que se encienden:** `haz` (la linterna) con `claves_partes`; `radio` aparece sola con "Radio sentado".
    - **Sentados:** la instancia va `SENTADO_DY` (80) × escala más abajo, para que la cadera quede en el piso.
  - **Operador de radio:** la persona común con polar y gorro de lana. Acciones: Quieto, Radio (el auricular en la oreja) e Inclinado.
  - **Objetos:**
    - Reloj en primer plano, con las agujas animables por `claves_partes` (rotación 60 = las 2 en la aguja de las horas);
    - Radio en la nieve, con las acciones Encendida, Apagarse y Apagada;
    - Botella de oxígeno;
    - 3 carpas (amarilla, naranja y azul) y una Carpa con luz;
    - Helicóptero genérico, sin marcas, con las acciones Volar y Posado;
    - Nubes de tormenta: tres capas que se mecen y suben con claves en la escena.
  - **10 fondos** en coordenadas del cuadro vertical, cada uno con su línea de piso (`LINEAS`): campamento base, ladera de noche, escalón, cresta, Collado Sur de noche y de día, Cumbre Sur de noche y al alba, el valle del helicóptero y la montaña al amanecer.
- **Galerías** (capítulo "Pruebas"):
  - **"0. Galería de personajes"** (~35 s): todos en fila, las 10 acciones de Hall una por una, los objetos (el helicóptero cruza, las carpas, la radio que se apaga) y el reloj de 14:00 a 16:00;
  - **"0. Galería de lugares"** (24 s): los 10 fondos con su nombre.
- **Corregido mientras se revisaba:**
  - "Sentado" parecía en cuclillas en el aire: ahora tiene las rodillas arriba y la cadera en el piso;
  - el brillo de la carpa iluminada era un disco blanco;
  - en el amanecer, las nubes iban detrás de la montaña;
  - los bucles de las nubes de tormenta no cerraban.
- **No se probó:** el editor en el navegador.

## Fase 4: resultado (2026-12-12)

- **Generador:** `herramientas/ejemplos/everest/escenas.mjs` (después de `generar.mjs`; usa sus assets). Escribe `escena_1.json` a `escena_4.json`.
- **Subidas** al capítulo "La otra mitad del camino" del proyecto, con una llave temporal que ya se revocó. Se renderizan desde la base.
- **Escenas (62 s en total):**
  - **1. La regla (12,5 s):** el reloj marca las 14:00 desde el cuadro 0, con "HISTORIA REAL" y "EVEREST · 10 DE MAYO DE 1996". Corte a la fila que sigue subiendo por la cresta. Cierra con "8 NO VOLVIERON".
  - **2. Los equipos (18,5 s):** campamento base. Plano del grupo de Hall, plano del grupo de Fischer ("HASTA USD 65.000 POR PERSONA") y la frase de Hall en un globo.
  - **3. El ascenso (15 s):** de noche, unas 28 linternas suben por la ladera y dos alpinistas en primer plano con el haz encendido. Después, la cola detenida en el escalón sin cuerdas. Al final, el reloj corre de las 6:00 a las 11:30.
  - **4. Tarde en la cima (16 s):** el reloj con la hora para dar la vuelta. Fischer llega agotado (~15:40). Hall espera en la cima mientras Hansen sube despacio (~16:00); suben las nubes y baja la luz.
- **Tiempos:** la narración está estimada. La fase 6 la ajusta a la voz real.
- **Mejora general del motor:** los textos (`estilo: "texto"`) aceptan `sombra: color`, una sombra difusa detrás de las letras para leerlas sobre fondos claros. Pruebas 153/153; regresión 1124/1124 iguales.
- **Arreglos de la revisión propia:**
  - los alpinistas se separaron para que no se encimen;
  - el globo de Hall apunta a la capucha, porque la caja de la cabeza incluye el haz de la linterna aunque esté apagado;
  - en el plano de la noche el narrador va arriba, para no tapar a los alpinistas.

## Fase 4: mejoras pedidas por el usuario (2026-12-12)

El usuario pidió las mejoras 1 a 3 que propuse después de la fase 4:

- **Quién es quién:**
  - en el campamento base van a cara descubierta, con 9 assets nuevos "Alpinista <nombre> (campamento)" que tienen gorro de lana, pelo y rasgos que ayudan a distinguirlos (la barba de Hall, el pelo rubio con coleta y cinta de Fischer);
  - la primera vez que aparece cada uno, su nombre va debajo de los pies;
  - los rasgos están en `RASGOS`, en `mundo.mjs`.
- **Más vida en los cuerpos:**
  - vaho al respirar (cada 2,6 s, en los dos trajes);
  - acciones nuevas: **Agotado** (paso, pausa apoyado en el piolet jadeando, paso), **Doblado** (sin aire, al llegar) y **Hablar** (Hall en su frase);
  - `caminaAgotado` (en `escenas.mjs`) mueve a la persona solo en los pasos, así no se desliza en las pausas;
  - Hansen sube agotado en las escenas 1 y 4, y Fischer llega agotado y se dobla en la cima.
- **Menos reloj:**
  - el reloj de la escena 3 se cambió por un **perfil de la ruta** (asset "Fondo perfil de la ruta"): una infografía con Campamento 4, el Balcón, la Cumbre Sur, el Escalón Hillary y la cima con sus alturas;
  - la fila (un punto grande y seis detrás) espera en el Balcón (06:00) y llega al Escalón Hillary (11:30);
  - ahora el reloj sale solo en las escenas 1 y 4.
- **Ritmo:** la escena 2 bajó de 18,5 a 15,5 s. Total: 59 s.
- **Subidas:**
  - assets nuevos creados;
  - los 9 alpinistas, las escenas 1 a 4 y la galería de lugares, con `actualizar` (cada uno con su respaldo automático);
  - llave revocada.
- **Pendiente de las propuestas:** 6 (nieve suelta en todos los planos). La 4 (paralaje) se hizo después; ver abajo.
- **Verificación:**
  - pruebas 153/153 y regresión 1124/1124 iguales en la segunda corrida;
  - la primera corrida, justo después de subir, dio 1 prueba fallida y 1124 "distintos", y no se repitió.

## Fase 4: profundidad (paralaje), pedida por el usuario (2026-12-12)

- **Mejora general del editor:** campo de objeto `paralaje: f | {factor, centro}`. El objeto ve una cámara amortiguada:
  - se corre (1 − f) de lo que se corre la cámara y hace zoom^(1 − f);
  - funciona con cortes de plano (`centro` = donde la capa se ve tal como está dibujada) y con zoom;
  - está en el motor (`GestionEvento._aplicarParalaje`), el compilador y el descompilador;
  - tiene 4 pruebas en `herramientas/pruebas/paralaje.test.mjs` y está documentado en la guía.
- **Everest:**
  - cada fondo se partió en dos assets. "<Fondo>" lleva la capa cercana y "<Fondo> (lejos)" el cielo y las montañas del fondo, con paralaje 0,6. El corte está en `FONDOS[].corte` (`mundo.mjs`).
  - Para que se note, la cámara tiene más recorrido en tres planos: la cresta de la escena 1, el plano general del campamento base y la cima de la escena 4.
- **Subidas:**
  - 9 capas lejanas creadas;
  - actualizados los fondos, las escenas 1 a 4 y las dos galerías, con respaldo automático;
  - llave revocada.
- **Verificación:** pruebas 157/157; regresión 1124/1124 iguales (lo que ya existía no cambia).

## Fase 4: detalles de la revisión del usuario (2026-12-13)

El usuario revisó las escenas 1 a 4 y marcó cuatro detalles:

- **La cumbre se veía rara (escena 1, segundo 6):** el primer sherpa pasaba la cima y bajaba por el otro lado. Ahora la fila termina antes de la cima. La cumbre tiene una cornisa y del otro lado se ve la cara norte que cae en pendiente (`LINEAS.cresta` baja más después de la cima).
- **Las luces del ascenso no se entendían (escena 3):** eran puntos. Ahora son siluetas chicas de alpinistas con mochila, la linterna en la frente y su haz.
- **Los "picos invertidos" grises:** eran rocas que colgaban de la cresta. Ahora son rocas que asoman de la nieve, con nieve encima (`rocaAfuera`), y canales de nieve que bajan por la ladera en lugar de las sombras grandes.
- **Las banderas de la cumbre:** ahora un trípode de metal con cuatro cuerdas de banderas de oración que bajan a la nieve y flamean (`banderasCima`).
- **Subidas:** "Fondo cresta", su capa lejana, las escenas 1, 3 y 4 y la galería de lugares, con respaldo automático; llave revocada. La escena 4 se renderizó desde la base y se ve igual.
- **Verificación:** pruebas 157/157.

## Fase 5: resultado (2026-12-13)

- **Generador:** las escenas 5 a 9 están en el mismo `escenas.mjs` (escribe `escena_1.json` a `escena_9.json`). Piezas nuevas: `ventisca`, `velo`, `montonNieve` (la nieve que va cubriendo a alguien tendido), `vueltas` (alguien que camina en círculos y se da vuelta con `escala_x`), `sentado` y `enMundo`.
- **Assets nuevos:** "Alpinista Cliente 1/2/3" (los tres que trajo Boukreev: Pittman, Fox y Madsen, sin nombre en pantalla). El brillo de la "Carpa con luz" ahora es un degradado y no un disco.
- **Escenas (113,5 s; total del video, unos 2:52):**
  - **5. La tormenta (17 s):** la fila baja por la cresta mientras las nubes suben y oscurece. De noche en el Collado, cinco linternas dan vueltas en la ventisca; a la derecha, lejos, las carpas con luz y el rótulo "las carpas". "VIENTO HURACANADO · −40 °C DE SENSACIÓN".
  - **6. Rescates (17,5 s):** Boukreev sale solo de la carpa hacia la ventisca y vuelve con los tres clientes. Namba y Weathers tendidos; la nieve los va cubriendo. Rótulos de Boukreev y de Namba.
  - **7. Rob Hall (36 s):** Hall y Hansen sentados en la Cumbre Sur de noche. Harris llega con su linterna y se pierde en la ventisca. Al alba, Hall solo. Hall con la radio ("AL OTRO LADO: JAN ARNOLD"). Corte al campamento base: el operador con la radio ("la llamada pasa por la radio y un teléfono satelital"). La radio en la nieve se apaga.
  - **8. Beck Weathers (27,5 s):** cubierto de nieve en el Collado de día; se levanta (globo: "Pensé en mi familia. Y me levanté.") y camina tambaleándose hacia las carpas. El helicóptero aterriza en el valle; "PILOTO: MADAN K. C. · ~6.000 m".
  - **9. Los nombres (15,5 s):** la montaña al amanecer; los cinco nombres de la ruta sur de a uno, grandes; después los tres de la cara norte. Cierra con "¿TÚ HABRÍAS DADO LA VUELTA?".
- **Arreglos de la revisión propia:** el rótulo de Jan Arnold estaba sobre el operador (parecía que él era Jan): pasó al plano de Hall. "Dos días después" salía dos veces. Los nombres se enciman con la cumbre: ahora salen de a uno sobre la cara oscura. El grupo perdido y las carpas entran en el cuadro; la cámara sigue a Boukreev con los tres.
- **Subidas:** las 5 escenas creadas en el capítulo, los 3 clientes creados, la carpa y las dos galerías actualizadas (con respaldo); llave revocada. La escena 6 desde la base es igual a la de memoria (0 píxeles distintos).
- **Verificación:** pruebas 157/157.
- **No se probó:** el editor en el navegador (la ventisca usa partículas sin `suave`, pero hay hasta 4 emisores por plano).
