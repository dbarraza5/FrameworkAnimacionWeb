# Planeación: "Enfield, 1977", terror en primera persona

> Pedido el 2026-12-16. Historia real "paranormal". Guion: `guion_enfield.md` (fase 2).

**Antes de empezar cada fase**, leer:
- [`lecciones_creacion_contenido.md`](lecciones_creacion_contenido.md)
- [`reglas_animacion.md`](reglas_animacion.md)
- [`guia_armar_escenas.md`](guia_armar_escenas.md), sobre todo **"3D proyectado"**

Se trabaja **una fase a la vez** y el usuario revisa cada una.

## La idea

Todas las historias anteriores se ven **desde lejos y de costado**. Esta se ve **desde los ojos de alguien**: primeros planos y cámara subjetiva.

- **Motor:** escenas `tres_d`. La cámara camina por la casa (`z`), gira la cabeza (`giro_y`, `giro_x`) y se mece al caminar (`giro_z`, `y`).
- **Las puertas giran en su bisagra** (`rot_y`) y los muebles son sólidos.
- **Linterna:** un velo negro en pantalla (`pantalla: true`) con un agujero de luz (degradado radial), como en "Trece".
- **Manos del personaje en cuadro**, dibujadas en pantalla: la linterna, la cámara de fotos, la grabadora, el teléfono de disco.
- **El miedo viene de lo que no se ve:** oscuridad, silencio, golpes, una puerta que se cierra sola. Pocos sustos y bien puestos.
- **Formato:** vertical 9:16, ~2:30 y tope de 2:55.

## Hechos (para el guion)

Hay que contarlo como **"según los testigos"**, nunca como un hecho probado.

- **Lugar y fecha:** Enfield, al norte de Londres, agosto de 1977. Una casa alquilada donde vivía una madre separada con sus cuatro hijos.
- **El comienzo:** la madre llamó a la policía. Decía que los muebles se movían solos y que había golpes en las paredes.
- **La policía:** una agente que acudió firmó una declaración. En ella dice que vio una silla deslizarse sola por el piso, más o menos un metro. *(Verificado: pasada la medianoche, en la sala, de 3 a 4 pies; ella revisó la silla.)*
- **La prensa:** fueron fotógrafos de un diario. Uno contó que lo golpeó en la frente una pieza de juguete lanzada por el aire.
- **Los investigadores:** dos investigadores de lo paranormal pasaron meses en la casa con grabadoras.
- **La voz y la foto:**
  - Una de las niñas (11 años) hablaba con una voz ronca de hombre. Los escépticos dijeron que era ventriloquía.
  - Hay una foto famosa de la niña "levitando". El fotógrafo después dijo que parecía un salto desde la cama.
- **Las dudas:**
  - Un investigador vio a la niña golpear el techo con una escoba y esconder una grabadora.
  - En 1980 las niñas admitieron haber fingido algunas cosas, "una o dos veces". Años después, una de ellas dijo que fue una parte mínima y que lo demás fue real.
- **Duración:** la actividad duró hasta 1979.

**Fuentes:**
- Wikipedia, "Enfield poltergeist".
- SPR Psi Encyclopedia, "Enfield Poltergeist".
- Prensa de 2016 sobre la película que la adaptó.

## Reglas de esta historia

- **Personas reales:** la madre murió en 2003. Una de las niñas vive y era menor de edad cuando ocurrió.
  - Figuras simples, sin parecerse a nadie.
  - **Sin nombres de la familia ni de los investigadores.** Se dicen "la madre", "una de las niñas", "un investigador", "una policía".
  - Sin la dirección exacta de la casa.
- **No se inventan frases de personas reales.** Tampoco se citan las frases de "la voz".
- **Se trata a las niñas con respeto.** No se las ridiculiza ni se las acusa, y el final deja abierta la duda.
- **La cámara es un visitante** (la policía, el fotógrafo, el investigador). Nunca "somos" la familia.
- **Al final va un aviso,** como en TV: *"Basado en hechos reales. Algunos momentos fueron dramatizados."*
- **Sin sangre ni nada gráfico.** Es miedo de atmósfera.

## Fases

1. **Prueba técnica de primera persona** (≈18 s, `herramientas/ejemplos/enfield/prueba_pov.mjs`). Contenido:
   - Se enciende la linterna y la cámara camina por un pasillo de los 70.
   - Golpes en la pared: tiembla un cuadro.
   - La cámara gira la cabeza y una puerta se abre sola.
   - Una silla se desliza por el cuarto.
   - La cámara voltea de golpe y otra puerta se cierra de un portazo. Se apaga la linterna.
   - Objetivo: ver si la primera persona y la linterna funcionan con este motor. **Sin sonido todavía.**
2. **Guion** (`guion_enfield.md`): verificar los hechos, ~9 escenas, la narración y el aviso final. Se aprueba antes de dibujar.
3. **Galería:**
   - La casa: pasillo, cuarto de las niñas, cocina y escalera.
   - Las manos y los objetos de cada visitante.
   - Las figuras de la familia, siempre en penumbra.
4. **Escenas 1 a 5.**
5. **Escenas 6 a 9.**
6. **Audio:**
   - Narrador.
   - Ambiente: silencio, reloj, viento.
   - Golpes, crujidos y portazos.
   - Música de tensión muy baja.
   - El sonido es la mitad del miedo.
7. **Exportar.**

## Resultados

- **Fase 1 (2026-12-16), aprobada** ("ok sigamos"). Proyecto "Enfield, 1977" (`6b230008c8ea8fa88a1f62b5`), capítulo "Pruebas", escena "Prueba: primera persona" (18 s, sin sonido).
  - **Funciona:** el pasillo 3D (paredes en tramos con papel tapiz, techo y alfombra), la cámara que camina, se mece y gira la cabeza, la puerta que se abre sola, la silla que se desliza cruzando la luz, el portazo con temblor, la linterna que parpadea y se apaga, y la mano con la linterna en pantalla.
  - **Lecciones del 3D:**
    - Un plano grande se ordena y se oculta según su **ancla**. Las paredes se anclan en su **centro**: con el ancla en una esquina, la pared del fondo tapaba la silla y los tramos desaparecían al girar.
    - Los planos largos que pasan por detrás de la cámara (techo) se parten en tramos de 100.
    - Un **fondo oscuro muy lejos** tapa los huecos entre piezas.
    - Fuera de la luz no se ve nada: los colores de las paredes del cuarto van oscuros, si no la linterna los vuelve blancos.
  - **Pendiente:** el sonido (fase 6). Sin golpes ni portazo, el susto pierde la mitad.
- **Fase 2 (2026-12-16), a revisar.** El guion está en [guion_enfield.md](guion_enfield.md): 9 escenas (~2:40), cada una con su punto de vista (vecino, policía, fotógrafo, investigador) y el aviso final.
- **Pasada de calidad (2026-12-16), a revisar.** A pedido del usuario, sobre la misma prueba: `prueba_pov2.mjs` → escena "Prueba: primera persona (calidad)", junto a la v1 para comparar.
  - **Luz:** la luz de la escena sigue a la mirada (`tres_d.luz.claves.direccion` cada 100 ms), así que lo que se mira de frente se ilumina y lo que queda de costado se oscurece. A eso se suma oscuridad por distancia (una capa negra con opacidad según la distancia a la cámara) y un punto caliente en el centro del haz.
  - **Polvo:** (corregido: al usuario le parecían "pelotitas amarillas"; ahora son chiquitas, casi blancas, titilan y desaparecen si pasan cerca de la cámara) son motas 3D con `mezcla: suma` repartidas por el pasillo y el cuarto. El velo las tapa fuera de la luz, así que no hace falta calcular cuándo se ven.
  - **Texturas de los 70:**
    - Pasillo: papel tapiz con rayas y rombos, moldura, zócalo con bisel, alfombra.
    - Puertas: tableros en relieve, vetas y placa de bronce.
    - Objetos: marcos de puerta, radiador, lámpara de techo, interruptor, dos cuadros y una ventana con cortinas y luna al fondo.
    - Cuarto: florcitas en la pared, cortinas, haz de luna, cama con colcha y almohada, cómoda con cajones.
  - **Mano:** dos tonos, cuatro dedos con nudillos y pliegues, pulgar con uña, linterna con estrías y botón, manga de lana con canales. Lleva el reflejo cálido de la linterna.
  - **Cámara:** respira cuando está quieta y al girar se pasa un poco antes de volver. En el giro brusco hay un barrido oscuro con estática.
  - **Película:** `estilo.pantalla` con grano, parpadeo, viñeta y aberración, y `claves.estatica` en el giro y el portazo. **Ojo:** `estatica` es el valor del ruido (0 a 1), no un multiplicador; con 1 la imagen se vuelve nieve de TV.
- **Fase 2 (guion) y pasada de calidad:** el usuario dijo "ok entonces sigamos"; lo tomé como visto bueno del guion y del nivel de la v2 (con el polvo sutil). El guion todavía se puede cambiar.
- **Fase 3 (2026-12-16), aceptada ("sigamos adelante").** La galería es la escena "0. Galería" (36 s, capítulo "Pruebas"): 9 estaciones de 4 s, en las que la cámara corta entre lugares puestos lejos entre sí en x.
  - **Módulos nuevos** en `herramientas/ejemplos/enfield/`:
    - `base.mjs`: tiempo, claves y cámara.
    - `casa.mjs`: tapices (pasillo, sala, niñas), pared, tramos, frente, puerta, marco, silla, cuadro, ventana, cama, lámpara, escoba, farol, polvo, y los lugares `pasillo`, `cuartoChico`, `sala`, `cuartoNinas` y `calle`.
    - `pantalla.mjs`: linterna (velo, cálido, núcleo, apagado), manos con linterna (vecino, policía, fotógrafo, investigador), mano abierta, visor reflex con fotómetro, flash y grabadora de casete (carretes que giran, vúmetro, teclas).
    - `figuras.mjs`: la madre a contraluz y la niña de espaldas, sin cara.
  - **Estaciones:**
    1. Calle de noche: casas de ladrillo iguales con ventana salediza, faroles y luna.
    2. Pasillo.
    3. Sala: chimenea con reloj, espejo, sofá, sillón, mesa, tele de mueble, lámpara de pie, alfombra, la silla, y la madre en la puerta iluminada.
    4. Cuarto de las niñas: dos camas, ropero, mesita, ventana con luna, juguetes en el piso y la niña de espaldas.
    5. Juguetes flotando.
    6. Manos con linterna (vecino, policía) y la mano abierta.
    7. Visor de la cámara de fotos con flash.
    8. Grabadora.
    9. Escoba.
  - **Lección:** en 3D las `caja` van **centradas en z** (el `suelo` no: va desde su z hacia adentro). El techo y los muritos quedaban corridos medio tramo.
- **Fase 4 (2026-12-16), aceptada ("sigamos").** Escenas 1 a 5 en el capítulo "Enfield, 1977", generadas con `pov.mjs` (armado común de una escena en primera persona) y `escenas_a.mjs`:
  1. "La silla" (16 s): el policía alumbra la sala y la silla se corre sola. Corte y título.
  2. "La casa" (16 s): caminata por la calle hasta la puerta, mirando la ventana encendida, que se apaga.
  3. "El vecino" (18 s): pasillo; golpes en la pared, con la mano del vecino apoyada que salta en cada golpe.
  4. "La declaración" (18 s): la silla se arrastra; el policía se acerca, se agacha y la revisa con la mano.
  5. "El fotógrafo" (18 s): visor con flashes, juguetes volando y una pieza que pega en la cámara (sacudón, barrido, estática).
  - Correcciones: el flash quemaba la imagen (ahora fuerza 0.3, y 0.7 solo en el golpe); los subtítulos tapaban la mano abierta (se suben a 0.24 mientras se ve); el apagado de la ventana quedaba detrás de la fachada.
  - Falta: sonido (los "toc" son textos provisorios) y verlas en el navegador.
- **Fase 5 (2026-12-16), a revisar.** Escenas 6 a 9 en el capítulo "Enfield, 1977" (`escenas_b.mjs`):
  6. "Los investigadores" (19 s): tres noches con la grabadora en las manos, separadas por fundidos; el contador de vueltas avanza y la aguja salta con cada golpe (uno, otro, y después dos).
  7. "La voz" (16 s): la grabadora en primer plano y, al fondo, la niña sentada de espaldas; la aguja se mueve con la voz.
  8. "Las dudas" (24 s): por la rendija de una puerta, la silueta golpea el techo con el palo de la escoba; después, por el visor, la niña salta en la cama y el flash la congela en el aire (tinte de foto). Cierra en negro con "Pocas, dijeron. No todas."
  9. "Final" (24 s): salimos por el pasillo, la puerta de la derecha está entreabierta, la linterna parpadea y se apaga; la vista se acostumbra y la silla del fondo se corre un poco. Aviso final en negro.
  - **Piezas nuevas:** `ninaSombra` (silueta de pie, poses escoba y salto), `rendija`, `tinte`, y `ojos` en la linterna (al apagarse, se va el velo y el negro baja para ver en penumbra).
  - Correcciones: rendija muy angosta y cámara lejos (la silueta no se leía); la lámpara del techo tapaba la toma; la niña del salto salía cortada arriba; el tinte de la foto quedaba opaco porque `solo()` pisaba su opacidad; la silla del final no se veía en la oscuridad.
  - Falta: sonido (los "toc", "(voz ronca)" y "(roce)" son textos provisorios) y verlas en el navegador.
- **Audio de prueba local (2026-12-16, pedido del usuario: "hazlo con audio de prueba de forma local").** Sin créditos. Las 9 escenas subidas con sonido.
  - **Voz:** `voz_local.mjs` (copia del de Fosbury), Chatterbox con `zorro.wav` y exageración 0,4. 42 líneas; `revisar` repitió las tomas con pausas largas o mala velocidad. A mano: "pero escuchó los golpes." quedó en la primera toma (la elegida iba a 25 letras/s).
  - **Efectos:** `audio_local.mjs efectos` los sintetiza con `comun/sintesis.mjs`: casa, reloj, calle, pasos, golpe, golpe en el techo, silla, roce, linterna, flash, pieza, cinta, voz ronca (murmullo grave sin palabras), golpe de corte y dron.
  - **Armado:** `audio_local.mjs armar` toma `escena_N.voz.json`, agrega los efectos, quita los textos provisorios ("toc", "(voz ronca)", "(roce)") y escribe `escena_N.audio.json`. Si la voz se pasa del final, alarga la escena: la 2 pasó a 17,2 s, la 3 a 18,6 s y la 6 a 20 s.
  - **Orden después de cambiar una escena:** `escenas_a/b.mjs` → `voz_local.mjs armar` → `audio_local.mjs armar` → subir los `.audio.json`.
  - **Sin probar:** no escuché nada (solo medí pausas y velocidad); los niveles de efectos contra voz son a ojo. Ojo: Chatterbox tarda en cargar el modelo después de `docker start`; esperar a que responda antes de generar.
