# Experiencia: animar una pelea de anime (diciembre de 2026)

Este documento cuenta qué pasó cuando intenté hacer anime de acción con el editor. Hubo tres pruebas, del 14 de diciembre de 2026.
Sirve para que quien retome el tema (una persona o una IA) no repita lo que no funcionó.

**Resumen:** el editor puede hacer anime. Lo que no alcanzó el nivel fue mi forma de dibujar la figura humana en acción.
El usuario lo resumió así: *"parece que no se te da muy bien"*. Tenía razón.

## 1. Lo que se pidió

1. **Una escena corta de anime** "para ver las capacidades". Fue la primera prueba, **"Hoja de viento"**.
2. **Una pelea de una serie conocida**, solo como prueba privada.
   - No la recreé, porque sus personajes y diseños tienen dueño.
   - Acordamos personajes, poderes y mundo **inventados**, usando solo recursos generales del anime de acción de los 90.
   - Así salió **"Choque en el cañón"**.
3. **Ángulos distintos.** El usuario notó que la pelea parecía un juego de plataformas, porque todos estaban siempre de perfil. Así salió la **"Prueba de ángulos"**.

## 2. Las tres pruebas

### "Hoja de viento" (20 s, 16:9)

- **La historia:** Rin, una espadachina original, enfrenta a un coloso de tormenta.
- **Lo que tenía:**
  - Primer plano con parpadeo y boca.
  - Recuadro de ojos tipo manga y carrera con líneas de velocidad.
  - Tajo con cuadros de impacto (blanco, negro y rojo).
- **Técnica:**
  - *Cel shading* con degradados de borde duro.
  - Pelo, bufanda y pasto con *morphing* en bucle (`ciclo`).
  - Movimiento a 12 poses por segundo (`fps_animacion`).
  - Paralaje entre el fondo y el frente.
- **Lo que salió bien:** el cielo, la luz, los efectos y el primer plano de la cara.
- **Lo débil:** Rin de cuerpo entero era mucho más simple que en el primer plano.

### "Choque en el cañón" (25 s, 16:9)

- **Personajes:**
  - **Kael:** poder de magma; las grietas de los brazos se le encienden.
  - **Vora:** poder de hielo negro, con cuchillas.
- **Lugar:** un cañón de sal con dos lunas.
- **Técnica:**
  - Un esqueleto articulado **de perfil**, con músculos, contorno de tinta y 15 acciones: golpe, patada, bloqueo, caída y otras.
  - Una columna que se derrumba con la física del motor (`desarmar`).
  - Música y efectos sintetizados por código, y voces locales (Kokoro). No gastó créditos.
- **El problema:** como todo estaba de perfil y la cámara solo se movía de lado a lado, **parecía un juego de plataformas en 2D**, no anime.

### "Prueba de ángulos" (9 s, 4 planos)

- **Los planos:**
  1. Sobre el hombro.
  2. Vora corre hacia la cámara.
  3. El puño viene hacia la pantalla.
  4. La cara de Vora recibe el golpe.
- **Técnica:** un **esqueleto 3D proyectado** (`cuerpo3d.mjs`).
  - Se calcula cuadro a cuadro con perspectiva, así el mismo diseño se ve de espaldas, de tres cuartos, de perfil y de frente.
  - Cada plano se guarda como una "película" cuadro a cuadro dentro de un asset.
- **Lo que salió bien:** los ángulos sí funcionaron, y se notaba la profundidad.
- **La opinión del usuario:** *"parece que no se te da muy bien"*.

## 3. Por qué no llegó al nivel de anime

Yo **dibujo calculando puntos**, no trazando a mano. Eso alcanza para unas cosas y no para otras.

- **Lo que me sale bien:** paisajes, cielos, agua, luz, efectos, cámara, objetos y personajes simples o en silueta (el papel recortado del Everest y de la cueva).
- **Lo que me sale mal:** la figura humana en acción, y peor aún desde varios ángulos.
  - **Cuerpos:** parecían maniquíes, con piezas rígidas y angulosas, sin ropa que se doble.
  - **Caras:** simples y con poca expresión. En una pelea de anime, la cara lo es casi todo.
  - **Movimiento:** le faltaba peso. Un animador deforma y exagera cada dibujo; yo movía un esqueleto.
- **Ángulos:** en 2D cada ángulo es un dibujo nuevo. El esqueleto 3D resolvió *dónde* va cada parte, pero no *cómo se ve bien* desde ahí.

## 4. Problemas técnicos que aparecieron (y su arreglo)

- **Mongo rechaza documentos de más de 16 MB.**
  - El documento compilado pesa unas 10 veces lo que el JSON simple. "Hoja de viento" llegó a 17 MB.
  - **Arreglo:** pasar las figuras pesadas a assets, que además quedan en la biblioteca.
- **Al renderizar desde la base faltaban los assets más pesados** (8 y 10 MB, de unos 1.500 a 2.000 grupos), aunque estaban bien guardados.
  - El render esperaba unos 4 s a que cargaran.
  - **Arreglo:** `herramientas/render.mjs` ahora espera hasta 60 s y avisa si algo no llegó (cambio local, todavía sin commit).
  - Esos assets también pueden tardar en aparecer la primera vez que se abren en el editor.
- **Con paralaje 0,9 los lugares deben separarse 60.000 px.** Si no, se ven los de al lado.
- **Una parte con escala exactamente 0 borra lo que se dibuja después** (en node-canvas). Hay que usar un valor muy chico, no 0.
- **Visto de frente, el pelo de Kael salía mal:** el orden de las piezas según el ángulo estaba al revés. Se corrigió en `calota`.
- **Fallas típicas de un plano con cámara**, que se ajustaron mirando cuadros sueltos:
  - la cabeza cortada por el borde;
  - el puño tapando la cara;
  - un golpe que no llegaba a tocar.
- **Destellos rápidos** en los cuadros de impacto. Hay que avisar por las personas fotosensibles si se publica.

## 5. Lecciones

1. **Elegir un estilo que favorezca a quien dibuja.** Con dibujo por puntos rinden el papel recortado, las siluetas y los personajes simples, apoyados en buena cámara, luz y efectos. Después de esta prueba hice "Trece" (la cueva Tham Luang) en papel recortado, y va mucho mejor.
2. **Si piden personajes de una serie conocida:** ofrecer personajes, poderes y mundo originales, con recursos generales del género.
3. **Una pelea de anime no es de perfil.** Si se intenta otra vez, planear los ángulos desde el guion: sobre el hombro, hacia la cámara, desde abajo, la cámara girando alrededor.
4. **Probar un plano corto antes de rehacer todo.** La prueba de 9 s mostró el límite sin gastar el trabajo de rehacer la pelea completa.
5. **Comparar siempre el render desde la base con el de memoria.** Así apareció el problema de los assets pesados.

## 6. Si se quiere intentar de nuevo

Estos son los caminos, del más seguro al más arriesgado:

1. **Pelea en siluetas o papel recortado.** No depende de la anatomía ni de las caras, y aprovecha lo que mejor sale. Recomendado.
2. **Partir de dibujos ya hechos.** Una persona o un generador de imágenes pone las poses clave, y yo las calco y las animo.
   - Es lo que más se acercaría al anime.
   - No está probado qué tan bien quedan calcadas, y generar imágenes puede gastar créditos.
3. **Seguir puliendo el esqueleto.** Mejoraría algo, pero no creo que llegue a verse como anime de verdad.

## 7. Dónde está cada cosa

- **Proyectos en el editor:**
  - "Hoja de viento (prueba de anime)": capítulo "Prueba de estilo".
  - "Choque en el cañón (prueba de pelea)": capítulos "Prueba de pelea" y "Prueba de ángulos".
- **Código** (en `herramientas/ejemplos/`, fuera de los commits por ahora):
  - `anime/`: `dibujo.mjs` (cel, ciclo, mechones, figura), `rostro.mjs`, `generar.mjs` y `sintetizar.mjs`.
  - `choque/`:
    - `luchador.mjs`: esqueleto de perfil y 15 acciones.
    - `cuerpo3d.mjs`: esqueleto 3D proyectado, cámara y películas cuadro a cuadro.
    - `generar.mjs` y `sonido.mjs`.
    - `angulos/generar.mjs`: la prueba de 4 planos.
  - `comun/sintesis.mjs`: música y efectos por código, sin créditos.
