# Planeación: mejoras del motor 3D y 2D (dic-2026)

> Pedido el 2026-12-23 tras el análisis del motor (`Tres/`, `ImprimirAnimacion.js`, `GestionEvento.js`, `Claves.js` y `Render.js`).
> Sigue la recomendación priorizada en 3 bloques (4 fases): primero corregir las fallas base del **3D**, luego el **rendimiento 2D/3D** en el navegador y por último un **salto de expresividad en 2D**.

**Rama de trabajo:** `feature/mejoras-motor-3d-2d` (frontend y backend, creada desde `feature/animacion-3d`).
**Referencia de uso:** [`documento/mejoras_motor_3d_2d.md`](mejoras_motor_3d_2d.md).

## Reglas no negociables (todas las fases)

1. **Una fase a la vez:** al cerrar cada fase se corre la suite de pruebas (`npm run pruebas`), la regresión visual (`regresion.mjs`), se sube al proyecto **`Mejoras Motor 3D/2D`** (`6b2c49f1a7293d09e8ebae8c`, usuario `dani1`) una escena demostrativa que use las mejoras y recursos nuevos de esa fase, y se espera la revisión del usuario antes de pasar a la siguiente.
2. **Cero regresiones en animaciones existentes:** antes de tocar el motor se guarda la huella base (`node herramientas/pruebas/regresion.mjs guardar /tmp/base_mejoras.json`). Todo lo nuevo es opt-in o estrictamente equivalente en píxeles para las escenas actuales.
3. **Checklist de todo campo nuevo del motor:** motor (`src/Clases/...`) + compilador (`Compilador.js`) + descompilador (`Descompilador.js`) + esquema backend (`backend/modelo/Animacion.js` si toca `grupoFigurasSchema`) + pruebas (`herramientas/pruebas/`) + regresión visual + `documento/guia_armar_escenas.md`.
4. **Sin dependencias externas nuevas:** todo corre igual en el navegador, en Node (`node-canvas` dentro de Docker) y en la exportación MP4 (`dibujarCuadro`).
5. **Commits:** solo cuando el usuario los pida.

---

## Resumen de fases

| Fase | Bloque | Objetivo | Estado |
|---|---|---|---|
| **1A** | Bloque 1 (3D) | **Profundidad real y corrección de fallas base 3D:** Z-buffer por software (`tres_d.zbuffer`), recorte contra `cerca` en cartones/sombras, partículas ordenadas en 3D con `z` propia, y optimización de sólidos (`frustum culling`, sin `save/restore` por cara) | aprobada |
| **1B** | Bloque 1 (3D) | **Jerarquía 3D real, niebla y mallas:** matriz `Mat4` unificada por nodo + `escala_z`, niebla automática (`tres_d.niebla`), primitiva `solido.tipo: "malla"`, luz hemisférica y borde cel opcional | aprobada |
| **2** | Bloque 2 (Rendimiento) | **Fluidez 2D y 3D en navegador:** sprite cacheado para partículas `suave`, reutilización de canvas offscreen en sombras 2D/3D e índice `Map` de figuras en `obtenerPuntosContorno` | aprobada |
| **3** | Bloque 3 (Calidad 2D) | **Expresividad 2D:** máscaras de recorte (`recortar: true`), sesgo animable (`sesgo_x`/`sesgo_y`), interpolaciones con rebote/elástico/rebasar/Bézier y cámara 2D con seguimiento suave (`sigue`) | completada |

---

## Fase 1A — Estabilidad y profundidad real en 3D

**Problemas concretos que resuelve:**
- Dos sólidos de objetos distintos o un personaje detrás de una loma de `terreno` se tapan al revés (algoritmo del pintor por centroide).
- `dibujarSolidos` mezcla criterios no transitivos en `caras.sort()` y hace `ctx.save()/restore()` por cada triángulo (en terrenos de 11.000 caras congela el navegador).
- Cartones con `rot_x`/`rot_y` y sombras 3D se estiran al cruzar detrás de la cámara (`proyectarPlano` aplasta `rz` en vez de recortar).
- Las partículas 3D se dibujan siempre encima de todos los objetos (`Render.js` las pinta después de `imprimirListaGrupos`) y toda la nube comparte la `z` actual del emisor.

**Entregables:**
1. **Recorte Sutherland-Hodgman en `ContextoProyectado` / `Proyeccion.js`:** recortar polígonos de cartones girados y sombras 3D contra el plano `cerca` (igual que `recortarCerca` de sólidos), evitando deformaciones al atravesar la cámara.
2. **Partículas integradas en 3D (`GestionEvento.js`, `Fisica.js`, `Render.js`):**
   - Cada partícula guarda su `z` inicial (y opcionalmente velocidad/dispersión en `z`) en escenas 3D, para que estelas en movimiento no se aplasten en un solo plano.
   - Los emisores se intercalan en el orden de dibujo 3D según su profundidad (solo dibujando encima lo que está delante de cada objeto).
3. **Optimización de `dibujarSolidos` (`ImprimirAnimacion.js` + `Proyeccion.js`):**
   - *Frustum culling* contra el rectángulo visible de la cámara (descartar caras completamente fuera de cuadro).
   - Agrupar el estado de `ctx` por `(alfa, modo)` en vez de `save/restore` por cara.
4. **Rasterizador 3D por software con Z-buffer (`src/Clases/Tres/Rasterizador.js`, nuevo, opt-in con `tres_d: {zbuffer: true}`):**
   - Rasteriza los triángulos de todos los sólidos/terrenos visibles de la escena en un único `ImageData` + `Float32Array` de profundidad por píxel (`1/z`), respetando el recorte `cerca`/`lejos`, la luz y la opacidad.
   - Soporta oclusión real entre sólidos que se atraviesan y entre un terreno con lomas y objetos/cartones situados detrás o delante (comparando profundidad al componer o integrando los cartones al buffer de profundidad).
   - El modo pintor tradicional sigue activo cuando `zbuffer` no se pide → **0 cambios de píxeles** en las escenas actuales.

**Verificación Fase 1A:**
- Pruebas unitarias en `herramientas/pruebas/tres.test.mjs` (recorte de cartón detrás de cámara, oclusión con Z-buffer entre cajas intersectadas y terreno con loma, partículas detrás/delante de un sólido, compilador/descompilador de `zbuffer`).
- `npm run pruebas` en verde + `regresion.mjs comparar` con 0 diferencias en escenas previas.
- Escena de prueba visual (`herramientas/ejemplos/tres_d/zbuffer/generar.mjs`): terreno con loma + personaje pasando por detrás y reapareciendo por delante + dos cajas intersectadas girando + humo detrás de un muro, comparando pintor vs `zbuffer: true` en PNG.

---

## Fase 1B — Matriz `Mat4` unificada, niebla automática y primitiva `malla`

**Problemas concretos que resuelve:**
- Los giros 3D (`rot_x`, `rot_y`) se aplican después de toda la rotación 2D de la cadena; un padre girado en 2D con hijo en 3D se desalinea, y no existe `escala_z`.
- Falta niebla por distancia automática (hoy se pintan colores a mano).
- No hay forma de declarar mallas 3D arbitrarias (autos, rocas, techos complejos) sin armar docenas de cajas.

**Entregables:**
1. **`Mat4` por nodo en `Proyeccion.js` (opt-in o preservando exactitud en casos simples):** composición exacta `padre → hijo` de traslación `(x, y, z)`, rotación `(rot_y, rot_x, rotacion)` y escala `(escala_x, escala_y, escala_z)` alrededor del ancla.
2. **Niebla por profundidad (`tres_d.niebla: {color, desde, hasta}`):** funde progresivamente el color de caras sólidas y cartones hacia `color` entre `desde` y `hasta` (y por píxel cuando `zbuffer: true`).
3. **Primitiva `solido: {tipo: "malla", vertices: [[x,y,z]...], caras: [[i,j,k,...] | {p: [...], color?}]}`** en `Solidos.js` + `Compilador.js` + `Descompilador.js`.
4. **Iluminación mejorada (opcional):** `luz.cielo` / `luz.suelo` (luz hemisférica suave) y `tres_d.contorno` (línea cel-shading en siluetas/aristas de sólidos).

**Verificación Fase 1B:**
- Pruebas unitarias en `tres.test.mjs` (jerarquía mixta 2D+3D, `escala_z`, niebla, malla arbitraria, ida y vuelta compilador/descompilador).
- `npm run pruebas` + `regresion.mjs comparar` (0 diferencias en escenas previas).
- Escena de prueba visual revisada con `render_memoria.mjs`.

---

## Fase 2 — Rendimiento 2D y 3D en el navegador

**Problemas concretos que resuelve:**
- Partículas `suave: "si"` crean un `createRadialGradient` por partícula en cada cuadro (congela el editor).
- `dibujarSombras` y `dibujarSombra3d` crean un `<canvas>` nuevo por objeto en cada cuadro (presión de memoria/GC a 60 fps).
- `obtenerPuntosContorno` hace `lista_figuras.filter(...)` por cada vértice en cada cuadro ($O(n)$ repetido).

**Entregables:**
1. **Caché de sprites para partículas `suave` (`GestionEvento.js`):** pre-renderizar una textura circular difusa por `(color, radio cuantizado)` y estampar con `drawImage`.
2. **Pool / caché de canvas offscreen (`ImprimirAnimacion.js`):** reutilizar un canvas temporal por tamaño (`w × h`) y limpiar con `clearRect` en vez de instanciar `<canvas>` cada frame.
3. **Índice de figuras por grupo (`ImprimirAnimacion.js`):** mapa `nombre → figura` con caché por `WeakMap` (invalidado si cambia el largo o referencia) en `obtenerPuntosContorno`.
4. **Medición antes/después:** benchmark en Node (`herramientas/pruebas/`) midiendo ms/cuadro en una escena pesada (p. ej. partículas suaves + sombras + muchos polígonos) y comprobación de `regresion.mjs`.

---

## Fase 3 — Salto de calidad visual en 2D

**Problemas concretos que resuelve:**
- Falta de máscaras de recorte para pupilas, sombras internas, líquidos y ventanas.
- Movimiento acartonado por falta de curvas con rebote/elasticidad y deformación por sesgo (*skew*).
- En 2D hay que copiar manualmente las claves del personaje a la cámara para seguirlo.

**Entregables:**
1. **Máscaras de recorte (`recortar: true` en grupo/parte):** el contorno pintado del grupo recorta a sus partes hijas mediante `ctx.clip()` (`ImprimirAnimacion.js`, `Compilador.js`, `Descompilador.js`, `backend/modelo/Animacion.js`).
2. **Sesgo 2D (`sesgo_x`, `sesgo_y` en grados, animables por claves):** soporte en `TransformacionInstancia.js`, `Claves.js`, `Compilador.js`, `Descompilador.js` y `backend/modelo/Animacion.js`.
3. **Interpolaciones expresivas en `Claves.js`:** `rebote`, `elastico`, `rebasar` (*overshoot*) y `bezier: [x1, y1, x2, y2]` (con validación en `Compilador.js`).
4. **Cámara 2D con seguimiento suave (`camara.sigue: "<objeto>" | {objeto, suavizado?, desplazar?, limites?}`):** calcula la posición de cámara siguiendo al objetivo sin duplicar claves a mano.

**Verificación Fase 3:**
- Pruebas unitarias en `herramientas/pruebas/` (clipping, sesgo, curvas nuevas, follow-cam, ida y vuelta compilador/descompilador y persistencia en MongoDB).
- `npm run pruebas` + `regresion.mjs comparar` (0 diferencias en escenas previas).
- Escena demo 2D revisada con `render_memoria.mjs` y subida en un proyecto de prueba (o verificada en BD).

---

## Registro de resultados

### Fase 1A — Cerrada para revisión (2026-12-23)
- **Archivos creados/modificados (`volumes/frontend`, rama `feature/mejoras-motor-3d-2d`):**
  - `src/Clases/Tres/Rasterizador.js` (nuevo): rasterizador por software con Z-buffer (`1/rz` por píxel), triangulación por recorte de orejas, modos de mezcla, discos para partículas y composición de capas 2D/sombras por plano.
  - `src/Clases/Tres/ContextoProyectado.js`: recorte Sutherland-Hodgman de polígonos y segmentos contra `cerca`.
  - `src/Clases/Tres/Proyeccion.js`: soporte `zbuffer`, *frustum culling* contra `viewport`, `invZs` por cara, planos de cartones/piso (`planoGrupo`, `planoPiso`), `aCamara`/`deCamara`/`aSueloCamara` y recorte `cerca` en `carasEnSuelo`.
  - `src/Clases/EditorEvento/Fisica.js`: cada partícula guarda su `z` de nacimiento (+ `vel_z`, `dispersion_z` opcionales en `chorro` y `z` circular en `remolino`).
  - `src/Clases/EditorAnimacion/ImprimirAnimacion.js`: `imprimirConZBuffer` (6 pasadas: sólidos opacos, sombras 3D, cartones 2D, partículas 3D, sólidos transparentes, objetos `pantalla`), recorte `cerca` en cartones girados y sombras 3D, partículas 3D intercaladas en modo pintor, y optimización de `dibujarSolidos` (sin `save/restore` por cara).
  - `src/Clases/EditorEvento/GestionEvento.js` y `src/Clases/Autoria/Render.js`: `proyeccion3d(nueva, viewport)`, `dibujarEfectoEn3d` y cableado en render/editor.
  - `src/Clases/Autoria/Compilador.js`: validación de `tres_d.zbuffer`, supresión de aviso `atraviesa` cuando `zbuffer: true`, y parámetros opcionales `vel_z`/`dispersion_z` en partículas (`Descompilador.js` y `backend/modelo/Eventos.js` ya conservan `escena.tres_d` como `Mixed`).
  - `herramientas/lib/motor.mjs`: exporta `Rasterizador`.
  - `herramientas/pruebas/tres.test.mjs`: 6 pruebas nuevas cubriendo recorte `cerca`, Z-buffer (sólidos cruzados, terreno + cartón, sombras/transparencia/`pantalla`, compilador/descompilador) y partículas 3D.
  - `herramientas/ejemplos/tres_d/zbuffer/generar.mjs`: genera `sin_zbuffer.json` y `con_zbuffer.json`.
  - `documento/guia_armar_escenas.md`: documentado `tres_d.zbuffer`, recorte `cerca` y partículas 3D.
- **Verificación ejecutada:**
  - `npm run pruebas`: **163 pruebas, 159 pasadas, 0 fallidas, 4 omitidas** (`base.test.mjs`).
  - Regresión visual (`regresion.mjs comparar /tmp/base_mejoras.json`): **169 iguales, 0 distintos (de 169)**.
  - **Proyecto en el editor:** **`Mejoras Motor 3D/2D`** (`6b2c49f1a7293d09e8ebae8c`, capítulo `Fase 1A — Profundidad real 3D`), con 2 escenas subidas vía API `/autoria` y verificadas directo desde MongoDB (`escena.tres_d.zbuffer` persistido correctamente):
    - `Fase 1A — Demo completa (Z-buffer)` (`6b2c49f36216a2eaf747d244`)
    - `Fase 1A — Comparación (sin Z-buffer)` (`6b2c49f36216a2eaf747d2a5`)
  - Render visual de demostración (`640×360`, 4 instantes lado a lado pintor vs Z-buffer): **67.2 ms/cuadro** sin Z-buffer vs **78.0 ms/cuadro** con Z-buffer; inspección visual del PNG (y del render directo desde BD) confirmó corte exacto entre las 3 piezas cruzadas del monumento, oclusión limpia del explorador detrás de la montaña (incluso a media altura al emerger), oclusión de partículas detrás del muro con `z` por partícula, pasarela recortada contra `cerca` sin deformarse y sombras 3D intactas.
- **No probado aún:** previsualización interactiva en el navegador (`/evento/:id`) y exportación a MP4 desde el editor (usa el mismo `Render.dibujarCuadro`).

### Fase 1B — Cerrada para revisión (2026-12-23)
- **Archivos creados/modificados (`volumes/frontend`, rama `feature/mejoras-motor-3d-2d`):**
  - `src/Clases/Tres/Mat4.js` (nuevo): operaciones 4×4 (`matrizNodo`, `multiplicar`, `aplicarPunto`, `aplicarVector`, `det3`) para composición exacta `padre → hijo` 2D+3D y `escala_z`.
  - `src/Clases/EditorEvento/Claves.js`: añadida propiedad animable `escala_z` (`tres_d: true`).
  - `src/Clases/Tres/Solidos.js`: nueva primitiva `solido: {tipo: "malla", vertices, caras, doble_cara?, invertir?}` con color por cara y validación completa.
  - `src/Clases/Tres/Proyeccion.js`: integración de `Mat4` en jerarquías mixtas 2D+3D y `escala_z`; niebla `nieblaEn`/`factorNiebla`/`mezclarConNiebla` (con `sin_niebla: true`); luz hemisférica (`luz.cielo`/`luz.suelo`); extracción de aristas de silueta y pliegue para contorno cel (`tres_d.contorno` y `contorno` por objeto).
  - `src/Clases/Tres/Rasterizador.js`: niebla exacta **píxel a píxel** en `dibujarPoligono`, `dibujarCirculo` y `componerCapa`, más `dibujarLinea` con prueba Z-buffer para contornos cel ocluidos correctamente.
  - `src/Clases/EditorAnimacion/ImprimirAnimacion.js`, `src/Clases/EditorEvento/GestionEvento.js` y `src/Clases/Autoria/Render.js`: soporte de `usaMat4` (sin doble transformación), niebla en cartones/partículas/sólidos y trazado de contornos cel en pintor y Z-buffer.
  - `src/Clases/Autoria/Compilador.js` y `src/Clases/Autoria/Descompilador.js`: validación e ida y vuelta de `escala_z`, `sin_niebla`, `contorno`, `tres_d.niebla` (con `claves`), `tres_d.luz.cielo`/`suelo`, `tres_d.contorno` y `solido.tipo: "malla"`.
  - `herramientas/lib/motor.mjs`: exporta `Mat4`.
  - `herramientas/pruebas/tres.test.mjs`: 6 pruebas nuevas cubriendo `Mat4`/`escala_z`, `malla`, `niebla`, luz hemisférica, contorno cel (pintor + oclusión Z-buffer) e ida y vuelta compilador/descompilador.
  - `herramientas/ejemplos/tres_d/fase1b/generar.mjs`: genera `escena.json` ("Velero en la niebla") y `referencia.json`.
  - `documento/guia_armar_escenas.md`: documentadas todas las capacidades de Fase 1B.
- **Verificación ejecutada:**
  - `npm run pruebas`: **169 pruebas, 165 pasadas, 0 fallidas, 4 omitidas** (`base.test.mjs`).
  - Regresión visual (`regresion.mjs comparar /tmp/base_fase1b.json`): **171 iguales, 0 distintos (de 171)** (incluyendo las 2 escenas de Fase 1A).
  - **Proyecto en el editor:** **`Mejoras Motor 3D/2D`** (`6b2c49f1a7293d09e8ebae8c`, capítulo `Fase 1B — Mat4, niebla, mallas e iluminación`), con 2 escenas subidas vía API `/autoria` y verificadas directo desde MongoDB:
    - `Fase 1B — Velero en la niebla (Mat4 + malla + cel)` (`6b2c54056216a2eaf747d33d`)
    - `Fase 1B — Referencia (sin niebla ni contorno)` (`6b2c54056216a2eaf747d39f`)
  - Render visual de demostración (`640×360`, 4 instantes lado a lado): **78.2 ms/cuadro** referencia vs **66.2 ms/cuadro** completa.
- **No probado aún:** previsualización interactiva en el navegador (`/evento/:id`) y exportación a MP4 desde el editor.

### Fase 2 — Cerrada para revisión (2026-12-23)
- **Archivos creados/modificados (`volumes/frontend`, rama `feature/mejoras-motor-3d-2d`):**
  - `src/Clases/EditorEvento/GestionEvento.js`: caché acotado (máx. 256 entradas) de sprites pre-renderizados (`spriteParticulaSuave`) por color cuantizado y cubo de diámetro `[16..128]` para partículas `suave: "si"` en 2D y 3D pintor, reemplazando `createRadialGradient` + `arc` por `drawImage` (~94% de aciertos).
  - `src/Clases/EditorAnimacion/ImprimirAnimacion.js`: pool reutilizable de lienzos offscreen (`lienzoTemporal` por ranura `sombra2d`, `sombra3d`, `zbuf_capa`, `zbuf_blur`), recorte a caja ajustada en `dibujarSombras` para pasar solo el rectángulo de la sombra por `shadowBlur`, e índice `Map` cacheado por `WeakMap` en `obtenerPuntosContorno` (con invalidación automática al cambiar largo o mutar figuras).
  - `herramientas/lib/motor.mjs`: exporta `estadisticasCacheSprites` y `estadisticasPoolLienzos`.
  - `herramientas/pruebas/rendimiento.test.mjs` (nuevo): 3 pruebas unitarias verificando caché de sprites, reutilización del pool offscreen (0 creaciones tras calentar) e índice `WeakMap` en polígonos densos con mutación in-place.
  - `herramientas/pruebas/bench_fase2.mjs` (nuevo): benchmark repetible antes/después.
  - `herramientas/ejemplos/fase2/generar.mjs` (nuevo): escena pesada 2D "Plaza de las fogatas" (~280 partículas `suave: "si"`, 10 sombras dinámicas con blur, polígonos de 24–44 vértices).
  - `documento/guia_armar_escenas.md`: actualizada nota de rendimiento de partículas/sombras.
- **Benchmark antes / después (`640×360`, Node + `node-canvas`):**
  - **Escena 2D pesada (`Plaza de las fogatas`, 20 cuadros):** **83.06 ms/cuadro** → **23.55 ms/cuadro** (**3.53× más rápido**, −71.6% de tiempo por cuadro).
  - **Escena 3D Z-buffer (`Fase 1B`, 12 cuadros):** **47.13 ms/cuadro** → **44.73 ms/cuadro** (0 asignaciones nuevas de canvas offscreen por cuadro).
- **Verificación ejecutada:**
  - `npm run pruebas`: **172 pruebas, 168 pasadas, 0 fallidas, 4 omitidas** (`base.test.mjs`).
  - Regresión visual (`regresion.mjs comparar /tmp/base_fase2.json`): **170 iguales, 3 distintos (de 173)**. Las 170 escenas sin `suave: "si"` en pintor (incluidas todas las escenas con sombras 2D/3D, Z-buffer y polígonos densos) dieron **0 diferencias bit a bit**. Los 3 cambios corresponden únicamente a las 3 escenas con partículas `suave: "si"` en modo pintor (`1. La regla`, `4. Tarde en la cima`, `Fase 1A — Comparación (sin Z-buffer)`) por el remuestreo de 1–2/255 al estampar el sprite radial pre-renderizado en lugar de `createRadialGradient` directo.
  - **Proyecto en el editor:** **`Mejoras Motor 3D/2D`** (`6b2c49f1a7293d09e8ebae8c`, capítulo `Fase 2 — Rendimiento 2D/3D`), escena `Fase 2 — Plaza de las fogatas (rendimiento 2D)` (`6b2c56716216a2eaf747d42d`) subida vía API `/autoria` y verificada con `reporte.mjs` (0 errores) y `render.mjs`.
- **No probado aún:** FPS reales en vivo en Chrome/navegador (`/evento/:id`) y exportación a MP4.

### Fase 3 — Cerrada para revisión (2026-12-23)
- **Archivos creados/modificados (`volumes/frontend` y `volumes/backend`, rama `feature/mejoras-motor-3d-2d`):**
  - `src/Clases/EditorAnimacion/ImprimirAnimacion.js`: pila de máscaras de recorte (`grupo.recortar === true`) mediante `ctx.clip()`, compatible con máscaras anidadas y limpieza garantizada en `finally`.
  - `src/Clases/EditorAnimacion/TransformacionInstancia.js`: soporte de sesgo 2D (`sesgo_x`, `sesgo_y` en grados `-85..85`) en `aplicarUno`, `invertirUno`, `aplicarEnCanvas` y `transformarVector`.
  - `src/Clases/EditorEvento/Claves.js`: propiedades animables `sesgo_x`/`sesgo_y` (también en `claves_partes`), curvas `rebote`, `elastico`, `rebasar` y solver cúbico `evaluarBezier` (`{bezier: [x1, y1, x2, y2]}`).
  - `src/Clases/EditorEvento/GestionEvento.js`: aplicación de claves `sesgo_x`/`sesgo_y` y cámara 2D con seguimiento suave determinista `_aplicarSeguimientoCamara` (`camara.sigue: {objeto, suavizado?, desplazar?, limites?}`), ejecutado antes de `_aplicarParalaje`.
  - `src/Clases/Autoria/Compilador.js` y `src/Clases/Autoria/Descompilador.js`: validación e ida y vuelta de `recortar`, `sesgo_x`/`sesgo_y`, nuevas interpolaciones/`bezier` y `camara.sigue`.
  - `volumes/backend/modelo/Animacion.js`: declarados `transformacion.sesgo_x`, `transformacion.sesgo_y`, `camara.sigue` y `recortar` en `grupoFigurasSchema` (evita descarte silencioso en Mongoose).
  - `herramientas/pruebas/expresividad2d.test.mjs` (nuevo): 5 pruebas unitarias cubriendo máscaras, sesgo fijo/animado, todas las interpolaciones nuevas, `camara.sigue` (rígido, suave determinista y límites) e ida y vuelta compilador/descompilador.
  - `herramientas/ejemplos/fase3/generar.mjs` (nuevo): escena demostrativa 2D "El salto expresivo" (8 s, mundo de 2600 px).
  - `documento/guia_armar_escenas.md`: documentadas las 4 capacidades de Fase 3.
- **Verificación ejecutada:**
  - `npm run pruebas`: **177 pruebas, 173 pasadas, 0 fallidas, 4 omitidas** (`base.test.mjs`).
  - Regresión visual (`regresion.mjs comparar /tmp/base_fase3.json`): **174 iguales, 0 distintos (de 174)**.
  - **Proyecto en el editor:** **`Mejoras Motor 3D/2D`** (`6b2c49f1a7293d09e8ebae8c`, capítulo `Fase 3 — Expresividad 2D`), escena `Fase 3 — El salto expresivo (2D: máscaras, sesgo, curvas y cámara)` (`6b2c58625cb9e95fc3c797ff`) subida vía API `/autoria` con persistencia completa verificada directo desde MongoDB (`recortar`, `sesgo_x`, `bezier`/`rebote`, `camara.sigue`) y sin avisos en `reporte.mjs`.
- **No probado aún:** edición/previsualización interactiva en el navegador (`/evento/:id`) y exportación a MP4.
