# Planeación: mejoras del editor para animación, articulaciones y flujo de creación (v2 — dic-2026)

> Pedido el 2026-12-26 tras integrar [`planeacion_mejoras_motor.md`](planeacion_mejoras_motor.md) (Fases 1A–3) en `master` y auditar los límites encontrados en las historias recientes (*Vuelo 143 en vector con luz*, *Sin remitente*, *La fuga de Alcatraz* y *El peor saltador*, reglas 50–66 de [`reglas_animacion.md`](reglas_animacion.md)).
> Enfoque: pensar desde quien **crea y anima historias variadas** (humano o asistente) para reducir trucos manuales, evitar hornear cientos de keyframes cada 50 ms, mejorar la calidad visual y acelerar la exportación sin navegador (`herramientas/exportar.sh`).

**Base de partida:** `master` con las mejoras 3D/2D previas integradas (`971f19f` en frontend, `b177445` en backend).
**Documentación previa relacionada:** [`planeacion_mejoras_motor.md`](planeacion_mejoras_motor.md) y [`mejoras_motor_3d_2d.md`](mejoras_motor_3d_2d.md).

---

## Reglas no negociables (todas las fases)

1. **Una fase a la vez:** cada fase se desarrolla en una rama propia, se verifica con `npm run pruebas` dentro de `frontend_container`, se compara la regresión visual (`regresion.mjs`), se sube una escena demostrativa que ejerza los recursos nuevos y se espera revisión del usuario antes de pasar a la siguiente.
2. **Cero regresiones en animaciones existentes:** todo lo nuevo es opt-in o estrictamente equivalente en píxeles para las escenas ya guardadas.
3. **Checklist de todo campo nuevo del motor:** motor (`src/Clases/...`) + compilador (`Compilador.js`) + descompilador (`Descompilador.js`) + esquema backend (`backend/modelo/Animacion.js` si toca `grupoFigurasSchema`) + pruebas (`herramientas/pruebas/`) + regresión visual + [`guia_armar_escenas.md`](guia_armar_escenas.md).
4. **Sin dependencias externas nuevas:** todo corre igual en el navegador, en Node (`node-canvas` dentro de Docker) y en `herramientas/exportar.sh`.
5. **Compatibilidad con el límite de 16 MB de MongoDB:** priorizar evaluación procedural en tiempo real frente al horneado de keyframes densos.

---

## Resumen de fases

| Fase | Bloque | Objetivo | Estado |
|---|---|---|---|
| **A** | Articulaciones e interacción | **IK de 2 huesos nativa (`ik`)**, **agarre / parentesco dinámico (`agarrado_por`)** y **orden de capas animable (`claves.capa`)** | **aprobada** (2026-12-26: la IK ya existía; nuevos `agarre`, `claves.capa` e `ik.suave`) |
| **B** | Calidad visual y velocidad | **Desenfoque real en lienzo offscreen**, **polígonos con huecos (`huecos`, *even-odd*)**, **curvas Bézier cúbicas nativas** y **`pivote` en objetos raíz** | **aprobada** (2026-12-26: `desenfoque: "capa"`, `huecos`, `suave` y `pivote`) |
| **C** | Personajes expresivos y movimiento orgánico | **Expresiones declarativas (`expresiones`) + mirada (`mirar_a`)**, **extremidades suaves (`cinta_entre`)**, **física secundaria (`resorte`)** y **osciladores/ciclos procedurales** | **aprobada** (2026-12-26: `expresiones`/`expresion`, `mirar_a`, `cinta`, `oscilar`, `ruido`, `parpadeo`; el resorte es `inercia`) |
| **D** | Productividad en el editor visual | **Instancias por referencia real** (sin copiar geometría en cada escena), **guías de zona segura `9:16`** y **forma de onda / marcadores de audio** en la línea de tiempo | **aprobada** (2026-12-26: las instancias ya existían; nuevas guías de encuadre y fila de audio con forma de onda) |
| **E** | Efectos visuales y cinematográficos | **Clima** (`lluvia`, `nieve`, polvo), **luz animada** (relámpago, titileo, foco que sigue, día→noche), **profundidad de campo y cambio de foco**, **desenfoque de movimiento**, **color por escena**, **transiciones con intención**, **movimientos de cámara**, **principios de animación** y **textura de cine** | **E1 y E2 aprobadas** (2026-12-26: gestos, estela, movimientos de cámara, cámara en mano, película y transiciones) |
| **F** | Biblioteca de movimientos reales | **Conversor de captura de movimiento (BVH) al esqueleto 2D** de los personajes y **catálogo de gestos** (`gesto: "saludar"`) con movimientos grabados de personas reales | **aprobada** (2026-12-26: lector BVH, conversor, catálogo de 3 gestos, cuerpo con esqueleto y pies en el piso) |

---

## Fase A — Articulaciones reales e interacción

**Problemas concretos que resuelve:**
- Pasar un objeto mano a mano con codos doblados (regla 63, *Sin remitente*), sostener una cuerda en diagonal (regla 31) o correr sin que el pie patine (regla 6) obliga hoy a programar cinemática inversa a mano en los generadores y hornear claves cada 40–50 ms.
- Pasar un objeto de un personaje a otro o sostenerlo sin que rote de forma antinatural (regla 46) exige sincronizar coordenadas `(x, y)` y contrarrotaciones manualmente.
- Cambiar si una pieza pasa por delante o por detrás del cuerpo (barra de salto — reglas 5 y 11; tren de aterrizaje plegado — regla 54; brazos de espaldas — regla 1) obliga a partir objetos en dos o duplicarlos con opacidad 0/1.

**Entregables:**
1. **Solver IK de 2 huesos nativo (`src/Clases/EditorEvento/CinematicaInversa.js` + `GestionEvento.js`):**
   - Propiedad opcional en cadenas de 2 segmentos (`hombro → codo → mano` o `cadera → rodilla → pie`):
     ```json
     "ik": {
       "hueso1": "brazo_sup",
       "hueso2": "antebrazo",
       "efector": [0, 90],
       "objetivo": "regalo_asa",
       "dobla": "abajo",
       "peso": 1
     }
     ```
   - `objetivo` acepta coordenadas animables `[x, y]` o el nombre de un nodo/objeto de la escena (en espacio mundo).
   - `peso` animable (`0..1`) para entrar y salir suavemente del modo IK sin saltos.
   - Límites de estiramiento suave (*soft-clamp* al 99 % del largo total) para evitar que el brazo haga «clic» recto.
2. **Agarre / parentesco dinámico (`agarrado_por`):**
   - Clave de vínculo en un objeto raíz o parte:
     ```json
     "claves": {
       "agarrado_por": [
         [0, "persA_mano_d"],
         [2400, "persB_mano_i"],
         [5000, null]
       ]
     }
     ```
   - Opciones: `heredar_rotacion: true | false` (regla 46: mantener vertical una botella o una caja) y `desfase: [dx, dy]` en coordenadas del nodo anfitrión.
   - Al soltar (`null`), conserva la posición en mundo o continúa sus claves propias sin saltos.
3. **Orden de capas animable (`claves.capa`):**
   - Evaluar `capa` como propiedad animable por cuadro en `Claves.js` / `GestionEvento.js` y reordenar los grupos hermanos al pintar (solo cuando el valor cambia, sin costo extra en escenas estáticas).
4. **Compilador, Descompilador y Backend:**
   - Soportar `ik`, `agarrado_por` y `claves.capa` en `Compilador.js`, `Descompilador.js` y `backend/modelo/Animacion.js`.

**Verificación Fase A:**
- Pruebas unitarias (`herramientas/pruebas/articulaciones.test.mjs`): precisión del solver IK en distintos cuadrantes y límites de alcance, transferencia de `agarrado_por` entre dos personajes con `heredar_rotacion: false`, cambio de orden visual con `claves.capa`, ida y vuelta de compilador/descompilador.
- Escena demostrativa (`herramientas/ejemplos/mejoras_v2/fase_a/`): dos personajes se pasan una caja mano a mano con codos doblados (IK + `agarrado_por`), luego uno la pasa por detrás de su espalda (`claves.capa`) y la apoya en una mesa.

---

## Fase B — Calidad visual y velocidad de exportación

**Problemas concretos que resuelve:**
- El desenfoque actual en `ImprimirAnimacion.js` usa el truco de `shadowOffsetX = LEJOS`: destruye los degradados dentro de un grupo borroso (trampa en *Sin remitente*: un resplandor sale como disco plano) y es el principal cuello de botella de `herramientas/exportar.sh` (~45 min para 2:20 en estilo vector con luz).
- No existen huecos reales en polígonos: las ruedas con rayos (regla 59, *Sin remitente*), ventanas, arcos y marcos requieren hacks con discos o piezas partidas.
- Las curvas suavizadas por puntos producen picos cuando un tramo corto se junta con uno largo (regla 50, *Vuelo 143*).
- `pivote` en objetos raíz de escena hoy se ignora (trampa documentada en *Vuelo 143*).

**Entregables:**
1. **Desenfoque real en lienzo offscreen (`ImprimirAnimacion.js`):**
   - Renderizar el grupo borroso en un lienzo del pool (Fase 2) ajustado a su *bounding box* + margen `3 * blur`, aplicando blur real (conservando degradados y transparencias internas):
     - En navegador: `ctx.filter = "blur(...px)"` cuando está soportado.
     - En Node (`node-canvas`) / fallback: *stack-blur* o *box-blur* separable de 3 pasadas en `Uint8ClampedArray` sobre la caja ajustada (rápido, determinista y fiel a los degradados).
   - Cachear el resultado si el grupo borroso es estático respecto a su estado interno (típico de fondos y capas de paralaje de `comun/luz.mjs`).
2. **Polígonos con huecos (`huecos: [pts, ...]`):**
   - En `Compilador.js`, `Descompilador.js`, `Animacion.js` e `ImprimirAnimacion.js`: permitir subcontornos interiores trazados en el mismo `beginPath()` y rellenados con `ctx.fill("evenodd")`.
   - Mantiene compatibilidad total cuando `huecos` está ausente.
3. **Curvas Bézier cúbicas nativas en contornos:**
   - Permitir puntos curvos opcionales en `poligono` / `trazo` (p. ej. `[x, y, c1x, c1y, c2x, c2y]` o segmentos `bezierTo`) sin depender de subdivisión densa por polilínea (menos figuras en MongoDB y contornos sin picos).
4. **Soporte de `pivote` en objetos raíz (`Compilador.js`, `TransformacionInstancia.js`, `GestionEvento.js`):**
   - Aplicar `ancla_x`/`ancla_y` / `pivote` de forma uniforme en objetos de primer nivel igual que en partes hijas (opt-in cuando el objeto declara `pivote` explícito para no desplazar escenas previas).

**Verificación Fase B:**
- Pruebas unitarias (`herramientas/pruebas/visual_v2.test.mjs`): degradado radial conservado dentro de grupo con desenfoque, benchmark de `exportar.mjs` antes/después en escena de *Sin remitente* o *Vuelo 143*, píxel transparente en el centro de un polígono con hueco (rueda/ventana), contorno Bézier sin picos, y rotación en torno a `pivote` en objeto raíz.
- Escena demostrativa (`herramientas/ejemplos/mejoras_v2/fase_b/`): rueda de bicicleta girando sobre fondo luminoso (huecos reales), lámpara con resplandor radial dentro de una capa desenfocada de fondo y un péndulo raíz girando sobre su `pivote`.

---

## Fase C — Personajes expresivos y movimiento orgánico

**Problemas concretos que resuelve:**
- Caras neutras y rígidas (regla 57, *Sin remitente*) y dificultad para girar la vista hacia la acción (reglas 12 y 60).
- Cortes visibles en codos, rodillas y cinturas al doblar articulaciones rígidas (reglas 8, 9 y 43).
- Inflación de JSON (cerca del límite de **16 MB** de MongoDB, lección sección 7) por hornear respiración, parpadeo, viento en pelo/cortinas y caminata cada 50 ms.

**Entregables:**
1. **Expresiones declarativas (`expresiones`) y mirada automática (`mirar_a`):**
   - Bloque `expresiones` en assets/personajes mapeando nombres (`neutro`, `feliz`, `sorpresa`, `triste`, `enojado`, `guiño`) a transformaciones/formas de cejas, párpados, pupilas y boca.
   - Clave animable `claves.expresion: [[0, "neutro"], [1500, "feliz", 200]]` con interpolación automática de valores numéricos y cambio limpio de formas.
   - Campo `mirar_a: "objeto" | [x, y]` (con radio máximo de desplazamiento en `ojos`/`pupilas` y giro sutil de `cabeza`) para que un personaje siga visualmente a otro.
2. **Extremidades suaves (`cinta_entre`):**
   - Primitivo vectorial que genera en tiempo de render una banda/tubo suave entre 2 o 3 nodos articulados (`[hombro, codo, mano]`) con anchos `grosor: [g0, g1, g2]`, tapas redondeadas y degradado transversal — sin costuras ni huecos al doblar.
3. **Física secundaria ligera (`resorte` / `inercia`) y osciladores nativos:**
   - Modificadores evaluados en tiempo de ejecución en `GestionEvento.js` (deterministas para `irA(t)` en exportación paralela por cuadro!):
     - `oscilar: { prop, amp, periodo, fase }` (respiración, mecer, brisa en cortinas — regla 64).
     - `parpadeo: { cada, duracion, semilla }` (parpadeos naturales sin listas de claves).
     - `ruido: { prop, amp, frecuencia, semilla }` (cámara en mano orgánica).
     - `resorte: { retraso, rigidez, amortiguacion }` para pelo, bufandas, capas y cuerdas a partir de la derivada de posición/rotación del padre.
4. **Giro 2.5D de cabeza (opcional sobre `recortar: true`):**
   - Helper reutilizable en `herramientas/ejemplos/comun/` demostrando cómo combinar `recortar: true` + `angulo_vista` (`-1..+1`) para transicionar entre perfil, tres cuartos y frente.

**Verificación Fase C:**
- Pruebas unitarias (`herramientas/pruebas/expresion_org.test.mjs`): determinismo total de osciladores/resorte al saltar a `irA(t)` en cualquier orden (indispensable para los 8 procesos paralelos de `exportar.mjs`), transición de expresiones, seguimiento de `mirar_a`, y comparación de peso JSON (escena con osciladores vs horneada).
- Escena demostrativa (`herramientas/ejemplos/mejoras_v2/fase_c/`): personaje expresivo pasando de neutro → sorpresa → alegría mientras sigue con la mirada un objeto que cruza el cuadro, con bufanda en `resorte`, brazos `cinta_entre` y respiración/parpadeo procedurales.

---

## Fase D — Productividad en el editor visual

**Problemas concretos que resuelve:**
- Hoy cada escena incrusta copias completas de todos sus assets (lección sección 7): modificar un personaje o mueble en el editor obliga a re-editar o re-subir todas las escenas del capítulo y multiplica el tamaño en MongoDB.
- En el editor React faltan ayudas visuales directas para Shorts/TikTok (`9:16`) y sincronización manual con la pista de voz.

**Entregables:**
1. **Instancias por referencia real (`referencia_asset`):**
   - Opción para que una escena guarde `{ id_asset, nombre, transformacion, overrides }` en lugar de clonar todos los `grupos_figuras` del asset.
   - Resolución automática al cargar en `GestionEvento` (con caché local de assets del proyecto) y soporte en `autoria.mjs`, `render.mjs` y `exportar.mjs`.
   - Mantener compatibilidad total con escenas existentes que embeben sus grupos.
2. **Guías de encuadre y zona segura `9:16` en el lienzo (`Componentes/EditorEvento/`):**
   - Botón toggle en la barra del lienzo para superponer marco de cámara + zona segura de Shorts/TikTok/Reels (márgenes donde van botones, título y subtítulos) y regla de tercios (solo visual en editor, nunca se exporta).
3. **Forma de onda y marcadores de audio en la línea de tiempo:**
   - Dibujar la envolvente/forma de onda de cada clip WAV cargado en la barra de tiempo del editor para alinear cortes de cámara y gestos a la voz sin necesidad de scripts externos.

**Verificación Fase D:**
- Pruebas de resolución de `referencia_asset` en Node (`GestionEvento` + `render.mjs` + `exportar.mjs`) y prueba de tamaño de documento en MongoDB.
- Verificación visual de guías y forma de onda en el editor React (`npm run build` sin errores y captura del navegador si se habilita prueba UI).

---

## Fase E — Efectos visuales y cinematográficos

> Agregada el 2026-12-26 a pedido del usuario: mejorar la calidad visual del entorno con efectos de cine. El usuario no es experto, así que **cada efecto se decide viendo**: primero una escena de prueba de ~15 s con y sin el efecto lado a lado (lección "variantes antes de decidir").

**Lo que ya existe y no se repite:**
- en `herramientas/ejemplos/comun/luz.mjs`: `cielo`, `sol` con halo, `resplandor`, `rayos`, `nube`, `vineta`, `bordeLuz` (luz de borde), `sombraPiso`, `turb` (cámara orgánica) y `barrido`;
- en el motor: `sombra` proyectada, `desenfoque`, `mezcla`, `paralaje`, `camara.temblor` y `camara.sigue`, partículas (`explosion`, `tornado`, `viento`, `particulas`) y `estilo` (filtro de imagen).

**Problemas concretos que resuelve:**
- No hay lluvia ni nieve: una tormenta (la de *La estaca*) hoy se dibujaría gota por gota en el generador.
- La luz de una escena es fija: los relámpagos, los faroles que titilan o el paso del atardecer a la noche se simulan con capas duplicadas y opacidades a mano.
- Casi todo se corta con fundido a negro; no hay transiciones que unan dos planos por la forma.
- El color de un recuerdo (sepia) o de un momento frío se logra recoloreando cada dibujo (`recolorear`), no con un ajuste de la escena.
- Los gestos rápidos (un golpe, una trompa, un avión) se ven entrecortados porque no dejan estela.

**Entregables (por prioridad):**
1. **Clima (`clima: {tipo: lluvia | nieve | polvo | ceniza, ...}`):** partículas procedurales y deterministas (semilla, para los procesos paralelos de `exportar.mjs`):
   - capas a distinta profundidad (`capas: 3`), con paralaje y desenfoque según la distancia;
   - `viento` animable que inclina las gotas o los copos;
   - salpicaduras en un `piso: y` y gotas que resbalan en vidrios opcionales;
   - polvo que flota y se ilumina solo dentro de un rayo de luz.
2. **Luz animada:**
   - `relampago: [[t, intensidad], ...]`: destello de toda la escena, con sombras largas un instante;
   - `titileo: {amp, frecuencia, semilla}` en resplandores (farol, vela, fuego);
   - `foco: {sigue: "<objeto>", radio, borde}`: círculo de luz de escenario que acompaña a un personaje y oscurece el resto;
   - `luz_escena: [[t, {tinte, brillo, contraste}], ...]` para pasar del día a la noche dentro de un mismo plano.
3. **Profundidad de campo y cambio de foco (`camara.foco`):** cada objeto se desenfoca según su distancia (`z` o `paralaje`) al plano enfocado; el plano de foco es animable (*rack focus*: de la estaca a la elefanta). Depende del desenfoque offscreen de la fase B para no hacer más lenta la exportación.
4. **Desenfoque de movimiento (`estela: {muestras, largo}`):** opt-in por objeto; mezcla 3–5 posiciones del intervalo de un cuadro. Solo cuando la velocidad pasa un umbral.
5. **Color por escena (`color: {tinte, saturacion, contraste, curvas?}` animable):** ajuste de la imagen entera (como `estilo`), con fundido entre dos ajustes. Sepia para recuerdos, azul frío para tormenta, cálido para amaneceres.
6. **Transiciones con intención (entre escenas de un capítulo o dentro de una):**
   - `iris` (círculo que se cierra sobre un punto);
   - `barrido` direccional;
   - corte por un objeto que tapa la cámara (*wipe* con un objeto de la escena);
   - *match cut*: dos formas que coinciden en posición y tamaño (el ojo que se vuelve la luna); el validador ayuda midiendo cuánto coinciden.
7. **Movimientos de cámara como atajos:** `dolly_zoom` (el fondo se estira mientras el sujeto queda igual), `grua` (sube o baja con arco suave) y `mano` (cámara en mano suave, con la `turb` de `luz.mjs` pasada al motor).
8. **Principios de animación como atajos (`gesto`):** `anticipacion` (se encoge antes del salto), `estirar_aplastar` al caer y `rebote` al detenerse, aplicados a las claves de un objeto sin escribir cada clave.
9. **Textura de cine (`pelicula: {grano, aberracion, destellos}`):** grano suave animado, leve aberración de color en los bordes y destello de lente cuando una luz fuerte entra en cuadro. Siempre con poca intensidad y opt-in.

**Verificación Fase E:**
- Pruebas unitarias (`herramientas/pruebas/efectos.test.mjs`): determinismo del clima y del titileo al saltar a `irA(t)` en cualquier orden; el foco y la profundidad de campo no cambian escenas sin `camara.foco`; ida y vuelta de compilador/descompilador de cada campo nuevo.
- Medir el tiempo de `exportar.sh` con y sin cada efecto (el clima y la profundidad de campo no deben duplicar el tiempo).
- Escena demostrativa (`herramientas/ejemplos/mejoras_v2/fase_e/`): la tormenta de *La estaca* (~15 s), **sin y con** los efectos, lado a lado: lluvia en capas, relámpago, farol que titila, cambio de foco de la estaca a la elefanta y color frío. El usuario elige qué efectos se quedan.

---

## Fase F — Biblioteca de movimientos reales

> Agregada el 2026-12-26 a pedido del usuario: que los gestos (saludar, sentarse, saltar) tengan la articulación natural de una persona, tomándolos de grabaciones de captura de movimiento ya hechas en vez de inventar cada clave. Costo en dinero: ninguno (fuentes gratuitas, todo corre en Docker, sin créditos de servicios). Cada gesto se convierte una sola vez; en la escena solo quedan unas pocas claves de rotación.

**Lo que ya existe y se aprovecha:**
- la cadena de huesos de los personajes (`hombro > codo > mano`, `cadera > rodilla > tobillo`, con `pivote` y claves de rotación) y las `cinta` de la fase C, que dibujan los brazos y las piernas sin cortes;
- la IK de 2 huesos (`ik`, fase A) para que los pies no resbalen y las manos lleguen a un objeto;
- `pasos` (IA-5, `Pasos.js`): acciones de alto nivel (caminar, mirar, tomar, soltar) que se convierten en claves al compilar. Es el lugar natural para el catálogo.

**Problemas concretos que resuelve:**
- Los gestos hechos a mano se ven rígidos: falta la anticipación, el desfase entre hombro, codo y muñeca y el leve movimiento del resto del cuerpo.
- Cada gesto se inventa de nuevo en cada historia y queda distinto.

**Fuentes (revisar la licencia de cada una antes de usarla: los repositorios son públicos):**
- **CMU Graphics Lab Motion Capture Database** (Carnegie Mellon): unas 2.500 grabaciones gratuitas en BVH. Es la fuente de la prueba.
- **Mixamo** (Adobe): animaciones de mucha calidad. Pide cuenta de Adobe: las descarga el usuario, nunca el asistente.
- **Desde un video** (opcional, después): detector de poses (por ejemplo MediaPipe) sobre un video del usuario haciendo el gesto, para lo que no esté en ninguna biblioteca. Necesita descargar el modelo.
- **Toda descarga se pide antes al usuario**, con el nombre, el origen y el tamaño de cada archivo.

**Entregables:**
1. **Lector de BVH** (`herramientas/movimiento/bvh.mjs`): jerarquía de huesos, desplazamientos y canales; las rotaciones de cada cuadro pasan a matrices.
2. **Conversor al esqueleto 2D** (`herramientas/movimiento/convertir.mjs`):
   - elige la vista: `frente` o `perfil` (izquierda o derecha); proyecta cada hueso en ese plano y saca su ángulo 2D relativo al padre;
   - asocia los huesos del BVH a los del personaje con un mapa (`{LeftArm: "hombro_i", LeftForeArm: "codo_i", ...}`), con un mapa por defecto para la base de CMU;
   - copia ángulos, no posiciones, así que sirve con otras proporciones (un niño, un personaje caricaturesco); el desplazamiento de la cadera se escala a la altura del personaje;
   - reduce los datos (de 120 cuadros por segundo a pocas claves por hueso, con un error máximo en grados) para que el documento no pese;
   - corrige los pies apoyados con IK para que no resbalen.
3. **Catálogo de gestos** (`herramientas/movimiento/gestos/<nombre>.json`): cada gesto convertido y guardado, con su duración, su vista y de qué grabación salió (fuente y licencia).
4. **Uso en la escena** (en `pasos`): `{gesto: "saludar", quien: "<personaje>", desde: ms, lado?: "i" | "d", vista?, intensidad?: 1, velocidad?: 1}`:
   - `lado` refleja el gesto (saludar con la otra mano);
   - `intensidad` exagera o suaviza el movimiento real (para estilos caricaturescos);
   - entrada y salida suaves desde la pose que tenga el personaje (mezcla de unos 200 ms);
   - el validador avisa si el personaje no tiene los huesos que usa el gesto.
5. **Guía:** cómo buscar un gesto en la base, convertirlo, revisarlo y agregarlo al catálogo.

**Límites conocidos:**
- Las grabaciones son 3D: un brazo que va hacia la cámara, en la vista de frente, se ve más corto. La vista de perfil suele leerse mejor.
- Los gestos grabados de espaldas o muy exagerados pueden no servir tal cual.

**Verificación Fase F:**
- Pruebas unitarias (`herramientas/pruebas/movimiento.test.mjs`): lectura de un BVH chico de prueba (escrito a mano, sin descargas), ángulos proyectados conocidos, reflejo con `lado`, reducción de claves dentro del error y pies sin resbalar.
- **Escena de prueba** (`herramientas/ejemplos/mejoras_v2/fase_f/`): Lia hace 3 gestos de la base de CMU, **saludar, sentarse y saltar**, y al lado el mismo gesto hecho a mano, para comparar. El usuario decide si el resultado convence antes de ampliar el catálogo.

---

## Orden recomendado de ejecución

1. **Fase A** *(mayor impacto directo en naturalidad de personajes e interacción)* — o **Fase B** primero si la prioridad inmediata es acelerar `exportar.sh` y corregir desenfoque/huecos.
2. **Fase B** *(o Fase A si se empezó por B)*.
3. **Fase C** *(expresividad y escenas mucho más livianas)*.
4. **Fase D** *(mejoras de edición y mantenimiento de proyectos largos)*.
5. **Fase E** *(efectos visuales)*: sus entregables 1 a 3 (clima, luz animada y foco) pueden adelantarse si una historia en curso los necesita, como la tormenta de *La estaca*. El 3 (profundidad de campo) espera al desenfoque offscreen de la fase B.
6. **Fase F** *(movimientos reales)*: puede ir antes que la E si la naturalidad de los gestos es lo más urgente; depende de las cintas y articulaciones de las fases A y C, que ya están.

---

## Registro de avances

*(Se completará al aprobar cada fase, igual que en `planeacion_mejoras_motor.md`.)*

### Fase A — aprobada (2026-12-26)

- **Rama:** `feature/mejoras-v2-fase-a` en frontend y backend.
- **Lo que ya existía y no se rehízo:** la IK de 2 huesos (`ik` + `claves.ik_peso`, fase 2 de capacidades), la inercia (`inercia`) y `padre` + `girar: false`.
- **Nuevo:**
  - `src/Clases/EditorEvento/Agarre.js`: `agarre: [[t, "<mano>" | null, [dx, dy]?]]`, `agarre_gira`, `agarre_mezcla`. Se aplica en `GestionEvento._aplicarAgarre`, después de claves, IK e instancias y antes de la inercia. Determinista.
  - `claves.capa`: propiedad animable `capa` en `Claves.PROPIEDADES` (con `salta: true`); el compilador fuerza la interpolación `mantener`.
  - `ik.suave` (0..1): *soft IK* en `Ik.resolverDosHuesos`; sin `suave`, el resultado es idéntico al anterior.
  - Arreglo: con `ik_peso` 0 y sin claves de rotación, el brazo quedaba en la última pose de la IK. Ahora vuelve a su rotación.
  - Compilador (validación de manos, errores claros), descompilador, esquema del backend (`agarre`, `agarre_gira`, `agarre_mezcla`), `lib/motor.mjs` exporta `Ik` y `Agarre`.
- **Pruebas:** `herramientas/pruebas/articulaciones.test.mjs` (6 pruebas: agarre con rotación del brazo, determinismo y mezcla, `agarre_gira`, errores y vuelta por el descompilador, `claves.capa` sin interpolar, `ik.suave`). Suite completa: 183 de 183 antes del arreglo de `ik_peso`.
- **Escena de prueba:** proyecto nuevo **"Mejoras v2 (pruebas)"** (`6b302d4c5a5f549c52862836`; el proyecto "Mejoras Motor 3D/2D" está en otra base), capítulo "Fase A — Articulaciones", escena **"Fase A — El regalo de mano en mano (IK, agarre y capas)"** (`6b302d5bd56bb71e1a88fe7e`, 12 s, 9:16). Generador: `herramientas/ejemplos/mejoras_v2/fase_a/generar.mjs`. Ana le pasa un regalo a Beto con los codos doblados; el regalo cambia de mano con `agarre`; Beto lo esconde detrás de la espalda (`claves.capa` del regalo y de sus brazos) y lo deja en la mesa (`agarre` null con mezcla). Persistencia en Mongo verificada.
- **Revisión del usuario (2026-12-26):** "ok sigamos" → **fase A aprobada**. Regresión visual: 1500 cuadros iguales de 1500 (también con el arreglo de `ik_peso`).

### Fase B — aprobada (2026-12-26)

- **Rama:** `feature/mejoras-v2-fase-b` en frontend y backend (sale de la rama de la fase A).
- **Desenfoque por capa (`escena.desenfoque: "capa"`, opt-in):** `ImprimirAnimacion.dibujarCapaBorrosa` dibuja el grupo que empieza a desenfocarse y todas sus partes en un lienzo del pool, solo en la caja que ocupan y a resolución reducida (factor `floor(sigma / 3)`, hasta 8), y lo desenfoca con `desenfocarZona`: caja de 3 pasadas en alfa premultiplicado, igual en el navegador y en Node. Se pega con la mezcla del grupo. Conserva degradados (adiós al "resplandor como disco plano") y es más rápido: Vuelo 143, escena 3, 3 cuadros en 2,3 s contra 3,3 s. El ancho del desenfoque coincide con el viejo (perfil medido). Lo activan `Render.dibujarCuadro` (exportar, render en Node) y el editor (`GestionEvento`).
  - Límites: dentro de una capa borrosa no hay otra capa borrosa ni mezclas propias de las partes (las pone la capa); solo 2D.
- **Huecos (`huecos`):** contornos interiores en la misma pintura (`lista_pintado[0].huecos = true`), un solo trazo con `fill("evenodd")`; las máscaras con huecos recortan con `clip("evenodd")`.
- **Contorno suave (`suave: true`):** curvas cuadráticas por los puntos medios de cada lado (sin picos, regla 50). Reemplaza a las "Bézier cúbicas nativas" del plan original: resuelve el mismo problema con un campo booleano y sin cambiar el formato de las figuras; una curva exacta se sigue armando con `curva()` en el generador.
- **Pivote en objetos de la escena (`pivote`):** la transformación gira sobre el pivote; los pies (`ancla`) quedan en `g.pies` para `en`, el orden por profundidad, las sombras y el descompilador.
- **Backend:** `pies` en el grupo y `huecos` / `suave` en `lista_pintado` (este último se descartaba en silencio: se vio al revisar Mongo después de subir).
- **Pruebas:** `herramientas/pruebas/visual_v2.test.mjs` (7): degradado conservado con la capa, ancho del desenfoque igual al viejo, partes de un grupo borroso, huecos (con forma y con puntos), ida y vuelta y errores, contorno suave, pivote (giro, pies y vuelta). Suite: 190 de 190. Regresión visual: 1500 cuadros iguales de 1500 (sin `desenfoque: "capa"` todo se ve igual que antes).
- **Escenas de prueba** (proyecto "Mejoras v2 (pruebas)", capítulo "Fase B — Calidad visual"): **"Fase B — Bicicleta al atardecer (huecos, desenfoque por capa y pivote)"** (`6b3033f5b6ac858dc68422be`) y la misma con el desenfoque de siempre para comparar (`6b3033f7b6ac858dc684282a`). Generador: `herramientas/ejemplos/mejoras_v2/fase_b/generar.mjs`.
- **Corrección de la revisión (2026-12-26):** la cadena del farol flotaba unos 100 px por encima del brazo del poste. Se calcula desde el brazo; regla 67 en `reglas_animacion.md` y punto 10 en la lista de control de las lecciones. Después el usuario dijo "solo eso, podemos seguir": **fase B aprobada**.
- **Arreglo posterior (en la fase C):** el lienzo de la capa borrosa se cortaba en el borde del cuadro y la orilla salía más clara. Ahora la zona sigue 3σ fuera del lienzo (`dibujarCapaBorrosa`).

### Fase C — aprobada (2026-12-26)

- **Rama:** `feature/mejoras-v2-fase-c` en frontend y backend (sale de la rama de la fase B).
- **Módulo nuevo `src/Clases/EditorEvento/Organico.js`.** Cada cuadro se calcula solo con el instante t: es determinista para los procesos en paralelo de `exportar.mjs`. Va en `procesandoEventos` (no en `evaluarEn`), así las partes de una instancia usan el reloj de la escena. Orden: reposo → claves → instancias → **expresiones → procedural** → agarre → **mirada** → inercia → **cintas**.
  - **Procedural:** `oscilar` (seno), `ruido` (ruido suave de 2 octavas con semilla) y `parpadeo` (un parpadeo por tramo de `cada` ms, en un momento al azar con semilla). Se suman a las claves y no se acumulan: al empezar el cuadro se repone la transformación de reposo.
  - **Expresiones:** cada parte declara qué hace en cada expresión (`forma` + desplazamientos y escalas) y el objeto lleva la línea de tiempo `expresion`, con pasos suaves. Funciona en dibujos y en instancias (las partes del asset llevan sus `expresiones`).
  - **Mirada:** `mirar_a` + `mirar_ojos` (radio de cada pupila) + `mirar_mezcla`. El desvío se calcula en el dibujo y se lleva al espacio del padre de la pupila, así que vale con el ojo escalado o la cabeza girada.
  - **Cinta:** la parte guarda un contorno provisorio de 62 puntos. El motor lo rehace en cada cuadro desde las articulaciones: tramo, codo redondeado con una curva cuadrática, tramo y tapas redondas.
  - **Resorte:** ya existía como `inercia` (fase 3 de capacidades). La escena lo usa en la bufanda (dos tramos encadenados).
  - **No hecho:** el giro 2.5D de cabeza (punto 4, opcional) y el degradado transversal de la cinta (se usa `degradado` lineal común). Tampoco se gira la cabeza sola con `mirar_a`: solo las pupilas.
- **Compilador / descompilador / backend:** campos `oscilar`, `ruido`, `parpadeo`, `expresiones` y `cinta` (partes; los tres primeros también en objetos), y `expresion`, `mirar_a`, `mirar_ojos` y `mirar_mezcla` (objetos). Se validan con mensajes claros: prop desconocida, forma que no existe, ojos sin mirar_a, puntos de cinta que no existen. El esquema `Animacion.js` tiene los campos nuevos.
- **Pruebas:** `herramientas/pruebas/expresion_org.test.mjs` (10): oscilar sin acumular, suma sobre claves, ruido suave, parpadeo, expresiones con paso, mirada, cinta, determinismo en cualquier orden, ida y vuelta con errores, y peso (una respiración horneada cada 50 ms pesa más de 100 veces lo procedural). Suite: 200 de 200. Regresión visual: 1500 cuadros iguales de 1500.
- **Escena de prueba** (proyecto "Mejoras v2 (pruebas)", capítulo "Fase C — Personajes expresivos"): **"Fase C — Lia y la mariposa (expresiones, mirada, cinta y movimiento procedural)"** (`6b303fe7d3a35bc9baa94d9e`, 10 s). Generador: `herramientas/ejemplos/mejoras_v2/fase_c/generar.mjs`.

### Fase E1 — aprobada (2026-12-26)

- **División:** la fase E se parte en dos. **E1:** clima, luz animada (relámpago, titileo), profundidad de campo con cambio de foco y color por escena. **E2 (pendiente):** desenfoque de movimiento / estela, transiciones, atajos de cámara, principios de animación y textura de cine.
- **Rama:** `feature/mejoras-v2-fase-e` en frontend y backend (sale de la de la fase C).
- **Módulo nuevo `src/Clases/EditorEvento/Ambiente.js`:** `clima` (lluvia, nieve, polvo; zona, viento, densidad, salpicaduras en un piso; cada partícula sale de un hash con semilla, así que es determinista), `relampago` (destello doble sumado a la opacidad) y foco (`camara.foco` + `distancia` de cada objeto). Paso nuevo `_organico("clima")` al final del cuadro.
- **Color:** `estilo.color` (saturación, temperatura, tinte) en `Estilo.js`, animable; se aplica antes del tramado. Las escenas sin `color` no cambian.
- **Compilador / descompilador / backend:** `clima`, `relampago`, `distancia` y `camara.foco`, con validación; esquema `Animacion.js` actualizado. Verificado en Mongo que se guardan.
- **Pruebas:** `herramientas/pruebas/efectos.test.mjs` (7). Suite: 207 de 207.
- **Escenas de prueba** (proyecto "Mejoras v2 (pruebas)", capítulo "Fase E1 — Efectos"): **"Fase E1 — Tormenta en el circo (lluvia, relámpago, foco y color)"** (`6b304d9ca4f4230cf6b76400`) y la misma **sin efectos, para comparar** (`6b304da4a4f4230cf6b76c9f`). Generador: `herramientas/ejemplos/mejoras_v2/fase_e/generar.mjs`.
- **Regresión visual:** 1500 cuadros iguales de 1500.
- **No hecho en E1:** foco que sigue a un objeto solo (se anima `plano` a mano) y paso día → noche (se puede con claves de `estilo.color` y del cielo, sin campo nuevo).

### Fase E2 — aprobada (2026-12-26)

- **Rama:** la misma `feature/mejoras-v2-fase-e` (frontend y backend).
- **Gestos** (`Organico.js`, `gestos` en objetos y partes): `anticipacion`, `estirar`, `aterrizar` y `asentarse`. Son procedurales como `oscilar` (se suman a la escala o al giro solo cerca de su instante) y no dependen del cuadro anterior.
- **Estela** (`Autoria/Estela.js`): se resuelve al compilar con copias del objeto, atrasadas y más transparentes, debajo de él (`estela_de` en las copias; el descompilador las saca). En una instancia solo se atrasan sus claves, no sus acciones.
- **Cámara** (`Autoria/Camara.js`): `camara.movimientos` (acercar, alejar, paneo, grúa con arco) y `camara.mano` se vuelven claves al compilar, como el temblor (que ahora acepta la sacudida ya calculada). Al descompilar quedan las claves, no la receta.
- **Película y transiciones** (`Estilo.js`): `estilo.pelicula` (grano a 24 cuadros por segundo, viñeta, parpadeo, rayas, polvo) y `estilo.transiciones` (iris, barrido, fundido), al final del filtro.
- **Backend:** campos `gestos`, `estela` y `estela_de` en `Animacion.js` (el estilo y la cámara ya se guardaban enteros). Verificado en Mongo.
- **Pruebas:** `herramientas/pruebas/cine.test.mjs` (6). Suite: 213 de 213. Regresión visual: 1500 cuadros iguales de 1500.
- **Escenas de prueba** (proyecto "Mejoras v2 (pruebas)", capítulo "Fase E2 — Cine"): **"Fase E2 — Pip en el escenario (gestos, estela, cámara, película y transiciones)"** (`6b305161ce12f39f61c5047a`, 12 s) y la misma **sin efectos** (`6b305168ce12f39f61c508a9`). Generador: `herramientas/ejemplos/mejoras_v2/fase_e2/generar.mjs`. Pip es un personaje nuevo y original.
- **No hecho en E2:** *dolly zoom*, *match cut* con medida de coincidencia, corte por un objeto que tapa la cámara (se arma con un objeto de la escena), destello de lente y foco de escenario que sigue a un personaje.

### Fase F — aprobada (2026-12-26)

- **Rama:** la misma `feature/mejoras-v2-fase-e` (solo herramientas: el motor no cambia, así que no hace falta regresión visual).
- **Descargas (con permiso del usuario):** tres tomas de la base de CMU en BVH, copia de github.com/una-dinosauria/cmu-mocap: `141_16` "Wave Hello" (228 KB), `143_18` "Sit Down And Get Up" (558 KB) y `13_39` "jump" (261 KB). Quedan en `herramientas/movimiento/fuentes/`, en `.gitignore`. Licencia según el repositorio: uso libre también comercial, sin revender los datos; una copia en otro sitio dice no comercial (revisar antes de publicar).
- **`herramientas/movimiento/`:**
  - `bvh.mjs`: lector (jerarquía, canales, posiciones por cuadro).
  - `convertir.mjs`: vista de perfil o de frente desde las caderas del actor, ángulo 2D de cada parte relativo a su padre y a su reposo, desplazamiento de la cadera escalado, reducción Douglas-Peucker y tramos con el pie apoyado.
  - `catalogo.mjs` arma `gestos/*.json` (de ~1100 muestras a ~200-300 claves por gesto). `revisar.mjs` dibuja la grabación como monigote.
  - `cuerpo.mjs`: cuerpo de prueba con el esqueleto completo, de frente y de perfil, con `prefijo` para tener dos en una escena.
  - `usar.mjs`: `aplicarGesto` (lado, intensidad, velocidad, mezcla con la pose, cadera en la pelvis) y `apoyarPies` (la pelvis a la altura justa para que el pie apoyado toque el piso; en el aire conserva el arco).
- **Cambio respecto del plan:** el gesto se aplica en el generador (`aplicarGesto`) y no en `pasos` del compilador, que también corre en el navegador y no puede leer el catálogo. En vez de Lia (piernas sin cadena y sin torso que gire) se usa un cuerpo nuevo con el esqueleto completo.
- **Pruebas:** `herramientas/pruebas/movimiento.test.mjs` (5), con un BVH escrito a mano. Suite: 218 de 218.
- **Escenas de prueba** (proyecto "Mejoras v2 (pruebas)", capítulo "Fase F — Movimientos reales"): **"Fase F — Saludar: a mano y con captura real"** (`6b305cd8ce12f39f61c50c61`), **"Fase F — Sentarse…"** (`6b305cdece12f39f61c51156`) y **"Fase F — Saltar…"** (`6b305ce7ce12f39f61c5164f`). Izquierda: a mano (camisa verde). Derecha: captura real (camisa mostaza).
- **Revisión del usuario (2026-12-26):** "ya revise la fase F" / "ok aprobado" → **fase F aprobada**.
- **No hecho:** gestos desde un video propio (MediaPipe), corrección del pie que resbala de costado (solo se corrige la altura) y gestos para personajes de 4 patas.

### Fase D — aprobada (2026-12-26)

- **Rama:** `feature/mejoras-v2-fase-d` (frontend y backend; el backend no cambia).
- **1. Instancias por referencia:** ya existían (Fase 6 de capacidades): una instancia guarda `{id_eventos, version?, evento, bucle, desfase}` y el motor carga el asset al abrir la escena, en el editor (`GestionEvento._asset`), en `render.mjs` y en `exportar.mjs` (`cargadorAssets`). Las escenas de las historias siguen dibujando todo en su generador porque así se arman, no por falta del motor. No se tocó.
- **2. Guías de encuadre** (`src/Clases/EditorEvento/Guias.js`): botón del teléfono en la barra del editor y *Ver → Guías de encuadre 9:16* (se recuerda en el diseño del editor). Tercios del marco, zona segura del vertical (la de la escena o la de `Formatos.js`) con la interfaz de las apps teñida y, en escenas horizontales, el recorte 9:16 centrado. Solo editor: no se guarda ni se exporta.
- **3. Forma de onda** (`src/Clases/Sonido/Onda.js` + `TimelineCanvas`): fila "♪ Audio" sobre la fila de claves, con la onda de todos los clips de la escena (recorte, bucle, fin y volumen resueltos con `tramos()`, lo mismo que suena) y una marca con el nombre de cada clip; los nombres van en dos renglones para no pisarse. Los picos se calculan una vez por sonido (tramos de 10 ms). `EditorEvento` le pasa el motor de audio al de la escena (`motorAudio`).
- **Pruebas:** `herramientas/pruebas/editor_d.test.mjs` (6). Suite: 224 de 224. El editor compila sin errores nuevos.
- **Revisión propia:** primero (con otro Chrome conectado que no era el del PC) se dibujó con las mismas funciones un cuadro de "4. Los pilotos y Gimli" (cámara vertical 720×1280) con las guías y la fila de audio del `TimelineCanvas` (8 clips: voz, música, viento, marcador). Se corrigió que los nombres de clips cercanos se pisaban.
- **Escenas de prueba** (proyecto "Mejoras v2 (pruebas)", capítulo "Fase D — Editor"; generador `herramientas/ejemplos/mejoras_v2/fase_d/generar.mjs`): **"Fase D — Pip con sonido (vertical)"** (`6b30683dbdb187643e442baf`: la escena de E2 con tambor, silbido, golpes, voz simulada y música alineados a los saltos; zona segura del vertical) y **"Fase D — Tormenta en horizontal"** (`6b30683ebdb187643e442fd7`: la de E1 con cámara 16:9, fondo extendido a los lados, lluvia y un trueno por relámpago; recorte 9:16). Los 7 sonidos ("Fase D: ...") se sintetizan en el generador, sin créditos; los WAV quedan fuera del repo. Revisadas en el editor (Chrome, localhost): guías y fila de audio correctas.
- **Revisión del usuario (2026-12-26):** "ok listo" → **fase D aprobada**. Con esto quedan todas las fases del plan (A a F) aprobadas.
- **No hecho:** la prueba de tamaño en MongoDB (no hay escenas nuevas por referencia) y la revisión en el navegador, que queda para el usuario.
