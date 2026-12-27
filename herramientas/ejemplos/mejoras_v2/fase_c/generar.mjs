// Fase C de planeacion_mejoras_animacion.md: escena de prueba de personajes expresivos (vector con luz, 9:16).
// Lia, de frente en un jardin, sigue con la mirada a una mariposa (mirar_a): se sorprende cuando le pasa
// cerca de la cara y se alegra (expresion: neutra -> sorpresa -> alegria), da un saltito con los brazos
// arriba (brazos y piernas con `cinta`: el codo se dobla sin cortes) y la bufanda rebota (inercia).
// Respira y parpadea sin claves (oscilar, parpadeo); la mariposa aletea con oscilar y vuela con ruido.
//   node herramientas/ejemplos/mejoras_v2/fase_c/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {R, C, E, P, G, lin, rad2} from "../../vuelo143/mundo.mjs";
import {resplandor, vineta} from "../../comun/luz.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PISO = 1040, DUR = 10000;
const r1 = (v) => Math.round(v * 10) / 10;
const S = {piel: "#f1c4a0", pielOsc: "#c98d6a", pelo: "#3a2418", abrigo: "#2f7f86", abrigoOsc: "#1f5c63", pantalon: "#2d3446",
    bufanda: "#e0573a", bufandaOsc: "#a83a26", raya: "#f4c24f"};
// una articulacion (punto de una cinta): transparente, NO visible:false (eso esconderia tambien a sus hijas, la mano)
const oculto = (n, en) => ({nombre: n, en, circulo: {r: 0.5, lados: 6}, color: "rgba(0,0,0,0)", borde: "rgba(0,0,0,0)"});

// ------------------------------------------------------------------ boca: tres formas con los mismos puntos
// arriba de izquierda a derecha, abajo de vuelta; a: cuanto se abre cada labio, k: cuanto suben las comisuras
function boca(w, aArriba, aAbajo, k, n = 7) {
    const pts = [];
    for (let i = 0; i < n; i++) { const u = -1 + 2 * i / (n - 1); pts.push([r1(u * w), r1(-aArriba * (1 - u * u) - k * u * u)]); }
    for (let i = n - 1; i >= 0; i--) { const u = -1 + 2 * i / (n - 1); pts.push([r1(u * w * 0.96), r1(aAbajo * (1 - u * u) - k * u * u + 0.6)]); }
    return pts;
}
const espejo = (pts) => pts.map(([x, y]) => [-x, y]);

// ------------------------------------------------------------------ guion (ms)
const T = {mira: 1300, sorpresa: 2900, alegria: 5200, salto: 5300, adios: 7400, fin: DUR};

// brazos: rotacion del hombro y del codo (lado i; el d va en espejo)
const brazoI = {hombro: [[0, 8], [T.sorpresa, 8], [T.sorpresa + 300, 26, "suave"], [T.alegria, 26], [T.alegria + 380, 150, "suave"], [T.adios, 150], [T.adios + 500, 10, "suave"]],
    codo: [[0, -12], [T.sorpresa, -12], [T.sorpresa + 300, -96, "suave"], [T.alegria, -96], [T.alegria + 380, -22, "suave"], [T.adios, -22], [T.adios + 500, -14, "suave"]]};
const ola = [[T.adios + 500, 18], [8200, 52, "suave"], [8500, 14, "suave"], [8800, 52, "suave"], [9100, 14, "suave"], [9400, 40, "suave"]];
const brazoD = {hombro: [...brazoI.hombro.slice(0, 6).map(([t, v, i]) => (i ? [t, -v, i] : [t, -v])), [T.adios + 500, -138, "suave"]],
    codo: [...brazoI.codo.slice(0, 6).map(([t, v, i]) => (i ? [t, -v, i] : [t, -v])), ...ola]};

// ------------------------------------------------------------------ Lia (origen en los pies)
function brazo(lado, sx, claves) {
    const s = lado === "i" ? 1 : -1;
    return {
        joint: {...oculto(`hombro_${lado}`, [sx, -440]), capa: 25, pivote: [0, 0], claves: {rotacion: claves.hombro}, partes: [
            {...oculto(`codo_${lado}`, [0, 100]), pivote: [0, 0], claves: {rotacion: claves.codo}, partes: [
                // la mano nace dentro del puño de la manga (regla 67): dedos juntos, el pulgar hacia el cuerpo (reglas 17 y 39)
                {nombre: `mano_${lado}`, en: [0, 90], poligono: [[-11, -4], [11, -4], [13, 8], [12, 20], [6, 27], [-5, 27], [-11, 20], [-13, 8]], suave: true,
                    degradado: rad2(24, [[0, S.piel], [1, S.pielOsc]]), partes: [
                        {nombre: `pulgar_${lado}`, poligono: [[9 * s, 2], [17 * s, 6], [17 * s, 14], [11 * s, 15]], suave: true, color: S.pielOsc}]},
            ]},
        ]},
        manga: {nombre: `manga_${lado}`, capa: 20, cinta: {puntos: [`hombro_${lado}`, `codo_${lado}`, `mano_${lado}`], grosor: [38, 31, 27]},
            color: S.abrigo, degradado: lin([sx - 30, 0], [sx + 30, 0], lado === "i" ? [[0, S.abrigoOsc], [1, S.abrigo]] : [[0, S.abrigo], [1, S.abrigoOsc]])},
    };
}

function pierna(lado, sx) {
    return [
        oculto(`cadera_${lado}`, [sx, -232]), oculto(`rodilla_${lado}`, [sx * 1.05, -125]), oculto(`tobillo_${lado}`, [sx * 1.1, -22]),
        {nombre: `pierna_${lado}`, capa: 2, cinta: {puntos: [`cadera_${lado}`, `rodilla_${lado}`, `tobillo_${lado}`], grosor: [44, 36, 30]}, color: S.pantalon},
        P(`zapato_${lado}`, [[sx * 1.1 - 18, -30], [sx * 1.1 + 18, -30], [sx * 1.1 + 22 + 6 * Math.sign(sx), -6], [sx * 1.1 + 18 + 8 * Math.sign(sx), 0], [sx * 1.1 - 20, 0], [sx * 1.1 - 22, -12]],
            "#4a2c1c", {suave: true, capa: 3}),
    ];
}

function lia() {
    const bi = brazo("i", -60, brazoI), bd = brazo("d", 60, brazoD);
    const ojo = (lado, x) => ({nombre: `ojo_${lado}`, en: [x, -6], circulo: {r: 15, ry: 18, lados: 30}, suave: true, color: "#ffffff", borde: "#e6d6ca", pivote: [0, 0],
        parpadeo: {cada: 3100, duracion: 170, semilla: 5},
        expresiones: {sorpresa: {escala_x: 1.12, escala_y: 1.18}, feliz: {escala_y: 0.72, y: 2}},
        partes: [{nombre: `pupila_${lado}`, circulo: {r: 8.5, lados: 20}, color: "#2a1a12", degradado: rad2(9, [[0, "#5a3a26"], [0.6, "#2a1a12"], [1, "#160d08"]]), partes: [
            C(`brillo_${lado}`, 2.8, -3.2, 2.6, "#ffffff", 10)]}]});
    const ceja = (lado, x) => {
        const s = lado === "i" ? 1 : -1;
        const pts = [[-15, 4], [-9, -2], [0, -5], [9, -4], [15, 0], [14, 4], [2, 1], [-10, 6]];
        return {nombre: `ceja_${lado}`, en: [x, -33], poligono: s > 0 ? pts : espejo(pts), suave: true, color: "#22130b", pivote: [0, 0],
            expresiones: {sorpresa: {y: -8, escala_x: 1.05}, feliz: {y: -3, rotacion: 8 * s}}};
    };
    return {nombre: "lia", en: [360, PISO], ancla: [0, 0], capa: 20,
        // (claves y: donde estan los pies, en el dibujo)
        claves: {y: [[0, PISO], [T.salto, PISO], [T.salto + 220, PISO - 42, "salir"], [T.salto + 440, PISO, "entrar"], [T.salto + 640, PISO - 16, "salir"], [T.salto + 820, PISO, "entrar"]],
            // se echa atras al sorprenderse y se balancea de alegria: la bufanda (inercia) rebota con eso
            x: [[0, 360], [T.sorpresa, 360], [T.sorpresa + 260, 376, "salir"], [T.sorpresa + 900, 368, "suave"]],
            rotacion: [[0, 0], [T.sorpresa, 0], [T.sorpresa + 260, 3, "salir"], [T.sorpresa + 900, 0, "suave"], [T.alegria + 200, 0],
                [T.alegria + 600, -5, "suave"], [T.alegria + 1100, 5, "suave"], [T.alegria + 1600, -4, "suave"], [T.alegria + 2100, 3, "suave"], [T.adios + 300, 0, "suave"]]},
        partes: [
            ...pierna("i", -27), ...pierna("d", 27),
            // abrigo: respira sin claves (oscilar sobre el borde de abajo)
            {nombre: "abrigo", capa: 10, poligono: [[-46, -470], [46, -470], [68, -452], [74, -410], [64, -330], [62, -290], [72, -214], [0, -208], [-72, -214], [-62, -290], [-64, -330], [-74, -410], [-68, -452]],
                suave: true, pivote: [0, -214], oscilar: {prop: "escala_y", amp: 0.014, periodo: 3400},
                degradado: lin([-74, 0], [74, 0], [[0, S.abrigoOsc], [0.55, S.abrigo], [1, "#3f97a0"]]),
                partes: [
                    P("botones", [[-3, -400], [3, -400], [3, -396], [-3, -396]], "#173f44"),
                    C("boton1", 0, -380, 5, "#173f44", 12), C("boton2", 0, -330, 5, "#173f44", 12), C("boton3", 0, -280, 5, "#173f44", 12),
                ]},
            // brazos: la manga (cinta) y, encima, la cadena hombro > codo > mano (la mano tapa el puño)
            bi.manga, bd.manga, bi.joint, bd.joint,
            R("cuello", -15, -496, 15, -452, S.pielOsc, {capa: 11}),
            // bufanda: las puntas nacen DEBAJO de la vuelta (regla 67) y rebotan con inercia
            {nombre: "bufanda_punta", en: [20, -456], capa: 18, pivote: [0, 0], inercia: {rigidez: 1.7, amortiguacion: 0.2, limite: 45, punta: [0, 50]},
                poligono: [[-12, -4], [12, -4], [13, 30], [12, 58], [-10, 60], [-11, 30]], suave: true, color: S.bufanda, partes: [
                    R("raya1", -12, 18, 13, 26, S.raya, {opacidad: 0.9}),
                    // (la segunda punta nace 10 px DENTRO de la primera y se dobla poco: la union no se abre, regla 67)
                    {nombre: "bufanda_punta2", en: [1, 50], pivote: [0, 0], inercia: {rigidez: 2.6, amortiguacion: 0.3, limite: 18, punta: [0, 24]},
                        poligono: [[-11, -6], [-6, -10], [6, -10], [11, -6], [12, 22], [8, 32], [4, 26], [0, 34], [-4, 26], [-8, 32], [-12, 22]], color: S.bufandaOsc}]},
            {nombre: "bufanda", capa: 27, poligono: [[-48, -478], [-20, -488], [20, -488], [48, -478], [50, -458], [30, -446], [0, -442], [-30, -446], [-50, -458]], suave: true,
                degradado: lin([0, -490], [0, -442], [[0, "#f07a58"], [1, S.bufandaOsc]]), partes: [
                    R("raya2", -46, -470, 46, -464, S.raya, {opacidad: 0.85})]},
            // cabeza: se mueve apenas sola (ruido), sobre el cuello
            {nombre: "cabeza", en: [0, -550], capa: 28, pivote: [0, 62], ruido: {prop: "rotacion", amp: 1.8, frecuencia: 0.35, semilla: 11},
                claves: {rotacion: [[0, 0], [T.alegria, 0], [T.alegria + 400, 5, "suave"], [T.adios, 5], [T.adios + 500, -4, "suave"]]},
                partes: [
                    {nombre: "pelo_atras", capa: 0, poligono: [[-78, -10], [-74, -52], [-48, -80], [0, -90], [48, -80], [74, -52], [78, -10], [74, 40], [56, 52], [-56, 52], [-74, 40]], suave: true, color: S.pelo},
                    C("oreja_i", -68, 6, 13, S.pielOsc, 16, {capa: 1}), C("oreja_d", 68, 6, 13, S.pielOsc, 16, {capa: 1}),
                    C("cara", 0, 0, 68, S.piel, 40, {capa: 2, degradado: rad2(70, [[0, "#f7d2b2"], [0.72, S.piel], [1, S.pielOsc]])}),
                    {nombre: "flequillo", capa: 3, poligono: [[-70, -18], [-64, -50], [-36, -72], [0, -78], [36, -72], [64, -50], [70, -18], [52, -34], [28, -44], [4, -40], [-14, -48], [-40, -40], [-58, -30]], suave: true,
                        degradado: lin([0, -80], [0, -20], [[0, "#5a3826"], [1, S.pelo]])},
                    C("mejilla_i", -42, 22, 13, "#ef8a7a", 20, {capa: 4, opacidad: 0.28, expresiones: {feliz: {opacidad: 2.2}}}),
                    C("mejilla_d", 42, 22, 13, "#ef8a7a", 20, {capa: 4, opacidad: 0.28, expresiones: {feliz: {opacidad: 2.2}}}),
                    {...ojo("i", -26), capa: 5}, {...ojo("d", 26), capa: 5},
                    {...ceja("i", -26), capa: 6}, {...ceja("d", 26), capa: 6},
                    P("nariz", [[-4, 14], [0, 6], [4, 14], [0, 17]], S.pielOsc, {capa: 5, suave: true}),
                    {nombre: "boca", en: [0, 34], capa: 6, suave: true, poligono: boca(15, 1, 3, 3), color: "#7a2832", borde: "#5a1c24",
                        formas: {o: {poligono: boca(9, 10, 12, 0)}, sonrisa: {poligono: boca(25, 1, 17, 7)}},
                        expresiones: {sorpresa: "o", feliz: "sonrisa"}},
                ]},
        ],
        expresion: [[0, null], [T.sorpresa, "sorpresa", 220], [T.alegria, "feliz", 450]],
        mirar_a: [[0, null], [T.mira, "mariposa"]], mirar_ojos: {pupila_i: 5.5, pupila_d: 5.5}, mirar_mezcla: 350,
    };
}

// ------------------------------------------------------------------ mariposa: aletea con oscilar, vuela con claves + ruido
function mariposa() {
    const ruta = [[1000, -60, 560], [2800, 470, 440], [3700, 520, 468], [4600, 604, 600], [5500, 232, 430], [6500, 150, 540], [7500, 300, 372], [9400, 820, 110]];
    const ala = (lado) => {
        const s = lado === "i" ? -1 : 1;
        const arriba = [[0, -2], [8, -14], [20, -22], [30, -18], [30, -6], [20, 2], [6, 2]].map(([x, y]) => [x * s, y]);
        const abajo = [[0, 2], [12, 4], [22, 12], [18, 24], [8, 22], [2, 12]].map(([x, y]) => [x * s, y]);
        return {nombre: `ala_${lado}`, pivote: [0, 0], escala: [0.6, 1], oscilar: {prop: "escala_x", amp: 0.42, periodo: 230}, partes: [
            {nombre: `ala_${lado}_a`, poligono: arriba, suave: true, color: "#f39a2e", borde: "#3a2010", degradado: lin([0, 0], [30 * s, 0], [[0, "#f7c25a"], [1, "#e0701c"]])},
            {nombre: `ala_${lado}_b`, poligono: abajo, suave: true, color: "#e0701c", borde: "#3a2010"},
            C(`ala_${lado}_punto`, 22 * s, -12, 3, "#fff2d8", 10)]};
    };
    return {nombre: "mariposa", en: [ruta[0][1], ruta[0][2]], ancla: [0, 0], capa: 40,
        claves: {x: ruta.map(([t, x], i) => (i ? [t, x, "suave"] : [t, x])), y: ruta.map(([t, , y], i) => (i ? [t, y, "suave"] : [t, y]))},
        ruido: [{prop: "y", amp: 14, frecuencia: 1.6, semilla: 3}, {prop: "x", amp: 7, frecuencia: 1.1, semilla: 8}, {prop: "rotacion", amp: 12, frecuencia: 0.9, semilla: 4}],
        pivote: [0, 0],
        partes: [ala("i"), ala("d"), E("cuerpo_m", 0, 2, 3, 13, "#2a1a12"), P("antenas", [[-1, -10], [-7, -22], [-6, -23], [0, -12], [6, -23], [7, -22], [1, -10]], "#2a1a12")]};
}

// ------------------------------------------------------------------ jardin de mañana (fondo desenfocado por capa)
function fondo() {
    const arbol = (n, x, y, r, c1, c2) => ({nombre: n, en: [x, y], poligono: [[-r, 10], [-r * 0.9, -r * 0.5], [-r * 0.4, -r * 0.95], [r * 0.2, -r], [r * 0.8, -r * 0.6], [r, 0], [r * 0.7, r * 0.3], [-r * 0.6, r * 0.3]].map(([a, b]) => [r1(a), r1(b)]),
        suave: true, degradado: rad2(r, [[0, c1], [1, c2]])});
    return {nombre: "fondo_lejano", en: [0, 0], capa: 2, desenfoque: 6, partes: [
        arbol("arbol1", 90, 760, 140, "#8fbf7a", "#4f8a5a"), arbol("arbol2", 330, 720, 170, "#9ccb84", "#5a9662"), arbol("arbol3", 640, 770, 150, "#8abb76", "#4a8456"),
        R("seto", -60, 780, 780, 900, "#5f9a64", {degradado: lin([0, 780], [0, 900], [[0, "#78b070"], [1, "#4b7f52"]])}),
        ...[[120, 820, "#ffd9e6"], [210, 845, "#fff4c8"], [520, 830, "#ffd9e6"], [610, 850, "#ffffff"], [430, 860, "#fff4c8"]].map(([x, y, c], i) => C(`flor_lejos${i}`, x, y, 10, c, 14, {opacidad: 0.8})),
    ]};
}

const flor = (n, x, y, c, k = 1) => ({nombre: n, en: [x, y], capa: 30, oscilar: {prop: "rotacion", amp: 3, periodo: 2600 + 300 * k, fase: 0.13 * k}, pivote: [0, 60],
    partes: [R(n + "_tallo", -2, 0, 2, 60, "#3f7a44"), ...[0, 72, 144, 216, 288].map((a, i) => C(`${n}_p${i}`, r1(Math.cos(a * Math.PI / 180) * 9), r1(Math.sin(a * Math.PI / 180) * 9), 8, c, 14)),
        C(n + "_c", 0, 0, 6, "#f4b23a", 12)]});

const rotulos = [
    [200, 2700, "sin claves: respira y parpadea sola (oscilar, parpadeo)"],
    [2900, 5000, "la mirada sigue a la mariposa · expresión: sorpresa"],
    [5200, 7300, "expresión: alegría · brazos y piernas de cinta: el codo dobla sin cortes"],
    [7400, 9800, "la bufanda rebota (resorte) · la mariposa aletea con oscilar"],
];

const escena = {
    tipo: "escena", nombre: "Fase C — Lia y la mariposa (expresiones, mirada, cinta y movimiento procedural)", duracion: DUR,
    sonido: "no_lleva", desenfoque: "capa",
    camara: {centro: [360, 640], tamano: [720, 1280]},
    objetos: [
        R("cielo", -60, -60, 780, 900, "#bfe0f0", {degradado: lin([0, -60], [0, 900], [[0, "#7fbde0"], [0.6, "#cfe8f2"], [1, "#fff1d6"]]), capa: 0}),
        {...resplandor("sol", 600, 160, 260, "255,236,190", 0.55), capa: 1},
        fondo(),
        R("pasto", -60, 880, 780, 1400, "#6aa564", {degradado: lin([0, 880], [0, 1300], [[0, "#86bf72"], [1, "#3f7a46"]]), capa: 4}),
        {nombre: "sombra_lia", en: [360, PISO + 2], elipse: [92, 14], color: "rgba(20,40,20,0.28)", capa: 5, desenfoque: 3},
        lia(),
        flor("flor1", 110, 1110, "#ff9ab8", 1), flor("flor2", 600, 1130, "#fff6dc", 2), flor("flor3", 670, 1090, "#ffd36e", 3), flor("flor4", 60, 1150, "#ffffff", 4),
        mariposa(),
        {...vineta("vineta", 0.3), capa: 50},
    ],
    dialogos: rotulos.map(([desde, hasta, texto]) => ({texto, desde, hasta, estilo: "narrador", posicion: "arriba", velocidad: 90})),
};
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
process.stdout.write("escena.json\n");
