# Mejoras del motor 3D y 2D (`feature/mejoras-motor-3d-2d`)

Referencia práctica de todas las capacidades y optimizaciones incorporadas al motor de animación en las 4 fases del plan ([`planeacion_mejoras_motor.md`](planeacion_mejoras_motor.md)). Todo funciona de forma idéntica en el navegador, en Node (`node-canvas` dentro de Docker) y al exportar a MP4, sin dependencias externas nuevas y manteniendo compatibilidad con escenas anteriores.

---

## 1. Motor 3D — Profundidad real y estabilidad (Fase 1A)

### 1.1 Z-buffer por software (`tres_d.zbuffer`)
Activa un buffer de profundidad por píxel (`1/rz` en `Float32Array`, [`src/Clases/Tres/Rasterizador.js`](../src/Clases/Tres/Rasterizador.js)) que resuelve oclusiones exactas entre sólidos de objetos raíz distintos que se atraviesan, personajes 2D detrás/delante de crestas de `terreno`, sombras 3D y partículas.

```json
"tres_d": {
  "zbuffer": true,
  "cerca": 60,
  "piso": 580,
  "luz": {"direccion": [-0.55, 1, 0.55], "intensidad": 0.65, "ambiente": 0.48}
}
```

- Es **opt-in**: si no se incluye `zbuffer: true`, se mantiene el pintor clásico bit a bit.
- Al activar `zbuffer: true`, el compilador suprime automáticamente el aviso `atraviesa` entre sólidos.
- Orden interno de composición: sólidos opacos (+ contorno cel) → sombras 3D → cartones 2D → partículas 3D → sólidos semitransparentes → objetos `pantalla: true`.

### 1.2 Recorte contra el plano cercano (`cerca`)
Cartones girados (`rot_x`/`rot_y`) y sombras 3D ahora recortan polígonos y segmentos mediante Sutherland-Hodgman contra `rz >= cerca` ([`ContextoProyectado.js`](../src/Clases/Tres/ContextoProyectado.js) y [`Proyeccion.js`](../src/Clases/Tres/Proyeccion.js)), evitando inversiones o estiramientos al cruzar por debajo o detrás de la cámara.

### 1.3 Partículas 3D con orden de profundidad y `z` propia
- Los emisores en escenas 3D se intercalan en el orden de profundidad en modo pintor y se prueban píxel a píxel contra el Z-buffer cuando `zbuffer: true`.
- Cada partícula conserva la `z` del emisor en su instante de nacimiento (`Fisica.js`), permitiendo estelas 3D reales cuando el emisor se mueve en `z`.
- Parámetros opcionales en efectos `particulas` (modo `chorro`): `vel_z` y `dispersion_z`.

### 1.4 Optimización de sólidos
- *Frustum culling* contra el viewport visible de la cámara en `Proyeccion.carasDe`.
- Agrupación de estado en `ImprimirAnimacion.dibujarSolidos` (eliminando `ctx.save()`/`ctx.restore()` por cada cara).

**Ejemplo ejecutable:** [`herramientas/ejemplos/tres_d/zbuffer/generar.mjs`](../herramientas/ejemplos/tres_d/zbuffer/generar.mjs)

---

## 2. Motor 3D — Jerarquía `Mat4`, mallas, niebla e iluminación (Fase 1B)

### 2.1 Matriz `Mat4` unificada y `escala_z`
- Nuevo módulo [`src/Clases/Tres/Mat4.js`](../src/Clases/Tres/Mat4.js): compone de forma exacta `padre → hijo` cuando hay jerarquías mixtas (padre con `rotacion` 2D + hijo con `rot_x`/`rot_y` 3D) o escala en profundidad.
- Nuevo campo `escala_z` en objetos y partes, fijo o animable en `claves.escala_z`.

```json
{
  "nombre": "cristal",
  "en": [310, 274],
  "z": 260,
  "escala_z": 1.2,
  "claves": {"escala_z": [[0, 0.7, "suave"], [2000, 2.0, "suave"], [4000, 0.7]]}
}
```

### 2.2 Primitiva `solido: {tipo: "malla"}`
Mallas 3D arbitrarias con color opcional por cara ([`Solidos.js`](../src/Clases/Tres/Solidos.js)):

```json
{
  "nombre": "vela",
  "en": [640, 580],
  "color": "#fff8e8",
  "solido": {
    "tipo": "malla",
    "vertices": [[8, -265, 0], [115, -52, 16], [-85, -54, -22]],
    "caras": [{"p": [0, 1, 2], "color": "#fff8e8"}],
    "doble_cara": true
  }
}
```

- `vertices`: al menos 3 puntos `[x, y, z]` en coordenadas locales (`x` derecha, `y` abajo, `z` adentro).
- `caras`: índices `[i, j, k, ...]` u objeto `{p: [...], color?}`.
- `doble_cara: true`: visible por ambos lados (velas, hojas, banderas). `invertir: true`: invierte normales.

### 2.3 Niebla por profundidad (`tres_d.niebla`)
Funde progresivamente sólidos, cartones y partículas hacia `color` entre `desde` y `hasta` (píxel a píxel con `zbuffer: true`, por cara/objeto en pintor):

```json
"tres_d": {
  "zbuffer": true,
  "niebla": {
    "color": "#c8dced",
    "desde": 1950,
    "hasta": 4400,
    "densidad": 0.9,
    "claves": {"densidad": [[0, 0.65, "suave"], [4200, 0.95, "suave"], [8000, 0.75]]}
  }
}
```

- `sin_niebla: true` en cualquier objeto, parte o efecto lo excluye de la niebla (cielo, sol, brillos).

### 2.4 Luz hemisférica y contorno cel-shading
- **Luz hemisférica:** `tres_d.luz.cielo` y `tres_d.luz.suelo` tiñen las caras según su normal vertical (`-y` cielo, `+y` suelo).
- **Contorno cel:** `tres_d.contorno: true | {color?, grosor?, umbral?}` (por defecto `"#1a1a22"`, grosor `1.5`, ángulo de pliegue `35°`) dibuja únicamente siluetas y aristas pronunciadas, respetando oclusión en Z-buffer. Se puede desactivar o ajustar por objeto con `contorno: false | {...}`.

**Ejemplo ejecutable:** [`herramientas/ejemplos/tres_d/fase1b/generar.mjs`](../herramientas/ejemplos/tres_d/fase1b/generar.mjs)

---

## 3. Rendimiento 2D y 3D (Fase 2)

Optimizaciones internas sin cambios de API:

1. **Caché de sprites para partículas `suave: "si"`** ([`GestionEvento.js`](../src/Clases/EditorEvento/GestionEvento.js)): caché acotado (máx. 256 entradas) por color cuantizado y diámetro `[16..128]`, estampando con `drawImage` en lugar de crear un `createRadialGradient` por partícula en cada cuadro (~94 % de aciertos).
2. **Pool de lienzos offscreen + caja ajustada en sombras** ([`ImprimirAnimacion.js`](../src/Clases/EditorAnimacion/ImprimirAnimacion.js)): reutiliza lienzos temporales por ranura (`sombra2d`, `sombra3d`, `zbuf_capa`, `zbuf_blur`) sin instanciar `<canvas>` cada cuadro, y en `dibujarSombras` pasa por `shadowBlur` solo el rectángulo ocupado por cada sombra.
3. **Índice `Map` cacheado por `WeakMap` en `obtenerPuntosContorno`** ([`ImprimirAnimacion.js`](../src/Clases/EditorAnimacion/ImprimirAnimacion.js)): sustituye `lista_figuras.filter(...)` por búsqueda `O(1)` con invalidación automática al cambiar la lista.

- **Benchmark (`640×360`, 20 cuadros en [`bench_fase2.mjs`](../herramientas/pruebas/bench_fase2.mjs)):** escena 2D pesada (~280 partículas suaves, 10 sombras dinámicas con blur, polígonos de 24–44 lados) pasó de **83.06 ms/cuadro** a **23.55 ms/cuadro** (**3.53× más rápido**).

**Ejemplo ejecutable:** [`herramientas/ejemplos/fase2/generar.mjs`](../herramientas/ejemplos/fase2/generar.mjs)

---

## 4. Expresividad 2D (Fase 3)

### 4.1 Máscaras de recorte (`recortar: true`)
El contorno pintado del grupo recorta mediante `ctx.clip()` a todas sus partes hijas (soporta máscaras anidadas):

```json
{
  "nombre": "ojo_izq",
  "en": [-16, -78],
  "circulo": {"r": 18, "lados": 20},
  "color": "#ffffff",
  "recortar": true,
  "partes": [
    {"nombre": "pupila_izq", "en": [0, 0], "circulo": {"r": 9, "lados": 16}, "color": "#1d1e2c"}
  ]
}
```

### 4.2 Sesgo 2D (`sesgo_x`, `sesgo_y`)
Inclinación en grados (`-85` a `85`) alrededor del ancla/pivote, fija o animable en `claves.sesgo_x` / `claves.sesgo_y` (y `claves_partes`), con inversa exacta en [`TransformacionInstancia.js`](../src/Clases/EditorAnimacion/TransformacionInstancia.js):

```json
{
  "nombre": "arbol",
  "en": [240, 590],
  "claves": {"sesgo_x": [[0, -9, "suave"], [2000, 10, "suave"], [4000, -9]]}
}
```

### 4.3 Interpolaciones expresivas
Disponibles en claves de propiedades, morphing, luz y niebla ([`Claves.js`](../src/Clases/EditorEvento/Claves.js)):
- `"rebote"`: caída con rebotes decrecientes (`easeOutBounce`).
- `"elastico"`: llegada con resorte elástico (`easeOutElastic`).
- `"rebasar"`: sobrepasa el destino y asienta (`easeOutBack`).
- `{"bezier": [x1, y1, x2, y2]}` (o `[x1, y1, x2, y2]`, con `x1`, `x2` en `0..1`): curva cúbica personalizada.

```json
"claves": {
  "y": [[0, 180, "rebote"], [1600, 590]],
  "x": [[1700, 360, {"bezier": [0.22, 1, 0.36, 1]}], [3500, 1020, "rebasar"]]
}
```

### 4.4 Cámara 2D con seguimiento suave (`camara.sigue`)
Seguimiento 100 % determinista (idéntico al saltar en la línea de tiempo, en `render.mjs` o al exportar MP4) y compatible con `paralaje`:

```json
"camara": {
  "centro": [640, 360],
  "sigue": {
    "objeto": "personaje",
    "suavizado": 280,
    "desplazar": [110, -120],
    "limites": [0, 0, 2560, 720]
  }
}
```

- También acepta forma corta `"sigue": "personaje"` (seguimiento rígido sin suavizado).

**Ejemplo ejecutable:** [`herramientas/ejemplos/fase3/generar.mjs`](../herramientas/ejemplos/fase3/generar.mjs)

---

## 5. Persistencia en backend, pruebas y escenas en el editor

- **Backend (`volumes/backend/modelo/Animacion.js`):** declarados `transformacion.sesgo_x`, `transformacion.sesgo_y`, `camara.sigue` y `recortar` en `grupoFigurasSchema`. Los campos de `escena.tres_d` y `grupo.tres_d` ya son `Mixed`.
- **Compilador y descompilador:** todos los campos nuevos validan con mensajes en español en [`Compilador.js`](../src/Clases/Autoria/Compilador.js) y hacen ida y vuelta exacta en [`Descompilador.js`](../src/Clases/Autoria/Descompilador.js).
- **Suite de pruebas (`npm run pruebas`):** **177 pruebas** (173 pasadas, 0 fallidas, 4 omitidas), con cobertura dedicada en:
  - [`herramientas/pruebas/tres.test.mjs`](../herramientas/pruebas/tres.test.mjs) (Fases 1A y 1B)
  - [`herramientas/pruebas/rendimiento.test.mjs`](../herramientas/pruebas/rendimiento.test.mjs) (Fase 2)
  - [`herramientas/pruebas/expresividad2d.test.mjs`](../herramientas/pruebas/expresividad2d.test.mjs) (Fase 3)
- **Escenas demostrativas en MongoDB:** proyecto **`Mejoras Motor 3D/2D`** (`6b2c49f1a7293d09e8ebae8c`), organizado en 4 capítulos (`Fase 1A`, `Fase 1B`, `Fase 2`, `Fase 3`).
