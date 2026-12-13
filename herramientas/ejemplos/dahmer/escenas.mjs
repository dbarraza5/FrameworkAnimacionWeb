// Escenas de "Se lo devolvieron" (guion_dahmer.md), papel recortado siniestro, vertical 9:16; suelo en y = 1000.
//   node herramientas/ejemplos/dahmer/escenas.mjs   (despues de generar.mjs) -> escena_1.json ... escena_3.json
// Los tiempos son los del guion; la fase 5 (voces) los acomoda con voces.mjs --reubicar.
// Reglas: nada grafico; Konerak nunca desnudo en pantalla (al principio solo sus pies descalzos, despues con la manta);
// Dahmer sin rasgos; la frase de la radio es texto en pantalla (una sola voz: el narrador).
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));

const SUELO = 1000, LUGAR = 4000;
const VERT = {tamano: [720, 1280], centro: [360, 640]};
const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
const T0 = "rgba(0,0,0,0)";
const E = {persona: 1.35, konerak: 1.22, dahmer: 1.5};
const fondo = (nombre, x) => ({instancia: nombre, nombre: `fondo_${x}`, en: [x, SUELO], plano: -10});
// persona + su sombra de papel (detras, corrida); las claves x y opacidad se copian a la sombra
function fig(persona, nombre, x, acciones, extra = {}, {desplaza = [12, 6], y = SUELO} = {}) {
    const k = extra.claves || {};
    const ks = {...(k.x ? {x: k.x.map(([t, v, i]) => [t, v + desplaza[0], i])} : {}), ...(k.opacidad ? {opacidad: k.opacidad} : {})};
    return [
        {instancia: `${persona} (sombra)`, nombre: `${nombre}_sombra`, en: [x + desplaza[0], y + desplaza[1]], escala: extra.escala || E.persona, acciones,
            plano: (extra.plano || 0) - 1, ...(extra.espejo ? {espejo: true} : {}), ...(Object.keys(ks).length ? {claves: ks} : {})},
        {instancia: persona, nombre, en: [x, y], escala: E.persona, acciones, ...extra}];
}
const vineta = (x0, y0 = 760) => ({nombre: `vineta_${x0}`, en: [x0, y0], plano: 8, rect: [-900, -1100, 900, 1100], borde: T0,
    degradado: {tipo: "radial", centro: [0, 0], radio: 900, colores: [[0, "rgba(0,0,0,0)"], [0.5, "rgba(0,0,0,0.12)"], [1, "rgba(0,0,0,0.85)"]]}});
const negro = (x0, claves) => ({nombre: `negro_${x0}`, en: [x0, 760], plano: 9, rect: [-900, -1100, 900, 1100], color: "#000000", borde: T0, claves: {opacidad: claves}});
// luces de patrulla que barren la escena (rojo y azul alternados, muy suaves): da la sensacion de la patrulla aunque no se vea
const barrido = (x0, desde = 0) => ["rgba(255,42,50,0.10)", "rgba(58,108,255,0.10)"].map((c, k) => ({nombre: `barrido_${x0}_${k}`, en: [x0 + (k ? 240 : -240), 700], plano: 7,
    circulo: {r: 700, lados: 28}, mezcla: "suma", borde: T0, degradado: {tipo: "radial", centro: [0, 0], radio: 700, colores: [[0, c], [1, "rgba(0,0,0,0)"]]},
    claves: {opacidad: [...(desde > 0 ? [[0, 0, "mantener"]] : []), [desde, k ? 0 : 1, "mantener"], [desde + 300, k ? 1 : 0, "mantener"], [desde + 600, k ? 0 : 1]]}, bucle: "repetir"}));
const titulo = (texto, desde, hasta, extra = {}) => ({texto, desde, hasta, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 40, color: "#d8d2bc",
    fuente: "serif", velocidad: 0, entrada: 500, ...extra});
const narrador = (texto, desde, hasta) => ({texto, desde, hasta, estilo: "narrador", posicion: "abajo", velocidad: 26});
// cortes de camara: clave "mantener" en t - 1 y salto en t (leccion: sin esto la camara se desliza)
const corte = (t, de, a) => [[t - 1, de, "mantener"], [t, a]];

// ================================================================== 1. EL GANCHO (0 a ~8,5 s)
// la esquina de noche: el policia lleva al chico (envuelto en la manta) hasta la silueta palida, que lo espera; se lo
// entrega; la silueta le pone la mano en el hombro y se lo lleva hacia el edificio; la patrulla se va.
// "En 1991, la policia le entrego un chico de 14 anos a Jeffrey Dahmer. (pausa) Esa misma noche, lo mato."
const T_ENTREGA = 3200, T_VAN = 4600, T_FIN1 = 8600;
const escena1 = {
    tipo: "escena", nombre: "1. El gancho", duracion: T_FIN1, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {x: [[0, 380, "suave"], [T_FIN1, 430]], y: [[0, 960, "suave"], [T_FIN1, 950]], zoom: [[0, 1.0, "suave"], [T_FIN1, 1.15]]}},
    objetos: [
        fondo("Fondo esquina", 360),
        {instancia: "Patrulla", nombre: "patrulla", en: [90, SUELO + 195], escala: 1.8, plano: 2, acciones: [[0, "Quieto"], [7500, "Andar"]],
            claves: {x: [[0, 90], [7500, 90, "suave"], [T_FIN1, -380]]}},
        ...barrido(380, 0),
        // el policia lleva al chico (camina detras de el) y se detiene
        ...fig("Policía 1", "poli", 170, [[0, "Guiar"], [T_ENTREGA, "Quieto"]],
            {claves: {x: [[0, 170], [T_ENTREGA, 330]], opacidad: [[0, 1], [T_VAN + 599, 1, "mantener"], [T_VAN + 600, 0]]}}),
        // (cuando se vuelve hacia la patrulla, camina mirando a la izquierda: otra copia en espejo)
        ...fig("Policía 1", "poli_vuelve", 330, [[0, "Caminar"]], {espejo: true,
            claves: {x: [[0, 330], [T_VAN + 600, 330], [7300, 170]], opacidad: [[0, 0], [T_VAN + 599, 0, "mantener"], [T_VAN + 600, 1], [7100, 1, "suave"], [7400, 0]]}}),
        ...fig("Konerak", "konerak", 250, [[0, "Tambalearse"], [T_VAN, "Caminar"]], {escala: E.konerak, claves: {x: [[0, 250], [T_ENTREGA, 390, "suave"], [T_VAN, 400], [T_FIN1, 640]]}}),
        // Dahmer espera mirando al chico (espejo) y despues se da vuelta y se lo lleva (otra copia, mirando a la derecha)
        ...fig("Dahmer", "dahmer_espera", 520, [[0, "Quieto"], [1600, "Explicar"]], {escala: E.dahmer, espejo: true, claves: {opacidad: [[0, 1], [T_VAN - 1, 1, "mantener"], [T_VAN, 0]]}}),
        ...fig("Dahmer", "dahmer", 520, [[0, "Mano en el hombro"], [T_VAN, "Guiar"]], {escala: E.dahmer,
            claves: {x: [[0, 470], [T_VAN, 470], [T_FIN1, 720]], opacidad: [[0, 0], [T_VAN - 1, 0, "mantener"], [T_VAN, 1]]}}),
        vineta(380),
        negro(380, [[0, 0], [T_FIN1 - 500, 0, "suave"], [T_FIN1, 1]]),
    ],
    dialogos: [
        titulo("MILWAUKEE · 1991", 0, T_FIN1, {tamano: 26, color: "#9aa0ac", entrada: 0}),
        titulo("SE LO DEVOLVIERON", 5600, T_FIN1, {tamano: 54, color: "#c8202a", en: {cuadro: "centro", desplazar: [0, -300]}, entrada: 300}),
        narrador("En 1991, la policía le entregó un chico de 14 años a Jeffrey Dahmer.", 300, 5200),
        narrador("Esa misma noche, lo mató.", 5600, T_FIN1 - 200),
    ],
};

// ================================================================== 2. LA HUIDA (~14 s)
// A (0-3,6 s): bajo el farol, solo los pies descalzos que se tambalean (nunca se lo ve desnudo).
// B (3,6-8 s): llegan las tres jovenes; una le pone la manta (corte: ya envuelto), otra llama desde el telefono publico.
// C (8-14 s): llega la patrulla; Dahmer aparece desde la derecha, tranquilo, explica y le pone la mano en el hombro.
const TB2 = 3600, TC2 = 8000, T_FIN2 = 14000;
const escena2 = {
    tipo: "escena", nombre: "2. La huida", duracion: T_FIN2, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {
        // A: primer plano de los pies; B: se abre a la esquina; C: un poco mas abierto, con la patrulla
        x: [[0, 480, "suave"], ...corte(TB2, 490, 330), [TC2 - 1, 360, "suave"], [T_FIN2, 400]],
        y: [[0, 1105, "suave"], ...corte(TB2, 1100, 965), [TC2 - 1, 960, "suave"], [T_FIN2, 950]],
        zoom: [[0, 2.7, "suave"], ...corte(TB2, 2.8, 1.12), [TC2 - 1, 1.02, "suave"], [T_FIN2, 1.12]]}},
    objetos: [
        fondo("Fondo esquina", 360),
        // A: Konerak solo (de el, solo se ven los pies: el plano corta en las rodillas; la manta aparece en B)
        ...fig("Konerak", "konerak", 480, [[0, "Tambalearse"]], {escala: E.konerak, claves: {x: [[0, 470], [TB2, 490]]}}),
        // B: las jovenes llegan caminando desde la izquierda
        ...fig("Joven 1", "joven1", 330, [[0, "Quieto"], [TB2, "Caminar"], [TB2 + 1400, "Espanto"], [TC2, "Insistir"]], {claves: {x: [[0, -200], [TB2, -200], [TB2 + 1400, 330], [T_FIN2, 330]]}}),
        ...fig("Joven 2", "joven2", 250, [[0, "Quieto"], [TB2, "Caminar"], [TB2 + 1600, "Señalar"], [TC2 + 400, "Insistir"]], {claves: {x: [[0, -300], [TB2, -300], [TB2 + 1600, 255], [T_FIN2, 255]]}}),
        // la tercera va al telefono publico (x 232) y llama
        ...fig("Joven 3", "joven3", 200, [[0, "Quieto"], [TB2, "Caminar"], [TB2 + 1500, "Teléfono"], [TC2 + 2500, "Caminar"], [TC2 + 3500, "Espanto"]],
            {claves: {x: [[0, -400], [TB2, -400], [TB2 + 1500, 200], [TC2 + 2500, 200], [TC2 + 3500, 250], [T_FIN2, 250]]}}),
        // C: la patrulla llega desde la izquierda por la calle
        {instancia: "Patrulla", nombre: "patrulla", en: [-700, SUELO + 195], escala: 1.8, plano: 2, acciones: [[0, "Quieto"], [TC2 - 400, "Andar"], [TC2 + 1600, "Quieto"]],
            claves: {x: [[0, -800], [TC2 - 400, -800, "suave"], [TC2 + 1600, 100]]}},
        ...barrido(360, TC2 + 800),
        // Dahmer llega desde la derecha (mirando a la izquierda), tranquilo; explica y le pone la mano en el hombro
        ...fig("Dahmer", "dahmer", 600, [[0, "Quieto"], [TC2 + 800, "Caminar"], [TC2 + 2600, "Explicar"], [TC2 + 4400, "Mano en el hombro"]],
            {escala: E.dahmer, espejo: true, claves: {x: [[0, 900], [TC2 + 800, 900], [TC2 + 2600, 560], [T_FIN2, 560]]}}),
        vineta(360),
    ],
    dialogos: [
        narrador("Konerak había escapado de su departamento: desnudo, drogado, herido.", 300, TB2 + 1000),
        narrador("Tres jóvenes lo encontraron y llamaron a la policía.", TB2 + 1300, TC2 + 600),
        narrador("Dahmer convenció a los agentes de que era su pareja adulta, y que estaba borracho.", TC2 + 900, T_FIN2 - 200),
        titulo("27 DE MAYO DE 1991", 300, TB2 - 200, {tamano: 26, color: "#9aa0ac"}),
    ],
};

// ================================================================== 3. NADIE LAS ESCUCHO (~16 s)
// A (0-8 s): las tres jovenes insisten (hablan a la vez, senalan al chico); el policia levanta la mano: que se callen.
//            Detras, Dahmer con la mano en el hombro del chico.
// B (8-16 s): dentro de la patrulla: un agente habla por radio, el otro se rie; junto a la radio se escribe la frase.
const TB3 = 8000, T_FIN3 = 16000, B3 = 360 + LUGAR;
const escena3 = {
    tipo: "escena", nombre: "3. Nadie las escuchó", duracion: T_FIN3, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {
        x: [[0, 300, "suave"], ...corte(TB3, 330, B3 - 20), [T_FIN3, B3 - 10]],
        y: [[0, 955, "suave"], ...corte(TB3, 945, 660), [T_FIN3, 660]],
        zoom: [[0, 1.15, "suave"], ...corte(TB3, 1.3, 1.05), [T_FIN3, 1.12]]}},
    objetos: [
        fondo("Fondo esquina", 360),
        {instancia: "Patrulla", nombre: "patrulla", en: [80, SUELO + 195], escala: 1.8, plano: 2, evento: "Quieto"},
        ...barrido(360, 0),
        ...fig("Joven 3", "joven3", 60, [[0, "Espanto"], [2600, "Insistir"]]),
        ...fig("Joven 1", "joven1", 130, [[0, "Insistir"], [3600, "Espanto"]]),
        ...fig("Joven 2", "joven2", 205, [[0, "Señalar"], [1200, "Insistir"], [3800, "Quieto"]]),
        // el policia, mirando a las jovenes: "basta"
        ...fig("Policía 1", "poli1", 330, [[0, "Quieto"], [2800, "Callar"], [5200, "Quieto"]], {espejo: true}),
        ...fig("Policía 2", "poli2", 440, [[0, "Mirar alrededor"]], {espejo: true}),
        ...fig("Konerak", "konerak", 520, [[0, "Tambalearse"]], {escala: E.konerak}),
        ...fig("Dahmer", "dahmer", 590, [[0, "Mano en el hombro"]], {escala: E.dahmer, espejo: true}),
        vineta(360),
        // B: dentro de la patrulla. Los agentes de costado (mirando al parabrisas); los respaldos de los asientos adelante
        fondo("Fondo patrulla", B3),
        // de perfil: el conductor (mas lejos, mas chico) se rie; el copiloto (cerca) habla por radio
        // los agentes sentados DE ESPALDAS, mirando al frente (los vemos desde el asiento de atras): el conductor se rie, el
        // acompanante sube el microfono y habla por radio. Las cabezas asoman sobre los apoyacabezas
        {instancia: "Policía 2 de espaldas", nombre: "poli2_auto", en: [B3 - 240, SUELO - 130], escala: 1.5, acciones: [[0, "Quieto"], [TB3 + 3200, "Reír"]]},
        {instancia: "Policía 1 de espaldas", nombre: "poli1_auto", en: [B3 + 240, SUELO - 130], escala: 1.5, acciones: [[0, "Quieto"], [TB3 + 1200, "Radio", false]]},
        {instancia: "Asientos patrulla", nombre: "asientos", en: [B3, SUELO], plano: 3},
        // la lucecita de la radio, que se prende mientras hablan
        {nombre: "radio_luz", en: [B3 - 60, SUELO - 264], plano: 4, circulo: {r: 9, lados: 12}, color: "#ff3a2a", borde: T0, mezcla: "suma",
            claves: {opacidad: [[0, 0], [TB3 + 1200, 0, "mantener"], [TB3 + 1201, 1], [T_FIN3 - 400, 1, "mantener"], [T_FIN3 - 399, 0]]}},
        vineta(B3),
    ],
    dialogos: [
        narrador("Las jóvenes insistieron: era menor y necesitaba ayuda.", 300, 3600),
        narrador("Los policías las mandaron a callar.", 3900, TB3 - 200),
        narrador("Por radio, entre risas, un agente informó que el asiático desnudo e intoxicado había sido devuelto a su novio sobrio.", TB3 + 300, T_FIN3 - 200),
        // la frase de la radio (transcripcion real, traducida), escrita en la pantallita, letra de maquina
        {texto: "«…el asiático desnudo e intoxicado fue devuelto a su novio sobrio.»", desde: TB3 + 1400, hasta: T_FIN3, estilo: "texto", en: [B3, SUELO - 660], ancho: 360,
            tamano: 22, color: "#9fe0a0", fuente: "mono", velocidad: 18, resplandor: 6, alinear: "centro"},
        {texto: "(risas)", desde: TB3 + 3400, hasta: T_FIN3, estilo: "texto", en: [B3, SUELO - 520], tamano: 20, color: "#d8d2bc", fuente: "mono", velocidad: 0, alinear: "centro"},
        titulo("TRANSCRIPCIÓN DE LA RADIO POLICIAL", TB3 + 300, T_FIN3, {tamano: 20, color: "#9aa0ac", fuente: "mono"}),
    ],
};

// ------------------------------------------------------------------ camara por PLANOS (general): cada plano va de "de" a "a"
// ([x, y, zoom]) entre su t y el t del siguiente; entre planos, corte seco (clave "mantener" en t - 1)
function camaraPlanos(planos, fin) {
    const K = {x: [], y: [], zoom: []};
    planos.forEach((p, i) => {
        const t1 = i + 1 < planos.length ? planos[i + 1].t - 1 : fin, a = p.a || p.de;
        ["x", "y", "zoom"].forEach((c, j) => { K[c].push([p.t, p.de[j], "suave"]); K[c].push([t1, a[j], i + 1 < planos.length ? "mantener" : "suave"]); });
    });
    return {...VERT, claves: K};
}
// texto que se BORRA hacia atras letra por letra: una entrada por cada largo (general)
function borrar(texto, base, desde, dur, paso = 2) {
    const r = [], n = texto.length, pasos = Math.ceil(n / paso);
    for (let k = 1; k <= pasos; k++) {
        const largo = n - k * paso; if (largo <= 0) break;
        r.push({...base, texto: texto.slice(0, largo), desde: Math.round(desde + (k - 1) * dur / pasos), hasta: Math.round(desde + k * dur / pasos) - 1, velocidad: 0, entrada: 0});
    }
    return r;
}
const negroFondo = (x0) => ({nombre: `negro_fondo_${x0}`, en: [x0, 760], plano: -10, rect: [-900, -1100, 900, 1100], color: "#030304", borde: T0});

// ================================================================== 4. EL CUARTO DE AL LADO (~19 s)
// A: la sala 213; los policias miran alrededor, uno arruga la nariz (el olor); moscas en el marco de la puerta negra.
// B: la camara entra despacio en el negro de la puerta; un parpadeo (80 ms) de una forma confusa; corte.
// C: el conteo: 12 siluetas, la de Konerak (la 13) se enciende y se apaga, y despues aparecen 4 mas.
const TB4 = 5000, TC4 = 10500, T_FIN4 = 19000, C4 = 360 + LUGAR;
const SIL_X = (i) => C4 - 304 + i * 38;
const escena4 = {
    tipo: "escena", nombre: "4. El cuarto de al lado", duracion: T_FIN4, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [400, 940, 1.0], a: [420, 930, 1.08]},
        {t: TB4, de: [560, 880, 1.25], a: [730, 740, 4.4]},
        {t: TC4, de: [C4, 900, 1.0], a: [C4, 900, 1.06]}], T_FIN4),
    objetos: [
        fondo("Fondo sala 213", 360),
        {instancia: "Moscas", nombre: "moscas1", en: [640, 560], plano: 3, escala: 1.2}, {instancia: "Moscas", nombre: "moscas2", en: [720, 690], plano: 3},
        {instancia: "Moscas", nombre: "moscas3", en: [670, 820], plano: 3, escala: 0.8},
        ...fig("Konerak", "konerak", 90, [[0, "Tambalearse"]], {escala: E.konerak}),
        ...fig("Dahmer", "dahmer", 180, [[0, "Explicar"]], {escala: E.dahmer}),
        ...fig("Policía 1", "poli1", 330, [[0, "Mirar alrededor"]]),
        // el que nota el olor (se tapa la nariz) y se queda mirando la puerta... y no entra
        ...fig("Policía 2", "poli2", 480, [[0, "Mirar alrededor"], [1800, "Espanto"], [3600, "Quieto"]]),
        // el parpadeo: una forma palida y confusa dentro del negro, 80 ms
        {nombre: "parpadeo", en: [732, 748], plano: -5, borde: T0, poligono: [[-14, -4], [-8, -17], [3, -12], [9, -19], [15, -6], [10, 6], [14, 15], [2, 11], [-6, 16], [-16, 8]],
            degradado: {tipo: "radial", centro: [0, 0], radio: 18, colores: [[0, "rgba(140,132,118,0.75)"], [1, "rgba(140,132,118,0)"]]},
            claves: {opacidad: [[0, 0], [9600, 0, "mantener"], [9601, 1, "mantener"], [9680, 1, "mantener"], [9681, 0]]}},
        vineta(400),
        // C: el conteo, sobre negro
        negroFondo(C4),
        ...Array.from({length: 17}, (_, i) => {
            const aparece = i < 12 ? TC4 + 200 + i * 110 : i === 12 ? TC4 + 1700 : 15900 + (i - 13) * 300;
            const op = i === 12 ? [[0, 0], [aparece - 1, 0, "mantener"], [aparece, 1], [14400, 1, "suave"], [15000, 0.3]] : [[0, 0], [aparece - 1, 0, "mantener"], [aparece, 0.32]];
            return {instancia: "Silueta", nombre: `silueta${i + 1}`, en: [SIL_X(i), 880], escala: 0.72, claves: {opacidad: op}};
        }),
        vineta(C4),
    ],
    dialogos: [
        narrador("Los agentes entraron al departamento. Uno notó el olor.", 300, TB4 - 200),
        narrador("En el cuarto de al lado había un cuerpo. No miraron.", TB4 + 600, TC4 - 300),
        narrador("Dahmer estaba en libertad condicional… por abusar del hermano mayor de Konerak.", TC4 + 300, 14600),
        narrador("Ya había matado a doce jóvenes. Iba a matar a cuatro más.", 14900, T_FIN4 - 200),
        {texto: "Konerak, 14", desde: TC4 + 1900, hasta: 15000, estilo: "texto", en: [SIL_X(12), 925], tamano: 18, color: "#d8d2bc", fuente: "serif", velocidad: 0, alinear: "centro", entrada: 300},
        {texto: "17", desde: 16900, hasta: T_FIN4, estilo: "texto", en: [C4, 560], tamano: 120, color: "#b3121e", fuente: "serif", velocidad: 0, alinear: "centro", entrada: 400},
    ],
};

// ================================================================== 5. LA CAPTURA (~21 s)
// A: 22 de julio: Tracy Edwards corre esposado y le hace senas a una patrulla. B: la escalera, la puerta 213 se abre.
// C: cortes secos, cada cosa en penumbra (nunca restos): el refrigerador que se abre (luz fria) y corte a negro; el armario
//    negro; el barril con vapor; el cajon con las Polaroid boca abajo; la cara del policia.
const TB5 = 5500, TC5 = 9000, T_FIN5 = 21200;
const L = (k) => 360 + k * LUGAR;
const R5 = [TC5, 11400, 13800, 16000, 18600];      // refrigerador, armario, barril, cajon, cara
const escena5 = {
    tipo: "escena", nombre: "5. La captura", duracion: T_FIN5, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [380, 955, 1.0], a: [360, 950, 1.1]},
        {t: TB5, de: [L(1) + 100, 900, 1.05], a: [L(1) + 140, 880, 1.2]},
        {t: R5[0], de: [L(2), 860, 1.5], a: [L(2), 850, 1.75]},
        {t: R5[1], de: [L(3), 830, 1.6], a: [L(3), 810, 2.0]},
        {t: R5[2], de: [L(4), 900, 1.7], a: [L(4), 880, 1.95]},
        {t: R5[3], de: [L(5), 880, 1.6], a: [L(5), 880, 1.85]},
        {t: R5[4], de: [L(6) + 40, 740, 3.0], a: [L(6) + 40, 740, 3.4]}], T_FIN5),
    objetos: [
        // A
        fondo("Fondo esquina", 360),
        {instancia: "Patrulla", nombre: "patrulla", en: [-700, SUELO + 195], escala: 1.8, plano: 2, acciones: [[0, "Andar"], [2600, "Quieto"]],
            claves: {x: [[0, -800], [2600, 100, "suave"]]}},
        ...barrido(360, 2600),
        ...fig("Tracy Edwards", "tracy", 800, [[0, "Correr"], [2600, "Hacer señas"]], {espejo: true, claves: {x: [[0, 820], [2600, 380]]}}),
        vineta(360),
        // B: la escalera; los policias suben y la puerta se abre
        fondo("Fondo escalera", L(1)),
        {instancia: "Puerta 213", nombre: "puerta", en: [L(1) + 72, SUELO], plano: -5, acciones: [[0, "Cerrada"], [TB5 + 1900, "Abrir", false]]},
        ...fig("Policía 1", "poli1", L(1) - 200, [[0, "Caminar"], [TB5 + 1700, "Quieto"]], {claves: {x: [[0, L(1) - 380], [TB5, L(1) - 380], [TB5 + 1700, L(1) + 10]]}}),
        ...fig("Policía 2", "poli2", L(1) - 300, [[0, "Caminar"], [TB5 + 1900, "Quieto"]], {claves: {x: [[0, L(1) - 480], [TB5, L(1) - 480], [TB5 + 1900, L(1) - 110]]}}),
        vineta(L(1)),
        // C: la cocina, en cinco lugares (cortes secos)
        ...[2, 3, 4, 5, 6].map((k) => fondo("Fondo cocina", L(k))),
        {instancia: "Refrigerador", nombre: "refri", en: [L(2), SUELO], escala: 1.3, acciones: [[0, "Cerrado"], [R5[0] + 900, "Abrir", false]]},
        // al abrirse: un instante de luz y corte a negro antes de ver nada
        negro(L(2), [[0, 0], [R5[0] + 2300, 0, "mantener"], [R5[0] + 2301, 1]]),
        {instancia: "Armario", nombre: "armario", en: [L(3), SUELO], escala: 1.3},
        {instancia: "Barril", nombre: "barril", en: [L(4), SUELO], escala: 1.4},
        {instancia: "Cajón con Polaroid", nombre: "cajon", en: [L(5), SUELO], escala: 1.3},
        // la cara del policia (con el reflejo frio del refrigerador)
        ...fig("Policía 1", "poli_cara", L(6), [[0, "Quieto"], [R5[4] + 500, "Espanto"]]),
        {nombre: "reflejo", en: [L(6) + 120, 720], plano: 4, circulo: {r: 260, lados: 24}, mezcla: "suma", borde: T0,
            degradado: {tipo: "radial", centro: [0, 0], radio: 260, colores: [[0, "rgba(200,220,255,0.30)"], [1, "rgba(200,220,255,0)"]]}},
        ...[2, 3, 4, 5, 6].map((k) => vineta(L(k))),
        negro(L(6), [[0, 0], [T_FIN5 - 700, 0, "suave"], [T_FIN5, 1]]),
    ],
    dialogos: [
        titulo("22 DE JULIO DE 1991", 300, TB5 - 200, {tamano: 26, color: "#9aa0ac"}),
        narrador("Dos meses después, Tracy Edwards escapó esposado y detuvo a una patrulla.", 300, TB5 - 100),
        narrador("Esta vez, los policías sí miraron.", TB5 + 300, TC5 - 200),
        narrador("En el refrigerador había una cabeza.", R5[0] + 200, R5[1] - 200),
        narrador("Siete cráneos, algunos pintados.", R5[1] + 200, R5[2] - 200),
        narrador("Un barril con ácido.", R5[2] + 200, R5[3] - 200),
        narrador("Y setenta y cuatro fotos Polaroid.", R5[3] + 200, R5[4] - 100),
    ],
};

// ================================================================== 6. EL DESENLACE (~17,5 s)
// A: el tribunal, el martillo golpea. B: dos placas sobre la mesa: se van (despedidos) y vuelven (reincorporados).
//    Al final de B, una de las placas queda brillando en dorado (uno de ellos llego a presidir el sindicato de policias).
// C (remate elegido por el usuario: "la radio en un destello"): 2 s dentro de la patrulla vacia: se prende la radio y la
//    frase aparece ENTERA de golpe, con "(risas)"; corte SECO a negro y silencio (sin narrador: la ironia la completa el que mira).
const TB6 = 5000, TC6 = 12200, T_CORTE6 = TC6 + 2300, T_FIN6 = TC6 + 3800;
const escena6 = {
    tipo: "escena", nombre: "6. El desenlace", duracion: T_FIN6, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [380, 880, 1.0], a: [400, 870, 1.08]},
        {t: TB6, de: [L(1), 640, 1.6], a: [L(1), 640, 1.75]},
        {t: TC6, de: [L(2), 650, 1.1], a: [L(2), 645, 1.16]}], T_FIN6),
    objetos: [
        fondo("Fondo tribunal", 360),
        ...fig("Juez", "juez", 560, [[0, "Quieto"], [1200, "Señalar"]], {espejo: true, escala: 1.4}, {y: SUELO - 150}),
        {instancia: "Estrado", nombre: "estrado", en: [560, SUELO], plano: 2},
        {instancia: "Martillo del juez", nombre: "martillo", en: [450, SUELO - 318], escala: 1.3, plano: 3, acciones: [[0, "Quieto"], [1400, "Golpe"], [2100, "Quieto"], [2600, "Golpe"], [3300, "Quieto"]]},
        ...fig("Dahmer preso", "dahmer", 170, [[0, "Quieto"]], {escala: E.dahmer}),
        vineta(360),
        fondo("Fondo tribunal", L(1)), {instancia: "Estrado", nombre: "estrado_b", en: [L(1), SUELO], plano: 2},
        // las dos placas sobre el estrado: se van (1991) y vuelven (1994)
        ...[0, 1].map((k) => ({instancia: "Placa", nombre: `placa${k}`, en: [L(1) - 60 + k * 120, SUELO - 340], escala: 1.6, plano: 3,
            claves: {x: [[0, L(1) - 60 + k * 120], [TB6 + 1600, L(1) - 60 + k * 120, "suave"], [TB6 + 2300, L(1) + 520 + k * 120, "mantener"], [TB6 + 3200, L(1) + 520 + k * 120, "suave"], [TB6 + 3900, L(1) - 60 + k * 120]],
                opacidad: [[0, 1]]}})),
        {nombre: "brillo_placa", en: [L(1) + 60, SUELO - 340], plano: 2, circulo: {r: 160, lados: 28}, mezcla: "suma", borde: T0,
            degradado: {tipo: "radial", centro: [0, 0], radio: 160, colores: [[0, "rgba(235,195,95,0.6)"], [1, "rgba(235,195,95,0)"]]},
            claves: {opacidad: [[0, 0], [TB6 + 4600, 0, "suave"], [TB6 + 5600, 1]]}},
        vineta(L(1)),
        fondo("Fondo patrulla", L(2)),
        {instancia: "Asientos patrulla", nombre: "asientos_vacios", en: [L(2), SUELO], plano: 3},
        {nombre: "radio_luz6", en: [L(2) - 60, SUELO - 264], plano: 4, circulo: {r: 9, lados: 12}, color: "#ff3a2a", borde: T0, mezcla: "suma",
            claves: {opacidad: [[0, 0], [TC6 + 150, 0, "mantener"], [TC6 + 151, 1]]}},
        vineta(L(2)),
        negro(L(2), [[0, 0], [T_CORTE6 - 1, 0, "mantener"], [T_CORTE6, 1]]),
    ],
    dialogos: [
        narrador("Dahmer recibió 16 cadenas perpetuas.", 300, TB6 - 300),
        titulo("CORTE DEL CONDADO DE MILWAUKEE · 1992", 200, TB6 - 200, {tamano: 22, color: "#b8a888"}),
        narrador("Los agentes fueron despedidos… un juez los reincorporó con salarios atrasados.", TB6 + 200, TB6 + 4300),
        narrador("Y uno de ellos llegó a presidir el sindicato de policías.", TB6 + 4500, TC6 - 200),
        {texto: "PRESIDENTE DEL SINDICATO DE POLICÍAS · 2005 – 2009", desde: TB6 + 5200, hasta: TC6, estilo: "texto", en: [L(1), SUELO - 470], ancho: 340, tamano: 16, color: "#e2c27a", fuente: "mono", velocidad: 0, alinear: "centro", entrada: 300},
        {texto: "1991 · DESPEDIDOS", desde: TB6 + 1700, hasta: TB6 + 3100, estilo: "texto", en: [L(1), SUELO - 470], tamano: 22, color: "#c8202a", fuente: "mono", velocidad: 0, alinear: "centro"},
        {texto: "1994 · REINCORPORADOS con salarios atrasados", desde: TB6 + 3400, hasta: TB6 + 5100, estilo: "texto", en: [L(1), SUELO - 480], ancho: 320, tamano: 18, color: "#d8d2bc", fuente: "mono", velocidad: 0, alinear: "centro"},
        // C: la frase de la radio, entera y de golpe, hasta el corte a negro
        {texto: "«…el asiático desnudo e intoxicado fue devuelto a su novio sobrio.»", desde: TC6 + 250, hasta: T_CORTE6 - 1, estilo: "texto", en: [L(2), SUELO - 660], ancho: 360,
            tamano: 22, color: "#9fe0a0", fuente: "mono", velocidad: 0, resplandor: 6, alinear: "centro", entrada: 0},
        {texto: "(risas)", desde: TC6 + 900, hasta: T_CORTE6 - 1, estilo: "texto", en: [L(2), SUELO - 520], tamano: 20, color: "#d8d2bc", fuente: "mono", velocidad: 0, alinear: "centro", entrada: 0},
    ],
};

// el remate: la frase de la radio se escribe, risas, se borra, y en su lugar "Konerak tenia 14 anos."
function radioOtraVez() {
    const FRASE = "«…el asiático desnudo e intoxicado fue devuelto a su novio sobrio.»";
    const base = {estilo: "texto", en: [L(2), SUELO - 660], ancho: 360, tamano: 22, color: "#9fe0a0", fuente: "mono", resplandor: 6, alinear: "centro"};
    const T1 = TC6 + 800, T_BORRA = TC6 + 5600, T_VERDAD = T_BORRA + 1900;
    return [
        {...base, texto: FRASE, desde: T1, hasta: T_BORRA - 1, velocidad: 20},
        {texto: "(risas)", desde: T1 + 3600, hasta: T_BORRA - 1, estilo: "texto", en: [L(2), SUELO - 520], tamano: 20, color: "#d8d2bc", fuente: "mono", velocidad: 0, alinear: "centro"},
        ...borrar(FRASE, base, T_BORRA, 1700),
        {...base, texto: "Konerak tenía 14 años.", desde: T_VERDAD, hasta: T_FIN6, velocidad: 12, color: "#f2efe6", tamano: 28},
        {texto: "Konerak Sinthasomphone · 1976 – 1991", desde: T_VERDAD + 2400, hasta: T_FIN6, estilo: "texto", en: [L(2), SUELO - 590], tamano: 16, color: "#8a8e98", fuente: "serif", velocidad: 0, alinear: "centro", entrada: 600},
    ];
}

// ------------------------------------------------------------------ voces (fase 5)
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}};   // Damian, sobrio
const ESCENAS = [escena1, escena2, escena3, escena4, escena5, escena6];
ESCENAS.forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log("escenas 1 a 6 escritas en", DIR);
