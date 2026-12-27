# Guía para armar escenas (para el asistente)

> Fase A0 de [`planeacion_autoria_asistida.md`](planeacion_autoria_asistida.md). Leer **antes** de crear o modificar assets o escenas a pedido del usuario. Se actualiza en cada fase de autoría (A1: formato simple, A2: API, A3: render…).
> Detalle completo del editor: [`../Manual.md`](../Manual.md). Plan del editor: [`planeacion_escena_objetos.md`](planeacion_escena_objetos.md).

## 0. Receta: un proyecto completo, de la idea al MP4

Ejemplo entero para copiar: el Everest (`herramientas/ejemplos/everest/`: `mundo.mjs`, `generar.mjs` y `escenas.mjs`), con su plan
[`planeacion_everest.md`](planeacion_everest.md) y su guion [`guion_everest.md`](guion_everest.md). Leer también
[`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md) antes de empezar.

1. **Plan.** Escribir `documento/planeacion_<proyecto>.md` con las decisiones del usuario (formato, duración, estilo, voces), la lista
   de escenas y una tabla de fases. Se hace **una fase a la vez**, se espera la revisión del usuario y el resultado se anota en el plan.
2. **Guion.** `documento/guion_<proyecto>.md`. Si es una historia real, verificar los datos con fuentes. El gancho va en el segundo 0.
   Para medir el largo: unos 13 caracteres de narración por segundo.
3. **Proyecto y llave temporal.** El usuario puede crear la llave en *Proyecto → pestaña Asistente*. Si no, con el script del backend
   (la llave nunca se muestra):
   ```bash
   docker exec backend_container sh -c 'cd /home/app && node herramientas/llave_fase.js "<Proyecto>" --como "<otro proyecto del usuario>"'
   docker exec backend_container cat /tmp/llave | docker exec -i frontend_container sh -c 'umask 077; cat > /tmp/llave'
   docker exec backend_container rm /tmp/llave
   # al terminar la fase:
   docker exec backend_container sh -c 'cd /home/app && node herramientas/llave_fase.js revocar'
   docker exec frontend_container rm -f /tmp/llave
   ```
   Sin `--como`, la llave es para un proyecto que ya existe con ese nombre.
4. **Estilo.** Dibujar las piezas una vez, vestirlas con 2 o 3 estilos de `comun/estilos.mjs` y subir una escena de prueba por
   estilo, para que el usuario elija.
5. **Mundo** (`mundo.mjs`): las piezas **sin estilo**:
   - personajes con `conAcciones` (ver "Piezas comunes", más abajo);
   - objetos;
   - fondos en coordenadas del cuadro vertical (x de 0 a 720, y de 0 a 1280), con la línea del piso de cada uno.
   `generar.mjs` los viste y escribe `asset_NN.json`, además de galerías ("0. Galería de personajes", "0. Galería de lugares") para revisar.
   **Los assets nuevos se agregan al final de la lista**, así no cambia la numeración de los que ya están subidos.
6. **Escenas** (`escenas.mjs`): una función por escena que escribe `escena_N.json`.
   - **Antes de diseñar cada lugar y cada escena, repasar el inventario (sección 0.1)** y anotar en el plan qué recursos usa cada
     escena (clima, luz, foco, cámara, gestos, transiciones...). Lo que no se usa tiene que ser una decisión, no un olvido.
   - Cada lugar está en el mismo mundo, separado por `LUGAR` (4000 px): `L(k) = 360 + k·LUGAR`.
   - Cámara con `camaraPlanos` (cortes secos entre planos).
   - Textos con `narrador` y con `estilo: "texto"`.
   - Los tiempos de la narración son estimados hasta que estén las voces.
7. **Revisar sin guardar nada:**
   - `node herramientas/pruebas/render_memoria.mjs <carpeta> --escena escena_1.json --t 0,2000,5000 --hoja /tmp/render/x.png --ancho 240`;
   - `docker cp frontend_container:/tmp/render/x.png <scratchpad>/` y mirar la imagen;
   - `reporte.mjs --carpeta <carpeta> --escena escena_1.json`.
   Revisar cada plano: que nada flote, que nada se encime, el contraste y los bordes de las capas.
8. **Subir:** `autoria.mjs subir <carpeta>/asset_*.json <carpeta>/escena_*.json --capitulo "<capítulo>"`. Busca por nombre exacto:
   actualiza lo que existe (con respaldo) y crea lo nuevo, primero los assets.
   - Las escenas guardan una copia de sus assets: si cambia un asset, **volver a subir las escenas que lo usan**.
   - Después, **renderizar desde la base** (`npm run render -- "<escena>" --t ...`) y compararlo con el render en memoria. Así se ve
     si el backend descartó algún campo.
9. **Audio:**
   - **Voces:** `voces.mjs` (Kokoro local, o ElevenLabs con el audio generado afuera y dejado en la caché). Con `--reubicar` corre
     los tiempos para que las voces no se pisen.
   - **Música y efectos:** estimar los créditos y avisar antes de generar. Convertir a WAV y subir con
     `autoria.mjs subir-sonido x.wav --nombre "Música: ..."`.
   - **Colocar los sonidos** con un script que lea los tiempos reales de cada escena (ejemplo: `ejemplos/baile/sonido.mjs`).
10. **Cerrar la fase:** revocar la llave y anotar el resultado en el plan. Al final, el usuario exporta el MP4 con *Ver y exportar* a
    1080×1920. Si no se abre en Windows o TikTok, recodificar con ffmpeg (ver lecciones, sección 7).
11. **Entregar:** qué se creó, cómo verlo y **qué no se probó**.

## 0.1 Inventario: lo que hay para armar un escenario

Repasarlo **al planear cada lugar y cada escena** (paso 6 de la receta), y otra vez al revisar. Los detalles de cada cosa están más
abajo en esta guía (buscar el nombre).

- **Lugar y fondo:** `comun/luz.mjs` (`cielo`, `sol` con halo, `resplandor`, `rayos`, `nube`, `vineta`, `bordeLuz`, `sombraPiso`,
  `barrido`), degradados lineales y radiales, `suave` (contornos sin picos), `huecos` (ventanas, marcos), `paralaje` y capas de
  profundidad, `sombra` proyectada, 3D proyectado (`tres_d`) y los estilos de `comun/estilos.mjs`.
- **Ambiente:** `clima` (lluvia en capas con salpicaduras, nieve, polvo), `relampago`, titileo (`ruido` en la opacidad de un
  resplandor), partículas (`explosion`, `tornado`, `viento`, `particulas`), `mezcla` (suma, pantalla) y `desenfoque` (con
  `desenfoque: "capa"` en la escena).
- **Profundidad de campo:** `distancia` en cada objeto + `camara.foco` (con el plano animado se pasa el foco de una cosa a otra).
- **Personajes:** `conAcciones`, `cinta` (brazos y piernas sin cortes), `expresiones` + `expresion`, `mirar_a`, `parpadeo`,
  `oscilar` / `ruido` (respirar, mecerse), `inercia` (pelo, bufanda, cola), `ik`, `agarre` (pasar objetos de mano en mano),
  `gestos` (anticipación, estirar, aterrizar, asentarse), `pasos` (caminar, mirar, tomar, soltar) y **movimientos reales**
  (`movimiento/`: `aplicarGesto` con el catálogo y `cuerpo` con esqueleto).
- **Movimiento:** claves con interpolaciones (`suave`, `salir`, `entrar`, `rebote`, `elastico`, `rebasar`, bezier), `claves.capa`
  (pasar por delante o por detrás), `estela` (lo rápido), `pivote` en objetos, física.
- **Cámara:** `camaraPlanos` (cortes), `camara.movimientos` (acercar, alejar, paneo, grúa), `camara.mano`, `camara.temblor`,
  `camara.sigue`, zoom.
- **Imagen de la escena (`estilo`):** `color` (sepia de un recuerdo, frío de tormenta, cálido de amanecer, animable), `pelicula`
  (grano, viñeta, rayas), `transiciones` (iris, barrido, fundido; para unir escenas), `resplandor`, `papel`, `acuarela`,
  `semitono`, `contorno`, `pantalla` y paletas con tramado.
- **Texto y sonido:** narrador, globos, `estilo: "texto"` (letreros en la escena), sonidos de la escena y `reacciones` de objetos.
- **Para revisar en el editor:** guías de encuadre 9:16 (zona segura y tercios) y la forma de onda del audio en la línea de tiempo.

**Regla: el catálogo de movimientos reales crece a medida que se necesita.** No se descargan gestos por adelantado: cuando una
escena pide uno que no está en `herramientas/movimiento/gestos/`, se busca en la base de CMU, se pide permiso para descargarlo
(nombre, origen y tamaño) y se suma al catálogo (ver "Movimientos reales").

## Piezas comunes (`herramientas/ejemplos/comun/`)

- **`papel.mjs`:**
  - **Personajes animados:** `conAcciones(nombre, partes, acciones, neutro, extra?)` arma un asset con un evento por acción.
    - `acciones`: `[{nombre, dur, pose: (tl, dur) => ({<parte>: {rotacion?, x?, y?, opacidad?, escala_x?, ...}})}]`.
    - `neutro`: la pose base de **todas** las partes que se animan.
    - Pone claves cada 50 ms. En la escena, la instancia elige la acción con `acciones: [[t, "Nombre", bucle?]]` (`false` = una sola vez).
  - **Persona de perfil** en papel recortado: `persona(r)` (ropa, pelo, gorros y accesorios en `r`), con `NEUTRO` y `ACCIONES_BASE`.
  - **Cámara y lugares:**
    - `camaraPlanos([{t, de: [x, y, zoom], a?: [...]}], fin)`: cámara vertical por planos, con cortes secos;
    - `VERT` (720×1280), `ZONA` (zona segura de TikTok), `LUGAR` (4000) y `SUELO` (1000).
  - **Textos:**
    - `narrador(texto, desde, hasta, velocidad?)`;
    - `titulo(...)`;
    - `contador(v0, v1, desde, hasta, base, {fmt})`: un número que cambia.
  - **Efectos de imagen:** `vineta` y `plano` (fundidos a color).
  - **Dibujo:** `rect`, `trazo`, `aro`, `lineal` y `radial` (degradados), `T0` (borde transparente), `digitos` y `letras`.
- **`estilos.mjs`:**
  - `const E = estilos({fondo: /regex de capas grandes/})`, y después `E.<estilo>.partes(partes)` devuelve las partes vestidas.
  - Estilos: cartoon, papel, acuarela, antiguo, pizarra y plano.
  - Para filtros de imagen de toda la escena: `escena.estilo` (papel, acuarela, paleta con tramado...).
- **`luz.mjs`** (estilo "vector con luz", el de las historias nuevas desde 2026-12-23; ejemplo: `ejemplos/estilos/generar.mjs`, escena 1):
  - `capa(n, partes, dur, {vx, vy, z, centro, extra})`: profundidad. La capa corre `vx` px/s y crece `z` en el plano. Lo lejano lleva poco movimiento y `extra: {desenfoque}`; lo cercano, mucho movimiento y también desenfoque.
  - `cielo`, `sol` (con halo), `resplandor` (`mezcla: "suma"`) y `rayos` (laten, `mezcla: "pantalla"`).
  - `nube` (bolas con luz arriba), `rayas` (velocidad) y `vineta`.
  - `bordeLuz(pieza, color, [dx, dy])`: filo encendido a contraluz. Es una copia de la pieza en un solo color, corrida hacia la luz y puesta detrás.
  - `sombraPiso`: sombra suave bajo los pies.
  - `turb(t, s)`: turbulencia (ondas lentas que no se repiten a la vista). `barrido(n, dur, "entra"|"sale", [claro, base])`: una nube borrosa tapa un corte entre planos. **No usarlo** (regla 55: el usuario lo vio como una nube de otro escenario que tapa toda la escena; además no cubre el cuadro entero).
  - **Con el sol en el horizonte**, los `rayos` tapan medio cielo: van dentro de `G(..., {opacidad: 0.4})` (Vuelo 143, escenas 5 a 8).
- **`persona_luz.mjs`:** `personaLuz(n, ropa, {dur, x, y, e, espejo, habla: [[a, b]], parpadeos: [t], viento, borde})` devuelve `[sombra, figura]`.
  - La figura es una persona de perfil con formas curvas y degradado de atrás (sombra) hacia adelante (luz), con luz de borde.
  - Se anima sola: respira, parpadea, mueve la boca en los tramos de `habla`, y el pelo largo y la bufanda se mueven con `viento`.
  - Las paletas de ejemplo están en `ROPA_LUZ`. Prueba: `ejemplos/estilos/personajes.mjs`.
  - **Gestos** (Vuelo 143, fase L2): `brazos: {del: {rot, puno}, tras: {rot, puno}}`. `rot` son grados sumados al reposo (número o función del tiempo; negativo = hacia adelante, gira desde el hombro), y `puno: true` cierra la mano. El objeto que agarra se dibuja antes que la persona (regla 46). `r.gorra` le pone gorra. Ejemplos: `tecnicoLuz` y `familia` en `vuelo143/lugares.mjs`.
  - Caminar sigue pendiente.

## 1. Modelo en una página

- **Proyecto** → tiene **dibujos** (colección `animacions`, editor `/animacion/:id`) y **documentos de eventos** (colección `eventos`, editor `/evento/:id`).
- Un **documento de eventos** es a la vez:
  - un **asset** (dibujo + eventos propios; aparece en *Biblioteca → Assets animados*);
  - y/o una **escena** (objetos que son instancias de otros assets, más cámara, efectos y claves).
- **Grupo** = nodo del dibujo (`grupos_figuras`): `nombre`, `nodo_padre` (`"root"` o el nombre del padre), `cx, cy` relativos al padre, `capa`, `lista_figuras` (RECTA / PUNTO / CIRCULO) y `lista_pintado` (rellenos).
- **Objeto de la escena** = grupo de primer nivel. Campos opcionales:
  - `transformacion` `{rotacion, escala_x, escala_y, ancla_x, ancla_y}`;
  - `instancia` `{id_eventos, nombre, version, evento, bucle, desfase}`: instancia por referencia; sus partes son virtuales `<contenedor>::<grupo>` y **no se guardan**;
  - `claves` `{x, y, rotacion, escala_x, escala_y, opacidad, zoom: [{t, v, interp}]}` y `claves_bucle` (`repetir`, `ida_vuelta` o `continuar`);
  - `opacidad`, `plano`, `orden_profundidad`;
  - `fisica` `{modo: fijo|rigido|desarmar, nivel, masa, rebote, friccion}`;
  - `efecto` (grupos con la clase `efecto`) y `camara` (grupo con la clase `camara`).
- **Documento:** `escena` `{orden_profundidad}` y `eventos` (árbol `EventoGeneral` → sub-eventos, con `tiempo_inicio` / `tiempo_final` en ms relativos al padre).

## 2. Convenciones (no romperlas)

| Tema | Convención |
|---|---|
| Ejes | **x a la derecha, y hacia abajo.** Lo "alto" tiene y negativa respecto de los pies. |
| Assets | Dibujar con los **pies (la base) en y = 0 y centrados en x = 0**. Así `en: [x, y]` es donde quedan los pies y el ancla de escala está en `[0, 0]`. Excepción: *Calle* (origen arriba a la izquierda; pies en `[1500, 720]`). |
| Ancla | `transformacion.ancla_*` es relativa al origen del grupo; escala y rotación giran alrededor de ella. En instancias: **los pies**. |
| Tiempos | Claves, efectos y eventos en **ms**. El reloj de escena del motor (`_t_escena`) está en **segundos**. `aplicarInstancias(t)` recibe segundos. |
| Profundidad | Con `escena.orden_profundidad`, se ordena por `plano` (−3 calle/cielo, −2 sol y nubes, −1 casas, árboles y faroles del fondo, 0 personajes, 1 primer plano) y luego por la altura de los pies. |
| Caminar | La animación del personaje es **en el lugar** (D7). El avance lo dan las claves de la escena. Excepción: el perro (*evento_default*, evento "Caminar") avanza solo, a 30 px/s por la escala. |
| Espejo | `escala_x` negativa. El desplazamiento propio va en el marco del objeto (D11): reflejado, avanza hacia donde mira. |
| Cámara | Toda escena tiene una (`asegurarCamara`); `cx, cy` = **centro**; ve `ancho/zoom × alto/zoom` (1280×720 por defecto). |

## 3. Catálogo de assets del proyecto de ejemplo

Proyecto `6af48d71b2479cd1dfc94dea`. Caja = extremos del dibujo, en coordenadas del asset, sin transformaciones.

| Asset (documento de eventos) | id | Caja (x · y) | Eventos (ms) | Notas |
|---|---|---|---|---|
| evento_default (**perro**) | `6af48d71b2479cd1dfc94e02` | 167..461 · 220..390 | General 6500, Caminar 0–4000, Sentarse 4000–6500 | Pies en ≈ `[300, 390]` (usar como ancla). Camina solo. |
| Árbol | `6af77bc04e21473e9f759275` | −78..78 · −221..0 | 1000 | estático |
| Casa roja / azul / amarilla | `…927a` / `…927f` / `…9284` | ±132 · −263..0 / ±152 · −325..0 / ±122 · −232..0 | 1000 | partes: pared, techo, puerta, ventanas, chimenea |
| Auto | `6af77bc04e21473e9f759289` | −126..128 · −118..0 | 1000 | ruedas que giran (claves, Repetir); mira a la derecha |
| Persona / Persona 2 | `…928e` / `…9293` | −17..19 · −189..0 | 1000 | camina en el lugar (piernas y brazos, Ir y volver); mira a la derecha |
| Persona armada | `6af7861edd92b55526caf870` | −17..32 · −189..0 | 1000 | de pie, brazo extendido; boca del arma ≈ `[85, −140]` |
| Farol | `…9298` | −14..60 · −236..0 | 1000 | estático |
| Nube | `…929d` | −77..82 · −71..−2 | 1000 | estático |
| Pájaro | `…92a2` | −16..25 · −44..−4 | 1000 | aletea |
| Sol | `…92a7` | ±78 · −158..−2 | 20000 | rayos que giran |
| Meteorito | `6af7861edd92b55526caf86b` | ±62 · −107..17 | 1000 | roca con resplandor; centro en y −45 |
| Calle | `6af77bc04e21473e9f7592ac` | 0..3000 · 0..720 | 1000 | cielo 0–425, vereda del fondo 425–475, asfalto 482–610, vereda del frente 617–680, pasto 680–720 |

**Proyecto "Ciudad"** `6afb111e2a252769672eb496` ([`planeacion_ciudad.md`](planeacion_ciudad.md)): 22 assets hechos con generadores (edificios cercanos y lejanos, autobús, parada, auto deportivo, camioneta, 6 personas, calle de 3600) y **Ciudad (escena)** `6afb122d2a252769672edde2`. Sus fuentes en formato simple están en `herramientas/ejemplos/ciudad/` (para cambiarlas: editar, `validar` y `actualizar --id`). Pies en la vereda del fondo: y 428 para los edificios y 458–468 para las personas; autobús y 540, camioneta y 602; capas: edificios lejanos −2 a escala 0,7–0,85, cercanos −1. **Ojo:** con ~1200 grupos, dibujar un cuadro cuesta 60–90 ms.

**Proyecto "P.U.L.S.E"** ([`planeacion_pulse.md`](planeacion_pulse.md)): ambientación del juego del usuario (nave industrial).
- 20 assets: muro, tubería, torres, pasarelas, operario en 3 poses, araña robot, torreta, vórtices, ascensor…
- Escena **P.U.L.S.E (escena)**, con sonidos del juego.
- Escena **Lago radiactivo (escena)** (`lago.mjs`): agua con olas que se desplazan (claves `x` en partes, `ida_vuelta`), resplandor en franjas, barriles que flotan y partículas (chorro, niebla, géiser).

**Proyecto "Ferro"** ([`planeacion_ferro.md`](planeacion_ferro.md)): puzle de imanes con arte propio. Escena **Ferro: nivel 1**: la bola cambia entre instancias (quieta y rodando), con campos que solo se ven activos y un imán que lleva a la bola por un riel (claves `x` compartidas). El choque contra las cajas es un `disparo` con `impacto: "objeto"`.

**Proyecto "Ciudad en ruinas"** ([`planeacion_ruinas.md`](planeacion_ruinas.md)): ciudad apocalíptica de noche con zombis. Muestra el paralaje con claves que copian las de la cámara, una luz apagable como asset aparte, una acción de una sola vez (`bucle: false` + `desfase`) y niebla de bandas translúcidas. (Con el límite viejo, de 100 kB, un asset de unas 540 figuras no entraba; hoy el backend acepta 15 MB.)

**Proyecto "Rostro"** ([`planeacion_rostro.md`](planeacion_rostro.md)): mujer que habla. La boca tiene 9 visemas como instancias que se prenden con opacidad `mantener`, según `labios(texto)`. La misma línea de tiempo sintetiza la voz. Las partes de la cabeza son objetos con el mismo origen y las mismas claves, y la escena usa `profundidad: false` para que el orden por altura no tape las cejas. **"Lía 2"** (`ejemplos/rostro2/`) es la versión con las mejoras: una sola boca con morphing, un pivote "Cabeza" con `padre`, degradados, desenfoque, mezcla y una voz por formantes en cascada. Para revisar un generador **sin guardar nada**: `node herramientas/pruebas/render_memoria.mjs <carpeta> --t 0,1000 --hoja /tmp/render/x.png [--recorte x,y,w,h]`. **Rendimiento:** un desenfoque grande es caro (unos 0,7 s por cuadro a 1280 px con varios); para manchas de luz o sombra conviene un círculo con degradado radial hasta transparente (`rgba(…,0)`).
- Se generan con `herramientas/ejemplos/pulse/generar.mjs`.
- Piso principal en y 500 y nivel alto en y 260. Boca del cañón del operario apuntando: `[46, −67]` desde los pies. Boca de la torreta: `[−64, −22]`.
- Para desarmar un objeto entero con un disparo: `impacto: "objeto"`, fuerza ≈ 350–400. Con `"pieza"` se suelta una sola pieza.

**Escenas de ejemplo:** Calle `…92de`, Meteorito `…caf8aa`, Tornado `…caf8e2`, Disparo `…caf912`, Disparo 2 `6af78db341d4694769b31303`.

**Alturas útiles en la calle:** pies en la vereda del fondo y 430–476; carril del fondo y ≈ 535; carril del frente y ≈ 598; vereda del frente y 668–676.

## 4. Cómo crear (formato simple + API con llave + render: Fases A1, A2 y A3)

Se escribe un **JSON simple** y lo compila `src/Clases/Autoria/Compilador.js` (la referencia completa del formato está en la cabecera de ese archivo). Ejemplos en `herramientas/ejemplos/`: `molino.json` (asset con aspas que giran) y `calle_molino.json` (escena).

Todo se ejecuta **dentro del contenedor del frontend** (Node 18). La escritura va por la **API `/autoria` con una llave del proyecto**, que el usuario crea en *Proyecto → pestaña Asistente* y me da, o que se crea con `backend/herramientas/llave_fase.js` (ver la sección 0). La llave define el proyecto; se pasa en la variable `AUTORIA_LLAVE` (no escribirla en archivos del repo ni repetirla en el chat; si hay que guardarla, en `/tmp` del contenedor con `chmod 600`, y borrarla al terminar).

```bash
# una vez: guardar la llave que dio el usuario en el contenedor (fuera del repo)
docker exec frontend_container sh -c 'printf %s "<llave>" > /tmp/llave && chmod 600 /tmp/llave'
H="docker exec -w /home/app frontend_container sh -c"   # en Git Bash, anteponer MSYS_NO_PATHCONV=1
K='AUTORIA_LLAVE=$(cat /tmp/llave)'
$H "$K npm run autoria -- catalogo"                                  # assets, y escenas por capítulo (* = principal)
$H "$K npm run autoria -- validar  herramientas/ejemplos/molino.json"
$H "$K npm run autoria -- crear    herramientas/ejemplos/molino.json"  # asset = dibujo + eventos; escena = eventos
$H "$K npm run autoria -- crear    escena.json --capitulo \"Capítulo 1\""   # la escena queda al final del capítulo (se crea si no existe)
$H "$K npm run autoria -- capitulo \"<escena>\" \"Capítulo 2\""           # mover de capítulo (o --sin-capitulo); solo escenas
$H "$K npm run autoria -- actualizar escena.json --id <id_eventos>"   # guarda antes un RESPALDO (versión congelada)
$H "$K npm run autoria -- subir dir/asset_*.json dir/escena_*.json --capitulo \"Cap\""   # por nombre exacto: actualiza o crea
$H "$K npm run autoria -- subir-sonido musica.wav --nombre \"Música: tema\""         # WAV como sonido del proyecto
$H "$K npm run autoria -- borrar --id <id_eventos>"                  # solo lo que creó esta llave; la escena antes que su asset
$H "$K npm run autoria -- descompilar \"<nombre>\" --salida /tmp/x.json" # escena o asset existente -> formato simple (vuelta exacta)
$H "$K npm run render -- \"<escena>\" --t 0,2000,4000 --hoja /tmp/render/x.png --ancho 480"   # lee por la API
$H "$K npm run render -- \"<escena>\" --desde 0 --hasta 8000 --fps 12 --gif /tmp/render/x.gif"
$H "$K node herramientas/reporte.mjs \"<escena>\""                      # objetos fuera de cámara, piezas perdidas...
docker cp frontend_container:/tmp/render/x.png <scratchpad>/x.png   # y mirarla con Read
# al terminar: docker exec frontend_container rm -f /tmp/llave
$H "npm run pruebas"                     # pruebas del compilador/descompilador (después de tocar src/Clases/Autoria)
```

- **Formato (resumen):**
  - asset: `{tipo: "asset", nombre, duracion, partes: [{nombre, en, poligono | rect | circulo | elipse, color, borde, pivote, rotacion, escala, claves, bucle, giro, partes}]}`;
  - escena: `{tipo: "escena", nombre, duracion, profundidad, camara: {centro, zoom, claves}, objetos: [{instancia, en (pies), ancla, escala, espejo, plano, fisica, evento, claves (x/y en coordenadas de los pies), repetir} | {nombre, en, partes}], efectos: [{tipo, en, ...parámetros, claves}]}`.
- **Calidad** ([`planeacion_calidad.md`](planeacion_calidad.md)). Son campos opcionales; sin ellos todo se dibuja igual que antes.
  - **`precision: "decimal"` en la escena:** usarlo siempre en escenas nuevas con personajes escalados o con zoom de cámara. Sin el campo, el motor redondea cada punto a enteros, y con escala por zoom los detalles chicos (ojos, bocas) se escalonan.
  - **Para mirar la calidad**, usar PNG a resolución completa, no GIF: el GIF tiene 256 colores y escalona los degradados.
  - **Al actualizar por nombre**, buscar el **nombre exacto** en el catálogo. "Lía 2" también aparece dentro de "Estudio (Lía 2)".
  - **Morphing:** una parte con `formas: {a: {poligono: …}, o: {…}}` y `claves: {forma: [[t, "a"], [t2, "o", "suave"], [t3, ""]]}`. Entre clave y clave, los puntos se interpolan; `""` es la forma base de la parte. Todas las formas deben tener **la misma cantidad de puntos** (si no, salta y el validador avisa). Sirve para bocas, párpados, llamas, agua o telas, y reemplaza "un asset por visema".
  - **Morphing de color** ([`planeacion_capacidades.md`](planeacion_capacidades.md), fase 1):
    - `colores: {tarde: {degradado: …}, noche: "#0b1530"}` + `claves.forma` anima **solo el color**, con la misma geometría (cielo, luces, metal caliente, rubor).
    - En `formas`, una forma con `color`, `borde` o `degradado` también interpola el color.
    - Los degradados se interpolan si tienen el mismo tipo y la misma cantidad de paradas.
    - Para brillos con degradado radial, el círculo tiene que medir **al menos** el radio mayor del degradado; si no, se ve un borde duro.
    - Ejemplo: `herramientas/ejemplos/color/`.
    - También funciona en **objetos dibujados de la escena** (no en instancias): por ejemplo, el cielo que se aclara con un relámpago en `ejemplos/lluvia/`.
  - **IK de dos huesos** (fase 2): en el primer hueso, `ik: {hasta, punta, objetivo, doblez, orientar}`, y el objetivo es una parte vacía con claves `x`/`y`.
    - Pies que no patinan: el objetivo del pie apoyado tiene claves constantes. Si se baja la cadera, las rodillas se doblan solas.
    - `ik_peso` (0..1) pasa de claves a IK.
    - Que la cadera quede algo más baja que la pierna estirada; si no, el pie se despega.
    - `ik.suave` (0..1, por ejemplo 0.9): desde esa fracción del largo el brazo se estira cada vez menos y no queda recto de golpe cuando el objetivo se aleja.
    - **Úsalo antes de programar codos a mano** (en "Sin remitente" se hizo `conCodo` a mano sin necesidad). También funciona con personajes dibujados en la escena: el objetivo puede ser un objeto vacío de la escena con claves.
    - Con `ik_peso` en 0 el brazo vuelve a sus claves (o a su rotación guardada); desde la fase A de mejoras v2 ya no queda en la última pose de la IK.
    - Ejemplo: `herramientas/ejemplos/ik/` y, con dos personajes, `herramientas/ejemplos/mejoras_v2/fase_a/`.
  - **Agarre** (fase A de mejoras v2, `Agarre.js`): en un objeto de la escena, `agarre: [[t, "<mano>" | null, [dx, dy]?], ...]` hace que lo sostenga esa mano desde t. Sirve para pasar cosas de mano en mano sin calcular ninguna coordenada.
    - La mano es una parte de un dibujo de la escena o `"<instancia>::<parte>"`. `null` lo suelta: vuelve a sus claves o a su `en` (la mesa).
    - El punto del objeto que queda en la mano es su `ancla`. `[dx, dy]` lo corre desde el origen de la mano, en los ejes del dibujo (no gira con el antebrazo).
    - `agarre_gira: true` suma el giro de la mano (y el desfase gira con ella). `agarre_mezcla: ms` hace suave el cambio de mano y la llegada a la mesa.
    - Se calcula después de las claves, la IK y las instancias. Solo depende del instante, así que sirve para exportar en paralelo.
  - **Capa animable** (fase A de mejoras v2): `claves.capa: [[t, capa], ...]` cambia el orden entre hermanos en ese instante (siempre salta, no se interpola). Para pasar algo por detrás del cuerpo (el regalo a la espalda, la barra del salto), sin partirlo en dos.
    - Conviene poner `capa` explícita a los objetos que se cruzan, para saber qué número usar. Con `profundidad: true` en la escena, la capa solo decide cuando los pies están a la misma altura.
    - Cambiar la capa cuando el objeto **no** se superpone con el cuerpo: si no, salta de delante a detrás de golpe.
  - **Inercia** (fase 3): en una parte con `pivote` donde se sujeta, `inercia: {rigidez, amortiguacion, limite, fuerza}`. Sirve para pelo, colas, bufandas, orejas, antenas y carteles.
    - Las cadenas se arman con segmentos anidados, cada uno con su pivote.
    - **No** se le ponen claves a lo que cuelga: reacciona solo al movimiento con claves de la escena y de sus padres.
    - Ejemplo: `herramientas/ejemplos/inercia/`.
  - **Bucles dentro de un asset** (olas, nubes, estrellas, llamas; Sam, 2026-11-25):
    - **Por qué saltan:** un asset sin eventos se reproduce en bucle con su `duracion`. Si una parte en bucle (`bucle: "repetir"`) dura algo que no entra un número entero de veces en esa duración, al reiniciarse el asset la parte salta y "parpadea".
    - **Qué hace el compilador:**
      - sin `duracion`, el asset dura el mínimo común múltiplo de sus bucles (antes eran siempre 1000 ms);
      - con una `duracion` que no cierra, avisa: "el bucle dura … y no cierra con la duracion del asset".
    - **Cómo hacer algo que avanza** (agua, nubes, pasto): dibujarlo periódico, más ancho que la vista en un período, y **desplazarlo un período entero** con claves `x`. El último cuadro queda idéntico al primero. Interpolar entre unas pocas `formas` hace que "lata". Ejemplo: las olas de `ejemplos/sam/generar.mjs` (`asset_olas`).
  - **Sonido en bucle por un tramo** (epidemia de baile, 2026-11-26):
    - **La trampa:** en un clip con `bucle: true` y `recorte: [a, b]`, el motor repite el trozo `[a, b]` **hasta el final de la escena** (o del evento). El recorte no corta el clip en el tiempo.
    - **Cómo hacerlo:** para que un sonido en bucle suene solo entre t0 y t1, poner copias seguidas **sin** `bucle`, cada una con `recorte: [0, largo]` y la última recortada. Es la función `tramo` en `ejemplos/baile/sonido.mjs`.
  - **Cosas que tienen que encajar entre sí** (un bote sobre una ola, un sedal entre la caña y el pez, fase 9, `ejemplos/pesca/`): escribir el movimiento como funciones del tiempo en el generador y **muestrearlas en claves** (cada 50 ms, `lineal`).
    - Un "hilo" entre dos puntos que se mueven es un rect con pivote en un extremo y claves de `x`, `y`, `rotacion` y `escala_y`.
  - **Alas o mecanismos articulados** (fase 8, `ejemplos/dragon/`): una función genera las poses (con la misma cantidad de puntos por parte) y el morphing pasa de una a otra en bucle.
  - **Cámara con `temblor` y claves `x`/`y`:** el temblor se suma al movimiento de la cámara. Antes lo reemplazaba.
  - **Varios temblores:** `temblor` también acepta una lista: `[{desde, hasta, amplitud, entrada?, decae?, paso?}, …]`. `entrada` (ms) hace crecer la vibración de a poco, y `decae: false` la mantiene pareja hasta el final (por defecto se va calmando). Si dos ventanas se pisan, se suman.
  - **Derrumbes con la física** (fase 7, `ejemplos/demolicion/`):
    - Para **soltar piezas sin lanzarlas**, usar una explosión con `umbral: 0.5`, el centro muy lejos debajo del objeto y `radio` justo hasta la altura que se quiere soltar.
    - Varias ondas seguidas sueltan de abajo hacia arriba.
    - Las piezas no chocan entre sí: el polvo (partículas suaves grandes) tapa el montón final.
  - **Sombras proyectadas** (fase 4): en un objeto de escena, `sombra: [{luz: "luz_a", alcance: 560, aplastar: -0.3}, …]`.
    - La luz es un objeto vacío en el foco, o `[x, y]`, o `angulo` para el sol.
    - Con las luces contra el fondo, usar `aplastar` negativo.
    - Ejemplo: `herramientas/ejemplos/sombras/`.
  - **Paralaje (profundidad):** con `paralaje: f` (o `{factor: f, centro: [x, y]}`) el objeto ve una cámara amortiguada que se corre y hace zoom menos.
    - `f`: 0 es normal, 0,5 es lejos y 1 lo deja fijo en la pantalla.
    - `centro`: donde la capa se ve tal como está dibujada. Por defecto es donde mira la cámara al empezar. Con cortes de plano, conviene el centro de cada lugar.
    - Funciona con zoom y con cortes, sin copiar las claves de la cámara (antes se hacía a mano, como en "apocalipsis").
    - Solo va en objetos sin `padre`.
    - En el editor, el objeto se ve corrido respecto de su `en`.
    - Ejemplo: los fondos del Everest (`ejemplos/everest/escenas.mjs`) se parten en dos assets. "<Fondo> (lejos)" (cielo y montañas) va con `paralaje: {factor: 0.6, centro: [centro del lugar, 640]}`.
  - **Jerarquía:** un objeto de escena con `padre: "<otro objeto>"` va dentro del otro. Su `en` y sus claves `x`/`y` son relativos al origen del padre, y hereda la posición, la rotación, la escala, la opacidad y la visibilidad.
    - Un pivote sin dibujo es `{nombre: "Cabeza", en, partes: [], claves}`.
    - Los hijos se dibujan junto con el padre, en el orden de su `capa`, y **no se reordenan por profundidad** con el resto. Así se resuelve el problema de Lía sin desactivar `profundidad`.
    - En el editor, los hijos se ven al "entrar" al padre.
  - **Enganches** (IA-4): para que algo vaya **en la mano, la cabeza o el lomo** de un personaje, no se calcula su posición; se cuelga de esa parte.
    - En el asset: `enganches: {"mano": {parte: "brazo_del", en: [0, 56]}}`, con `en` relativo al origen de la parte (como el `en` de una parte hija).
    - En la escena: `{nombre: "copa", padre: "beto", enganche: "mano", partes: [...]}`, o `enganche: {parte: "cabeza"}` sin declararlo. El `en` del objeto es relativo al punto del enganche.
    - Sigue la posición, el giro, la escala y el espejo de la parte, también durante las acciones del asset.
    - **`girar: false`** (con `padre`): sigue la posición, pero no el giro de sus padres (conserva la escala y el espejo). Sirve para lo que **cuelga**: un farol, una bolsa, un cartel. Ejemplo: el farol de Frank en Bobbie (`ejemplos/bobbie/escenas.mjs`). Su `capa` lo ordena entre las partes hijas de esa parte (para que una copa quede detrás de los dedos).
    - `autoria.mjs catalogo` y el compilador conocen los enganches y las partes de cada asset, y avisan si no existen.
    - Ejemplo: `herramientas/ejemplos/enganches/`.
  - **Pasos de alto nivel** (IA-5, `Pasos.js`): en vez de calcular claves, describir lo que pasa. El compilador lo traduce a claves, acciones y objetos.

```json
"pasos": [
  {"caminar": "beto", "a": [580, 600], "desde": 300, "velocidad": 170, "luego": "Quieto"},
  {"tomar": "beto", "objeto": "copa", "enganche": "mano", "t": 3400},
  {"plano": "medio", "de": "beto", "desde": 3000, "hasta": 4000},
  {"caminar": "ana", "a": "beto", "desde": 4600, "luego": "Quieto"},
  {"mirar": "beto", "a": "ana", "t": 5200},
  {"soltar": "beto", "objeto": "copa", "t": 8200, "en": [610, 472]}
]
```

    - **`caminar`:** parte de donde esté (se encadenan) y se da vuelta solo. Pone "Caminar" si el asset la tiene; `luego` es la acción al llegar. Hacia un objeto, se detiene a `separacion` (120).
    - **`tomar` / `soltar`:** crean la copia colgada `copa@beto` y prenden una u otra copia. `soltar` necesita `en` (donde queda). Solo para objetos dibujados.
    - **`plano`:** `general` (cuerpo entero), `medio` (de la cintura arriba) o `primer` (cabeza). Usa la caja del asset; un asset guardado antes de IA-5 hay que recompilarlo para que la tenga.
    - **Supuesto:** los assets miran a la derecha sin espejo.
    - Si un paso se pisa con claves escritas a mano, es error: usar una cosa o la otra para cada propiedad.
    - Ejemplo completo: `herramientas/ejemplos/pasos/generar.mjs` (asset con acciones "Caminar" y "Quieto", y la escena "La copa").
  - **Relleno degradado:** `degradado: {tipo: "lineal", de: [x,y], a: [x,y], colores: [[0, "#…"], [1, "#…"]]}` o `{tipo: "radial", centro, radio, colores}`, en coordenadas de la parte. Va en partes y en objetos dibujados.
  - **Máscaras de recorte (`recortar: true`, Fase 3):** en un objeto o parte con relleno, su contorno pintado recorta mediante `ctx.clip()` a todas sus partes hijas (pupilas dentro del ojo, líquido dentro de un frasco, cortina o sombra dentro de una ventana). Soporta máscaras anidadas.
  - **Sesgo 2D (`sesgo_x`, `sesgo_y`, Fase 3):** inclinación en grados (`-85..85`, fija o animable en `claves.sesgo_x`/`claves.sesgo_y` y `claves_partes`) alrededor del ancla/pivote — ideal para inclinación al correr/frenar o árboles meciéndose con el viento.
  - **Interpolaciones expresivas (Fase 3):** además de `lineal`, `suave`, `entrar`, `salir` y `mantener`, las claves aceptan `rebote`, `elastico`, `rebasar` (*overshoot*) y curvas cúbicas `{bezier: [x1, y1, x2, y2]}` (con `x1`, `x2` en `0..1`).
  - **Cámara 2D con seguimiento suave (`camara.sigue`, Fase 3):** `sigue: "<objeto>"` o `{objeto, suavizado? (ms), desplazar?: [dx, dy], limites?: [x0, y0, x1, y1]}`. Sigue al objeto de forma determinista (funciona igual al saltar en la línea de tiempo o exportar), compatible con `paralaje`. Ejemplo completo de Fase 3: `herramientas/ejemplos/fase3/generar.mjs`.
  - **Resumen completo de mejoras 3D/2D (Fases 1A–3):** ver [`documento/mejoras_motor_3d_2d.md`](mejoras_motor_3d_2d.md).
  - **`desenfoque: px`** (luces, sombras suaves, niebla, fondo fuera de foco) y **`mezcla`**: `suma` o `pantalla` para brillos y luz, `multiplicar` para sombras, además de `superponer`, `aclarar` y `oscurecer`. Se heredan a las partes hijas y sirven también en instancias. Con el desenfoque de siempre, el relleno sale de color plano (el degradado se ignora).
  - **`desenfoque: "capa"` en la escena** (fase B de mejoras v2, **recomendado en historias nuevas**): cada grupo que empieza a desenfocarse se dibuja entero, con sus partes, en un lienzo aparte a resolución reducida, y se desenfoca de verdad. Conserva los degradados (los resplandores y las luces lejanas ya no salen como discos planos) y es más rápido al exportar (en Vuelo 143, escena 3: 3,3 s contra 2,3 s por 3 cuadros). El tamaño del desenfoque es el mismo. Sin el campo, todo queda como antes. Ejemplo: `herramientas/ejemplos/mejoras_v2/fase_b/`.
  - **`huecos`** (fase B de mejoras v2): en una parte o un objeto con forma, `huecos: [[[x, y], ...] | {rect | circulo | elipse | poligono, en?}, ...]` agrega contornos interiores que dejan ver lo de atrás (aros de ruedas, marcos, ventanas, arcos). Una máscara (`recortar`) con huecos también recorta con huecos.
  - **`suave: true`** (fase B de mejoras v2): el contorno se dibuja curvo por los puntos medios de sus lados (pasa cerca de los puntos, sin picos). Nubes, arbustos, copas de árboles y manchas con pocos puntos (regla 50).
  - **`pivote` en un objeto de la escena** (fase B de mejoras v2): gira y escala sobre ese punto (un farol que se mece colgado de su gancho) y no sobre sus pies (`ancla`), que siguen sirviendo para `en`, las claves x / y, el orden por profundidad y las sombras.
  - **Personajes expresivos y movimiento orgánico** (fase C de mejoras v2, `Organico.js`; ejemplo: `herramientas/ejemplos/mejoras_v2/fase_c/`). Todo depende solo del instante, así que se exporta igual en paralelo:
    - **`oscilar: {prop, amp, periodo, fase?}`** y **`ruido: {prop, amp, frecuencia?, semilla?}`** (uno o una lista), en partes y objetos: se SUMAN a lo que digan las claves. `prop`: `x`, `y`, `rotacion`, `escala`, `escala_x`, `escala_y`, `sesgo_x`, `sesgo_y`, `opacidad`. Respirar (`escala_y` 0.014 sobre el borde de abajo del torso), mecer flores o carteles, aleteo (`escala_x` de un ala), temblor de mano o cámara en mano. **Reemplazan a las claves horneadas cada 50 ms** (el documento pesa cientos de veces menos).
    - **`parpadeo: {cada?, duracion?, semilla?, cerrado?}`** en el ojo (con `pivote` en su centro): lo aplasta a ratos, en momentos que varían con la semilla. Los dos ojos con la MISMA semilla (parpadean juntos).
    - **`expresiones`** en cada parte de la cara: `{"<nombre>": "<forma>" | {forma?, x?, y?, rotacion?, escala_x?, escala_y?, opacidad?}}` (`x`, `y` y `rotacion` se suman; escalas y opacidad multiplican; la forma es una de sus `formas`, con los mismos puntos). El objeto (dibujo o instancia) elige con **`expresion: [[t, "<nombre>" | null, ms?]]`** (null = neutra; ms: lo que tarda el paso, 200). Ejemplo: boca `{sorpresa: "o", feliz: "sonrisa"}`, cejas `{sorpresa: {y: -8}}`, ojos `{feliz: {escala_y: 0.72}}`, mejillas `{feliz: {opacidad: 2.2}}`.
    - **`mirar_a: [[t, "<objeto>" | "<instancia>::<parte>" | [x, y] | null]]`** + **`mirar_ojos: {"<pupila>": radio_px}`** (+ `mirar_mezcla`, 250 ms) en el objeto: las pupilas se corren hacia lo que mira, hasta su radio. Pupila + radio caben dentro del blanco del ojo.
    - **`cinta: {puntos: ["<grupo>" | ["<grupo>", [dx, dy]], ...], grosor: g | [g0, g1, g2?]}`** en una parte SIN forma: el motor dibuja en cada cuadro una banda suave entre 2 o 3 articulaciones (hombro, codo, mano), con el codo redondeado y tapas redondas. Brazos y piernas sin cortes al doblar (reglas 8, 9 y 51). Lleva `color` / `degradado` / `borde`. Las articulaciones son partes encadenadas (`hombro > codo > mano`) con `pivote: [0, 0]` y claves de rotación; **no** las escondas con `visible: false` (escondería también a la mano): dales una forma mínima transparente. La mano va en un grupo dibujado DESPUÉS de la manga, y nace dentro de su puño (regla 67).
    - Un péndulo que cuelga (`inercia`, la bufanda) no reacciona a un salto vertical: para que rebote, el cuerpo tiene que moverse de costado o girar.
  - **Efectos de ambiente** (fase E1 de mejoras v2, `Ambiente.js`; ejemplo: `herramientas/ejemplos/mejoras_v2/fase_e/`). También dependen solo del instante:
    - **`clima: {tipo: "lluvia" | "nieve" | "polvo", cantidad?, zona?: [x0, y0, x1, y1], velocidad?, largo?, grosor?, viento?, semilla?, densidad?, piso?, salpicar?}`** en una parte (u objeto) sin forma, con `color` y `opacidad`: el motor dibuja las gotas, copos o motas en cada cuadro. Profundidad = varias capas: lejos (finas, lentas, poca opacidad, detrás), medio y cerca (gruesas, rápidas, delante de todo). `piso` + `salpicar` (capa) hacen salpicaduras donde cae la lluvia.
    - **`relampago: [[t, intensidad], …]`** en una parte: destello doble que se SUMA a su opacidad. Úsalo en un cielo claro con `mezcla: "suma"` detrás de la carpa o los edificios (los recorta) y en un velo delante de todo con poca intensidad (0.1–0.2), y un respingo del personaje unos 100 ms después. Más de 0.7 en el cielo lava todo el cuadro.
    - **Titileo de una lámpara:** `ruido` sobre `opacidad` (y un poco de `escala`) en su resplandor.
    - **Profundidad de campo:** `distancia` en cada objeto (0 = en foco; negativo = delante) + **`camara.foco: {plano: n | [[t, n, interp?], …], fuerza? (4), max? (14)}`** en la escena, con `desenfoque: "capa"`. Desenfoque extra = fuerza·|distancia − plano|, hasta max. Animando `plano` se pasa el foco de un objeto a otro.
    - **`estilo.color: {saturacion? (1), temperatura? (-1 frío … 1 cálido), tinte?: "#hex", fuerza?}`** (animable en las claves del estilo): da el color de la escena. Con `color` también se aplican `brillo` y `contraste`.
    - Las patas que nacen dentro del cuerpo van en una capa por DEBAJO del cuerpo; si van encima, su borde de arriba se ve como un rectángulo sobre la panza.
  - **Cine** (fase E2 de mejoras v2; ejemplo: `herramientas/ejemplos/mejoras_v2/fase_e2/`):
    - **`gestos: [{tipo, t, duracion?, fuerza?}]`** en un objeto o parte (con `pivote` donde apoya; en un objeto, los pies): principios de animación sin escribir claves de escala. `anticipacion` (se aplasta antes de t y suelta en t), `estirar` (se estira justo después de t: al despegar o al caer rápido), `aterrizar` (se aplasta al tocar el piso en t y rebota hasta quedar quieto), `asentarse` (`prop`, `amp`: lo que sigue moviéndose al detenerse, como una antena, un pelo o una cola). Un salto: `anticipacion` + `estirar` en el despegue y `aterrizar` en la llegada, con claves `y` "salir" al subir y "entrar" al bajar.
    - **`estela: true | {copias?, paso?, opacidad?, desenfoque?}`** en un objeto sin padre: desenfoque de movimiento. Al compilar se ponen debajo copias suyas con las claves atrasadas; quieto no se ven. Para lo rápido: una pelota, un golpe, un avión.
    - **`camara.movimientos: [{tipo: acercar | alejar | paneo | grua, desde, hasta, a?, zoom?, arco?, curva?}]`**: se vuelven claves de la cámara ("suave" por defecto). `grua` va por un arco (`arco` px). Se pueden juntar (`alejar` + `grua` en el mismo tramo).
    - **`camara.mano: true | {amplitud?, velocidad?, desde?, hasta?, semilla?}`**: cámara en mano, un vaivén lento que se suma al resto. 3 a 6 px alcanzan.
    - **`estilo.pelicula: {grano?, vineta?, parpadeo?, rayas?, polvo?}`**: textura de cine, siempre suave (grano 0.05, rayas 0.1 como máximo).
    - **`estilo.transiciones: [{tipo: iris | barrido | fundido, sentido: abre | cierra, desde, hasta, centro?: [fx, fy], direccion?, color?, borde?}]`**: van encima de todo. "cierra" deja tapado hasta la siguiente; si la primera es "abre", la escena empieza tapada. Para unir dos escenas, la primera cierra y la siguiente abre (en el iris, sobre el personaje).
    - La sombra de un personaje que salta no es una parte suya: es un objeto aparte que sigue su `x`, se queda en el suelo (`claves.capa` si pasa detrás de algo) y se achica y aclara cuando él sube.
  - **Movimientos reales** (fase F de mejoras v2, `herramientas/movimiento/`; ejemplo: `herramientas/ejemplos/mejoras_v2/fase_f/`): gestos sacados de captura de movimiento de personas (base de CMU) para saludar, sentarse, saltar...
    - **Catálogo:** `herramientas/movimiento/gestos/<nombre>.json` (hoy: `saludar` de frente, `sentarse` y `saltar` de perfil). Cada uno guarda de qué grabación salió y su licencia.
    - **Cuerpo con esqueleto:** `cuerpo(n, {vista, en, alto, ropa, prefijo})` (`movimiento/cuerpo.mjs`): pelvis > torso > cabeza / hombro > codo > mano y pelvis > cadera > rodilla > tobillo, con brazos y piernas en cinta. Un personaje propio sirve si sus partes se llaman igual (o con `partes` para renombrar) y cuelgan igual: brazos y piernas hacia abajo en reposo, torso y cabeza hacia arriba.
    - **Usarlo en un generador:** `aplicarGesto(objeto, cargarGesto("sentarse"), {desde, alto, raizEn: "pelvis", pies: piesCuerpo(alto), prefijo?, lado?, intensidad?, velocidad?, mezcla?, partes?})`. `raizEn` mueve la pelvis con la cadera del actor y `pies` corrige su altura para que el pie apoyado toque el piso (si no, el cuerpo dibujado, con otras proporciones, flota o se hunde). Entra y sale suave desde la pose que tenga.
    - **De frente las piernas pueden salir cruzadas** (el actor no estaba justo de frente): usar solo del torso para arriba (`partes: {cadera_i: null, ...}`). De perfil se lee mejor todo el cuerpo.
    - **El catálogo crece cuando una historia lo necesita** (regla del usuario, 2026-12-26): nada de descargar por adelantado.
    - **Agregar un gesto:** buscarlo en el índice de la base (`cmu-mocap-index-text.txt` del repositorio una-dinosauria/cmu-mocap), **pedir permiso para descargarlo** (nombre, origen y tamaño) a `herramientas/movimiento/fuentes/` (fuera del repositorio), mirarlo con `node herramientas/movimiento/revisar.mjs <bvh> --vista perfil --cada 0.25 --hoja /tmp/x.png` para elegir el tramo (el cuadro 0 de CMU es una pose de calibración en T), sumarlo en `GESTOS` de `catalogo.mjs` y correr `node herramientas/movimiento/catalogo.mjs <nombre>`.
  - **Partículas:** `suave: "si"` (bordes difusos), `opacidad` (máxima, 0.9 por defecto) y `mezcla: "suma" | "pantalla"`. Con `suave` y `suma` la niebla y el fuego dejan de verse como manchas.
    - **Rendimiento (optimizado en Fase 2):** las partículas `suave: "si"` ahora usan un caché acotado de sprites pre-renderizados (`drawImage` en lugar de `createRadialGradient` por partícula en cada cuadro), las sombras 2D/3D reutilizan un pool de lienzos offscreen con caja ajustada al área de sombra y `obtenerPuntosContorno` usa un índice `Map` cacheado por `WeakMap`. Aun así, con cientos de partículas conviene probar la fluidez en el navegador.
    - **Lluvia:** las partículas son puntos redondos y no se leen como lluvia. Conviene usar trazos finos inclinados que caen en bucle, cada uno desfasado (`lluviaTrazos` en `ejemplos/bobbie/escenas.mjs`).
    - **Rectángulos de niebla o luz:** las partes llevan borde; en un velo con degradado se ve como una línea. Usar `borde: "rgba(0,0,0,0)"`.
    - **Decorados de muchos bloques:** una franja (suelo, muro) conviene como un rectángulo por fila, más líneas de grilla y unas manchas, y no como un bloque con textura por celda. Cada parte cuesta en cada cuadro (`ejemplos/bloques/generar.mjs`, `franja`).
  - **Boca desde un audio:** `node herramientas/labios.mjs voz.wav --formas a=a,e=e,i=i,o=o,u=u,m=m,f=f,cerrada= --desfase <ms>` devuelve `claves.forma` listas para pegar en la parte de la boca.
    - Detecta silencio, las 5 vocales (por formantes), las fricativas (f/s) y los cierres breves (m/b/p).
    - Solo lee **WAV**; un MP3 hay que convertirlo antes.
    - Funciona mejor con una voz limpia. Probado con voces sintéticas de 100 a 260 Hz (`pruebas/labios.test.mjs`).
  - **Límite de tamaño:** el backend acepta hasta 15 MB por request (antes eran 100 kB, unas 500 figuras).
  - **Regresión visual:** `node herramientas/pruebas/regresion.mjs guardar /tmp/base.json` antes de tocar el motor y `… comparar /tmp/base.json` después. Dibuja **todos** los documentos de la base y lista los que cambiaron.
- **Para modificar algo existente:** `descompilar` → editar el JSON → `validar` → `actualizar --id` (con respaldo automático). Lo que no es un polígono simple sale como `crudo` (figuras tal cual): se puede dejar como está.
- **Sonido** ([`planeacion_sonido.md`](planeacion_sonido.md)): por nombre de sonido del proyecto (`autoria sonidos` los lista).
  - Escena: `sonidos: [{sonido, t, volumen?, bucle?, evento?}]` (sin `evento`, a la pista de la escena) y `sonido: "lleva" | "no_lleva"`.
  - Objetos y efectos: `sonidos`, `reacciones` (`"al_disparar": "Bang"`; disparo: `al_disparar` y `al_impactar`; explosión: `al_detonar`; objetos con física: `al_soltarse` y `al_tocar_suelo` con `max`) y `sonido` (marca).
  - Instancias: `audio: {volumen, silencio}`. Asset: `sonidos` (con `evento`), `reacciones` (las heredan sus instancias) y `marcas: {evento: marca}`.
  - **Si el usuario no pidió generar el audio:** si falta un sonido, `crear` o `actualizar` con `--crear-pendientes` lo deja **pendiente** (o `autoria sonido-pendiente "Ladrido" --nota "corto y seco"`), y el seguimiento le avisa al usuario que lo suba.
  - Marcar `"no_lleva"` lo que no debe sonar, para que el seguimiento no avise.
  - `reporte.mjs` lista los clips con sus instantes, incluidos los de la física.
- **Validar siempre antes de crear:** los errores dicen qué parte falla y qué valores son válidos.
- `crear` **nunca sobrescribe**: aborta si el nombre ya existe en el proyecto.
- **Revisar el resultado con el render**, que usa el motor real, igual que el editor. Después, abrir el editor una vez para confirmar.
- **No modificar documentos del usuario** sin pedirlo. Para probar, crear con la llave nombres `prueba_…` y **borrarlos al final** con `borrar` (se lleva su dibujo y sus versiones). Nunca apuntar `borrar` a documentos del usuario.
- Formato interno (por si hace falta tocarlo a mano): polígono = una RECTA por lado (`atributos: {x1, y1, x2, y2, cx, cy}` relativos a su centro) más un contorno `lista_pintado[0].elementos = [[{nombre, componente: "PUNTO1"}, …]]`.

## 5. Cómo verificar (y trampas conocidas)

0. **Mirar con ayudas** (`planeacion_autoria_ia.md`, IA-1). `render.mjs` y `pruebas/render_memoria.mjs` aceptan:
   - `--zona x,y,w,h`: una zona **del mundo**, dibujada a la resolución de salida (no un recorte en píxeles);
   - `--zona objeto:<nombre>[,margen]`: sigue la caja del objeto en cada instante;
   - `--cajas [a,b]`: caja y nombre de cada objeto; `--rejilla 100`: coordenadas del mundo;
   - `--lista`: por instante, la cámara y los objetos que se ven (caja, plano, acción, opacidad).
   Empezar por `--cajas --rejilla 200 --lista` en lugar de adivinar posiciones por el dibujo.
000. **Correcciones del usuario** (IA-6): antes de corregir una escena, leer sus notas con `node herramientas/notas.mjs "<escena>" --recortes /tmp/render/notas`. Cada nota trae el instante, el punto, el objeto o la parte y una imagen de la zona. Al terminar, responder cada una: `notas.mjs "<escena>" --responder <id> --texto "qué se hizo" --resuelta` (con llave). `actualizar` no borra las notas.
00. **Validar antes de crear** (IA-2): `node herramientas/reporte.mjs --carpeta <dir> --escena x.json` revisa los archivos del generador sin guardar nada (o `reporte.mjs "<escena>"` una ya guardada). Los avisos tienen nivel: `error` (sale con código 1), `aviso` y `revisar`. Revisa textos fuera de cuadro, globos que se tapan o de alguien que no se ve, voces que se pisan, partes que se ocultan y no vuelven, y claves después del final. Corregir los `error` antes de crear; los `revisar`, confirmarlos contra el guion.

1. **Probar como el usuario:** abrir `/evento/:id` y **esperar a que cargue solo**. No forzar cuadros con `procesarEventoLienzo()`: eso escondió que el editor no cargaba ninguna escena (referencia circular en la copia JSON del motor).
2. Chrome **frena la pestaña** si no está visible: las capturas fallan o el reloj va a 1–2 cuadros por segundo. Medir con `requestAnimationFrame` antes de culpar al editor.
3. La **sesión vence** (401 "no autenticado", o el editor queda vacío con el error "reading 'token'" en la consola). Reingresar desde `/` (borrar la cookie `usuario`). **Revisar siempre que `await __editor.listo()` dé `true`**: si da `false`, la escena no cargó y todo lo que se pruebe después sale en blanco. Un `alert` de error **congela la pestaña**: cerrarla.
4. Hook de desarrollo: `window.__editorEvento = {evento, lienzo}`. Datos útiles:
   - `edicion.fisica.estadosEn(t)`, `edicion.valorPropiedad(n, prop, t)`, `edicion.rectCamara()`;
   - `lienzo.configuracion_lienzo.vista_camara = true` para ver por la cámara;
   - `window.__miniatura` para dibujar miniaturas de prueba.
   - **Modo prueba** (Fase A6): abrir `/evento/:id?prueba=1`. No avisa al cerrar, y `alert`/`confirm`/`prompt` van a la consola (no congelan la pestaña). `window.__editor`: `await listo()` (escena y assets cargados), `irA(segundos)`, `estado()`, `await capturar(ancho)` (PNG en dataURL de lo que ve la cámara en ese instante) y `historial()`.
5. **Física:** revisar dónde terminan las piezas (`estadosEn(t)`); las livianas vuelan lejos. Valores que funcionaron:

   | Efecto | fuerza | radio | Notas |
   |---|---|---|---|
   | Explosión | ≈ 1150 | ≈ 1000 | |
   | Disparo (pieza) | ≈ 600 | | |
   | Disparo (objeto) | ≈ 380 | | |
   | Tornado | 1300 | 240 | elevación 3000 |

6. Al terminar, comprobar que los documentos originales siguen iguales (cantidad de grupos, `countDocuments`).
7. **Trampas del formato y de la autoría:**
   - **`pivote` en un objeto de primer nivel** (Vuelo 143, fase L2, 2026-12-24): un objeto suelto de la escena **ignora `pivote`**: gira y escala sobre su origen (`en`). Probado: un cuadro en (320, 320) con `pivote: [320, 320]` y 45° terminó en (0, 452); el mismo dentro de un grupo giró en su lugar. Una cabeza que debía girar desde la nuca se fue ~150 px al rotar 8°. Lo que gira sobre un punto propio va **dentro** de un grupo: `G("x_o", [0, 0], [G("x", [0, 0], partes, {pivote, claves})])`. Ejemplo: `piloto` en `vuelo143/lugares.mjs`.
   - **`subir` actualiza por nombre** (Sin remitente, 2026-12-24): si ya hay una escena con el mismo nombre en el proyecto, `autoria.mjs subir` la REEMPLAZA (con respaldo en `versiones_eventos`) y no hace caso de `--capitulo`. Para tener una versión aparte hay que cambiarle el nombre. Antes de re-subir, comprobar que el usuario no la editó: en el respaldo, `fecha_actualizacion` tiene que ser igual a `fecha_creacion`, o si no, descompilar y comparar.
   - **Desenfoque y lugares lejanos** (Vuelo 143, escena 3, 2026-12-24; **corregido en el motor**): el desenfoque dibuja la figura lejos y deja solo su sombra borrosa. Con una distancia fija (20 000 px del lienzo), lo que quedaba justo a esa distancia a la derecha (las nubes de otro plano) se veía nítido dentro del cuadro, solo a ciertos tamaños (1080 de ancho sí, 180 no). `ImprimirAnimacion.pintarGrupoAnimacion` ahora calcula la distancia según la figura. **Revisar a tamaño de exportación:** un render chico puede no mostrar errores que dependen del tamaño del lienzo.
   - **Resplandor dentro de un grupo con desenfoque** (Sin remitente, 2026-12-24): el desenfoque pinta cada figura con su color plano (la sombra borrosa no lleva degradado), así que un `resplandor` (círculo con degradado radial) dentro de un grupo borroso sale como un **disco lleno**. Las luces van fuera del grupo con desenfoque. **Desde la fase B de mejoras v2 se evita con `desenfoque: "capa"` en la escena.**
   - **Campos nuevos del pintado en el backend** (fase B de mejoras v2, 2026-12-26): `lista_pintado` tiene su propio esquema en `backend/modelo/Animacion.js`; `huecos` y `suave` se descartaban en silencio hasta agregarlos ahí. **Después de subir algo con un campo nuevo, mirarlo en Mongo**, también los campos anidados.
   - **Degradado de un círculo o una elipse:** sus coordenadas son locales, desde el centro de la pieza (`lin([0, -ry], [0, ry], ...)`), no las del cuadro. Con las del cuadro, toda la pieza toma el primer color: las cabezas de los pilotos salieron claras, como calvas.
   - **Claves x/y de una PARTE:** si la parte tiene `en` (un círculo, por ejemplo), son su **posición** en el asset. Si es un polígono
     sin `en`, son un **desplazamiento**. Para animar algo pequeño que se mueve (vaho, chispas), usar polígonos sin `en`.
   - **La caja de una parte incluye a sus hijas invisibles** (opacidad 0). El globo que apunta a "cabeza" se corre si la cabeza tiene
     un haz de luz apagado. Usar `parte: "<otra>"` en el diálogo.
   - **Dos claves con el mismo t** dan error ("dos claves de x en t=0"). Al armar claves en un bucle, no repetir el primer instante.
   - **`actualizar` necesita el id exacto.** `subir` lo busca solo. A mano: en `catalogo`, la línea es
     `asset  <nombre>  <id>` (las escenas: `escena <nombre>  <id>`); buscar `"  <nombre>  "`, con los dos espacios, para no
     confundir "Alpinista Hall" con "Alpinista Hall (campamento)".
   - **Un sonido lo reemplaza solo la llave que lo creó.** Con llaves temporales, un sonido de otra fase no se puede pisar: subirlo
     con otro nombre.
   - **Nunca escala 0** (ni `escala_x`/`escala_y` en 0, fija o al inicio de las claves): el render deja de dibujar todo lo que viene después. **Tampoco una escala muy chica**: con `escala_y` 0,02 en un grupo con degradado, en todos los cuadros anteriores dejaron de verse los textos de la escena, incluso los de otros planos (Vuelo 143, escena 2, los tanques). Usar 0,1 como mínimo y esconder la pieza con `opacidad` hasta que crezca.
     en la lista, sin error. Para que algo aparezca creciendo, empezar en 0,02 con `opacidad: 0` y encenderla en el mismo instante.
   - **`| tail -1` esconde los errores**: buscar "ERROR" en la salida completa.
8. **Agregar un campo nuevo al motor** (una capacidad general, no un truco para un caso):
   1. el motor (`src/Clases/...`);
   2. el compilador (validación con mensajes claros y doc en su cabecera) y el descompilador (`CONOCIDOS` y la vuelta);
   3. **el esquema del backend**, `backend/modelo/Animacion.js` (`grupoFigurasSchema`). **Si no, la base lo descarta en silencio**:
      el render en memoria lo muestra y el de la base no. Pasó con `tres_d` y con `paralaje`;
   4. una prueba en `herramientas/pruebas/` (`npm run pruebas`);
   5. la regresión visual: antes del cambio, `node herramientas/pruebas/regresion.mjs guardar /tmp/base.json`; después,
      `... comparar /tmp/base.json`. Lo que ya existía no debe cambiar;
   6. esta guía.

## 6. Al entregar
- Decir qué se creó (nombres e ids) y cómo verlo (desde la lista de eventos del proyecto; Cámara → Vista de cámara → ▶).
- Si algo no se probó, decirlo explícitamente.

## Organización: capítulos (documento/planeacion_organizacion.md)

- **Assets:** son de todo el proyecto, no van en capítulos, y cualquier escena los usa. `--capitulo` con un asset da error.
- **Historias con varias escenas:** crea cada escena con `--capitulo "<nombre>"`. Va quedando al final del capítulo, en el orden en que la creas. El usuario las reordena en la pestaña Escenas.
- **El tipo del catálogo** es el mismo que muestra la página del proyecto: el automático, o el que el usuario eligió a mano. Una escena marcada a mano como asset aparece como asset.

## Globos de diálogo y formato vertical (planeacion_zorro_cuervo.md)

- **Vertical 9:16 (TikTok):** `"camara": {"tamano": [720, 1280]}`. Sin `centro`, la cámara queda en `[360, 640]`. La escala del dibujo es la de siempre (720 de alto en horizontal); la resolución del video (1080×1920) se elige al exportar.
- **Diálogos:** en la escena, `"dialogos": [...]`:

```json
"dialogos": [
  {"texto": "Había una vez…", "desde": 0, "hasta": 3000, "estilo": "narrador"},
  {"quien": "zorro", "texto": "¡Qué plumas tan brillantes!", "desde": 2500, "hasta": 6500},
  {"quien": "cuervo", "texto": "¿Será verdad?", "desde": 5000, "hasta": 8500, "estilo": "pensamiento"},
  {"quien": "cuervo", "texto": "¡CRAAA!", "desde": 8500, "hasta": 10500, "estilo": "grito"}
]
```

  - `quien` es el **nombre de un objeto** de la escena (o el del asset instanciado). El globo lo sigue y la cola apunta a la **parte `cabeza`** del asset, si la tiene; si no, a lo alto del objeto entero.
  - `parte: "boca"` apunta a otra parte, y `desplazar: [dx, dy]` corre la punta. Conviene que los personajes nuevos tengan una parte llamada `cabeza`.
  - **Estilos:** `dialogo` (el de siempre), `grito`, `pensamiento` y `narrador`. El narrador no lleva `quien`: es una franja arriba, o abajo con `posicion: "abajo"`.
  - `velocidad`: letras por segundo, 28 si no se indica; con 0 el texto aparece de una vez.
  - `lado`: `"arriba"` o `"abajo"`. Si el globo no cabe en el cuadro, cambia de lado solo.
  - El tamaño del texto se calcula sobre lo que ve la cámara: con zoom se lee igual.
  - El compilador avisa si un texto no alcanza a escribirse y quedar 0,8 s antes de `hasta`.
- **Texto en la escena** (estilo `"texto"`): letras que viven en el mundo, sin globo, como un monitor, un holograma o palabras en el aire.
  - `{estilo: "texto", texto, desde, hasta, en: [x, y], tamano, color?, fuente?: "sans" | "serif" | "mono", ancho?, alinear?: "izquierda" | "centro" | "derecha", cursor?: true, resplandor?: px, velocidad?, entrada?: ms, salida?: ms}`.
  - **Fundidos:** `entrada` (120 ms por defecto) y `salida` (220 ms por defecto) son los fundidos de aparición y de desaparición; con 0 el corte es de golpe. Para un **contador** (un texto por valor, cada uno de ~100 ms) usar `entrada: 0, salida: 0`, o no se ve nunca entero. Ver `contador()` en `herramientas/ejemplos/comun/papel.mjs`.
  - **Coordenadas:** sin `quien`, `en` es una posición del dibujo. Con `quien` (y `parte`), es relativa al centro de la caja de ese objeto o parte, y el texto lo sigue.
  - **Tamaño:** `tamano` y `ancho` están en px del dibujo, así que el texto se agranda con el zoom, como cualquier objeto (los globos, en cambio, se leen siempre igual).
  - **Cursor:** `cursor: true` dibuja un bloque que sigue a la última letra y parpadea cuando termina de escribirse.
  - **Voz:** `voces.mjs` le da voz como a cualquier diálogo, según el reparto de `quien`.
- **Para revisar:** `render_memoria` con `--t` o `--gif`; los globos salen igual que en el video.

## Una escena, varios formatos y posiciones relativas al cuadro (planeacion_autoria_ia.md, IA-3)

- **No copiar la escena para el vertical.** Usar `formatos`, con solo lo que cambia (ejemplo: `herramientas/ejemplos/formatos/escena.json`):

```json
"formatos": {"vertical": {"nombre": "Atardecer (vertical)", "camara": {"tamano": [720, 1280], "centro": [640, 300]},
  "objetos": {"arbol_lejano": null, "casa": {"en": [600, 560]}}, "dialogos": {"1": {"texto": "Formato vertical"}}}}
```

  - Cada parche se mezcla con lo que reemplaza (un nivel: `claves` reemplaza todas las claves). `null` lo quita y `agregar: {objetos, efectos, dialogos}` suma.
  - Se crea con `autoria.mjs crear escena.json --formato vertical` y se revisa con `--formato vertical` en `render_memoria.mjs` y `reporte.mjs --carpeta`.
- **Posiciones relativas al cuadro:** `en: {cuadro: "arriba-derecha", desplazar: [-60, 70]}`.
  - Lugares: `arriba|centro|abajo` - `izquierda|centro|derecha` (y `centro`), en el borde de la **zona segura**. `[fx, fy]` es una fracción del cuadro entero.
  - **Objetos y efectos:** el punto es de lo que ve la cámara en `t` (0 por defecto), y queda fijo en el mundo. En instancias, son los pies.
  - **Textos sin `quien`:** quedan **pegados a la pantalla** (títulos, créditos, subtítulos). Su tamaño, `ancho` y `desplazar` van en px del video y se alinean según el lugar.
  - Usar `cuadro` para todo lo que depende del encuadre (sol, títulos, estrellas en las esquinas). Así no hay que recalcularlo en cada formato.
- **Zona segura** (`zona_segura: {arriba, abajo, izquierda, derecha}` en fracción): por defecto 5 % en horizontal; en vertical 6 % a los lados, 12 % arriba y 20 % abajo.
- **Guías en el editor (fase D de mejoras v2):** botón del teléfono en la barra (o *Ver → Guías de encuadre 9:16*). Muestra en el lienzo los tercios, la zona segura del vertical con la interfaz de las apps teñida y, si la escena es horizontal, un recorte 9:16 centrado. Solo se ven en el editor; no se guardan ni se exportan (`src/Clases/EditorEvento/Guias.js`).
- **Forma de onda en la línea de tiempo (fase D):** si la escena tiene sonidos, la línea de tiempo suma una fila "♪ Audio" con la onda de todos los clips (voz, música, efectos; el más fuerte en cada punto) y una marca con el nombre donde empieza cada clip. Sirve para alinear cortes y gestos con la voz sin scripts (`src/Clases/Sonido/Onda.js`).
- **Textos:** `vertical: "arriba" | "centro" | "abajo"` decide si el texto cuelga del punto, se centra o crece hacia arriba. Sin `vertical`, la primera línea queda centrada en `en`, como antes.

## Acciones de una instancia (planeacion_zorro_cuervo.md, fase 3)

- **Un personaje con varias acciones** = un asset con un **evento por acción**: ventanas de su línea de tiempo con claves (`eventos` tal cual en el asset; ver `ejemplos/zorro/generar.mjs`, `armarAcciones`).
- **En la escena**, `acciones: [[0, "Caminar"], [1500, "Olfatear"], [6900, "Atrapar", false]]` cambia de acción en el tiempo. Cada acción empieza desde su comienzo. Con `false` se reproduce una sola vez y queda en su última pose.
- **Claves de una parte en una instancia:** `claves_partes: {boca: {escala_y: [[t, v]], peso: [[t, 0..1]]}}` anima una parte del asset solo en esa instancia (t de la escena). `peso` mezcla con la animación del asset.
- **Boca desde la voz:** en `voces`, `kiru: {..., boca: {parte: "boca", prop: "escala_y", cerrada: 0.22, abierta: 1}}` (o una lista de partes). `voces.mjs` escribe esas `claves_partes` desde el volumen de cada línea.
- **Las poses** conviene escribirlas como funciones del tiempo local, muestreadas cada 50 ms y periódicas en las acciones en bucle, para que el bucle no salte. El párpado y la boca van con `formas`, y lo que aparece y desaparece (el queso en la boca) con `opacidad`.
- **Assets del proyecto "El zorro y el cuervo":**
  - **Zorro:** mira a la derecha. Boca en `[150, -118]` desde los pies, con la cabeza derecha.
  - **Cuervo:** mira a la derecha; en la escena se usa con `espejo`. Punta del pico en `[70, -92]`.
  - **Árbol del cuervo:** percha en `[-232, -628]`.
  - **Bosque:** suelo en y = 0.

## 3D proyectado (planeacion_3d.md)

Solo por la API: el editor no tiene controles para esto. Todo es opcional; sin `tres_d` en la escena, nada cambia.

- **Activar:** en la escena, `tres_d: true` o `tres_d: {cerca?, lejos?, luz?, piso?, zbuffer?, niebla?, contorno?}`. Lo que queda más cerca que `cerca` (10 por defecto) o más lejos que `lejos` no se dibuja, igual que lo que queda detrás de la cámara.
- **Z-buffer por software (Fase 1A):** con `tres_d: {zbuffer: true}`, sólidos, terrenos, cartones 2D, sombras 3D y partículas se resuelven con profundidad exacta píxel a píxel (`1/z`). Resuelve sólidos de objetos distintos que se atraviesan y personajes/objetos que pasan detrás de una cresta de `terreno`, sin cambiar las escenas existentes que no lo activen. También suprime el aviso `atraviesa` del compilador. Ejemplo: `herramientas/ejemplos/tres_d/zbuffer/generar.mjs`.
- **Niebla por profundidad (Fase 1B):** `tres_d: {niebla: {color?, desde?, hasta?, densidad?, claves?: {desde?, hasta?, densidad?}}}` funde progresivamente sólidos, cartones y partículas hacia `color` según la distancia a la cámara (píxel a píxel con `zbuffer: true`, por cara/objeto en modo pintor). En cualquier objeto o parte, `sin_niebla: true` lo excluye de la niebla (útil para el sol, el cielo o focos).
- **Contorno cel-shading (Fase 1B):** `tres_d: {contorno: true | {color?, grosor?, umbral?}}` dibuja líneas de tinta en las siluetas y pliegues (`>= umbral` grados, 35° por defecto) de los sólidos (respetando oclusión en Z-buffer). Se puede sobreescribir o desactivar por objeto con `contorno: false | {...}` (por ejemplo, `contorno: false` en el suelo o el mar).
- **Jerarquía 2D+3D unificada (`Mat4`) y `escala_z` (Fase 1B):** los objetos y partes aceptan `escala_z` (fija o en `claves.escala_z`) para escalar su profundidad independientemente. Cuando un padre gira en 2D (`rotacion`) y un hijo tiene giro 3D (`rot_x`/`rot_y`), el motor compone la jerarquía completa con matrices 4×4 (`Mat4.js`) sin desalinear los ejes.
- **Ejes:** `x` a la derecha, `y` hacia abajo, `z` hacia adentro (positivo = más lejos). Con la cámara por defecto, el plano `z = 0` se ve **exactamente** como en 2D.
- **Objetos, partes y efectos:**
  - `z: 800` y claves `z`;
  - la `z` de una parte se **suma** a la de su objeto;
  - sin giro son **cartones**: siempre de frente a la cámara, se agrandan y achican alrededor de sus pies (su ancla).
    - **Ojo con lo fijo:** una pared, un monitor o un cartel plano sin giro también es cartón, y al girar la cámara parece que se da vuelta hacia ella. Con `rot_y: 0.01` (un giro invisible) se proyecta como un plano de verdad. Ver la regla 20 de `reglas_animacion.md`.
- **Giro 3D** (fase 2) de objetos y partes: `rot_y` (sobre el eje vertical; + = el lado derecho se aleja) y `rot_x` (sobre el horizontal; + = el borde de arriba se aleja), ambos con claves y `bucle`.
  - **Pivote:** giran alrededor de su ancla: los pies en los objetos, `pivote` en las partes. Para una puerta, el pivote va en la bisagra.
  - **Jerarquía:** los giros se encadenan. El picaporte, hijo de la hoja, gira con ella.
  - **Perspectiva:** el lado que se aleja se ve más chico, como un trapecio; el dibujo pasa cada punto por la proyección.
  - **De espaldas:** por defecto se ve el dibujo espejado. `dorso: "oculto"` no lo dibuja.
  - **Frente y reverso:** partes con `cara: "frente"` o `cara: "atras"`, cada una se ve solo de su lado. **Ojo** (¿Cómo llegué aquí?, 2026-12-22): en la práctica, la cara de atrás **no** salió espejada por el motor (el escudo del revés hubo que dibujarlo espejado a mano), y una pieza chica con `en` propio se ordenó por su ancla y quedó **detrás** del fondo de su misma cara. Las piezas chicas encima de un fondo van con coordenadas absolutas, sin `en`. Ejemplo: `escudo()` en `comollegue/mundo.mjs`. La de atrás se dibuja **como se ve desde atrás** y el motor la refleja (ejemplo: la carta de `herramientas/ejemplos/tres_d/giros/`). Sin giro, la cara de atrás no se ve.
  - **Límites:** los giros 3D se aplican después de la rotación 2D de toda la cadena. Si un objeto girado atraviesa a otro, el orden por distancia puede fallar: el pintor no corta polígonos.
- **Sólidos** (fase 3): en objetos y partes, `solido: {...}` en vez de una forma, con `color` (el color base; la luz lo sombrea por cara). Coordenadas desde los pies, `z` hacia adentro:
  - `{tipo: "caja", ancho, alto, fondo, caras?: {frente, atras, izquierda, derecha, arriba, abajo}}`: apoyada en el piso y centrada en x y z. `frente` mira a la cámara;
  - `{tipo: "cilindro", radio, alto, lados? (24), caras?: {costado, arriba, abajo}}`: eje vertical. Para una rueda, `rotacion: 90` (la rotación 2D gira sobre el eje z);
  - `{tipo: "esfera", radio, divisiones? (12)}`: apoyada en el piso, con caras planas;
  - `{tipo: "suelo", ancho, fondo, cuadros?, colores?: [c1, c2]}`: plano horizontal desde `z = 0` hacia adentro (damero con `cuadros`). **Siempre se dibuja detrás de lo que tiene encima**, porque se ordena por su borde más lejano;
  - `{tipo: "extruir", forma: [[x, y]...], fondo, caras?: {frente, atras, costado}}`: una forma 2D con grosor (una casa con techo a dos aguas es un pentágono).
  - `{tipo: "terreno", ancho, fondo, cuadros? (24, hasta 64), alturas?, picos?, ruido?, bandas?, roca?}` (Everest 3D, fase 2): una **malla de alturas** sobre el mismo rectángulo que el `suelo` (x centrado, z desde 0 hacia adentro), para montañas, dunas o colinas. Cada cuadro son dos triángulos con su luz (estilo low poly). La altura sube hacia `-y` y es la suma de:
    - `alturas: [[...], ...]`: una tabla de al menos 2 × 2, con filas de cerca a lejos y cada fila de izquierda a derecha. Se interpola sobre todo el rectángulo. Para formas a medida (una cresta, un mar de nubes plano), **calcular la tabla en el generador** con una función;
    - `picos: [{x, z, alto, radio, forma?: "suave" | "cono"}]`: cuando se tocan, cuenta el más alto;
    - `ruido: {alto, escala?, semilla?}`: rugosidad, siempre igual con la misma semilla.
    - **Color:** `bandas: [[altura, color], ...]` pinta cada cara según su altura media (por ejemplo, nubes abajo y nieve arriba), y `roca: {color, pendiente? (40)}` pinta las caras más empinadas que esos grados.
    - **Apoyar algo encima:** `Solidos.alturaTerreno(def, x, z)` (de `cargarMotor()`) da la altura de la superficie dibujada en coordenadas locales: `y = -alturaTerreno(...)`. Para que alguien camine por el terreno, poner claves `x`, `y` y `z` cada 200 ms siguiendo esa altura.
    - **Se ordena como el `suelo`,** por su punto más lejano, así que lo que está encima se dibuja después. Por eso el **cielo** (un cartón al fondo) tiene que estar **más lejos que el borde lejano de todos los terrenos**: si no, se dibuja después y los tapa. Pasó en la prueba del Everest: los picos lejanos aparecían y desaparecían según la cámara.
    - **Límite:** algo que está detrás de una loma del mismo terreno igual se dibuja encima (no hay z-buffer). Por eso los alpinistas se ponen del lado que ve la cámara.
    - Ejemplo: `herramientas/ejemplos/tres_d/everest/estilo/` (la cresta con una tabla calculada, un mar de nubes y picos lejanos).
  - `{tipo: "malla", vertices: [[x, y, z], ...], caras: [[i, j, k, ...] | {p: [...], color?}], doble_cara?, invertir?}` (Fase 1B): malla 3D arbitraria con caras planas y color opcional por cara (barcos, cristales, techos, vehículos low poly). Con `doble_cara: true` se ven ambos lados (velas, banderas, hojas); `invertir: true` da vuelta las normales. Ejemplo: `herramientas/ejemplos/tres_d/fase1b/generar.mjs`.
  - **Luz:** en la escena, `tres_d: {luz: {direccion: [x, y, z], color, intensidad, ambiente, cielo?, suelo?, claves: {direccion: [[t, [x, y, z]]], intensidad, ambiente}}}`. `direccion` es hacia dónde va la luz (`y` + = hacia abajo). Por defecto vale `[0.45, 1, 0.75]`, con intensidad 0.6 y ambiente 0.5. Con `cielo` y/o `suelo` (Fase 1B) se activa luz hemisférica suave: las caras que miran hacia arriba (`-y`) toman el tono de `cielo` y las que miran abajo (`+y`) el de `suelo`.
  - **Luz en los cartones:** con `luz: {cartones: true}`, los dibujos planos también se oscurecen según la luz y hacia dónde miran, como las caras de los sólidos. No se oscurece lo que brilla: `mezcla: "suma"` o `"pantalla"`, como focos y ventanas encendidas. Sirve para hacer de noche o apagar una lámpara con claves de `intensidad` y `ambiente`. Ejemplo: `herramientas/ejemplos/tres_d/desplegable/`.
  - **Orden:** las caras que miran para atrás no se dibujan. Las caras de todas las partes sólidas de **un mismo objeto** se ordenan juntas; entre objetos manda la distancia. Si dos sólidos de objetos distintos se tocan o se atraviesan, conviene que sean partes del mismo objeto. Dos caras paralelas que se tapan (una hoja apoyada sobre una página) se ordenan por su altura sobre el plano, así no parpadean al mover la cámara.
  - **Combinan** con `z`, `rot_x`, `rot_y`, `padre`, claves, opacidad y `mezcla`. No usan `degradado`.
  - **Ejemplo:** `herramientas/ejemplos/tres_d/ciudad/`.
- **Cámara** (en `camara`, con sus claves):
  - `z`: avanzar o retroceder (travelling);
  - `giro_y`: mirar a la derecha (+);
  - `giro_x`: mirar hacia arriba (+);
  - `giro_z`: inclinar la cámara en sentido horario;
  - `fov`: el valor fijo da la fuerza de la perspectiva (45 por defecto, entre 1 y 170). Con claves es un **zoom de lente**: la cámara no se mueve. Para un "vértigo", animar `fov` y `z` juntos;
    - **La posición del ojo sale del `fov` FIJO** (`camara.fov`), no del animado: el ojo está en `z_clave − (ancho/2)/tan(fov_fijo/2)` (`Proyeccion.js`, `fov_base`). Si una escena junta tomas con distinto `fov` (rondas de cámaras de seguridad, un zoom), hay que calcular todas las claves de `z` con el `fov` fijo. Si no, cada toma queda corrida hacia adelante o hacia atrás. Pasó en Cámara 4, fase 5: la escena empezaba con un zoom (fov 34) y el aula de después salía vista desde lejos. Ver `vigilancia()` en `herramientas/ejemplos/camara4/tomas.mjs`.
  - `mira: [x, y, z]` o `mira: "<objeto>"`: calcula `giro_x` y `giro_y` para apuntar ahí (y los ignora si también vienen);
  - `centro`, `zoom` y `tamano` siguen funcionando como en 2D.
- **Orden de dibujo:** en cada nivel, primero lo más lejos. Si dos objetos están a la misma distancia, decide lo de siempre (`plano`, pies, `capa`).
- **Tamaños:** a una distancia `z`, todo se ve multiplicado por `D / (D + z - z_cámara)`, donde `D = (ancho / 2) / tan(fov / 2)`, que es 1545 con 1280 de ancho y fov 45. Un fondo muy lejano tiene que ser enorme: a `z = 30000` mide un 5 %.
- **Piso en perspectiva:** con cartones no hay planos horizontales. Se arma con **franjas** (rectángulos anchos con su borde de arriba en la línea del piso), cada una a su `z`, de lejos a cerca. Ejemplo: `herramientas/ejemplos/tres_d/bosque/`.
- **Perspectiva aérea:** no hay niebla automática. Los colores lejanos se mezclan a mano con el color del aire (`brumoso()` en el ejemplo).
- **Sombras sobre el piso** (fase 4): en un objeto, `sombra3d: true | {opacidad? (0.35), color?, desenfoque? (3), piso?}`.
  - La silueta de todo el objeto (sus partes, sus sólidos y sus cartones) se lleva al plano `y = piso` siguiendo la `direccion` de la luz de la escena.
  - **Piso:** el de la sombra, o `tres_d: {piso: y}` de la escena, o la altura de los pies del objeto. Si el objeto salta, conviene fijar `tres_d.piso`.
  - **Orden:** se dibujan todas juntas, justo después del último objeto que hace de piso: un sólido `suelo` o un objeto con `piso: true` (por ejemplo, franjas de cartón). Si no hay piso, antes del primer objeto con sombra.
  - **`piso: true` también ordena:** el objeto se ordena por su punto más lejano, como el `suelo`, y queda detrás de lo que tiene encima. Sirve para un libro sobre la mesa con figuras paradas en sus páginas, o para una tarima. Ejemplo: `herramientas/ejemplos/tres_d/desplegable/`.
  - **Cartones:** la sombra de un cartón vertical necesita una luz con componente `z`; si no, cae sobre una línea.
  - **Límites:** las sombras no se cortan donde termina el piso, y no caen sobre otros objetos. Las sombras 2D (`sombra`) siguen existiendo aparte.
- **Lo que sigue en 2D y partículas 3D:** la física, el IK y la inercia siguen en 2D. Las partículas en escenas 3D ahora se ordenan en profundidad junto con los objetos (ya no se dibujan siempre encima), cada partícula conserva su `z` de nacimiento (con `vel_z` y `dispersion_z` opcionales en modo `chorro`) y con `zbuffer: true` se prueban píxel a píxel contra sólidos y terrenos. Los cartones girados y las sombras 3D se recortan contra el plano `cerca` (Sutherland-Hodgman) sin invertirse ni estirarse. Los globos siguen a su personaje con la caja proyectada.
- **Reloj de las partículas** (también en 2D): `reloj: [[t_escena, t_efecto], ...]` en un efecto de partículas remapea su tiempo, lineal entre claves.
  - **Congelar:** un tramo plano, o una sola clave `[[t, t]]`, congela desde `t`. Sirve para una pausa o un "bullet time".
  - **Rebobinar:** un tramo que baja rebobina; por ejemplo, `[[0, 1780], [1200, 960]]`.
  - **Antes de la primera clave** el tiempo corre normal; **después de la última**, queda quieto.
  - **Ejemplo:** `herramientas/ejemplos/tres_d/ballena/` (escenas 1 y 2).
- **Encuadre con subtítulos (vertical):** la cámara mira al centro del cuadro. Para que la acción quede por encima de la franja del narrador, se apunta un poco **por debajo** del tema (en la ballena, unos 330 px a la distancia de la órbita).
- **Editor:** en una escena 3D, el lienzo muestra la vista proyectada con un aviso arriba. **No selecciona ni arrastra** objetos con el mouse ni con las flechas: el arrastre del mouse panea la vista. Los objetos se eligen en la lista (se marcan con su caja proyectada) y se cambian con el Inspector o desde la autoría.
- **Validación:** el compilador avisa si dos objetos quietos con sólido se atraviesan. Se pueden dibujar en mal orden: conviene separarlos o hacerlos partes de un mismo objeto.
- **Planos grandes (paredes, techos) en primera persona** (Enfield, fase 1): el orden de dibujo y la ocultación de un objeto girado usan su **ancla**. Anclar cada pared en su **centro** (`rect: [-L/2, ...]`), partirla en tramos de ~100 y poner un fondo oscuro muy lejos para tapar huecos. Con el ancla en una esquina, la pared del fondo tapaba la silla y los tramos se ocultaban al girar la cámara. Ejemplo: `herramientas/ejemplos/enfield/prueba_pov.mjs`.
- **Cosas pegadas a una pared** (Alcatraz, fase 4: rejilla, carteles, notas): se ordenan por la profundidad del **ancla** a lo largo de la mirada, no por su z. Con 1 u de separación, una cámara un poco girada o mirando hacia abajo deja el ancla de la pared (a media altura) "más cerca", y la pared tapa la cosa. Hay que separarlas **3 a 5 u** de la pared, o poner la cámara a la altura de la cosa y mirando derecho. Lo mismo vale delante de una reja: las notas que salen de una celda van a ~50 u de los barrotes. Ejemplo: `herramientas/ejemplos/alcatraz/escenas.mjs` (escena 4).
- **Claves `x` / `y` de una parte** se suman a su `en`; las de un objeto, en cambio, son la posición. Por eso, al pasar un objeto a parte de otro, sus claves se tienen que convertir en desplazamientos.
  - **Ojo (¿Cómo llegué aquí?, 2026-12-22):** en una parte de un dibujo con `circulo`/`elipse`, las claves `x`/`y` **reemplazaron** su `en`: las pupilas quedaron en el mentón (0, 0). Lo seguro es poner la parte dentro de un grupo con el `en` y las claves en la parte de adentro, sin `en`. Ejemplo: `c_ojo` en `comollegue/gancho3d.mjs`.
- **Validador 3D** (`lib/revisiones.mjs`, `saltosYCapas3d`): `[salto3d]` marca un objeto que se deja de dibujar (o aparece) de golpe dentro del cuadro sin corte de cámara, porque su ancla queda detrás de la cámara. `[capas3d]` marca un plano girado que se dibuja encima de algo que está delante. Para que una pared se ordene como **fondo**, se corre su ancla hacia atrás y se compensa en el dibujo: con `rect` en las paredes con `rot_y: 90` (`lado(..., atras)` de `alcatraz/mundo.mjs`) y con `z` en las partes de las paredes de frente. Los frentes anchos van en tramos anclados en su centro (`planoTramos`). **Las partes de un mismo objeto también se ordenan por su ancla:** un muro de una sola parte, anclado al centro, tapa las rejas de los costados que van delante. Hay que partirlo en un tramo por reja y poner cada reja unas 2 u delante de su tramo. El validador no lo ve, porque compara objetos enteros.
- **Paredes altas: el ancla también a media altura** (Cámara 4, fase 4). Usar `en: [x, -alto/2]` con `rect: [-50, -alto/2, 50, alto/2]`. Con el ancla en el piso, cuando la cámara mira hacia arriba o hacia abajo la pared cuenta como más cercana y tapa lo que tiene delante (una figura en un descanso, un monitor). Además: nada de paredes justo detrás o al lado de la cámara (se proyectan mal), y un fondo negro delante y otro detrás (sin techo se ve blanco). Ejemplo: `herramientas/ejemplos/camara4/escuela.mjs`.
- **Objetos en pantalla:** `pantalla: true` en un objeto (y sus partes) hace que no pase por la cámara 3D.
  - **Coordenadas:** son **de la pantalla**, en px del cuadro de la cámara (0, 0 arriba a la izquierda; en vertical, de 720 × 1280), y no se mueven con la cámara.
  - **Orden:** se dibujan encima de todo.
  - **Usos:** franjas de rótulos, velos, rayas de VHS.
  - **Textos:** para letras pegadas a la pantalla, usar los textos de `dialogos` con `en: {cuadro: ...}`.
  - **Ejemplo:** `herramientas/ejemplos/tres_d/ballena/estilo/`.
- **Video:** el MP4 sale de *Ver y exportar* en el editor, o **sin navegador** con `bash herramientas/exportar.sh <id proyecto> "<capitulo>" <destino.mp4>` (desde Git Bash). El script usa el mismo motor, el mismo fundido de 300 ms entre escenas y la misma mezcla.
  - Los cuadros se dibujan en 8 procesos en `frontend_container` (`exportar.mjs`); `chatterbox_container` mezcla el audio y codifica H.264 High + AAC (`exportar_mezcla.py`).
  - Opciones de `exportar.mjs`: `--ancho`, `--fps`, `--fundido`, `--procesos`, `--desde` y `--hasta` (en ms, para probar un tramo).
  - Tarda: en estilo vector con luz, unos 0,67 s por cuadro a 1080 (los desenfoques son lentos en Node), unos 45 minutos para 2:20. A 720 px va 2,2 veces más rápido.
  - En Node el motor apaga `console.log`: para imprimir, usar `process.stdout.write`.
- **Verificar:** `node herramientas/pruebas/render_memoria.mjs <carpeta> --t ... --hoja ...` y `reporte.mjs --carpeta`. Las cajas del reporte y de los globos ya son las proyectadas.
