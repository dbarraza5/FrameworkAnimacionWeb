# Planeación: "27 horas", John Jones en la cueva Nutty Putty (2009)

> Pedido el 2026-12-17. Historia real. Guion: [guion_nutty.md](guion_nutty.md) (fase 1).

**Decisiones del usuario:**
- Ángulo: **las 27 horas**, una cuenta del reloj desde que queda atascado.
- Formato: **vertical 9:16, menos de 3 min** (tope 2:55), con el gancho en el segundo 0 y narrador.
- Estilo: quiere ver **dos versiones antes de elegir**: **3D en primera persona** (linterna, pasajes que se cierran, como Enfield) y **papel recortado** (siluetas, luz de linterna y el cerro cortado, como "Trece").

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md), [`reglas_animacion.md`](reglas_animacion.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md). Se trabaja **una fase a la vez** y el usuario revisa cada una.

## Reglas de esta historia

Están en el guion: es una persona real que murió y su familia vive; no se inventan frases; no se muestra el cuerpo de forma cruda; no se copia la película *The Last Descent*; la muerte se dice clara.

## Ideas visuales que se repiten

- **El cerro cortado por la mitad** es el mapa de la historia (en las dos versiones, como inserto): dónde está John, cuánto falta y cómo bajan los rescatistas.
- **Una luz es una persona.** La de John queda quieta e inclinada hacia abajo. Las de los rescatistas bajan en fila. La de John se apaga.
- **El reloj** (texto grande: 1 h… 27 h) marca el ritmo.
- **En 3D:** la cámara rota 180° (el mundo al revés) cuando queda atascado.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion verificado, con gancho en el segundo 0, largo medido y fuentes | **aprobada** (2026-12-17) |
| 2 | Prueba de estilo: el gancho (~12 s) en **las dos versiones** (3D en primera persona y papel recortado), con voz de prueba local o sin voz | **hecha**: papel recortado + acuarela, montaña B (bloque de papel) |
| 3 | Mundo y personajes del estilo elegido: cerro, cueva, pasajes, John, Josh, rescatistas, poleas, placa | **aprobada** (con las escenas) |
| 4 | Escenas 1 a 5 | **aprobada** (2026-12-17) |
| 5 | Escenas 6 a 10 | **aprobada** (2026-12-17, "lo damos por concluido"), en papel recortado sin acuarela |
| 6 | Audio: voces de ElevenLabs, música y efectos | **hecha** (2026-12-21) |
| 7 | Exportar a 1080×1920 | no se hizo: el usuario cerró la historia el 2026-12-22 |

## Fase 2: resultado (2026-12-17)

- **Proyecto "27 horas (Nutty Putty)"**, capítulo "Fase 2: prueba de estilo". Las dos versiones duran 12 s, no tienen sonido y llevan los subtítulos del gancho:
  - **"G1. Gancho 3D (primera persona)"** (6b243216afa88a79a78ac6cb), en `nutty/gancho_3d.mjs`. Gatea con la linterna del casco por un pasaje que se angosta, el piso se abre en una grieta en pendiente, entra de cabeza, cae y queda atascado. Termina en "27 HORAS". El pasaje es un tubo de anillos; cada anillo está hecho de 9 trozos de roca extruidos con el borde irregular. Los anillos que la cámara ya pasó se ocultan; si no, sus caras de atrás se proyectan enormes.
  - **"G2. Gancho papel recortado"** (6b243216afa88a79a78ac9c5), en `nutty/gancho_papel.mjs`. Primero, la luz de Josh baja por el piso de la cueva y encuentra las piernas y las botas de John asomando de una grieta, sin mostrar más del cuerpo. Después viene el cerro cortado, con el cielo de noche, la regla de 45 m, la luz quieta de John y 14 luces de rescatistas que bajan por el pasaje. Termina en "27 HORAS".
- `enfield/pov.mjs` acepta ahora `dir`, `estilo` y `radioLuz`. Los valores por defecto no cambian, así que Enfield sigue igual.
- **Sin probar:** sonido y voz (no hay); el movimiento en el editor.

### Elección y mejora (2026-12-17)
- El usuario eligió **papel recortado**, y pidió más detalle en el corte del cerro y en las cuevas.
- **Lámina 2 (corte):** cielo con estrellas y dos cerros; 8 capas de roca de papel con grietas y piedras; superficie con matorrales y la boca de la cueva; salas con borde claro y hueco oscuro, unidas por tubos; la grieta final se angosta hasta la luz de John; marco de roca cercana; regla de 45 m.
- **Lámina 1 (grieta):** techo bajo con borde iluminado, capas y goteras; piedritas y manchas de barro sobre el piso.
- G2 se volvió a subir (6b243216afa88a79a78ac9c5).

### Prueba de arte (2026-12-17)
- Primero, tres variaciones del corte de la montaña solo en imagen (`variaciones_montana.mjs`: A cerro redondo, B bloque de papel, C cresta inclinada).
- Después el usuario pidió probar otros tipos de arte en el editor: capítulo **"Prueba de arte"**, el mismo gancho G2 con 7 filtros de estilo (`prueba_arte.mjs`): A1 acuarela, A2 cómic, A3 grabado, A4 serigrafía, A5 pixel art, A6 duotono ámbar, A7 película vieja. **El usuario eligió A1 acuarela** (papel recortado + filtro acuarela). Montaña elegida: **B (bloque de papel)**. G2 actualizado con la montaña B y acuarela (la luz de John y las de los rescatistas, más grandes para que la acuarela no las apague). **Fase 2 cerrada**; sigue la fase 3 cuando el usuario la apruebe.

## Fase 3: resultado (2026-12-17)

- **"0. Galería"**, 39 s, capítulo "Fase 3: lugares y personajes" (id 6b243d25afa88a79a78c23ba), con acuarela y sin sonido. Ocho planos con rótulo: el cerro de noche (entra el grupo), John y Josh, gateando por el pasaje, el pasaje que se cierra (25 × 45 cm), el cerro por dentro, afuera: el rescate, las poleas, la placa al atardecer.
- **Código** en `herramientas/ejemplos/nutty/`: `lugares.mjs` (afuera con opciones grupo/rescate/sello y noche/atardecer; pasaje; angosto; corte; poleas; figuras: espeleólogo de pie, gatea de costado, camioneta, polea) y `galeria.mjs`. Usa `montar` y `dePie` de `../cueva/`.
- **Cambio compartido:** `dePie` de `cueva/figuras.mjs` acepta `casco` (casco con lámpara, `cascoDe`). Sin esa opción sale igual: la galería de "Trece" da el mismo JSON con la versión anterior y con la nueva, y sus escenas 1–10 no cambiaron. (El `galeria.json` guardado de "Trece" ya era más viejo que su generador; no se tocó).
- **Respeto:** John es una figura simple, sin copiar su cara; cabeza abajo solo en silueta oscura sin cara; la placa lleva líneas, no un texto inventado.
- **Ojo al revisar con el nombre:** "0. Galería" también existe en "Trece"; `render.mjs` por nombre toma la de Trece. Usar el id.

## Fase 4: resultado (2026-12-17)

- Capítulo **"Fase 4: escenas 1 a 5"**, con acuarela y sin sonido: 1. Gancho (12 s, el G2 de la fase 2 sin cambios), 2. La cueva (15,4 s), 3. John (14,5 s), 4. El error (16,4 s), 5. Atascado (10,9 s). Total: **69,2 s**.
- **Código:** `escenas.mjs` (planos, subtítulos y datos en pantalla). La escena 5 reusa la lámina 1 del gancho (las botas en la luz de Josh) leyendo `escena_gpapel.json`. `angosto()` ganó `baja` (una linterna que baja por el tubo).
- **Los tiempos son estimados** (13 caracteres por segundo). En la fase 6 se ajustan a la voz real.

### Correcciones de la fase 4 (2026-12-17, subidas)

- El agente `revisor-animacion` revisó la escena 1; se corrigieron las escenas 1 a 5:
  - el inicio en negro;
  - las claves de luz fuera de la escena;
  - los subtítulos que tapaban a las personas;
  - los textos fuera de la zona segura.
- Corrección del usuario en la escena 4 ("El error", 0:45):
  - el tubo cortaba "como si naciera de la nada": ahora nace del piso del pasaje y la linterna llega por él;
  - John estaba mal dibujado: se volvió a dibujar cabeza abajo con `cabezaAbajo()` en `lugares.mjs`, y está desde "No era ese.";
  - se agregó penumbra (`oscuro`) en los planos del tubo, también en la escena 5.
  - Quedaron como reglas 33 y 34 de `reglas_animacion.md`.
- Subidas al capítulo "Fase 4: escenas 1 a 5" con respaldo (versión 1). Se renderizó la escena 4 desde la base y coincide con el render en memoria.
- `galeria.json` (fase 3) no se regeneró con el nuevo `angosto()`.

## Fase 5: resultado (2026-12-17)

- Capítulo **"Fase 5: escenas 6 a 10"**, con acuarela y sin sonido. Total: **82,3 s**; con la fase 4 son **2:31**.

  | Escena | Duración | Id |
  |---|---|---|
  | 6. El aviso | 12,3 s | 6b2451c9afa88a79a78e713f |
  | 7. Las horas | 13 s | 6b2451cdafa88a79a78ea804 |
  | 8. Las poleas | 20,6 s | 6b2451cfafa88a79a78ece4a |
  | 9. La muerte | 16,8 s | 6b2451d4afa88a79a78f1e78 |
  | 10. La tumba | 21,6 s | 6b2451d7afa88a79a78f4a01 |

- **Qué se ve en cada escena:**
  - **6:** Josh gatea por el pasaje, llegan las camionetas y los rescatistas (24 de noviembre · 21:00) y las luces bajan por el cerro.
  - **7:** John en el tubo, con el reloj en 4 h. Luego el cerro por dentro con el reloj en 10 h y 16 h: la luz de John late cada vez más lento y las luces de los rescatistas esperan en fila.
  - **8:** las poleas se tensan, la luz de John sube unos centímetros en el corte, la cuerda se afloja de golpe ("el equipo falló"), la luz vuelve a caer y hay silencio.
  - **9:** afuera, con el reloj en 22 h. Después el corte con el reloj en 27 h: la luz de John se apaga con "John murió." y las demás quedan quietas.
  - **10:** las luces de los rescatistas se van, las piedras tapan el pasaje ("Derrumbaron el pasaje,"), el concreto en la boca de noche y la placa al atardecer. Termina con un fundido a negro.
- **Código:**
  - En `escenas.mjs`, las ayudas `RELOJ`, `late` (latido que se hace más lento), `corteCon` (mueve la luz de John), `negro` y `derrumbe`.
  - `corte()` ganó la opción `quietas`: las luces ya llegaron y esperan en fila. Las escenas 1 a 5 dieron el mismo JSON.
- **Validador:** 0 errores. El único aviso es que con la cámara cerca no se ve la superficie del cerro, y es a propósito.
- **Falta y no se probó:** sonido y voz (fase 6); la reproducción en el editor (solo se revisaron cuadros sueltos).
- **Dato a confirmar:** la hora del rótulo "21:00" viene del guion: el rescate empezó cerca de las 21:00, según Deseret News.
- **2026-12-17, a pedido del usuario:** las 10 escenas se movieron a un solo capítulo, **"Escenas 1 a 10"**, en orden. Los capítulos "Fase 4" y "Fase 5" quedaron vacíos, porque `autoria.mjs` no puede borrar capítulos.
- **2026-12-17, cambio de estilo a pedido del usuario:** "pásalo todo a papel recortado". Se quitó el filtro de acuarela y queda papel recortado con textura de papel (`papel: {intensidad: 0.14, fibras: 0.6}`).
  - Cambió en `escenas.mjs` (constante `ESTILO`) y en `gancho_papel.mjs`.
  - Las 10 escenas se subieron de nuevo. El respaldo con acuarela es la versión 2 de las escenas 1 a 5 y la versión 1 de las escenas 6 a 10.
  - "G2" (fase 2) y "0. Galería" (fase 3) siguen con acuarela.
- **2026-12-17:** el usuario decidió dejar el video **sin sonido por ahora**. Las fases 6 (audio) y 7 (exportar con audio) quedan en pausa.

## Fase 6: audio (2026-12-21, a escuchar)

El 2026-12-21 el usuario pidió ponerle sonido ("vamos por el 27 horas"). Eligió narrador + efectos + música, y la música "Lightless Dawn".

- **Antes de subir:** las 10 escenas de la base eran iguales a los archivos locales (compilar + `diferencias()`): el usuario no las había editado.
- **Voz:** Damián (ElevenLabs `eleven_v4`), una toma por escena con el texto de los subtítulos, números en letras. Se dice también el título "27 horas". 775 créditos.
  - `voz.mjs` (copia de la de Alcatraz): cada toma es un solo sonido ("Nutty voz N"), cortado en los silencios entre frases. Cada frase espera a su subtítulo; los subtítulos se ajustan a la voz.
  - La última frase de la escena 4 ("de veinticinco por cuarenta y cinco…") sigue el ritmo de la toma, para no partir "en una curva de" con una pausa.
  - La voz cabe en todas las escenas (109 s de voz en 2:33). No se cambió ninguna duración.
- **Efectos:** 16 de ElevenLabs (121 créditos): cueva, afuera, gateo, respiración, latido, gota, piedras, taladro, cuerda, falla, golpe, derrumbe, concreto, llegada, pasos, clic. Están en `ambiente.mjs` (nombres "Nutty: x").
  - El latido acompaña la luz de John que late (escenas 7 y 9) y se apaga con "John murió".
  - Después de "volvió a quedar donde estaba" (escena 8) solo queda la cueva.
- **Música:** "Lightless Dawn" (Kevin MacLeod, CC BY 4.0), copiada de `cueva/musica/`. Se usa el tramo de 160 s a 313,5 s con +6 dB, para no repetir el comienzo que suena en Trece. Va en un tramo por escena (`sonidos/musica_N.wav`), volumen 0,23, con fundido al final.
  - **Crédito para la descripción:** "Music: Lightless Dawn by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- **Mezcla medida** (`mezcla.mjs`): voz −13/−14 dB, fondo 15–18 dB por debajo, pico 0,93.
- **Subido:** 36 sonidos y las 10 escenas (respaldo: versión 3 de las escenas 1 a 5 y versión 2 de las 6 a 10). 112 clips, ninguno roto; validador sin errores.
- **Falta:** que el usuario escuche; después, la fase 7 (exportar 1080×1920).

## Historia cerrada (2026-12-22)

El usuario la dio por terminada después del audio ("creo que podemos dar por terminada esa historia"). No se exportó el MP4.
