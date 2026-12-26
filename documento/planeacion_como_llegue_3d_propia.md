# Planeación — "¿Cómo llegué aquí?" (implementación propia en 3D)

Implementación independiente en 3D del guion vigente [`guion_como_llegue.md`](guion_como_llegue.md) (versión 3, YouTube Short vertical `720×1280` / exportación `1080×1920`, ~1:37, 11 beats).
Proyecto propio en la base: **`¿Cómo llegué aquí? (3D propio)`** (no toca el proyecto ni los archivos de `herramientas/ejemplos/comollegue/`).
Generador propio: `herramientas/ejemplos/comollegue_3d_propia/`.

## Propuesta visual (a confirmar por el usuario)
- **Recomendación:** **Diorama 3D con sólidos reales** (`caja`, `cilindro`, `esfera`, `extruir`, `suelo`, `sombra3d`, luz direccional) — personajes estilizados con volumen real, cámaras en órbita y profundidad real para que el truco de cada caso (reja, puente, estandarte) se entienda al girar la cámara en 3D.
- **Alternativa:** Estilo 3D cúbico / voxel (como `Aldea cúbica (3D)`).
- **Ritmo visual del guion (v3):**
  - Caos: velo rojo (`mezcla: "multiplicar"`) + cámara rápida/temblor.
  - Freno: blanco y negro (`escena.estilo` en escala de grises + contraste) + todo congelado.
  - Solución: vuelve el color + movimiento limpio.

## Fases
| # | Fase | Contenido | Estado |
|---|---|---|---|
| 1 | Gancho 3D (escenas 1–3, `0:00–0:24`) | Niño en la reja (plano cercano → alejamiento mostrando el cuerpo del otro lado), caos en rojo (aceite, jalón, bombero con sierra lejos de la cabeza) y freno en B/N con medición de regla | **Hecha (a revisar por el usuario)** |
| 2 | Cierre del niño y puente (escenas 4–6, `0:24–0:53`) | Rebobinado del niño saliendo entero, transición al puente, camión atascado en 3D, caos (grúa/martillo), freno B/N midiendo centímetros y llantas bajando | Pendiente |
| 3 | Desfile y cierre en bucle (escenas 7–11, `0:53–1:37`) | Estandarte 3D que gira 180° de verdad, compañeros con destornilladores, freno B/N con foco, solución, triple resumen y empalme al inicio | Pendiente |
| 4 | Ambientación y revisión | Subagentes `ambientador` y `revisor-animacion` en todas las escenas | Pendiente |
| 5 | Audio y exportación | Narración, silencios absolutos, efectos, música y guía de exportación MP4 | Pendiente |

## Resultado — Fase 1 (2026-12-23)
- **Estilo elegido:** Diorama 3D con sólidos reales (`caja`, `cilindro`, `esfera`, `suelo`, `sombra3d`).
- **Proyecto:** `¿Cómo llegué aquí? (3D propio)` (`6b2c78839bf572e0b0979665`, capítulo `Fase`).
- **Escenas:**
  - `1. Gancho y caos (3D)` (`6b2c7890ce911257b7ca3d7a`, 16 s)
  - `2. El freno y la regla (3D)` (`6b2c7891ce911257b7ca3e90`, 8 s)
- **Validación y revisión:** `reporte.mjs` con 0 errores y 0 avisos en ambas; auditada con `revisor-animacion` (se corrigieron pose agachada del hombre que jala pies, perfil del bombero y sierra, paleta B/N de 16 tonos, mano/gotas de aceite, cotas `17 cm` vs `12 cm` y banda de subtítulos). Llave temporal revocada.
