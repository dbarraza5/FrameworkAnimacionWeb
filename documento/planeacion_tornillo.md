# Planeación: "El tornillo" (saber cuál apretar)

> Pedido el 2026-12-21. El usuario recordó la historia del experto que cobra mucho por apretar un tornillo ("cobrar por el conocimiento"). Eligió **la fábula** (sin Steinmetz ni Ford, que es una atribución no comprobada) y pidió que sea **una máquina muy compleja**. Guion: [guion_tornillo.md](guion_tornillo.md).

**Decisiones:**
- **Obra:** anécdota anónima, de tradición oral. La fábrica, los personajes y los textos son propios.
- **Formato:** vertical 9:16, menos de 3 min (meta ~2:15), con el gancho en el segundo 0.
- **Sonido:** narrador **Damián**, más música y efectos de ElevenLabs, como en el emperador. Se confirma en la fase 7.
- **Estilo:** se decide en la fase 2, con variantes.

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md), [`reglas_animacion.md`](reglas_animacion.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md). Se trabaja **una fase a la vez** y el usuario revisa cada una.

## Reglas de esta historia

- **La máquina es la protagonista:** muchas piezas que se mueven a la vez (engranajes que encajan, pistones, correas, vapor). Cuando se detiene, se detiene todo.
- **El gesto del tornillo** se ve claro, en primer plano, y es pequeño: un cuarto de vuelta.
- **La factura** se lee completa en pantalla (escena 9). Es el remate.
- **No se copia** ninguna ilustración ni video conocido de la anécdota.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion: gancho, escenas, narración y largo | **aprobada** (2026-12-21: v2 con los cambios de ChatGPT y el cierre 5 que eligió el usuario) |
| 2 | Prueba de estilo: el gancho y la máquina en movimiento, en 3 variantes | **aprobada** (2026-12-21): **papel recortado**, con correcciones (regla 44) |
| 3 | Mundo y personajes: la fábrica, la máquina, la oficina; el experto (viejo y joven), el dueño, los mecánicos y los obreros | **aprobada** (2026-12-21: "ok sigamos") |
| 4 | Escenas 1 a 6 | **aprobada** (2026-12-21: "me gusta sigue") |
| 5 | Escenas 7 a 11 | **aprobada** (2026-12-21: "ok sigamos", con el texto final corregido) |
| 6 | Ambientación (agente ambientador) y revisión (revisor-animacion) | aprobada (2026-12-21) |
| 7 | Voz del narrador (ElevenLabs), música libre (Kevin MacLeod) y efectos (ElevenLabs); ajuste de tiempos a la voz real | hecha, a revisar (2026-12-21) |
| 8 | Exportar a 1080×1920 | pendiente |

## Fase 2: resultado (2026-12-21)

- Proyecto nuevo **"El tornillo"** (6b28ac330af23fa63c5469f1), capítulo **"Fase 2: prueba de estilo"**:
  - **E1. Papel recortado** (6b28ac3e85eaf7be78e8842b): capas con sombra de papel y textura.
  - **E2. Grabado de época** (6b28ac4f85eaf7be78e8fea6): líneas de grabado en sepia con contorno, como una ilustración de 1900.
  - **E3. Cartel industrial** (6b28ac6085eaf7be78e9461e): tintas planas (6 colores: hierro, cobre, latón, verde azulado) con contorno.
- **El mismo dibujo en los tres:** `herramientas/ejemplos/tornillo/gancho.mjs`. Solo cambian el filtro de imagen y las sombras.
- **Qué se ve (15 s):**
  - A (0–3 s): una chapa llena de tornillos iguales; baja el destornillador, la punta entra en la ranura y gira un cuarto de vuelta. Se ve en las estrías del mango que corren, la punta que se angosta, la ranura que gira y una flecha de giro.
  - B (3–5,6 s): la factura sobre el escritorio; "$10.000" se escribe a mano.
  - C (5,6–8,8 s): el dueño. Abre los ojos, levanta las cejas, abre la boca y se le cae el cigarro.
  - D (8,8–15 s): la cámara sube por la máquina, que se sale del cuadro por los lados y por arriba. Hay 14 engranajes que encajan en dos trenes, un volante con su correa, dos pistones con biela, correas que suben al techo, manómetros, tubos de cobre, vapor, obreros chiquitos en las mesas y en las pasarelas.
- **Narración** (subtítulos, la voz va en la fase 7): las tres frases del gancho y el comienzo de la escena 2.
- **Validador:** 0 errores.
- **Visto en los cuadros:** en el grabado, la cara pierde detalles si sube el brillo (se ajustó con contorno). En el cartel, los degradados se vuelven anillos de color.
- **Elección del usuario (2026-12-21):** "vamos por el papel recortado". Correcciones al primer plano del destornillador:
  - el panel con muchos tornillos iguales era exagerado: ahora lleva manómetro, tubo con brida, tuercas grandes y chicas, volante de válvula, palanca y placa, y el tornillo bueno queda perdido entre los demás;
  - la mano se veía rara: ahora es un puño con dedos curvos, dorso, muñeca y manga. Después el usuario aclaró que al agarrar algo solo se ven cuatro dedos (el pulgar va del otro lado): se quitó el pulgar.
  - Quedó como **regla 44** en `reglas_animacion.md`. Se actualizó "E1. Papel recortado" (6b28ac3e85eaf7be78e8842b). E2 y E3 quedan en el capítulo como estaban.

## Fase 3: resultado (2026-12-21)

Galería en el capítulo **"Fase 3: lugares y personajes"** (dos escenas, porque entera pasaba el límite de 16 MB de un documento):
- `0a. Galería: la fábrica y el portón` (6b29263db80f210d44e170ab, 20,5 s): máquina en marcha, máquina parada con calendario, mecánicos con martillo/llave/manual, el experto entra por el portón con su caja chica.
- `0b. Galería: el dueño, la oficina y el experto` (6b29265ab80f210d44e28b34, 18 s): experto y dueño (mira el reloj), oficina con escritorio y reloj de pared, el recuerdo en sepia (aprendiz de noche), el experto de joven y de viejo.

Código: `herramientas/ejemplos/tornillo/` → `base.mjs`, `maquina.mjs`, `personajes.mjs`, `lugares.mjs`, `galeria.mjs`. E1 (papel) actualizado con los obreros nuevos (versión de respaldo 3).
Revisado solo en cuadros renderizados; validador 0 errores (los avisos son partes fuera de cámara).

## Fase 4: resultado (2026-12-21)

Capítulo único **"Escenas 1 a 11"** (generador `herramientas/ejemplos/tornillo/escenas1.mjs`; `node escenas1.mjs 3,4` rehace solo esas):

| # | Escena | Id | Dura | Planos |
|---|---|---|---|---|
| 1 | El gancho | 6b293616b80f210d44e2fce4 | 10 s | el destornillador (aprobado en la fase 2), la factura de $10.000, el dueño y el cigarro |
| 2 | La máquina | 6b29361db80f210d44e31dd3 | 14 s | la cámara sube por la máquina; de cerca engranajes y pistones; de lejos, los obreros chiquitos |
| 3 | Se detiene | 6b29363db80f210d44e42dd2 | 12 s | todo frena a la vez a los 1,7 s (la cámara tiembla, se apaga el vapor, las agujas caen); obreros con los brazos caídos; el reloj de la oficina vuela; cajas sin terminar que se apilan |
| 4 | Los intentos | 6b29365ab80f210d44e539c7 | 13 s | martillazos con chispas en la pasarela, llaves, uno colgado de una soga; piezas en el piso, uno carga un engranaje, otro lee el manual; las hojas del calendario caen y un mecánico baja la cabeza |
| 5 | El experto | 6b293678b80f210d44e64808 | 11 s | un mecánico le habla al dueño; se abre el portón y entra el viejo; el dueño lo mira de arriba abajo (la cámara baja de la cabeza a la caja chica) |
| 6 | Escucha | 6b293683b80f210d44e6aac3 | 12 s | camina frente a la máquina quieta; apoya la mano en un tubo, cierra los ojos y aparecen las líneas de luz que van de engranaje en engranaje y se juntan en un punto; el dueño golpea el pie y mira el reloj |

- La máquina ahora puede frenar en medio de un plano: `maquina({para: [t0, d]})`, y en general `maquina({tiempo: {S, fin, vapor, aguja}})` (servirá para el arranque en cadena de la escena 7).
- Los subtítulos tienen tiempos estimados; se ajustan a la voz en la fase 7.
- Validador: 0 errores en las seis (los avisos son partes fuera de cámara). Revisado en cuadros renderizados.
- Resuelto antes de subir: los "brazos cruzados" de perfil parecían gente trabajando (quedaron brazos caídos); un mecánico que se rascaba la cabeza parecía saludar (quedó con la cabeza gacha).

## Fase 5: resultado (2026-12-21)

Mismo capítulo **"Escenas 1 a 11"** (generador `herramientas/ejemplos/tornillo/escenas2.mjs`). Total de las 11 escenas: **2:23**.

| # | Escena | Id | Dura | Planos |
|---|---|---|---|---|
| 7 | El tornillo | 6b2939a1b80f210d44e7aa4a | 13,6 s | se abre la caja chica: un solo destornillador sobre paño rojo; busca entre los tornillos el que brilla; el cuarto de vuelta (el plano del gancho); **arranque en cadena**: arranca primero lo que está cerca del tornillo y después lo demás, hasta arriba; los obreros festejan **de frente** (regla 12) y el experto, tranquilo, con su destornillador |
| 8 | La cuenta | 6b2939b7b80f210d44e893b5 | 12,6 s | el dueño abre el sobre (no se ve la cifra); de cerca, se pone pálido; golpea el escritorio (la cámara tiembla, saltan los papeles) y escribe furioso |
| 9 | El detalle | 6b2939c2b80f210d44e8b180 | 15 s | llega el sobre con el sello; la factura detallada aparece renglón por renglón: Apretar un tornillo … $1 / Saber qué tornillo apretar … $9.999 / TOTAL $10.000; la cámara se acerca al renglón del saber y se aleja para el total, que queda en pantalla |
| 10 | Treinta años | 6b2939c9b80f210d44e8b90b | 15,5 s | en sepia: el aprendiz trabaja de noche; un motor le explota en humo y salta atrás; lee el manual a la luz de la lámpara; el joven se vuelve el viejo y el sepia se va; el dueño firma el cheque en silencio |
| 11 | Cierre | 6b2939d1b80f210d44e8ecf4 | 14 s | la máquina a pleno con los obreros; el experto se va hacia la luz del portón con su caja chica; la luz llena el cuadro y aparece **¿COBRAS SOLO LO QUE HACES… O TAMBIÉN LO QUE SABES?** |

- Validador: 0 errores. "A revisar": cosas que empiezan ocultas a propósito (la raya del total, el experto viejo que aparece).
- Resuelto antes de subir: en la factura, "apretar" chocaba con "$9.999" y la letra se leía chica (se agrandó el encuadre a la hoja entera y se ajustaron los tamaños); los puntos guía salían dobles por la sombra de papel.
- Las escenas 7 y 10 quedaron unos segundos más largas que en el guion (13,6 y 15,5 s); se ajustan a la voz en la fase 7.
- **Corrección del usuario (2026-12-21):** el texto grande del cierre ("¿COBRAS LO QUE HACES… O LO QUE SABES?") daba a entender que es una cosa o la otra, no ambas. Eligió la variante 1, igual a la voz: **¿COBRAS SOLO LO QUE HACES… O TAMBIÉN LO QUE SABES?** Se cambió en el guion y se actualizó la escena 11 (respaldo: versión 1).

## Fase 6: ambientación (2026-12-21)

Detalles de utilería genéricos de una fábrica y una oficina de principios del siglo XX (fábula anónima: nada documentado ni con texto legible). Solo se agregó; la máquina, los personajes, el panel del gancho (planoA) y la factura no se tocaron.

- **Nave** (`maquina.mjs`): en `nave()`, manchas de aceite y una rejilla de desagüe en el piso (grupo `amb_piso`, sin sombra) y, en la pared de ladrillo que asoma a la izquierda de la máquina, una lámpara de gas, un perchero con saco y gorra y un balde rojo contra incendio (`amb_pared`). Nueva `pieMaquina({sin})`, que va después de `maquina()` y antes de la gente: un barril en el rincón (x −470), una aceitera de pico largo entre las mesas 0 y 1 (x 0), un balde con trapos (x 400) y un cajón con repuestos (x 830). Se quitan donde ya hay algo: 3D sin aceitera (caen las cajas), 4B solo el barril (piezas en el piso), 6C sin cajón (detrás del dueño), 7E sin balde ni cajón (el festejo). Está en 2 (también en `planoD` de `gancho.mjs`), 3, 4, 5, 6, 7 y 11.
- **Oficina** (`oficina()` en `lugares.mjs`): alfombra apagada al pie del escritorio (`amb_alfombra`, sin sombra), libros mayores sobre el archivero, un perchero de pie con abrigo y bombín colgados de los ganchos (no encima del palo, para que no se lea como una persona) y un grabado enmarcado de una fábrica entre el reloj y la ventana. Escenas 3, 8 y 10.
- **Portón** (`porton()`): tarjetero de fichar (izquierda), la carretilla de mano que el comentario ya nombraba y no estaba dibujada, y un reloj de fichar sobre los cajones (derecha). Escenas 5 y 11.
- **Taller del recuerdo** (`recuerdo()`, antes de la lámpara para que su luz caiga encima): estante con latas, frascos y un rollo de alambre; planos clavados en la pared (`amb_planos`, sin sombra); un tornillo de banco en la punta del banco; abajo, un cajón con chatarra y un balde con trapos. Escena 10.
- Tamaños: todos los JSON subieron menos del 15 % (la escena 10, la más justa, +14,9 %). Validador: 0 errores en las once; los avisos nuevos son de cámara (piezas que no entran en algún plano).
- Visto y no tocado: en `porton()` el piso (`piso_porton`) se dibuja después de la luz del día (`luz_porton`) y la tapa; la mancha de luz en el piso no se ve.
- Hay que volver a subir las escenas 2, 3, 4, 5, 6, 7, 8, 10 y 11 (la 1 y la 9 no cambiaron).

## Fase 6: revisión y correcciones (2026-12-21)

El revisor (revisor-animacion) miró las 11 escenas. Se corrigió:
- **Escena 5:** el experto aparecía delante del portón cerrado. Ahora va detrás de las hojas y se ve cuando se abren (en `porton()` el piso y la luz van antes que las hojas).
- **Portón (5 y 11):** la luz del día en el piso quedaba tapada por el piso; ahora se ve.
- **Escena 6:** la mano del experto no tocaba el tubo; el experto se movió para que la mano quede sobre el tubo.
- **Escena 7:** el subtítulo tapaba el tornillo que brilla; la cámara lo deja arriba del subtítulo.
- **Escena 4:** el brazo del mecánico colgado le cruzaba la cara; los dos brazos van detrás de la cabeza.
- **Escena 9:** zoom máximo 1,25 (el texto de la factura tocaba los bordes).
- **Subtítulos sobre la factura y la camisa del dueño (escenas 1, 8 y 9):** letra oscura con halo claro (`SUB_PAPEL`).
- **Escena 8:** la palidez cubre también la nariz y las orejas (antes parecía una máscara).
- **Escena 10:** el aprendiz trabaja con las manos a la altura del banco, lejos del engranaje; al saltar no se pega al borde; leyendo, el subtítulo ya no tapa el libro.
- **Escena 11:** el piso de la nave se alargó hacia abajo (se veía una franja blanca al empezar).

No se tocaron (menores o dudosos): el festejo de la escena 7 (aplauden de frente, regla 12), un subtítulo que pasa sobre un obrero chico en la escena 2, el reloj detrás de la cabeza del dueño en la escena 5.

Validador: 0 errores en las 11. Las 11 escenas se actualizaron en la base (cap. "Escenas 1 a 11", mismos ids; respaldos guardados).

## Fase 7: voz, música y efectos (2026-12-21)

**Voz:** Damián (`BPwS5yO6aXvwg8auqNwS`, eleven_v4), una toma por escena; 11 tomas, **622 créditos** (unos 99 s de voz).
- Archivos en `tornillo/voces/tomas/`: `escena_N.mp3` (originales), `escena_N.wav` (24 kHz, mono) y `frases.json` (inicio y fin de cada frase, de los tiempos por palabra que da ElevenLabs).
- Se colocan con `tornillo/voz.mjs` (copia de `rey/voz.mjs`), desde `escena()` de `escenas1.mjs`. Los subtítulos se ajustan a lo que se dice.
- Planos alargados para que cada frase entre en su plano: gancho primer plano +300 ms (10,3 s); escena 3, oficina 3,5 s (13,1 s); escena 7, caja 2,6 s y búsqueda 2,9 s (15,1 s); escena 10, primer plano 4,1 s y lectura 4 s (16,6 s); escena 11, el texto grande aparece cuando termina la pregunta (último plano 7,5 s, 16 s).
- **Total: 2:29** (148,7 s).

**Música:** el usuario pidió música libre "de esa que usan mucho en este tipo de videos" y eligió **"Investigations" de Kevin MacLeod** (incompetech.com, **CC BY 4.0**) entre seis temas.
- **Crédito obligatorio en la descripción al publicar:** "Music: Investigations by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0".
- El tema dura 93,5 s: se alargó a 149,5 s (0–81 s y, con un fundido de 3 s, desde los 22 s hasta el final real, que cae al terminar el video) y se partió en `sonidos/musica_1.wav` … `musica_11.wav` (44,1 kHz, estéreo).

**Efectos:** 15 sonidos de ElevenLabs (`eleven_text_to_sound_v3`), **104 créditos**: máquina (bucle), frena, martillo, reloj (bucle), pasos, portón, caja, tornillo (clic), arranque, festejo, sobre, golpe, pluma, explosión, noche (bucle).
- Se colocan con `tornillo/ambiente.mjs` según los inicios reales de cada plano (bucles como copias seguidas).

**Niveles** (`tornillo/mezcla.mjs`, mezcla de prueba en `sonidos/mezcla_previa.wav`): voz −13/−14 dB; fondo −30 a −33 dB, de 17 a 19 dB por debajo (como el emperador después de bajarlo). Pico 0,96.

**En el proyecto:** sonidos "Voz: escena 1–11", "Tornillo: música 1–11" y "Tornillo: <efecto>". Las 11 escenas actualizadas (respaldo automático). Validador: 0 errores. Créditos de ElevenLabs que quedan: unos 27.700.

**No probado:** nadie escuchó todavía el resultado, ni en el editor ni en la mezcla.
