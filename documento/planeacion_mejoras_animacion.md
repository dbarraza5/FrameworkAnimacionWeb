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
| **A** | Articulaciones e interacción | **IK de 2 huesos nativa (`ik`)**, **agarre / parentesco dinámico (`agarrado_por`)** y **orden de capas animable (`claves.capa`)** | pendiente |
| **B** | Calidad visual y velocidad | **Desenfoque real en lienzo offscreen**, **polígonos con huecos (`huecos`, *even-odd*)**, **curvas Bézier cúbicas nativas** y **`pivote` en objetos raíz** | pendiente |
| **C** | Personajes expresivos y movimiento orgánico | **Expresiones declarativas (`expresiones`) + mirada (`mirar_a`)**, **extremidades suaves (`cinta_entre`)**, **física secundaria (`resorte`)** y **osciladores/ciclos procedurales** | pendiente |
| **D** | Productividad en el editor visual | **Instancias por referencia real** (sin copiar geometría en cada escena), **guías de zona segura `9:16`** y **forma de onda / marcadores de audio** en la línea de tiempo | pendiente |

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

## Orden recomendado de ejecución

1. **Fase A** *(mayor impacto directo en naturalidad de personajes e interacción)* — o **Fase B** primero si la prioridad inmediata es acelerar `exportar.sh` y corregir desenfoque/huecos.
2. **Fase B** *(o Fase A si se empezó por B)*.
3. **Fase C** *(expresividad y escenas mucho más livianas)*.
4. **Fase D** *(mejoras de edición y mantenimiento de proyectos largos)*.

---

## Registro de avances

*(Se completará al aprobar cada fase, igual que en `planeacion_mejoras_motor.md`.)*
