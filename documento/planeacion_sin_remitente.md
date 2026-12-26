# Planeación: «Sin remitente» (Navidad)

Short vertical (1080 × 1920, ~2:00) de reflexión navideña: un hilo rojo atado al regalo que, al final, se suelta. No es una historia real. Guion: [`guion_sin_remitente.md`](guion_sin_remitente.md) (versión modificada del usuario).

## Decisiones del usuario

- **Guion:** su versión modificada, entregada el 2026-12-24 ("quiero que empieces ya"). Se mantienen tal cual: la basura en la escena 5, la colecta y el niño en la escena 6, y la cita de Jesús en la 7.
- **Ambientación:** Nochebuena de **verano** (noche tibia, estrellas, guirnaldas, ropa liviana; sin nieve).
- **Escena 6:** un niño con su primera bicicleta (cambió la prótesis por la bicicleta).
- **Color:** V3, noche profunda (casi negra, contraste fuerte, hilo fino rojo vivo sin halo), elegida el 2026-12-24.
- **Estilo:** vector con luz, el estilo por defecto que eligió el 2026-12-23 (`comun/luz.mjs`, `comun/persona_luz.mjs`).

## Decisiones mías, a confirmar

- **El hilo:** fino, rojo y **creíble** (una curva que cuelga y se tensa, con un brillo suave), no mágico. Es el protagonista: su tensión cuenta la emoción.
- **Color:** azul noche profundo con luces cálidas (ámbar de guirnaldas y ventanas); lo frío para las expectativas y lo cálido para soltar.
- **Personas:** genéricas, sin rasgos detallados; a quien regala casi siempre de espaldas, en silueta o solo sus manos.
- **Voz:** un narrador (Damián, como en las historias anteriores), cálido y pausado.
- Todas las escenas van en un solo capítulo, "Escenas".

## Fases

| # | Fase | Estado |
|---|---|---|
| 1 | Guion | Aprobado (versión del usuario, 2026-12-24) |
| 2 | Prueba de estilo: el gancho (escena 1) en luz, en tres variantes de color y del hilo | Aprobada: **V3, noche profunda** ("me gusta la 3", 2026-12-24) |
| 3 | Mundo: lugares (terraza, living, esquina, fondo de la balanza, plaza, vereda), objetos y personajes | Aprobada ("sigamos", 2026-12-24) |
| 4 | Escenas 1 a 4 | Aprobada (2026-12-24, "ok sigamos") |
| 5 | Escenas 5 a 7 | Aprobada (2026-12-24, "ya lo revisé"; incluye la v2 de las 7 con el reparto actual) |
| 6 | Ambientación y revisión | Aprobada (2026-12-24, "sigamos con el audio") |
| 7 | Audio (narrador, efectos, música) | Hecha y subida (2026-12-24), a escuchar |
| 8 | Exportar | Pendiente |

## Fase 2: prueba de estilo

El gancho (escena 1, ~10 s) en dos o tres variantes, para que el usuario elija:
- la terraza de noche con estrellas y guirnaldas, y las manos que entregan la caja;
- en la segunda frase aparece el hilo y se tensa hasta el dedo;
- las variantes cambian el color de la noche y cómo se ve el hilo.

Se revisa con imágenes y un GIF, sin subir nada a la base. Al aprobar el estilo se crea el proyecto en el editor (con permiso del usuario).

## Fase 2: resultado (2026-12-24)

Generador: `herramientas/ejemplos/remitente/gancho.mjs` (`node gancho.mjs [V1 V2 V3]`), 10 s, un plano con la cámara que se acerca.
- **Puesta:** en una terraza de noche, quien regala (camisa azul) le da la caja a la otra persona. Ella la toma (2,4–3,4 s), da un paso atrás y la acerca a sí. Quien regala baja la mano. En "Justo cuando…" (4,6 s) el hilo crece desde su dedo hasta la caja, cuelga y se tensa en "atado a nuestra mano" (7,4 s), con un temblor corto.
- **Fondo:** estrellas que titilan, dos guirnaldas que cuelgan (una cerca y otra lejos), techos del barrio con ventanas encendidas, una palmera (verano), baranda y piso.
- **El hilo:** 14 tramos rectos que siguen una curva que cuelga (cada tramo con claves de x, y, rotación, largo y opacidad), un halo borroso y un nudo en el dedo.
- **Variantes:**
  - V1, noche azul: hilo medio con un brillo suave.
  - V2, índigo tibio: cielo violeta con el horizonte rosado; hilo más grueso y con más brillo.
  - V3, noche profunda: casi negra, contraste fuerte; hilo fino y sin halo.
- **Trampa:** un resplandor dentro de un grupo con desenfoque pierde su degradado y sale como un disco lleno. Las luces de las ventanas van fuera del grupo borroso del barrio.
- Sin subir nada a la base.

## Fase 3: resultado (2026-12-24)

Archivos: `remitente/mundo.mjs` (paleta V3, lugares y objetos), `remitente/personajes.mjs` (ropa y el niño en bicicleta), `remitente/galeria.mjs` (`galeria_lugares.json`, 17,5 s; `galeria_personajes.json`, 12 s). Sin subir nada.

- **Lugares:**
  - terraza (la del gancho);
  - living (ventana abierta a la noche con cortinas que mece la brisa, lámpara, árbol con luces de colores, alfombra);
  - esquina (farol con su cono de luz, pared de ladrillo, el tacho);
  - fondo de la balanza (oscuro, polvo de luz que flota);
  - plaza (árboles, guirnaldas, faroles, banco, camino);
  - vereda (fachada, ventana encendida y una puerta que se abre e inunda la vereda de luz).
- **Objetos:**
  - la caja (con luz propia opcional) y el hilo;
  - la balanza dorada: la cruz se inclina y los platos cuelgan derechos; en uno va la caja, en el otro un espejo con un reflejo que pasa;
  - el frasco de colecta: las monedas se apilan según `lleno(t)`;
  - el tacho, la mesa con velas y comida, y la bicicleta.
- **Personajes** (`persona_luz`, ropa de verano):
  - quien regala (camisa azul) y la que recibe (coral);
  - la tercera persona (verde) y quien compra (mayor, canoso);
  - quien mira de lejos (camisa clara, manos en los bolsillos);
  - una madre y una nena (la familia de la casa);
  - el niño en bicicleta (`ciclista`): las piernas siguen a los pedales (cadera y rodilla calculadas en cada instante) y se ríe.
- **Nuevo en `persona_luz`:** el gesto `bolsillo` (brazo sin mano: la mano en el bolsillo).
- **Corregido en el camino:**
  - la cortina giraba lejos (un objeto suelto ignora el `pivote`: va dentro de un grupo);
  - las casas de la ventana bajaban por la pared (`barrio` tiene `abajo`);
  - la carga del plato va en un grupo, porque las claves de la caja pisaban el corrimiento;
  - el degradado de las monedas va en coordenadas locales.

## Fase 4: resultado (2026-12-24)

Generador: `remitente/escenas1a4.mjs` (`escena1.json` … `escena4.json`). Los tiempos de la voz son estimados (~13 letras/s); se ajustan con la toma. Sin subir nada.

| Escena | Duración | Qué pasa |
|---|---|---|
| 1. El hilo | 10 s | La del gancho V3: la caja cambia de manos, el hilo crece desde el dedo de quien la dio, cuelga y se tensa. |
| 2. Esperar algo de vuelta | 12 s | En el living ella abre el regalo: la tapa sale y aparece una camisa celeste que levanta para verla. El hilo va de la camisa al pecho de quien regaló, y dos chispas tibias viajan por el hilo hasta su pecho ("sentir el cariño de vuelta"). El segundo plano es un primer plano de él. |
| 3. Cuando no sale como imaginábamos | 19 s | Tres cortes, con el hilo entrando por la izquierda (quien regaló queda fuera de cuadro): **1)** en la plaza, ella se la pasa a la tercera persona, que da un paso atrás, y el hilo se tensa; **2)** en la esquina, quien compra le da billetes y se lleva la caja, y el hilo vibra; **3)** en el living, el hilo tira y arrastra la caja fuera de sus manos, y la sala se enfría (velo azul que multiplica). |
| 4. La pregunta | 12 s | La balanza: la caja en un plato, el espejo en el otro, el hilo entre los dos. El espejo pesa ("si algo tiene que volver") y en la pregunta la balanza duda y se mece. |

- **Corregido:** la cortina derecha tapaba el centro del primer plano de la escena 2; ese plano va sin ella.

**Proyecto en el editor** (2026-12-24, "ok sube la galeria"): **Sin remitente** `6b2db69bec57d1210c4379df`, creado con `--como "Sin una gota (Vuelo 143)"`. En el capítulo "Fase 3: galería" se subieron "Sin remitente · Galería de lugares" `6b2db6a282925138fcde734f` y "Sin remitente · Galería de personajes" `6b2db6a682925138fcdea2d6`. Las escenas 1 a 4 todavía no se subieron (el usuario pidió solo la galería). Llave revocada.

## Fase 5: resultado (2026-12-24)

Generador `herramientas/ejemplos/remitente/escenas5a7.mjs` → `escena5.json` … `escena7.json`. Las tres pasan el validador sin errores (solo avisos de estrellas fuera de cuadro). Tiempos de voz estimados hasta tener la toma. Subidas el 2026-12-24 al capítulo "Escenas" con las escenas 1 a 4 (7 escenas, ~2:22, ids 6b2dbcea…f824, 6b2dbd24…c11a, 6b2dbcee…0f43, 6b2dbcf4…43d8, 6b2dbcf5…470a, 6b2dbcf9…8d4e, 6b2dbcfb…b038).

- **5. Soltar el hilo (20,5 s):** terraza; él baja la mano en «y soltar», el hilo se recoge hacia su dedo y la caja enciende su luz. Cortes: la caja que brilla se vuelve la mesa con comida (madre y nena), la plaza (ella se la pasa a la tercera) y la esquina (la caja sobre el tacho apaga su luz y el cuadro se enfría).
- **6. Ver a alguien feliz (29 s):** el orden visual cambia respecto del guion para seguir a la voz. Primero el niño pedaleando de cerca («ver a esa persona feliz»), después el frasco con siete manos distintas sin caras («de muchos… una colecta»), y al final la plaza: la cámara se abre y alguien con las manos en los bolsillos mira desde lejos con un halo tibio.
- **7. Sin remitente (21 s):** la caja ya está en el umbral; él se aparta, se da vuelta y se va despacio con las manos en los bolsillos. Después la puerta se abre y la luz inunda la vereda. «Felices fiestas» en el cielo, 3 s en silencio.
- **Mecanismos nuevos (generales):**
  - `comun/persona_luz.mjs`: opción `andar(t)` 0..1, que balancea piernas y brazos; quien la llama mueve x y hace el rebote.
  - `remitente/personajes.mjs`: `persona(..., {andar, nombre})`, y `ciclista(..., vel)` para que las ruedas giren según lo que avanzan.

## Correcciones del usuario a las escenas 1-7 (2026-12-24)

Las anoté como reglas 56 a 61 en `reglas_animacion.md`.

1. El hilo rojo va solo en las escenas 1 y 2. En la 3, la 4 y la 5 se cuenta con acciones; por ejemplo, en la 3 quien regaló vuelve y se lleva la caja de vuelta.
2. Los personajes cambian al diseño de "El tornillo" (`perfil()`), con caras expresivas.
3. La balanza (escena 4) no se entiende y se reemplaza; la idea nueva queda a elegir por el usuario.
4. La rueda de la bicicleta tiene que mostrar el fondo entre los rayos.
5. Quien mira al niño está de frente, mirándolo.
6. El niño juega de día, en una plaza amigable con gente.

**Prueba de personajes, a revisar.** Archivos `remitente/papel.mjs` (reparto, `cara()` con 7 gestos que cambian en el tiempo, `frente()`) y `remitente/prueba_personajes.mjs`. Tiene dos opciones para la noche:
- **A:** papel tal cual.
- **B:** papel con un velo azul y luz cálida en las caras.

## Escenas v2 (2026-12-24)

**Decisiones del usuario:**
- Personajes: opción A, papel tal cual.
- Escena 4: la caja vuelve como un yo-yo por el hilo rojo.
- El hilo va en las escenas 1, 2 y 4, y en el primer plano de la 5, donde por fin se suelta. La escena 3 va sin hilo.

**Generador:** `remitente/escenas.mjs`. `escenas1a4.mjs` y `escenas5a7.mjs` quedan obsoletos.

**Qué cambió en cada escena:**
- **3:** quien regaló mira desde un costado, con duda y después tristeza. Al final entra y le saca la caja a ella.
- **4:** él le tiende la caja cuatro veces. El hilo se estira y la caja vuelve a su mano antes de llegar a las de ella; la cara de ella pasa de ilusión a tristeza cada vez.
- **6:** la plaza es de día (`plazaDia`), con gente y un arbolito, y el niño es de papel (`ciclistaP`). Quien mira está de frente (`frente()`), con las manos en los bolsillos. Agregué un velo suave abajo para que se lean los subtítulos.

**Subida:** reemplazó las 7 del capítulo "Escenas" (mismos ids). La herramienta actualiza por nombre. El usuario no las había editado, y las versiones anteriores están en `versiones_eventos`. Queda a revisar.

**Escena 7 cambiada (2026-12-24), a pedido del usuario (opción 1 de 4 propuestas): la cuenta pagada en el almacén.**
- **Adentro:** él le paga al almacenero sin decir nada y se va. La madre, detrás, cuenta monedas y no lo ve.
- **Después:** ella intenta devolver el pan dulce porque no le alcanza. El almacenero se lo devuelve con un globo que dice «Ya está pagado». Ella mira hacia la puerta y no hay nadie.
- **Afuera:** la vidriera encendida, con ellas felices adentro. Él se aleja por la vereda con las manos en los bolsillos, y cierra «Felices fiestas».

Piezas nuevas en `mundo.mjs`: `almacenDentro`, `almacenFuera`, `mostrador`, `compras` y `panDulce`. El reparto suma al `almacenero`. Subida: reemplaza "7. Sin remitente" (mismo id; respaldo en la versión 2).

## Reparto actual (2026-12-24)

El usuario aclaró que "como el tornillo" se refería a la técnica de animación, no a esos personajes ni a su época.

- **Reparto nuevo:** gente de hoy y de verano en papel recortado (`REPARTO` y `moderniza` en `papel.mjs`: mangas cortas, bermudas, zapatillas, colita, estampa). Probado en `prueba_moderno.mjs`.
- **Acabado:** el usuario eligió la opción A, papel sobre los fondos V3 con su luz y sin textura de papel en toda la imagen.
- **Capas:** las piernas van detrás del tronco y de la falda (regla 62, `piernasAtras`).
- **Subida:** las 7 escenas se volvieron a subir con los mismos ids; antes comprobé que el usuario no las había editado. Queda a revisar.

## Fase 6: resultado (2026-12-24)

**Ambientación (en `mundo.mjs`):**
- **Terraza:** mesita con sidra y copas, silla plegable y planta.
- **Living:** sillón con almohadón, cuadro, ventilador de techo que gira y regalos bajo el árbol.
- **Esquina:** persiana de un negocio cerrado, afiche gastado, ventanita encendida y cables.
- **Almacén:** calendario, cajón de frutas y bolsas.
- **Fachada del almacén:** macetas con flores.

**Revisión:** renderizado a 1080 de ancho, 0,1 s antes y después de cada corte. No cruza nada el cuadro (regla 55). Corregí tres cosas:
- la camisa flotaba (escena 2): ahora asoma de la caja;
- las vecinas parecían paradas sobre el banco (escena 6);
- la sombra de papel de la gente chica del fondo se veía como un doble oscuro: ahora va sin sombra (`persP`: sombra solo con escala 1,2 o más).

Las 7 escenas se volvieron a subir con los mismos ids; antes comprobé que no las habían editado.

## Fase 7: audio (2026-12-24)

El usuario pidió todo con ElevenLabs ("ok genera todo con elevenlabs"). Costo: **1.721 créditos**; quedan unos 20.570.

- **Voz:** Damián (`BPwS5yO6aXvwg8auqNwS`, eleven_v4), una toma por escena, **713 créditos** (97 s de voz).
  - `remitente/voces/tomas/`: `escena_N.mp3` (originales), `escena_N.wav` (24 kHz, mono) y `palabras_N.json` (tiempos por palabra de ElevenLabs).
  - `voces/frases.mjs` arma `frases.json` con **una frase por subtítulo**: cada parte espera a su imagen y, si no hay que esperar, los clips quedan pegados.
  - `remitente/voz.mjs` es una copia de `tornillo/voz.mjs`. `escenas.mjs` la llama desde `arma()` y ajusta los subtítulos a la toma.
- **Cambios de tiempo para la voz:**
  - escena 2: el corte al primer plano pasa a 5,2 s, para que "sentir el cariño de vuelta…" no lo cruce;
  - escena 3: la esquina dura 5,6 s y el living 7,7 s. Él llega a 1,8 s y toma la caja a 3,5 s, justo con "algunos tiran del hilo…". La escena dura 19,6 s;
  - escena 5: la esquina dura 6,6 s (20,8 s en total).
  - **Total: 2:04** (124,4 s).
- **Música:** `eleven_music_v2_5`, instrumental, 125 s, **938 créditos**. Piano suave, celesta, glockenspiel y cuerdas, sin batería ni voces.
  - Pasada a 32 kHz estéreo, porque el tramo de la escena 6 (29 s) a 44,1 kHz pasaba el límite de 5 MB.
  - Se saltea 0,6 s y se parte en un tramo por escena (`partir_musica.mjs`), de modo que el final del tema cae al final del video.
- **Efectos:** 11 de `eleven_text_to_sound_v3`, **70 créditos**: noche (grillos, bucle), plaza de día (bucle), cohetes lejanos, papel de regalo, caja, yo-yo, tacho, timbre de bici, monedas, puerta con campanita y caja registradora.
  - Noche, caja, papel, yo-yo y plaza vinieron muy bajos (−41 a −53 dB): se les subió la ganancia al archivo.
  - Se colocan con `remitente/ambiente.mjs` según los inicios reales de cada plano.
- **Niveles** (`remitente/mezcla.mjs`, mezcla de prueba en `sonidos/mezcla_previa.wav`): voz −13/−14 dB; fondo entre −29 y −35 dB, de 16 a 21 dB por debajo. La música de la escena 7 va al 150 % porque el final es suave. Pico 0,86.
- **En el proyecto:** sonidos "Voz: escena 1–7", "Remitente: música 1–7" y "Remitente: <efecto>". Las 7 escenas se actualizaron con respaldo, después de comprobar que el usuario no las había editado. Validador: 0 errores.
- **No probado:** nadie escuchó todavía el resultado (ni si la música trae alguna voz), ni en el editor ni en la mezcla.

## Correcciones tras escuchar (2026-12-24)

Pedido del usuario: las cortinas de la escena 2 (0:10) no parecían tela; los regalos se pasaban con los brazos estirados y no de mano a mano; había que mejorar el plano del frasco y las manos.

- **Pases (reglas 63):** brazo con codo y cinemática inversa en `papel.mjs` (`conCodo`, `alcanza`, opciones `alcanza_d`/`alcanza_i` de `persP`); `sostiene` y `pase` en `escenas.mjs`. Personas más cerca en las escenas 1, 2, 3, 4, 5 y 7.
- **Cortinas (regla 64):** `cortinas()` en `mundo.mjs`: pliegues, lazo con borla, ruedo ondulado, argollas y brisa suave abajo.
- **Frasco (regla 65):** `manoCerca()` y `fondoFrasco()`: plaza de día desenfocada, mesa con mantel cuadrillé, etiqueta con bicicleta, manos con puño, dedos y moneda (reloj, billete, distintas pieles).
- Duraciones sin cambio (el audio sigue igual). Validador: 0 errores en las 7. Las 7 escenas actualizadas en la base (respaldos 6, 5, 5, 5, 5, 5, 6).
