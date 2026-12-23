# Planeación: "El rey desnudo (versión propia)"

> Proyecto propio creado desde cero a partir del guion aprobado [`guion_rey_desnudo.md`](guion_rey_desnudo.md) (versión 2, con narrador), asociado al mismo usuario en un proyecto independiente sin tocar `"El traje nuevo del emperador"`.

**Decisiones:**
- **Obra:** adaptación de *"Keiserens nye Klæder"* (Hans Christian Andersen, 1837, dominio público), usando los textos propios aprobados en `guion_rey_desnudo.md`.
- **Formato:** vertical 9:16 (`720×1280`), ~2:15 min, gancho en el segundo 0.
- **Estilo:** **papel recortado de libro de cuentos**, paleta cálida real (carmesí, dorado, crema, azul noche y tonos pastel de aldea), capas con sombra suave de papel y textura `estilo.papel`, `precision: "decimal"`.
- **Sonido:** narración en subtítulos con tiempos estimados (~2,4 palabras/s) hasta contar con voz real; música/efectos en fase de audio.
- **Carpeta de generadores:** `herramientas/ejemplos/emperador_propio/`.

## Reglas de esta historia
- **Para todo público:** el emperador lleva ropa interior larga a rayas crema y celeste de época y pantuflas rojas; nunca aparece desnudo de verdad.
- **Assets 100 % propios:** todos los personajes, utilería y lugares se diseñan desde cero en `emperador_propio/`.
- **Cumplimiento de `reglas_animacion.md`:** formas redondeadas sin esquinas rígidas, nada flotando, niño en hombros con la cabeza del padre visible entre las piernas (regla 42), detalles en objetos protagonistas (telar vacío, espejo, corona) y lugares habitados.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | **Galería de personajes y lugares** (`0. Galería de personajes y lugares`): todos los personajes con sus acciones y los 5 escenarios del cuento | **hecha, a revisar** |
| 2 | Escenas 1 a 6 (Gancho, El emperador, Los forasteros, La tela mágica, El telar vacío, El ministro) | pendiente |
| 3 | Escenas 7 a 12 (El emperador ve la tela, La prueba, El desfile, El niño, El final, Cierre) | pendiente |
| 4 | Revisión visual integral contra `reglas_animacion.md` y ajustes | pendiente |
| 5 | Audio (voces / música / efectos) y ajuste de tiempos | pendiente |
| 6 | Exportación final 1080×1920 | pendiente |

## Fase 1: resultado (2026-12-19)

- **Proyecto nuevo:** `"El rey desnudo (versión propia)"` (`6b273a36e45b913a05eff067`), independiente de `"El traje nuevo del emperador"`.
- **Capítulo:** `"Fase 1: galería de personajes y lugares"`.
- **Escena:** `"0. Galería de personajes y lugares"` (`6b273aaa0c374c13cb928a73`), 35 s, 7 planos, formato vertical `720×1280`, `precision: "decimal"`, textura `estilo.papel`.
- **27 assets originales creados desde cero** (`herramientas/ejemplos/emperador_propio/`):
  - **10 personajes** (más sus 10 sombras de papel): `Emperador (gala)`, `Emperador (ropa interior)`, `Forastero alto`, `Forastero bajo`, `Ministro sabio`, `Chambelan`, `Dama de la corte`, `Pueblo 1`, `Pueblo 2`, `Padre y nino` (con la cabeza del padre visible entre las piernas del niño, regla 42).
  - **2 utilerías protagonistas:** `Telar vacio` y `Espejo real`.
  - **5 escenarios habitados:** `Fondo: ropero`, `Fondo: trono`, `Fondo: taller`, `Fondo: calle`, `Fondo: ciudad`.
- **Correcciones aplicadas tras revisar el primer render:**
  - en `Reverencia` (forasteros) y `SostenerCola` (chambelán) se contrarrotaron los muslos para que las piernas queden plantadas mientras el torso se inclina;
  - se separó a los forasteros alrededor del telar vacío para dejar visible el interior sin hilos;
  - se ajustó el color de las etiquetas superiores según el brillo de cada fondo;
  - se redondearon hombros y se agregó pulgar a la mano que señala en `Padre y nino`.
- **Validador (`reporte.mjs`):** 0 errores, 0 avisos.
