# Planeación: "Sin una gota" (Vuelo 143, 1983)

Short vertical (1080 × 1920, ~2:35 a 2:45) sobre el Boeing 767 de Air Canada que se quedó sin combustible en vuelo y aterrizó planeando en Gimli. Historia real. Guion: [`guion_vuelo143.md`](guion_vuelo143.md) (versión 2).

## Decisiones del usuario

- **Guion:** versión 2, aprobada el 2026-12-23 ("ok sigamos"). La revisó un agente que comprobó los datos.
- **Estilo:** papel recortado 2D ("es mejor en 2d papel recortado", 2026-12-23). Se descartó el 3D (E1, E2, E3). Color: **P2, al atardecer** ("sigamos con p2", 2026-12-23). Fase 2 aprobada.
- **Voz:** un solo narrador, sin citas de personajes.
- **Historia real:** no inventar hechos; pilotos y público genéricos, sin caras reales.
- Todas las escenas van en un solo capítulo.

## Decisiones mías, a confirmar

- **Pintura del avión:** fuselaje plateado, franja de ventanillas oscura y cola roja, **sin logos ni la hoja de arce**. La aerolínea se nombra en la voz y no en el dibujo.
- **Escala del avión:** 20 u = 1 m. El 767-200 mide 48,5 m de largo (970 u) y 47,6 m de envergadura (952 u).

## Fases

| # | Fase | Estado |
|---|---|---|
| 1 | Guion | Aprobado (v2, 2026-12-23) |
| 2 | Prueba de estilo: el gancho (escena 1) en tres acabados | Aprobada: papel recortado P2 (2026-12-23) |
| 3 | Mundo: el avión (por fuera y la cabina), Montreal, el mapa, Gimli con la pista de carreras, y los personajes | Aprobada ("ok continuemos", 2026-12-23) |
| 4 | Escenas 1 a 4 (gancho, kilos y libras, silencio en cabina, los pilotos y Gimli) | Aprobada (2026-12-23) |
| 5 | Escenas 5 a 8 (la pista, de costado, chispas, el final) | Aprobada ("sigamos", 2026-12-23) |
| 6 | Ambientación y revisión | Aprobada (2026-12-23) |
| 7 | Audio (narrador, efectos, música) | Hecha (2026-12-23) |
| 8 | Exportar | No se hizo: **el usuario dio el proyecto por cerrado el 2026-12-23** (con audio, sin exportar) |

## Fase 2: prueba de estilo

El gancho completo (escena 1, ~12 s) en tres acabados, para que el usuario elija:

- **E1, como Alcatraz:** 3D simple con luz de día clara y viñeta. Es el que eligió para "¿Cómo llegué aquí?".
- **E2, luz dorada:** el mismo 3D con luz cálida y baja, como de atardecer (el primer motor se apagó cerca de las 20:15 de julio, todavía de día) y con resplandor.
- **E3, papel:** el mismo 3D con textura de papel y luz más plana.

Si prefiere el papel recortado 2D de verdad (como Everest o "27 horas"), se arma aparte.

**Qué muestra el gancho:**
- El 767 sobre un mar de nubes.
- El motor izquierdo echa humo y sus aspas se frenan; después pasa lo mismo con el derecho.
- El avión baja la nariz y planea.
- Rótulos de fecha y altura, y el indicador de combustible en blanco con "SIN COMBUSTIBLE".
- Subtítulos con la voz del guion; los tiempos son estimados hasta tener la voz.

## Fase 2: resultado (2026-12-23)

Generador: `herramientas/ejemplos/vuelo143/gancho.mjs` (`node gancho.mjs [E1 E2 E3]`).

**El avión:** un solo objeto de sólidos, así sus caras se ordenan juntas.
- Fuselaje: cilindro con `rotacion: 90`, que pone el eje a lo largo de +x. La nariz son dos esferas y la cola, tres cilindros que se afinan.
- Alas y estabilizador: `extruir` con `rot_x: 90`, en planta. La deriva es roja.
- Ventanillas y franja roja: cajas finas a los costados.
- Motores: cilindros con pilono. Cada ventilador es un plano con `rot_y: 90` y diez aspas que giran y se frenan.
- El ventilador derecho se oculta en el primer plano: el motor lo dibujaba encima del fuselaje.

**Las nubes:** una capa de terreno casi lisa y 70 cúmulos de cartón, cada uno de 4 a 6 bolas con degradado, que corren hacia +x.
- Con `luz.cartones: true` los cúmulos salían grises, así que la luz va solo en los sólidos.
- Con el terreno solo, las nubes parecían un paisaje nevado facetado.

**Tres planos:**
1. A 3/4 por delante: el motor izquierdo echa humo y se frena.
2. De frente: se frena el derecho.
3. De lejos: baja la nariz y planea.

En pantalla van los rótulos, el indicador en blanco con rayas rojas que parpadean y los subtítulos estimados.

**Acabados:**
- E1: luz de día y viñeta.
- E2: luz dorada, cielo cálido y resplandor suave.
- E3: textura de papel y luz plana. El papel también apaga un poco los rótulos.

**En la base:** proyecto "Sin una gota (Vuelo 143)" (6b2be52cdcadd1084ba2c624), capítulo "Fase 2: prueba de estilo".

| Escena | Id |
|---|---|
| E1. Como Alcatraz | 6b2be537a6941809468c48c5 |
| E2. Luz dorada | 6b2be539a6941809468c694d |
| E3. Papel | 6b2be53ba6941809468c89d5 |

Validador: 0 errores. Los avisos son de cúmulos que no entran en cuadro y del rótulo "COMBUSTIBLE" sobre las rayas del indicador (a propósito). La llave se revocó.

### Segunda vuelta: papel recortado 2D (2026-12-23)

El usuario prefirió el papel recortado 2D. Generador: `herramientas/ejemplos/vuelo143/gancho_papel.mjs`. Arma cuatro planos con `montar` (de `cueva/montar.mjs`) y las piezas de `tornillo/base.mjs`, con sombra de papel:

- **A:** el 767 de perfil. Mira a la izquierda, así que se ve su lado izquierdo. El motor izquierdo echa humo.
- **B:** el ventilador de ese motor, de cerca. Las 16 aspas se frenan hasta pararse.
- **C:** el avión de frente. Se para el motor derecho, que queda a la izquierda de la pantalla, con humo detrás.
- **D:** de perfil, más lejos. Baja la nariz y aparece el indicador en blanco.

Las nubes son tres capas de bolas de papel que corren a distinta velocidad, más nubes sueltas. Abajo va una franja oscura suave: sin ella, los subtítulos blancos no se leían sobre las nubes. El papel está en intensidad 0,08: con 0,14, el cielo parecía de mezclilla.

| Escena | Id (capítulo "Fase 2: papel recortado") |
|---|---|
| P1. Papel recortado de día | 6b2be778a6941809468cab42 |
| P2. Papel recortado al atardecer | 6b2be77da6941809468d0376 |

Validador: 0 errores. Los únicos avisos son del rótulo "COMBUSTIBLE" sobre las rayas del indicador. La llave se revocó.

## Fase 3: mundo (2026-12-23)

Generadores en `herramientas/ejemplos/vuelo143/`:
- `mundo.mjs`: el 767 de perfil y de frente, el humo, el cielo, las nubes, las sombras de papel y las paletas P1 y P2. Sale de `gancho_papel.mjs`, y el gancho sigue dando lo mismo.
- `lugares.mjs`: lugares, cosas y personas.
- `galeria.mjs`: un plano por lugar, con el nombre arriba.

| Lugar | Qué se ve |
|---|---|
| Montreal, lejos (de día) | El 767 entero de perfil, en tierra con su tren; el camión cisterna conectado al ala, el técnico, el cargador, la terminal y la torre |
| Montreal, cerca (1 m = 58 px) | El mismo perfil ampliado: el fuselaje con las ventanas, el ala, el tren y el técnico leyendo la varilla bajo el ala |
| Cabina, encendida | Desde atrás de los pilotos, sin caras: 5 pantallas (actitud, navegación, motores), 3 relojes de respaldo, el pedestal y las palancas |
| Cabina, apagada | Las mismas pantallas en negro; solo quedan los 3 relojes |
| Mapa | Lago Winnipeg, Gimli ✓, Winnipeg ✕, el avión que viene del este y el círculo de planeo en rojo |
| Gimli de costado (1 m = 40 px) | La pista activa al fondo, la valla al medio y la pista de carreras: autos, carpas, casas rodantes, familias y dos chicos en bici |
| Gimli desde el avión | La pista en perspectiva, con la valla al medio y la feria chiquita a la izquierda |
| El final | El 767 apoyado en la nariz (-6,5°), los toboganes traseros empinados y la gente en el pasto |

Personajes: el técnico; seis personas de la carrera, de distintas edades y alturas; dos chicos en bici que pedalean (las piernas con `ik2`, una vuelta cada 700 ms); tres autos de carrera; carpas y casas rodantes.

Correcciones hechas antes de entregar:
- Las carpas tenían una sombra que las hacía cajas cafés. Ahora llevan una franja suave y una mesa.
- La cabina tiene piso oscuro; antes se veía el cielo entre los asientos.
- En Gimli, los autos y las casas rodantes estaban a mitad de su tamaño real. Ahora miden 4,4 m y 7 m (regla 35).

| Escena | Id (capítulo "Fase 3: galería") |
|---|---|
| 0. Galería de lugares (7 planos, 18,2 s) | 6b2bea90a6941809468d5bda |
| 0. Galería de personajes (2 planos, 5,2 s) | 6b2bea96a6941809468db16a |

Validador: 0 errores. Los avisos son de piezas que quedan en el borde del cuadro. La llave se revocó.

**Corrección del usuario (2026-12-23):** "en el segundo 0:00 no se entiende nada del avión, de qué lado está, ¿es un ala?, y algunas cosas flotando". Montreal se rehízo en dos planos, de lejos y de cerca, con el mismo dibujo del 767 en tierra (`avionTierra`). Es la regla 49. La galería de lugares tiene ahora 8 planos (20,8 s). Se actualizó el mismo id, con respaldo en la versión 1.

## Fase 4: escenas 1 a 4 (2026-12-23)

Generador: `herramientas/ejemplos/vuelo143/escenas1a4.mjs`. Usa `mundo.mjs` y `lugares.mjs`. Los subtítulos llevan tiempos estimados y se ajustan con la voz en la fase 7.

| Escena | Dura | Planos |
|---|---|---|
| 1. Sin una gota | 12 s | El gancho P2 de la fase 2, sin cambios |
| 2. Kilos y libras | 23,5 s | Montreal de lejos ("Montreal → Ottawa → Edmonton"). El panel de combustible con las tres ventanas en blanco. El técnico con la varilla bajo el ala. La balanza: un litro marca 0,8 kg y después 1,77. Los dos tanques: el necesario de 22.300 kg se llena entero y el de a bordo (~10.100 kg) llega al 45 %, más "Montreal → Ottawa: la misma cuenta" |
| 3. Silencio en cabina | 23,5 s | La cabina con testigos que parpadean ("41.000 pies · sobre Red Lake"). Humo en el motor izquierdo. De frente se para el derecho. Las pantallas titilan y se van a negro y quedan los 3 relojes, marcados con aros. La turbina de emergencia baja por detrás del ala y gira, con una flecha. El avión planeando |
| 4. Los pilotos y Gimli | 18,5 s | El mapa: el círculo de planeo se dibuja de a poco y Winnipeg recibe su ✕. El capitán ("Capitán Bob Pearson · piloto de planeadores"). El copiloto levanta el brazo y señala ("Primer oficial Maurice Quintal"). Gimli dentro del círculo, con un aro verde y ✓ |

Total: 77,5 s.

| Escena | Id (capítulo "Escenas") |
|---|---|
| 1. Sin una gota | 6b2befcba6941809468ea802 |
| 2. Kilos y libras | 6b2befd0a6941809468f0036 |
| 3. Silencio en cabina | 6b2befd2a6941809468f144a |
| 4. Los pilotos y Gimli | 6b2befd7a6941809468f7040 |

Validador: 0 errores. Los avisos son de piezas fuera del cuadro. En la escena 1 queda el aviso del rótulo "COMBUSTIBLE" sobre las rayas, que es a propósito. La llave se revocó.

Correcciones antes de entregar:
- El líquido de los tanques empezaba en escala 0,02. Eso borró todos los textos de la escena anterior a los tanques. Ahora el mínimo es 0,1, con opacidad (anotado en la guía, sección 5).
- La cámara de la balanza quedó quieta para que "1 LITRO" y "0,8 kg" queden sobre la etiqueta y la pantalla. Los rótulos sobre el papel claro van en oscuro.
- Las cabinas llevan un velo oscuro arriba para que se lean los rótulos sobre el cielo.
- El aro de Gimli se dibuja por tramos: como cinta cerrada salía como un espiral.
- El brazo del copiloto es un trazo redondeado (regla 8).

**Decisión mía, a confirmar:** la turbina de emergencia se dibuja asomando por debajo del ala, detrás de la raíz. Así está en el 767 real, en el carenado del lado derecho.

## Fase 5: escenas 5 a 8 (2026-12-23)

Fase 4 aprobada ("digamos", leído como "sigamos"). Generador: `herramientas/ejemplos/vuelo143/escenas5a8.mjs`.

| Escena | Dura | Planos |
|---|---|---|
| 5. La pista equivocada | 14,5 s | El 767 baja sobre los campos de Manitoba, con el sol bajo ("Gimli: antigua base aérea"). Gimli desde el avión, con la cámara entrando hacia la pista. La pista de carreras de costado; los chicos pedalean y la cámara termina en ellos ("Sábado: jornada familiar de carreras") |
| 6. De costado | 17 s | De frente, alto y con el tren abajo ("Demasiado alto · sin flaps"). Se ladea -28°, con la nariz desviada (se achata a lo ancho), y baja mientras pasan rachas de viento ("Deslizamiento lateral · una maniobra de planeador", "VIENTO"). Sobre los árboles endereza las alas |
| 7. Chispas | 17 s | De costado: toca con el tren principal y sale humo; la rueda de nariz se pliega hacia atrás y la nariz cae con chispas ("Tren delantero sin trabar"). De cerca: la pista corre por debajo y frena, revientan dos neumáticos (humo y pedazos de goma) y la nariz echa chispas. Desde atrás: se frena y para; las familias y los autos quedan lejos, con una medida "~150 m", y los chicos se apartan |
| 8. El Planeador de Gimli | 20,5 s | Sobre la nariz, con los toboganes y la gente en el pasto ("69 a bordo · 0 muertos · 10 heridos leves", "Pilotos: castigados… y premiados en 1985"). El avión reparado vuela hacia el sol ("Voló hasta 2008 · «Gimli Glider»"). Se aleja; la pregunta grande al final |

Total de las 8 escenas: 146,5 s (~2:27). Se ajusta con la voz.

| Escena | Id (capítulo "Escenas") |
|---|---|
| 5. La pista equivocada | 6b2bf93ca6941809468f8143 |
| 6. De costado | 6b2bf940a6941809468fb0af |
| 7. Chispas | 6b2bf942a6941809468fccab |
| 8. El Planeador de Gimli | 6b2bf946a6941809468fe8fd |

Validador: 0 errores. Los avisos son de piezas fuera del cuadro. La llave se revocó.

**El 767 en Gimli (`avionGimli` en `lugares.mjs`):** en el dibujo de vuelo, los motores cuelgan bastante más que en el avión real. Con la nariz en el piso, quedaban metidos en la pista. En tierra en Gimli suben 25 u (`motorDy` de `perfil`, que en 0 deja todo igual: se comprobó que las escenas 1 a 4 y la galería salen idénticas). El avión gira -9,9° sobre el tren principal: la nariz apoya y los motores quedan apenas sobre la pista, como en las fotos. "El final" de la galería usa ahora esta geometría (antes era -6,5° con un tren más corto). La galería subida no se actualizó.

**Decisiones mías, a confirmar:**
- La vista desde atrás (escena 7) pone el avión sobre la valla del medio.
- La distancia de 150 m se marca con una medida y no está a escala.
- La rueda de nariz se pliega hacia atrás, empujada por el piso.

### Correcciones del usuario a la fase 5 (2026-12-23)

Todas las escenas y la galería de lugares se volvieron a subir. El validador dio 0 errores. Reglas 50 a 54 en `reglas_animacion.md`.

| Pedido | Arreglo |
|---|---|
| La nariz tenía un pico arriba | `perfil` (mundo.mjs): más puntos en la nariz y puntos intermedios en el lomo (afecta a todas las escenas) |
| 1:12, el brazo del copiloto se veía raro | `brazo` (escenas1a4.mjs): manga y antebrazo con grosor parejo (`cinta`), mano y dedo más chicos |
| 1:31, los chicos no avanzaban | `gimliCostado(..., {apartan: 200})`: pedalean y avanzan, y terminan en su lugar sin chocar con el auto |
| 1:35, el avión crecía a saltos, primero en alto y después en ancho | Escena 6 en un solo plano de 17 s: escala pareja con curva suave, ladeo que entra y sale, sin achatar el ancho |
| 1:54, la rueda de nariz parecía encima del avión | `avionGimli`: el tren de nariz va detrás del fuselaje; plegado se esconde y solo asoma la rueda |
| 2:20, el avión que se aleja | Escena 8: los dos planos finales son uno de 13,5 s; el avión deriva y se aleja achicándose hacia el sol (las nubes llevan `antes: 20`) |

## Fase 6: ambientación (2026-12-23)

El agente ambientador agregó utilería en `lugares.mjs` (bloque "UTILERÍA DE AMBIENTE"). Solo agregó: el avión, los personajes y los movimientos no cambiaron.

| Lugar | Qué se agregó | Escenas |
|---|---|---|
| `montreal("lejos")` | Juntas de las losas, calzos en los trenes, 3 conos, un tractor con dos carros de valijas | 2 |
| `montreal("cerca")` | Calzos en el tren principal, un cono, juntas | 2 |
| `cabina()` | Brújula de respaldo sobre el poste central del parabrisas | 3, 4 |
| `gimliCostado()` | Hangar y torre de la vieja base, matafuego del box, sillas plegables y una hielera | 5 |
| `gimliLlegada()` | La otra pista paralela (activa), hangares y torre en el horizonte, casas rodantes chiquitas, árboles | 5, 7 |
| `finalNariz()` | La valla de la pista de carreras, con el tren principal montado sobre ella (como en la escena 7 y en las fuentes) | 8 |

**Fuentes:** Wikipedia (Gimli Glider; RCAF Station Gimli; Gimli Motorsports Park), AirlineGeeks (2018), Manitoba Historical Society (Gimli Airport) y AOPA (2000).

**Descartado por falta de fuentes o porque no se leería:** asado, camiones de bomberos en el final, extintores chicos, manga de embarque en Dorval y yugos en la cabina.

**Pendiente, lo decide el usuario:** en la escena 7, los planos A y B no muestran la valla.

**Validador:** 0 errores. Ningún JSON creció más del 9 %.

## Fase 6: revisión y correcciones (2026-12-23)

El agente revisor (revisor-animacion) miró las 8 escenas. Lo que se corrigió:

- **Textos que tocaban los bordes:**
  - Los subtítulos bajaron de 40 a 36 en todas las escenas; en la escena 1 se cambia al cargar `escena_p2`.
  - Los rótulos usan `min(36, 1120/largo)`.
  - La pregunta final bajó de 54 a 46.
  - Se partieron tres líneas: la de Pearson, la de los 150 m y la del apodo.
- **Escena 7, primer plano:** al subir los motores, el motor tapaba el ala. Ahora la cámara hace un paneo de cerca: empieza en el tren principal, con el ala y el motor (revientan los neumáticos), y termina en la nariz (chispas). El velo de abajo es más ancho (`franja(x0, x1)`).
- **Escena 7, desde atrás:** el avión se corrió a x 392, así que la deriva ya no se confunde con la valla. Las chispas salen a los lados, a ras de la pista.
- **Escena 4, brazo:** sale bajado junto al cuerpo y visible, y sube girando desde el hombro. El antebrazo es recto, con codo, y el índice es corto.
- **Escena 4, mapa:** Winnipeg se corrió a y 985, bien fuera del círculo de planeo. La ✕ queda solo como marca: el rótulo del mapa dice "Winnipeg".
- **Escena 3, RAT:** dos palas que giran, con un disco borroso en perspectiva y el buje. La flecha está más cerca.
- **Escena 2, Montreal de cerca:** la cámara bajó; el subtítulo ya no tapa el tren ni los pies del técnico.
- **Escena 5:** los chicos van 12 px más arriba, sobre el asfalto. El rótulo es blanco.
- **Escena 7:** el rótulo "Tren delantero sin trabar" es blanco, porque el coral no se leía sobre el cielo.

**No se tocó:**
- La zona segura vertical: la segunda línea del subtítulo llega a y ≈ 1090, como en las otras historias.
- La nube que tapa la punta de la deriva en la escena 6 (detalle menor).

**Resultado:** validador con 0 errores. Las 8 escenas y la galería de lugares están resubidas.

### Nuevo cierre (pedido del usuario, 2026-12-23)

Al usuario no le gustó el cierre ("No fue un error: fue una cadena" y la pregunta). Pidió cerrar con datos: lo que cambió para que no volviera a ocurrir. Aprobó el texto y eligió "Tarjetas sobre el cielo".

- **Guion** (escena 8, ya actualizado): «El informe de 1985 pidió cambios: una sola unidad en toda la flota, el sistema métrico. Un responsable claro del cálculo de combustible. Más capacitación para pilotos y cargadores. Y no volar sin indicadores de combustible. Para que un número mal convertido no vuelva a dejar un avión sin una gota.»
- **Fuentes:**
  - Wikipedia, "Gimli Glider": la flota al sistema SI, la responsabilidad del cálculo, la capacitación y los repuestos del indicador.
  - Code7700: el despacho sin indicadores fue contrario a la lista de equipo mínimo.
  - No se pudo leer el informe original (la FAA bloquea la lectura automática), y no se confirmó que Air Canada aplicara cada cambio: por eso el texto dice "pidió".
- **Escena 8** (28 s): el plano final es uno solo de 21 s con la cámara quieta. El avión se aleja hacia el sol y entran cuatro tiras de papel con un ícono cada una (pesa, persona, libro, indicador con la aguja que sube) y su texto encima. Total del video: unos 2:34.

## Fase 7: audio (2026-12-23)

**Voz:** narrador Damián (ElevenLabs `eleven_v4`, voz `BPwS5yO6aXvwg8auqNwS`), una toma por escena, con el tiempo de cada palabra (`voces/el/palabras.json`). Se gastaron 869 créditos. `voz.mjs` pone cada toma como sonido "Vuelo 143 voz N" y corta solo donde empieza una oración con silencio real (≥ 0,12 s entre palabras). Los cortes caen a −64 dB o menos. Los subtítulos aparecen con su primera palabra.

**Planos al ritmo de la voz:** con los tiempos estimados, el narrador esperaba entre 2,4 y 4,5 s en varias escenas. Se acortaron los planos para que cada uno empiece cuando el narrador habla de él. Las esperas que quedan son de 1,1 s como máximo (en las escenas 4 y 5, a propósito). También se movieron animaciones internas: la cruz de Winnipeg, la turbina de emergencia, el segundo tanque y las rachas de viento de la escena 6.

| Escena | Antes | Ahora |
|---|---|---|
| 1. Sin una gota | 12 s | 13,4 s (el gancho se alargó para que entre la voz) |
| 2. Kilos y libras | 23,5 s | 19,9 s |
| 3. Silencio en cabina | 23,5 s | 16,9 s |
| 4. Los pilotos y Gimli | 18,5 s | 13,7 s |
| 5. La pista equivocada | 14,5 s | 11,6 s |
| 6. De costado | 17 s | 13,4 s |
| 7. Chispas | 17 s | 14,6 s |
| 8. El Planeador de Gimli | 28 s | 36 s (el nuevo cierre con las tarjetas) |

Total: 139,5 s (2:20).

**Efectos:** 18 efectos de ElevenLabs (`eleven_text_to_sound_v3`, una toma cada uno, 155 créditos): cabina, crucero, motor que se apaga, alarma, aeropuerto, viento de planeo, turbina de emergencia, pantallas que se apagan, marcador sobre el mapa, jornada de carreras, bicicletas, toque, rueda que cede, neumáticos, raspado, gente, tarjeta y combustible. Están en `sonidos/` como WAV de 44,1 kHz mono, normalizados a −20 dB RMS. `ambiente.mjs` los pone en cada escena (`escenaN.audio.json`) y `mezcla.mjs` mide los niveles: la voz queda en −13/−14 dB y el fondo bajo la voz entre −28 y −35 dB. El pico de la mezcla es 0,96.

**Subido:** 26 sonidos ("Vuelo 143: <efecto>" y "Vuelo 143 voz N") y las 8 escenas, con los mismos ids. Los respaldos son la versión 3 (escenas 1 a 7) y la versión 4 (escena 8). Antes se comprobó que nadie había editado las escenas en la base: solo cambiaba la cantidad de chispas de la escena 7, que depende del largo de los planos. La llave se revocó.

**Música:** el usuario no quiso ninguno de los 6 temas de Kevin MacLeod de la primera página. Los temas más usados en este tipo de video tienen derechos de autor (Zimmer, Einaudi) y se descartaron. Eligió "Suspenso electrónico", una muestra de 30 s de ElevenLabs Music v2.5. Se generaron dos muestras por un malentendido (225 créditos cada una, 450 en total). Con ella, `musica.mjs` arma un tema de 139,5 s:
- el pulso (0 a 22,5 s de la muestra) se repite en bucles de 14,128 s (10 compases, medidos por correlación) con fundidos cruzados;
- el paso natural al colchón cae al empezar la escena 8;
- el colchón en calma sigue hasta el final, a +16 dB.

Sale `musica/tema.wav` y un tramo por escena en `sonidos/musica_N.wav`, subidos como "Vuelo 143: musica_N". El volumen es 0,1. Con eso, en la mezcla el fondo queda entre 13 y 22 dB por debajo de la voz; las escenas 3 y 7, de acción, quedan en 13-14 dB. Es música generada para el proyecto: no lleva crédito de terceros. Las escenas se resubieron con la música: respaldo versión 4 (escenas 1 a 7) y versión 5 (escena 8).

**Corrección (el usuario no oía la música):** la muestra es casi toda bajo profundo, con -27 dB sobre 150 Hz. Con volumen 0,1 no se oía. `musica.mjs` ahora le aplica un paso alto de 140 Hz y la normaliza a -20 dB RMS. El volumen pasó a 0,3: la música queda en unos -31 dB y el fondo bajo la voz entre 12 y 17 dB. Los sonidos "musica_N" no se podían reemplazar con otra llave, así que se subieron como "Vuelo 143: musica2_N" y las escenas apuntan a esos. Los "musica_N" viejos quedan en la base sin uso. Respaldo: versión 6 (escenas 1 a 7) y versión 7 (escena 8).

**No se probó:** nadie escuchó todavía la mezcla (ni la voz ni los efectos). Los efectos se eligieron por la descripción y por su nivel, no de oído.

## Cierre (2026-12-23)

El usuario dio el proyecto por terminado después de la corrección de la música ("demos por finalizado el tema"). Las 8 escenas quedaron en el capítulo "Escenas", con voz, efectos y música (2:20). No se exportó. Si se retoma: exportar (fase 8).

## Rehacer en "vector con luz" (desde 2026-12-24)

El usuario eligió el estilo "vector con luz" (prueba en `ejemplos/estilos/`) y pidió rehacer este proyecto en ese estilo. Se mantienen el guion, los tiempos de cada escena y el audio (voz, efectos, música). Así el audio se vuelve a colocar con `voz.mjs` y `ambiente.mjs`, sin generar nada nuevo en ElevenLabs.

**Cómo:** `mundo.mjs` tiene un interruptor de estilo. Por defecto usa luz; con `VUELO_PAPEL=1` vuelve el papel recortado.
- **Lo que cambia en luz:** las piezas comunes cambian solas: paleta, cielo de 4 tonos, nubes con degradado y desenfoque por profundidad, el avión con luz de borde, sin sombras de papel y sin textura de papel.
- **Por escena:** se agregan sol, rayos, turbulencia, barridos de nube y lo que cada plano necesite.

**Revisión:** cada fase se revisa con GIF y hojas de cuadros, sin subir nada. Al final se suben las 8 escenas con los mismos nombres (el editor guarda respaldo) y antes se comprueba que nadie las haya editado.

| # | Fase | Estado |
|---|---|---|
| L1 | Base del estilo en las piezas comunes + escena 1 (el gancho) terminada en luz | Aprobada (2026-12-24) |
| L2 | Personas en luz con gestos (técnico, pilotos, el copiloto que señala) + escenas 2 a 4 | Aprobada (2026-12-24) |
| L3 | Escenas 5 a 8 (la pista con familias y bicis, de costado, chispas, el final con tarjetas) | Hecha (2026-12-24); el usuario la revisa en el editor |
| L4 | Revisión completa, audio recolocado y subida (reemplaza las escenas en papel, con respaldo) | Subida (2026-12-24), a revisar en el editor |

### L1: resultado (2026-12-24)

**Piezas comunes en luz** (`mundo.mjs`, interruptor `LUZ`):
- paleta `VARIANTES.L`;
- cielo de 4 tonos;
- capas de nubes con bolas iluminadas arriba y desenfoque por profundidad (4, 2 y 0 px);
- nubes sueltas grandes, translúcidas y borrosas;
- `perfil` y `frente` con luz de borde arriba;
- `sombras` y `sombrasLugar` sin la sombra de papel;
- velo de subtítulos morado cálido;
- filtro de escena `ESTILO_ESCENA` (contraste 1,05 en vez de papel).

**Escena 1** (`gancho_papel.mjs`, variante L → `escena_l.json` → `escena1.json`). Mismos planos y tiempos (13,4 s), más:
- sol con halo y rayos en el primer y el último plano;
- turbulencia (`turb`);
- nube que tapa el corte al ventilador;
- resplandor detrás del motor;
- viñeta;
- pulso leve de cámara.

`turb` y `barrido` quedaron en `comun/luz.mjs`. Validación: 0 errores.

**Cambio en otras escenas:** las escenas 2 a 8 ya toman lo común (sin sombras de papel, nubes y cielo nuevos), pero todavía no se revisaron en luz: son las fases L2 y L3.

### L2: resultado (2026-12-24)

Mismos planos, textos y tiempos (escena 2: 19,9 s; escena 3: 16,9 s; escena 4: 13,7 s), así la voz sigue cayendo igual. Validación: 0 errores. El modo papel (`VUELO_PAPEL=1`) sigue generando lo de antes.

**Personas** (`comun/persona_luz.mjs` y `lugares.mjs`):
- `personaLuz` acepta `brazos` (giro desde el hombro, fijo o animado, y `puno` para agarrar) y `gorra`.
- El técnico (mameluco naranja y gorra) levanta la varilla con el puño a la altura de los ojos; la varilla tiene marcas y se dibuja antes que él (regla 46). El cargador, de azul, en el plano lejano.
- Los pilotos, a contraluz del parabrisas: camisa clara arriba y en sombra abajo, pelo con la luz arriba, un filo cálido sobre la silueta y la cabeza que gira desde la nuca.
- **Gestos de la escena 4:** el capitán gira un poco la cabeza mientras se lo presenta. El copiloto mira al capitán, vuelve al frente y señala; el capitán lo mira y después mira hacia donde señala. El brazo que señala lleva degradado y filo de luz.

**Lugares:**
- Montreal de día, con sol arriba a la izquierda, rayos suaves, sombras borrosas y viñeta. En el plano cercano, la cámara termina más cerca del técnico.
- La cabina:
  - parabrisas con cielo de 4 tonos, el sol bajo detrás de las nubes y nubes suaves (no bolitas);
  - la luz del atardecer en el techo y el tablero;
  - cada pantalla encendida tira su luz de color y se apaga con ella;
  - viñeta.
- El mapa, bajo una lámpara de mesa, con viñeta. Gimli late con una luz verde.

**Escena 2:**
- **Panel:** vidrios con reflejo y una luz roja que titila con las rayas "— —".
- **Balanza:** lámpara de taller, sombra en la mesa, brillo en el bidón y el visor que ilumina en verde y después en rojo.
- **Tanques:** el líquido ilumina alrededor mientras sube, con la superficie clara y un reflejo en el vidrio.

**Escena 3:**
- **Alarmas:** los testigos tiran luz ámbar y roja.
- **Avión de perfil:** sol con rayos, turbulencia y una nube que tapa el corte al plano de frente.
- **Apagón:** las pantallas se apagan con su luz y los relojes de batería brillan.
- **Turbina de emergencia:** resplandor y viñeta.
- **Final:** sol bajo con rayos.
- **Cámara:** tiembla con las alarmas y con la turbina; durante el planeo, quieta.

**Trampas encontradas** (anotadas en la guía, sección 5.7):
- En un objeto de primer nivel, el giro no usa `pivote`: la cabeza se iba lejos, así que va dentro de un grupo.
- Los degradados de círculos y elipses van en coordenadas locales.

### L3: resultado (2026-12-24)

Mismos planos, textos y tiempos: escena 5, 11,6 s; escena 6, 13,4 s; escena 7, 14,6 s; escena 8, 36 s. Validación: 0 errores. El modo papel sigue generando.

**En todas:** el sol bajo con halo y rayos tenues (al 40 %: con el sol en el horizonte tapaban medio cielo), bruma en el horizonte y viñeta.

**Escena 5:**
- El avión baja con turbulencia.
- La cámara de a bordo tiembla en la llegada.
- En Gimli de costado, la gente es `personaLuz`: las mismas familias, con los colores de antes y su sombra. Respiran y parpadean.
- Los autos, las casas rodantes y las carpas tienen sombras largas, y los chicos en bici, filo de luz.

**Escena 6:**
- El avión de frente se sacude con turbulencia.
- Las flechas de viento son suaves (borrosas y más transparentes).
- La cámara tiembla mientras va ladeado.

**Escena 7:**
- Las chispas suman luz.
- Una brasa titila donde la nariz roza el asfalto.
- En el plano cercano, rayas de velocidad sobre la pista.
- La cámara tiembla al tocar, más al reventar las gomas, y se calma al frenar.

**Escena 8:**
- El final sobre la nariz tiene el sol que se pone detrás, una sombra larga y la gente en luz.
- Las tarjetas del informe tienen sombra suave y degradado.
- El avión que se aleja lleva turbulencia.

**Arreglos que también sirven para papel:**
- **Nubes de la escena 8:** las nubes del segundo plano se veían sobre el pasto del primero (la capa medía ~9600 px hacia atrás, regla 23). Una capa con `antes` ahora queda invisible hasta que empieza su plano (`capa` en `mundo.mjs`).
- **`avionGimli`:** giraba sobre su origen y no sobre el tren principal, porque un objeto de primer nivel ignora `pivote`. Ahora va dentro de un grupo y el tren queda en (px, py) al cabecear; las chispas caen justo en la nariz.

### L4: resultado (2026-12-24)

El usuario pidió seguir sin el GIF de la escena 8 y revisar todo en el editor.

**Audio:** `voz.mjs` y `ambiente.mjs` se corrieron sobre las escenas en luz. Los sonidos, sus tiempos y los subtítulos quedaron idénticos a los de papel en las 8 escenas. No se gastaron créditos.

**Antes de subir:** se descompilaron las 8 escenas de la base (lectura directa). Coincidían con lo último subido en objetos, partes, duración, sonidos y subtítulos, así que nadie las había editado.

**Subida** (con el sí del usuario): llave temporal, `autoria.mjs subir` de los 8 `escenaN.audio.json` con los mismos nombres e ids, y la llave revocada.
- Los respaldos de la versión en papel son la versión 7 (escenas 1 a 7) y la versión 8 (escena 8).
- Se comprobó en la base que las escenas 2 y 7 tienen los objetos de luz y sus 10 sonidos.

**Falta:** que el usuario las revise en el editor. Después, exportar.

### Corrección después de L4 (2026-12-24)

El usuario vio "una nube que pasa por encima de toda la escena" después de 0:31. Era el `barrido` de la escena 3 (de costado al avión de frente, 0:37 del capítulo): una columna borrosa que no tapaba todo el cuadro. Se quitó y queda corte directo (regla 55). Se revisaron las 8 escenas comparando cada cuadro con el dibujado solo con su lugar: ningún lugar entra en otro. Los generadores recortan además los subtítulos que se enciman (`sinEncimar` en `mundo.mjs`); lo subido ya no tenía encimados. Se subió solo la escena 3 (respaldo: versión 8), con 353 objetos, 16,9 s y 15 sonidos; la llave se revocó.

La nube que el usuario seguía viendo (0:33–0:36, sobre los pilotos de la escena 3) era un error del motor: el desenfoque con distancia fija dibujaba nítidas las nubes de otros planos a 1080 de ancho. Se corrigió en `ImprimirAnimacion.js` (guía 5.7); visto en el reproductor del capítulo: limpio. Pruebas del motor: 157/157. La regresión visual de toda la base quedó sin terminar (se cortó para devolver el arreglo).

### Exportado (2026-12-25)

Con `herramientas/exportar.sh` (todo en Docker, sin navegador): `D:\projecto_animacion\sin_una_gota_vuelo143.mp4`, 2:19,5, 1080×1920 a 30 fps, H.264 High + AAC 48 kHz, 37 MB. Tardó unos 62 min (61 de cuadros). Falta que el usuario lo vea.
