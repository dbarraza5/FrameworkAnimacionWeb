# Comparación: parque de diversiones con el editor vs. HTML + CSS

> Objetivo: ver el potencial del editor para crear animaciones, haciendo **la misma escena dos veces** (con el editor y a mano con HTML + CSS) y comparando el esfuerzo y el resultado.
> Se trabaja **una fase a la vez**; el usuario revisa cada fase antes de seguir.

## La escena (igual en las dos versiones)

"Una tarde en el parque", horizontal 1280×720, ~16 s, en bucle visual donde se pueda.

1. **Cielo** que pasa del atardecer a la noche (cambio de color).
2. **Rueda de la fortuna** que gira; las cabinas cuelgan derechas y se mecen un poco.
3. **Carrusel** con techo a rayas y caballitos que suben y bajan desfasados.
4. **Montaña rusa**: un carrito que recorre una pista con subidas y bajadas, inclinándose según la pendiente.
5. **Globos** que suben, **banderines** que se mecen y **luces** que parpadean.
6. **Gente** caminando por el frente.
7. **Fuegos artificiales** al final, ya de noche.
8. **Cámara** que se acerca lentamente (paneo y zoom suave).

## Qué se mide

| Medida | Cómo |
|---|---|
| Tiempo de trabajo | hora de inicio y fin de cada fase |
| Tamaño de la fuente | líneas y caracteres del generador / del HTML |
| Iteraciones | cuántas vueltas de "ver → corregir" hicieron falta |
| Resultado | capturas en los mismos instantes (0, 4, 8, 12, 15 s) |
| Qué sale gratis | exportar MP4, sonido, editar a mano después, física, cámara… |
| Qué cuesta | lo que hubo que calcular a mano en cada versión |

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Parque con el editor (proyecto "Comparación - Parque (editor)", generador `herramientas/ejemplos/parque/generar.mjs`) | hecha, a revisar |
| 2 | El mismo parque en un solo `index.html` con HTML + CSS (animaciones CSS, sin librerías) en `herramientas/ejemplos/parque/html/` | pendiente |
| 3 | Página de comparación: capturas lado a lado, medidas y conclusiones | pendiente |

## Registro

- **Fase 1** — 2026-11-27, de 12:36 a 12:45 (~10 min).
  - Proyecto "Comparación - Parque (editor)", capítulo "Parque": escena **"Parque de diversiones"** `6b09a50f2491e3f33838e486` (16 s) y 10 assets (rueda de la fortuna, carrusel, carrito, 3 visitantes, 4 globos).
  - Fuente: `generar.mjs`, 255 líneas y 19,9 kB (genera los JSON).
  - 4 vueltas de "ver → corregir": un globo pasaba del final; carritos encimados; sol tapado por la rueda; montaña rusa demasiado empinada (el carrito se veía casi vertical).
  - Lo que el editor resolvió solo: cabinas derechas (giro inverso dentro de la rueda), cambio de color del cielo (morphing de degradados), fuegos artificiales (partículas con gravedad), bucles, cámara con zoom, render a PNG/GIF y exportación a MP4.
  - Lo que hubo que calcular a mano: el recorrido del carrito (la vía como función; posición e inclinación muestreadas cada 50 ms).
  - No se probó en el editor del navegador (Chrome no abrió localhost en esta sesión); sí con el render del motor real.
