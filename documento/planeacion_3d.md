# Animación en 3D: plan por fases (dic-2026)

**Objetivo:** que las escenas puedan animarse en tres dimensiones **solo desde la API**: el formato simple, la autoría y el render. **No hay interfaz** en esta etapa.

**Rama:** `feature/animacion-3d` (frontend y backend).

**Forma de trabajo:** una fase a la vez. Al terminar cada fase, el usuario la revisa y recién entonces se pasa a la siguiente.

## Decisión de fondo: 3D proyectado, no 3D real

Hoy el motor es 2D de punta a punta:
- figuras en (x, y);
- transformación con un solo ángulo;
- cámara rectangular;
- profundidad por `plano` y pies;
- dibujo en canvas 2D, tanto en el navegador como en Node (`render.mjs` y MP4).

Se descarta un motor 3D real (WebGL, three.js): rompe casi todo, y en Node necesita GL sin pantalla dentro de Docker.

Se elige **3D proyectado**:
1. Cada cuadro se calcula en 3D.
2. Los puntos se proyectan con la cámara.
3. Los polígonos 2D que resultan se dibujan con el pintor actual (`ImprimirAnimacion`).

Así no hay dependencias nuevas y el MP4 y el render de Node siguen funcionando igual.

**Límites aceptados:**
- **Sin z-buffer:** se ordena por distancia (algoritmo del pintor), así que dos polígonos que se cruzan pueden verse mal. La regla es "volúmenes que no se intersectan".
- **Sin texturas ni modelos importados** (glTF): se podrían pensar más adelante.
- **La física, el IK, la inercia y las partículas siguen en 2D**, dentro del plano de cada objeto.

## Convenciones

- **Ejes:** `x` a la derecha y `y` hacia abajo, como hoy. `z` es la **profundidad**: positivo = más lejos de la cámara.
- **Plano z = 0 = el dibujo de hoy:** la cámara por defecto se ubica de modo que un objeto en `z = 0` sin giro 3D se vea **exactamente igual** que en 2D. Por eso una escena 2D a la que se le activa el 3D no cambia hasta que algo se mueve en `z`.
- **Giros en grados:** `rotacion` (la de hoy) es el giro en Z. `rot_x` inclina hacia adelante o atrás y `rot_y` gira hacia los lados. Se aplican en el orden Y → X → Z.
- **Opt-in por escena:** sin `tres_d` en la escena, el motor no ejecuta ni una línea del código 3D.

## Reglas de todas las fases

- **No afectar lo existente:** todo es opcional y aditivo. Antes de tocar el motor se guarda la regresión visual (`herramientas/pruebas/regresion.mjs guardar`) y al terminar se compara. Las escenas actuales deben dar **los mismos píxeles**.
- **Código 3D aparte:** va en un módulo propio, `src/Clases/Tres/` (vectores, matrices, cámara y proyección), sin DOM y con pruebas en `herramientas/pruebas/tres.test.mjs`.
- **Cada fase tiene su propio proyecto** ("Fase 3D-N - …"). No se modifica nada del usuario.
- **Backend:** el esquema es estricto, así que cada campo nuevo se declara en `modelo/Animacion.js` (como `Mixed`).
- **Cierre de cada fase:** pruebas automáticas, un render o GIF para revisar, documentación (`guia_armar_escenas.md` y este documento) y la lista de **lo que no se probó**.
- **Commits:** solo cuando el usuario los pide.

## Fases

| Fase | Qué | Para qué | Estado |
|---|---|---|---|
| 1 | **Profundidad y cámara con perspectiva** | Objetos planos ("cartones") ubicados en el espacio; travellings, paralaje y acercamientos reales | **aprobada** (escena "Bosque (3D)", en memoria) |
| 2 | **Giro 3D de los objetos** | Una carta que da vuelta, una puerta que se abre, un cartel que gira | **aprobada** (escena "Giros (3D)", en memoria) |
| 3 | **Primitivas 3D con luz** | Cajas, cilindros, esferas, suelo y dibujos extruidos, con sombreado | **aprobada** (escena "Ciudad de cajas (3D)", en memoria) |
| 4 | **Integración** | Jerarquía 3D, sombras, partículas, validador, editor protegido y escena completa | **hecha, a revisar** (escena "Integración (3D)", en memoria) |

---

## Fase 1 — Profundidad y cámara con perspectiva

**Objetivo:** ubicar los objetos actuales (planos, siempre de frente a la cámara) en el espacio y mover una cámara con perspectiva.

1. **Módulo `Tres/`:**
   - `Vec3` y `Mat4` mínimos;
   - `camara3d(def, t)`: posición, orientación y `fov` en el instante `t`;
   - `proyectar(p)`: de un punto 3D a pantalla, más su profundidad.
2. **Escena:** `tres_d: {camara: {x, y, z, giro_x, giro_y, giro_z, fov, cerca, lejos}}`.
   - Todo es animable con claves.
   - Atajo `mira: [x, y, z]`: la cámara apunta a un punto, o `mira: "<objeto>"` para seguir a un objeto.
   - Por defecto, la cámara equivale a la cámara 2D actual.
3. **Objetos:** campo `z` con claves (`claves.z`). En los datos va como `grupo.tres_d.z`.
4. **Dibujo:** un objeto de frente a la cámara se proyecta como **escala + traslación**, una transformación afín. Se aplica con `ctx` sin tocar el dibujo de las figuras, así que es barato.
5. **Orden de dibujo:** con `tres_d`, `ordenDibujo` ordena por distancia a la cámara (lo lejano, primero). `plano` sigue sirviendo para desempatar.
6. **Recorte:** lo que queda detrás de la cámara o fuera de `cerca`/`lejos` no se dibuja.
7. **Opcional:** `tres_d.niebla: {color, desde, hasta}`, que funde con el color de fondo según la distancia.

**Verificación:**
- **Pruebas:** proyección, la cámara por defecto igual al 2D, el orden por distancia y las claves de `z` y de la cámara.
- **Regresión visual:** sin cambios.
- **Escena "Fase 3D-1 - Bosque":** árboles-cartón a distintas `z` con la cámara avanzando entre ellos, con paralaje natural y un acercamiento.

### Resultado de la fase 1 (2026-12-03)

**Hecho:**
- **`src/Clases/Tres/Proyeccion.js`** (nuevo, sin DOM):
  - `camara3d`, `proyectarPunto`, `matrizCamara`, `giroHacia` y `distanciaPlano`;
  - `crearProyeccion(escena, grupos, camara)`: por cada grupo da su "nodo" de profundidad (él mismo o el ancestro más cercano con `z`), su `z` total, su afín (escala y giro alrededor del ancla, ya proyectada) y si queda oculto.
- **Motor (`GestionEvento`):**
  - claves `z`, `giro_x`, `giro_y`, `giro_z` y `fov`, que se guardan en `grupo.tres_d` (nuevas en `Claves.PROPIEDADES`, con la marca `tres_d`);
  - `proyeccion3d()`: la proyección del cuadro, guardada hasta el próximo `procesandoEventos`;
  - `ordenDibujo`: con 3D, en cada nivel primero lo más lejos;
  - las partículas se dibujan a la profundidad de su efecto.
- **Dibujo (`ImprimirAnimacion`):** la afín de la proyección va por fuera de todas las transformaciones. Lo oculto no se dibuja, y las sombras van con la proyección de su objeto.
- **`Render.js`:**
  - `dibujarCuadro` arma la proyección del cuadro;
  - `cajaMundo` devuelve la caja proyectada (la usan los globos, `reporte.mjs`, `--cajas` y `--zona objeto:`).
- **Compilador:**
  - `tres_d` en la escena; `z` en objetos, partes y efectos; `z`, `giro_*`, `fov` y `mira` en `camara`;
  - errores claros: `fov` fuera de rango, `mira` a un objeto que no existe, `giro_*` o `fov` en un objeto que no es la cámara, campos desconocidos;
  - un aviso si hay campos 3D sin `tres_d`.
- **Descompilador:** trae de vuelta los campos 3D, con ida y vuelta probada.
- **Backend:** campo `tres_d` (Mixed) en el esquema de los grupos.
- **Pruebas:** `herramientas/pruebas/tres.test.mjs` (9 pruebas). Toda la suite pasa: 133 de 133.
- **Regresión visual:** 1124 de 1124 documentos iguales.
- **Escena de prueba:** `herramientas/ejemplos/tres_d/bosque/generar.mjs`, con 124 objetos (86 pinos y 32 franjas de pasto que arman el piso). Tiene un travelling de 2800, la cámara se mece con `giro_y`, cierra con un zoom de lente (`fov` de 45 a 28) y las hojas caen a `z = 900`.

**Cambios respecto del plan:**
- **La cámara 3D va en `camara`**, que ya es la cámara de la escena (`camara: {z, fov, mira, claves: {z: [...]}}`), y no en `escena.tres_d.camara`. En los datos va en `grupo.tres_d` del grupo cámara.
- **`fov` animado es un zoom de lente**, sin mover la cámara. La primera versión mantenía fijo el plano `z = 0` y daba un "vértigo".
- **La niebla quedó fuera:** con canvas 2D no hay una forma barata de teñir cada objeto. Por ahora, los colores lejanos se mezclan a mano (ver la guía).

**No se probó:**
- **El editor en el navegador.** Debería mostrar la vista proyectada (usa el mismo dibujo), pero no lo abrí. El arrastre con el mouse sigue siendo 2D y en una escena 3D no coincide: se resuelve en la fase 4.
- **La escena guardada en la base.** No se creó el proyecto "Fase 3D-1 - Bosque": hace falta una llave de autoría (*Proyecto → pestaña Asistente*). Se revisó con `render_memoria.mjs` y `reporte.mjs --carpeta`.
- **El MP4 exportado** (usa el mismo `dibujarCuadro`).
- **Instancias de assets con `z`:** la lógica es la misma que la de los objetos dibujados, pero no hay una prueba propia.

## Fase 2 — Giro 3D de los objetos

**Objetivo:** que un objeto plano pueda girar fuera de la pantalla.

1. **Objetos:** `rot_x` y `rot_y`, con claves. En los datos van en `grupo.tres_d`.
2. **Proyección punto por punto:** con giro 3D ya no alcanza la transformación afín. Cada punto del contorno se pasa por la matriz del objeto y por la cámara. Los círculos se convierten en polígonos antes de proyectar.
3. **Cara trasera:**
   - `dorso: "espejo"` (por defecto): se ve el mismo dibujo invertido;
   - `"oculto"`: no se dibuja;
   - `"<asset>"`: muestra otro dibujo, como el reverso de una carta.
4. **Ancla:** el giro se hace sobre el ancla de la transformación (los pies, por defecto), como el giro en Z de hoy.

**Verificación:**
- **Pruebas:** composición de giros, cara trasera y ancla.
- **Escena "Fase 3D-2 - Giros":** una carta que da vuelta mostrando el reverso, una puerta que se abre sobre su bisagra y un cartel que gira sobre su eje.

### Resultado de la fase 2 (2026-12-04)

**Hecho:**
- **`src/Clases/Tres/ContextoProyectado.js`** (nuevo): se hace pasar por el contexto 2D del dibujo de siempre y pasa cada punto por la proyección.
  - Arcos, elipses, curvas y rectángulos se convierten antes en polígonos.
  - Los degradados se mapean por sus extremos, y el grosor de las líneas y los radios, con la escala local.
  - `getTransform` y `setTransform` pasan directo, así el desenfoque sigue funcionando.
- **`Proyeccion.js`:**
  - `matrizGiro(rot_x, rot_y)` y `tieneGiro3d`;
  - los giros de la cadena, cada uno sobre el ancla de su grupo en la pose sin girar, del más interno al más externo;
  - `porPuntos`, `estadoGiro` (de frente o de espaldas, oculto, profundidad, escala) y `transformarPunto` en 3D;
  - si una esquina pasa detrás de la cámara, se aplasta contra `cerca`.
- **Dibujo:** un grupo con giro 3D (él o un ancestro) se dibuja con el contexto proyectado. Los demás siguen por el camino afín de la fase 1, que es igual de rápido.
- **Campos:**
  - claves `rot_x` y `rot_y`;
  - `dorso: "espejo" | "oculto"` y `cara: "frente" | "atras"` (heredados por las partes);
  - en el compilador (objetos, partes y efectos, con errores claros) y en el descompilador.
- **Instancias:** la pose de un asset ahora incluye `tres_d`, así una parte de un asset puede girar en 3D.
- **Pruebas:** 6 nuevas en `tres.test.mjs` (matriz, trapecio, espejo y `dorso`, carta con `cara`, puerta con pivote y claves, compilador y descompilador). Toda la suite pasa: 139 de 139. Regresión visual: 1124 de 1124 iguales.
- **Escena de prueba:** `herramientas/ejemplos/tres_d/giros/generar.mjs`. Tiene una puerta que se abre (el picaporte, hijo de la hoja, gira con ella), una carta que da vuelta, una flecha que gira, un letrero que se mece con `rot_x` y una cámara que se desplaza con `mira`.

**No se probó:**
- el editor en el navegador;
- la escena guardada en la base (falta la llave);
- el MP4;
- un asset con partes giradas usado como instancia (el código está, pero no hay prueba).

**Límites:**
- **Las sombras** de un objeto girado siguen la proyección de su objeto, sin el giro (se verá en la fase 4).
- **Los giros 3D** se aplican después de toda la rotación 2D de la cadena: un padre con `rotacion` 2D e hijos con giro 3D se aproxima.

## Fase 3 — Primitivas 3D con luz

**Objetivo:** volúmenes de verdad, armados con polígonos.

1. **Primitivas en el formato simple:**
   - `caja: {ancho, alto, fondo}`;
   - `cilindro: {radio, alto, lados}`;
   - `esfera: {radio, divisiones}`;
   - `suelo: {ancho, fondo, cuadros?}`;
   - `extruir: {forma: <polígono 2D>, fondo}`.

   Las tres primeras admiten `colores` por cara. El compilador las convierte en caras (polígonos 3D).
2. **Dibujo:**
   - las caras se proyectan;
   - las que miran hacia atrás se descartan;
   - el resto se ordena por profundidad (pintor), dentro del objeto y entre objetos.
3. **Luz:** `tres_d.luz: {direccion: [x, y, z], color, intensidad, ambiente}`, con sombreado plano por cara. La luz es animable y la dirección acepta claves.
4. **Datos:** `grupo.tres_d.caras`, compiladas, para que el motor no rearme la malla en cada cuadro.

**Verificación:**
- **Pruebas:** malla de cada primitiva, descarte de caras traseras, orden y sombreado.
- **Escena "Fase 3D-3 - Ciudad de cajas":** edificios-caja sobre un suelo, la cámara orbitando y la luz cambiando de la mañana a la tarde.

### Resultado de la fase 3 (2026-12-04)

**Hecho:**
- **`src/Clases/Tres/Solidos.js`** (nuevo): `compilarSolido` para caja, cilindro, esfera, suelo y extruir.
  - Cada cara lleva sus vértices ordenados para que la normal (Newell, que sirve también para formas cóncavas) apunte hacia afuera.
  - Colores por cara con `caras: {...}`, y damero en el suelo.
- **`Proyeccion.js`:**
  - `carasDe(g)`: los vértices pasan por la cadena 2D (la `z` se escala con ella), los giros 3D y la cámara;
  - se descartan las caras que miran para atrás, y un espejo 2D invierte las normales;
  - la luz se calcula por cara (`luzEn`, `sombrear`: ambiente + intensidad × coseno), con claves de dirección, intensidad y ambiente;
  - `cajaSolido` da la caja proyectada.
- **Orden:**
  - un sólido se ordena por el centro de sus vértices, y el suelo por su vértice más lejano;
  - dentro de un objeto, las caras de todas sus partes sólidas se juntan y se ordenan entre sí (`ImprimirAnimacion.dibujarSolidos`).
- **Datos:** se guarda la definición (`grupo.tres_d.solido`, con su color) y no las caras. El motor las arma una vez por definición (caché).
- **Compilador:**
  - `solido` cuenta como forma en objetos y partes;
  - valida campos y medidas;
  - `tres_d.luz`, con sus claves.
- **Descompilador:** recupera `solido`, `color` y la luz con sus claves.
- **`Render.cajaMundo`:** suma los sólidos del objeto (en 2D, todo sigue igual que antes).
- **Pruebas:** 5 nuevas (geometría y normales, caja de frente con luz, caja girada y claves de la luz, orden entre objetos y dentro de un objeto, caja proyectada y compilador). Toda la suite pasa: 144 de 144. Regresión visual: 1124 de 1124 iguales.
- **Escena de prueba:** `herramientas/ejemplos/tres_d/ciudad/generar.mjs`, con 16 edificios, 2 casas extruidas, 5 árboles (cilindro y esfera), un auto con 4 ruedas (cilindros acostados) que avanza, suelo en damero, cámara en órbita con `mira` y luz de la mañana a la tarde.

**No se probó:**
- el editor en el navegador;
- la escena guardada en la base (falta la llave);
- el MP4;
- sólidos dentro de un asset usado como instancia.

**Límites:**
- **Sólidos de objetos distintos que se atraviesan** pueden ordenarse mal (no hay z-buffer). Se recomienda hacerlos partes del mismo objeto.
- **La luz es plana por cara:** las esferas se ven facetadas, en estilo low poly.
- **Sin sombras proyectadas entre sólidos** (fuera de alcance).

## Fase 4 — Integración

**Objetivo:** que el 3D conviva con todo lo que ya existe.

1. **Jerarquía:** `padre` compone las transformaciones 3D. Por ejemplo, una rueda (cilindro) hija de un auto (caja) gira con él.
2. **Sombras:** la sombra de un objeto se proyecta sobre el suelo 3D, el plano `y` del piso, según la luz.
3. **Partículas y efectos:** el emisor toma la `z` de su objeto y las partículas se dibujan a esa profundidad. La física de piezas sigue en 2D, en el plano del objeto.
4. **Globos, textos y estilo:** siempre en pantalla, encima del 3D, como hoy.
5. **Autoría:**
   - el validador (`reporte.mjs`) da errores claros: polígonos que se cruzan, objetos detrás de la cámara, campos mal escritos;
   - el descompilador trae los campos 3D;
   - `render.mjs` funciona con `--zona` y `--cajas` en 3D.
6. **Editor (sin interfaz nueva):**
   - en las escenas con `tres_d`, el lienzo del editor muestra la vista proyectada, solo para ver;
   - los objetos 3D no se arrastran con el mouse, para evitar descuadres;
   - aparece un aviso "escena 3D: se edita desde la autoría".
7. **Documentación:** una sección 3D en la guía, ejemplos y trampas conocidas.

**Verificación:**
- **Pruebas:** jerarquía 3D, sombra en el suelo y partículas con profundidad.
- **Regresión visual:** sin cambios.
- **Escena "Fase 3D-4 - Integración":** un auto-caja con ruedas que gira por una ciudad, un personaje-cartón que lo mira, el humo del escape, sombras y la cámara siguiendo al auto. Exportada a MP4.

### Resultado de la fase 4 (2026-12-04)

**Hecho:**
- **Sombras sobre el piso** (`sombra3d` en un objeto, `piso: true`, `tres_d.piso`):
  - `Proyeccion.js`: `aSuelo`, `carasEnSuelo`, `pisoDe` y `esPiso`;
  - `ImprimirAnimacion.dibujarSombra3d`: silueta en un lienzo aparte (cartones con el contexto proyectado, sólidos con todas sus caras) pegada con opacidad y desenfoque;
  - todas juntas, después del último piso.
- **Recorte contra el plano cercano** (Sutherland-Hodgman) de las caras de los sólidos: una cara grande que pasa detrás de la cámara se dibuja hasta ahí, sin agujeros.
- **Editor:**
  - en una escena 3D, `ControlObjetosLienzo` no toma clics ni flechas (el arrastre panea);
  - lo elegido en la lista se marca con su caja proyectada;
  - `GestionLienzoEvento` muestra un aviso fijo.
- **Validación:** aviso de sólidos de objetos quietos que se atraviesan (cajas en reposo).
- **Ya estaba de fases anteriores, ahora probado junto en una escena:**
  - la jerarquía 3D (`z` que se suma, giros encadenados);
  - las partículas a la profundidad de su efecto;
  - los globos que siguen la caja proyectada;
  - `--cajas` y `--zona` con cajas proyectadas.
- **Pruebas:** 4 nuevas (sombra de un sólido sobre el suelo, sombra de un cartón sobre un piso de cartón, bloqueo del editor, compilador y descompilador con aviso de sólidos). Toda la suite pasa: 148 de 148. Regresión visual: 1124 de 1124 iguales.
- **Escena de prueba:** `herramientas/ejemplos/tres_d/integracion/generar.mjs`, con un auto con ruedas que avanza por una calle entre 18 edificios, humo de escape, la cámara que lo sigue y lo mira, una vecina de cartón que saluda y habla en un globo, y sombras de la tarde.

**Cambios respecto del plan:**
- **El MP4 no se probó.** En Node no hay codificador de video (ni ffmpeg ni WebCodecs). El video sale de *Ver y exportar* en el editor, que usa el mismo `dibujarCuadro` que los GIF.
- **"Polígonos que se cruzan":** el validador avisa de sólidos que se atraviesan, no de polígonos sueltos.

**No se probó:**
- el editor en el navegador (aviso, bloqueo y caja de selección): solo hay una prueba del bloqueo con un lienzo simulado;
- las escenas guardadas en la base (falta la llave);
- el MP4.

**Límites:**
- **Las sombras** no se recortan al borde del piso y no caen sobre otros objetos.
- **El humo** de un efecto que se mueve en `z` va entero a la `z` actual: la estela se comprime.
- **La física, el IK y la inercia** siguen en 2D.

---

## Riesgos

- **Rendimiento:** la proyección punto por punto (fases 2 y 3) cuesta más que el dibujo afín. Se mide en cada fase con escenas grandes; si hace falta, se guarda la malla en caché y se proyecta solo lo visible.
- **Orden por distancia:** con objetos grandes cerca de la cámara (un suelo extenso) el orden por centro falla. El suelo se dibuja siempre primero, y si hace falta se parten las caras grandes.
- **Editor:** si alguien edita a mano una escena 3D en el editor actual, puede romperla. Por eso, en la fase 4 se bloquea el arrastre de los objetos 3D.

## Fuera de alcance (por ahora)

- La interfaz para editar en 3D.
- La física en 3D.
- Texturas, modelos importados e iluminación por píxel.
- Una sombra que caiga sobre otro objeto, en vez de solo sobre el suelo.
