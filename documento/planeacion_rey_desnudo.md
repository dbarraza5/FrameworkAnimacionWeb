# Planeación: "El traje nuevo del emperador" (el rey desnudo)

> Pedido el 2026-12-18. El usuario recordó el cuento del rey desnudo y eligió la opción 1: **el cuento tal cual**, como fábula animada. Las otras dos opciones eran una versión moderna y una que lo unía con el barco Vasa. Guion: [guion_rey_desnudo.md](guion_rey_desnudo.md).

**Decisiones:**
- **Obra:** el cuento de Hans Christian Andersen (1837), de dominio público. Los textos son propios.
- **Formato:** vertical 9:16, menos de 3 min (meta ~2:10), con el gancho en el segundo 0.
- **Sonido:** **con narrador**, pero el audio se graba **más adelante**: hoy quedan 497 caracteres de ElevenLabs y se renuevan cerca del 20-dic. Mientras tanto, la narración va como subtítulos, con los tiempos estimados.
- **Estilo:** **papel recortado**, elegido en la fase 2 (2026-12-18): "el papel recortado es mejor en esta situación".

**Antes de empezar:** leer [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md), [`reglas_animacion.md`](reglas_animacion.md) y [`guia_armar_escenas.md`](guia_armar_escenas.md). Se trabaja **una fase a la vez** y el usuario revisa cada una.

## Reglas de esta historia

- **Para todo público:** el emperador lleva ropa interior larga de época. Nunca aparece desnudo de verdad.
- **No se copia** ninguna adaptación conocida: películas, dibujos animados ni libros ilustrados.
- **Humor con ritmo:** cada escena tiene un gesto claro (el que traga saliva, el que aplaude por las dudas). No hay diálogos largos.
- **Los lugares, habitados:** palacio, taller y calle con detalles. El agente **ambientador** revisa los espacios vacíos.

## Fases

| Fase | Qué | Estado |
|---|---|---|
| 1 | Guion: gancho en el segundo 0, escenas, textos y largo | **aprobada** (2026-12-18, v2 con narrador; el padre dice «¡Escuchen al niño! Él no sabe mentir», que adapta la «voz del inocente» del original) |
| 2 | Prueba de estilo: el gancho (~8 s) en 3D simple y en papel recortado (lo pidió el usuario) | **aprobada** (2026-12-18): **papel recortado** |
| 3 | Mundo y personajes: el palacio, el ropero, el taller, la calle; el emperador, los dos forasteros, el ministro, la corte, el niño y la multitud | **aprobada** (2026-12-20) |
| 4 | Escenas 1 a 6 | **aprobada** (2026-12-20) |
| 5 | Escenas 7 a 12 | **hecha, a revisar** |
| 6 | Ambientación (agente ambientador) y revisión (revisor-animacion) | pendiente |
| 7 | Voz del narrador (ElevenLabs) y ajuste de tiempos a la voz real; música y efectos (ElevenLabs, lo pidió el usuario) | **hecha, a escuchar** (voz 2026-12-20, música y efectos 2026-12-21) |
| 8 | Exportar a 1080×1920 | pendiente |

## Fase 2: resultado (2026-12-18)

- Proyecto nuevo **"El traje nuevo del emperador"**, capítulo **"Fase 2: prueba de estilo"**.
  - **G1. 3D simple** (6b2593d3f93b795254ae6678)
  - **G2. Papel recortado** (6b2593def93b795254aeb8f7)
- **Código:**
  - `herramientas/ejemplos/rey/personajes.mjs`: personajes dibujados una sola vez para los dos estilos.
    - El emperador, de perfil: ropa interior larga crema con botones, pantuflas rojas, corona, bigote y canas.
    - Los chambelanes: casaca verde, peluca blanca y las manos en pinza sosteniendo la cola que no existe.
    - El pueblo, de frente, aplaudiendo, con gorros, banderitas y ocho colores de ropa.
    - Las casas con postigos y macetas, y las guirnaldas.
  - `rey/gancho.mjs`: arma las dos escenas.
- **El gancho (8 s):**
  - el cortejo avanza delante de la soga mientras el pueblo aplaude;
  - a los 6,6 s todo se congela y la cámara se acerca al emperador;
  - la narración va como subtítulos: "Todo el reino aplaudía…" / "Había un pequeño problema: el traje no existía.".
- **Diferencias entre los dos estilos:**
  - en 3D hay perspectiva, paralaje y luz;
  - en papel hay capas con sombra, textura de papel y siluetas del público en primer plano.
- **Validador:** 0 errores en las dos escenas.

## Fase 3: resultado (2026-12-18)

- **"0. Galería de lugares y personajes"** (6b259c35f93b795254af55df), en el capítulo **"Fase 3: lugares y personajes"**. Tiene 8 planos y dura 38,5 s.
- **Personajes** (`rey/personajes.mjs`):
  - **el emperador:** `gala` con casaca roja, armiño y manto real, o en ropa interior;
  - **`perfil()`:** una figura de perfil genérica, que sirve para:
    - los **forasteros** (el alto, con capa violeta y sombrero de ala con pluma; el bajo, con gorra verde y bigote fino);
    - el **ministro** (barba larga, lentes, toga y cadena);
    - el **funcionario**;
    - la **corte** (damas y caballeros);
  - **`ninoEnHombros()`:** la cabeza del padre queda entre las piernas del niño.
- **Lugares** (`rey/lugares.mjs`): `salonRopero`, `salonTrono`, `tallerNoche` (con `telar` vacío), `calle` y `ciudadArriba`.
  - El agente **ambientador** les agregó detalles. En el taller:
    - madejas, tijeras y lanzadera;
    - ovillos, carretes, telarañas y una devanadera;
    - un cesto.

    En el ropero:
    - sombrereras, rollos de tela, un biombo y una peluca en su soporte.

    En el trono:
    - una consola con un cofre, un naranjo y un candelabro.

    En la calle:
    - faroles, carteles sin letras, palomas y árboles.

    En la ciudad:
    - un río con un puente, una plaza con fuente, un parque y una iglesia.
  - Cada lugar tiene la opción `ambiente`.
- **Correcciones propias:**
  - las claves de las figuras se corren al lugar donde se ponen (el emperador quedaba fuera del cuadro);
  - el sombrero de punta parecía orejas de conejo;
  - el faldón de la casaca parecía una falda y se cambió por un manto;
  - la cabeza del padre del niño quedaba tapada.
- **Validador:** 0 errores.

## Fase 4: resultado (2026-12-20)

Capítulo **"Escenas 1 a 12"** (allí irán también las escenas 7 a 12). Generador: `rey/escenas1.mjs`, que escribe `escena_1.json` … `escena_6.json`.

| # | Escena | Id | Dura |
|---|---|---|---|
| 1 | El desfile (el gancho aprobado en la fase 2) | 6b287c5f85eaf7be78ccb955 | 8,0 s |
| 2 | El emperador | 6b287c7c85eaf7be78cd5565 | 12,4 s |
| 3 | Los forasteros | 6b287c8c85eaf7be78cd8884 | 12,0 s |
| 4 | La tela mágica | 6b287c9a85eaf7be78cdbb79 | 12,8 s |
| 5 | El telar vacío | 6b287ca985eaf7be78cdf552 | 11,6 s |
| 6 | El ministro | 6b287cb685eaf7be78ce2445 | 12,4 s |

- **Qué pasa en cada una:**
  - **2:** frente al espejo, el emperador se cambia cinco trajes (saltan retazos en cada cambio). Corte al trono vacío: los ministros esperan con pilas de papeles y el funcionario cabecea.
  - **3:** los forasteros entran con el telar desarmado (tablones y peine), hacen dos reverencias y termina en un primer plano de los dos.
  - **4:** "muestran" la tela entre las manos. Primer plano del emperador mientras lo piensa. Él les da una bolsa de oro y los forasteros se miran de reojo.
  - **5:** el alto mete rollos de seda en el saco y el bajo mira una moneda contra la luz. Después tejen en el telar vacío, y la luz del día entra y se va dos veces.
  - **6:** llega el ministro. En primer plano se le agrandan los ojos detrás de los lentes y le cae una gota de sudor. Termina aplaudiendo con una sonrisa forzada.
- **Personajes nuevos en código:** `emperador({traje, brazo})`; `perfil` con `anim.inclina` (reverencia) y `anim.ojos` (ojos que se agrandan).
- **Validador:** 0 errores en las seis (solo avisos de piezas del fondo fuera de la toma). La escena 4 renderizada desde la base coincide con la de memoria.
- **No probado:** la reproducción dentro del editor.

**Revisión del usuario (2026-12-20):** preguntó si la tela era invisible "para los malos". Se comprobó en las fuentes que no:
- en Andersen es invisible para los tontos y para quien no merece su cargo;
- en El Conde Lucanor (ejemplo 32), para quien no es hijo de su padre.

Decidió dejarlo fiel a Andersen.

## Fase 5: resultado (2026-12-20)

Generador: `rey/escenas2.mjs`, que escribe `escena_7.json` … `escena_12.json`. Las escenas están en el mismo capítulo, **"Escenas 1 a 12"**, en orden. **La historia completa dura 2:25.**

| # | Escena | Id | Dura |
|---|---|---|---|
| 7 | El emperador ve la tela | 6b28876985eaf7be78ce7408 | 11,6 s |
| 8 | La prueba | 6b28878085eaf7be78cedef1 | 11,4 s |
| 9 | El desfile | 6b288a4e85eaf7be78d5e6f8 | 10,6 s |
| 10 | El niño | 6b288a6885eaf7be78d67bb5 | 14,8 s |
| 11 | El final | 6b288a8f85eaf7be78d76048 | 17,2 s |
| 12 | Cierre | 6b28892385eaf7be78d49d95 | 9,0 s |

- **Qué pasa en cada una:**
  - **7:** el emperador entra al taller con tres cortesanos. En primer plano baja la cabeza y duda mientras la corte asiente detrás. Al final levanta el brazo («¡Magnífico!») y todos aplauden.
  - **8:** frente al espejo, en ropa interior, el forastero alto le acomoda los hombros de una casaca que no existe y el bajo le abrocha botones invisibles. Después entran los chambelanes y levantan la cola.
  - **9:** el desfile del gancho, ahora en movimiento, y un primer plano del público que aplaude.
  - **10:** el niño señala y grita, y hay silencio (el público deja de aplaudir). Después habla el padre, la gente se inclina hacia el niño uno tras otro y al final todos saltan.
  - **11:** el emperador se detiene, baja la cabeza, se pone colorado y tiembla. Después levanta la cabeza y sigue con los chambelanes. Al final la cámara se aleja por encima de la ciudad.
  - **12:** la ciudad desde arriba, con el cortejo que sube hacia el palacio. La pantalla se oscurece y aparece el texto grande «¿CUÁNTAS VECES HEMOS APLAUDIDO ALGO EN LO QUE NO CREEMOS?».
- **Código nuevo:**
  - `emperador({cabeza, rubor})`;
  - `desfile()`, exportada por `gancho.mjs` para reusar la calle del desfile;
  - `recorta` y `aligera`.
- **Tamaño:** las escenas 9 a 11 pasaban el límite de 16 MB de la base. Se recortó lo que la cámara no ve y se aligeraron las claves; ver la lección en `lecciones_creacion_contenido.md`, sección 7.
- **Validador:** 0 errores en las seis. Los avisos son solo de piezas fuera de la toma. La escena 11 renderizada desde la base coincide con la de memoria.
- **No probado:** la reproducción dentro del editor.

## Fase 7: voz del narrador (2026-12-20)

El usuario pidió "la voz que siempre usamos": **Damián** (`BPwS5yO6aXvwg8auqNwS`, eleven_v4), con una toma por escena.
- **Costo:** **845 créditos**. Quedan unos 29.650, y se renuevan cerca del 20 de enero de 2027.
- **Archivos** en `rey/voces/tomas/`:
  - `escena_N.mp3` (los originales) y `escena_N.wav` (24 kHz, mono). Se convirtieron con el ffmpeg de `chatterbox_container`, que después se volvió a detener.
  - `frases.json`: inicio y fin de cada subtítulo dentro de la toma, sacados de los tiempos por palabra.
- **En el proyecto:** sonidos "Voz: escena 1" a "Voz: escena 12".
- **Cómo se colocan:** `rey/voz.mjs` (copia de `cueva/voz.mjs`), aplicada en `escenas1.mjs` y `escenas2.mjs`. Cada frase empieza donde empieza su subtítulo, y el subtítulo se ajusta a lo que se dice.
- **Planos alargados para que entre la voz real:**
  - el gancho pasa a 9 s y se congela a los 7,1 s, cuando dice "no existía";
  - escena 7, primer plano: 4,1 s;
  - escena 8, primer plano: 6,9 s;
  - escena 10: 4,4 / 2,8 / 5 / 5,3 s;
  - escena 11, segundo plano: 6,8 s, y tercero: 4,4 s.
- **Total: 2:30** (150,3 s).
- **Las 12 escenas se actualizaron en la base.** La versión anterior de cada una quedó como respaldo.
- **No probado:** escuchar el resultado dentro del editor.

### Música y efectos (2026-12-21)

El usuario preguntó si había música o efectos y eligió ElevenLabs ("usemos elevenlabs").
- **Costo:** música **1.162 créditos** (`eleven_music_v2_5`, instrumental, 155 s); efectos unos **72** (`eleven_text_to_sound_v3`). Quedan unos 28.400.
- **Archivos** en `rey/sonidos/`:
  - `musica.mp3`/`.wav`: el tema entero (44,1 kHz, estéreo). Pesa 27 MB y el servidor acepta WAV de hasta 5 MB, así que `partir_musica.mjs` lo parte en `musica_1.wav` … `musica_12.wav`, un tramo por escena, seguidos y sin hueco.
  - 8 efectos (mono): `aplausos` (10 s), `murmullo` (5 s), `estallido` (6 s, el pueblo que grita), `monedas`, `telar` (8 s), `pasos` (4 s), `tela` (un roce), `noche` (8 s, grillos y viento suave).
- **En el proyecto:** sonidos "Rey: música 1" a "Rey: música 12" y "Rey: aplausos", "Rey: murmullo", etc.
- **Cómo se colocan:** `rey/ambiente.mjs`, llamado desde `conVoz` (`voz.mjs`), con los inicios reales de cada plano. Los bucles van como copias seguidas (trampa de `bucle` + `recorte`).
  - 1: aplausos hasta que la imagen se congela (7,1 s); después solo la música.
  - 2: un roce de tela en cada cambio de traje. 3 y 7: pasos al entrar. 4: monedas cuando pasa la bolsa.
  - 5 a 7: noche y telar en el taller; 7 termina con aplausos de la corte. 8: roces de tela al vestirlo.
  - 9: aplausos del pueblo. 10: los aplausos se apagan, silencio, murmullo que crece y estallido. 11: el murmullo se aleja. 12: solo música.
- **Niveles** (`rey/mezcla.mjs`, mezcla de prueba en `sonidos/mezcla_previa.wav`): voz -13/-14 dB; música y efectos entre -25 y -30 dB, de 11 a 16 dB por debajo. Pico 0,95. La música de la escena 12 va al 70 % porque el final del tema es suave.
- **Las 12 escenas se actualizaron en la base** (respaldo automático de cada una).
- **Ajuste del usuario (2026-12-21):** "puedes bajar un poco el sonido": música y efectos al 70 % (la voz igual). Quedan entre -28 y -33 dB, de 15 a 20 dB por debajo de la voz.
- **No probado:** nadie escuchó todavía la música ni los efectos (ni si la música trae alguna voz), ni dentro del editor ni en la mezcla.
