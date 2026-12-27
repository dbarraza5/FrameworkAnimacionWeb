// Fase E1 de planeacion_mejoras_animacion.md: escena de prueba de efectos (vector con luz, 9:16).
// Noche de tormenta en el patio del circo: una elefanta amarrada a una estaca chica (el motivo de "La estaca").
// Con efectos: lluvia en tres capas con salpicaduras (clima), relampagos (relampago), farol que titila
// (ruido de opacidad), cambio de foco de la estaca a la elefanta (camara.foco + distancia) y color frio
// (estilo.color). Sin efectos: la misma escena sin nada de eso, para comparar.
//   node herramientas/ejemplos/mejoras_v2/fase_e/generar.mjs   -> escena.json + escena_sin.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {R, C, P, lin, rad2} from "../../vuelo143/mundo.mjs";
import {resplandor, vineta} from "../../comun/luz.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PISO = 1000, DUR = 10000;
const T = {rayo1: 2500, foco0: 4600, foco1: 6600, rayo2: 8200};
const G1 = "#7d8496", G2 = "#5b6172", G3 = "#454a58";      // grises de la elefanta (de noche)
const punto = (n, en) => ({nombre: n, en, circulo: {r: 0.5, lados: 6}, color: "rgba(0,0,0,0)", borde: "rgba(0,0,0,0)"});   // articulacion

// ------------------------------------------------------------------ la elefanta (de perfil, mira a la izquierda; origen en las patas)
function elefanta(con) {
    // patas gruesas y cortas (un tercio del alto del cuerpo de ancho), con uñas claras
    const pata = (n, x, color, capa) => ({nombre: n, en: [x, 0], capa, poligono: [[-32, -190], [32, -190], [33, -60], [36, -18], [34, 0], [-34, 0], [-36, -18], [-33, -60]], suave: true,
        degradado: lin([-36, 0], [36, 0], [[0, color], [1, G3]]),
        partes: [-18, 0, 18].map((u, i) => ({nombre: `${n}_una${i}`, en: [u, -3], circulo: {r: 7, ry: 4, lados: 12}, color: "#b9b4a8", opacidad: 0.85}))});
    return {nombre: "tula", en: [400, PISO], ancla: [0, 0], capa: 20, distancia: 0,
        partes: [
            pata("pata_lejos_d", -62, G2, 1), pata("pata_lejos_t", 118, G2, 1),
            {nombre: "cola", en: [168, -268], capa: 2, pivote: [0, 0], poligono: [[0, -4], [8, 0], [14, 60], [10, 78], [2, 76], [-2, 58]], suave: true, color: G2,
                ...(con ? {oscilar: {prop: "rotacion", amp: 6, periodo: 2300}} : {})},
            {nombre: "cuerpo", en: [20, -232], capa: 3, circulo: {r: 168, ry: 118, lados: 40}, degradado: rad2(170, [[0, "#949bad"], [0.7, G1], [1, G2]])},
            pata("pata_d", -92, G1, 2),
            (() => { const p = pata("pata_t", 92, G1, 2); return {...p, partes: [...p.partes, punto("tobillo_tula", [4, -24])]}; })(),
            {nombre: "cabeza", en: [-152, -290], capa: 6, pivote: [40, 20],
                claves: {rotacion: [[0, 0], [T.rayo1, 0], [T.rayo1 + 180, -6, "salir"], [T.rayo1 + 900, 0, "suave"], [T.rayo2, 0], [T.rayo2 + 180, -6, "salir"], [T.rayo2 + 900, 0, "suave"]]},
                partes: [
                    {nombre: "craneo", circulo: {r: 82, lados: 36}, degradado: rad2(84, [[0, "#9aa1b2"], [0.75, G1], [1, G2]])},
                    // trompa: cinta entre tres articulaciones que se mecen (nace dentro de la cabeza, regla 67)
                    {nombre: "trompa_a", en: [-52, 34], capa: 1, pivote: [0, 0], circulo: {r: 0.5, lados: 6}, color: "rgba(0,0,0,0)", borde: "rgba(0,0,0,0)",
                        ...(con ? {oscilar: {prop: "rotacion", amp: 7, periodo: 3100}} : {rotacion: 0}),
                        partes: [{...punto("trompa_b", [-18, 100]), pivote: [0, 0], ...(con ? {oscilar: {prop: "rotacion", amp: 12, periodo: 3100, fase: 0.2}} : {}),
                            partes: [punto("trompa_c", [16, 86])]}]},
                    {nombre: "trompa", capa: 2, cinta: {puntos: ["trompa_a", "trompa_b", "trompa_c"], grosor: [58, 40, 28]}, color: G1, degradado: lin([-90, 0], [-20, 0], [[0, G2], [1, G1]])},
                    {nombre: "oreja", en: [26, -16], capa: 3, pivote: [-10, -50], poligono: [[-10, -62], [36, -56], [74, -14], [76, 40], [52, 84], [10, 92], [-14, 50], [-20, -10]], suave: true,
                        degradado: rad2(80, [[0, "#a3a9b8"], [1, G2]]), ...(con ? {oscilar: {prop: "rotacion", amp: 4, periodo: 2700}} : {})},
                    {nombre: "ojo_tula", en: [-38, -18], capa: 4, circulo: {r: 7, lados: 16}, color: "#1b1d24", pivote: [0, 0],
                        ...(con ? {parpadeo: {cada: 3800, duracion: 180, semilla: 2}} : {}), partes: [C("brillo_tula", 2, -2.5, 2.2, "#e8eefc", 10)]},
                    P("ceja_tula", [[-50, -32], [-36, -36], [-24, -32], [-26, -29], [-38, -32], [-49, -29]], G3, {capa: 4, suave: true}),
                ]},
        ]};
}

// ------------------------------------------------------------------ la estaca y la cuerda (en primer plano)
function estaca() {
    return {nombre: "estaca", en: [600, 1050], ancla: [0, 0], capa: 30, distancia: -1, partes: [
        {nombre: "palo", poligono: [[-13, -96], [13, -96], [15, -10], [0, 8], [-15, -10]], degradado: lin([-15, 0], [15, 0], [[0, "#3a2a1c"], [0.5, "#6a4e34"], [1, "#2e2116"]])},
        P("tapa", [[-15, -100], [15, -100], [13, -90], [-13, -90]], "#7a5c40"),
        punto("nudo", [0, -78]),
        punto("cuerda_medio", [-50, -54]),
        {nombre: "cuerda", capa: 2, cinta: {puntos: ["tobillo_tula", "cuerda_medio", "nudo"], grosor: [5, 4.5, 5]}, color: "#b8a27c"},
        C("lazo", 0, -78, 9, "#a8926c", 16, {capa: 3}),
    ]};
}

// ------------------------------------------------------------------ fondo: cielo, carpa, cerca y farol
function fondo(con) {
    return [
        R("cielo", -60, -60, 780, 1100, "#121a34", {capa: 0, degradado: lin([0, -60], [0, 1000], [[0, "#0a1024"], [0.6, "#1c2644"], [1, "#2e3654"]])}),
        // el cielo se aclara un instante con cada relampago (detras de la carpa: la recorta)
        ...(con ? [R("cielo_rayo", -60, -60, 780, 1000, "#b8c4ff", {capa: 1, opacidad: 0.0001, mezcla: "suma",
            degradado: lin([0, -60], [0, 900], [[0, "#cfd8ff"], [1, "#5a6490"]]), relampago: [[T.rayo1, 0.55], [T.rayo2, 0.65], [T.rayo2 + 260, 0.4]]})] : []),
        {nombre: "carpa", en: [360, 900], capa: 2, distancia: 2.6, partes: [
            {nombre: "carpa_tela", poligono: [[-330, 0], [-250, -150], [-120, -300], [0, -360], [120, -300], [250, -150], [330, 0]], suave: true, degradado: lin([0, -360], [0, 0], [[0, "#3a2c44"], [1, "#22202c"]])},
            ...[-200, -80, 40, 160].map((x, i) => P(`franja${i}`, [[x, 0], [x + 50, 0], [x * 0.15 + 22, -330], [x * 0.15 + 10, -335]], "#4a3040", {opacidad: 0.7})),
            R("mastil", -4, -420, 4, -350, "#2a2430"), P("bandera", [[4, -420], [40, -410], [4, -398]], "#6a3a40"),
        ]},
        {nombre: "cerca", en: [0, 960], capa: 3, distancia: 1.4, partes: [
            R("cerca_barra", -60, -40, 780, -32, "#3a3236"),
            ...Array.from({length: 9}, (_, i) => R(`cerca_poste${i}`, -40 + i * 95, -70, -30 + i * 95, 30, "#332c30")),
        ]},
        R("barro", -60, 960, 780, 1400, "#2b2a30", {capa: 4, degradado: lin([0, 960], [0, 1300], [[0, "#3a3840"], [1, "#1a1a20"]])}),
        // charcos que reflejan
        {nombre: "charco", en: [250, 1110], capa: 5, circulo: {r: 120, ry: 16, lados: 30}, color: "#3c4460", opacidad: 0.7},
        // farol
        {nombre: "farol", en: [90, 1000], capa: 8, distancia: 0.6, partes: [
            R("farol_poste", -5, -380, 5, 0, "#1e1c22"),
            R("farol_caja", -16, -420, 16, -380, "#ffd890", {degradado: lin([0, -420], [0, -380], [[0, "#fff0c8"], [1, "#ffb860"]])}),
            P("farol_techo", [[-22, -420], [0, -440], [22, -420]], "#1e1c22"),
            {...resplandor("farol_brillo", 0, -400, 170, "255,200,120", 0.55), ...(con ? {ruido: [{prop: "opacidad", amp: 0.16, frecuencia: 6, semilla: 9}, {prop: "escala", amp: 0.05, frecuencia: 3, semilla: 4}], pivote: [0, -400]} : {})},
            {...resplandor("farol_piso", 0, 0, 120, "255,190,110", 0.25), escala: [1, 0.25], pivote: [0, 0], ...(con ? {ruido: {prop: "opacidad", amp: 0.08, frecuencia: 6, semilla: 9}} : {})},
        ]},
    ];
}

// ------------------------------------------------------------------ lluvia en tres capas
const lluvia = () => [
    {nombre: "lluvia_lejos", en: [0, 0], capa: 3, distancia: 2, color: "#9aa8d0", opacidad: 0.35,
        clima: {tipo: "lluvia", cantidad: 160, zona: [-60, -60, 780, 960], velocidad: 1100, largo: 22, grosor: 1.4, viento: 12, semilla: 11}},
    {nombre: "lluvia_medio", en: [0, 0], capa: 25, distancia: 0.2, color: "#c8d4f4", opacidad: 0.5,
        clima: {tipo: "lluvia", cantidad: 110, zona: [-60, -60, 780, PISO + 60], velocidad: 1500, largo: 36, grosor: 2, viento: 12, semilla: 23, piso: PISO + 40, salpicar: 26}},
    {nombre: "lluvia_cerca", en: [0, 0], capa: 45, distancia: -1.6, color: "#dfe6ff", opacidad: 0.35,
        clima: {tipo: "lluvia", cantidad: 34, zona: [-60, -60, 780, 1340], velocidad: 2100, largo: 70, grosor: 4, viento: 12, semilla: 37}},
];

const rotulos = [
    [200, 2400, "lluvia en tres capas (lejos, medio y cerca) con salpicaduras"],
    [2500, 4500, "relámpago: destello doble · el farol titila"],
    [4600, 7400, "cambio de foco: de la estaca a la elefanta"],
    [7500, 9800, "color frío de tormenta en toda la escena"],
];

function escena(con) {
    return {
        tipo: "escena", duracion: DUR, sonido: "no_lleva", desenfoque: "capa",
        nombre: con ? "Fase E1 — Tormenta en el circo (lluvia, relámpago, foco y color)" : "Fase E1 — Tormenta en el circo (sin efectos, para comparar)",
        camara: {centro: [360, 640], tamano: [720, 1280],
            ...(con ? {foco: {plano: [[0, -1], [T.foco0, -1], [T.foco1, 0, "suave"]], fuerza: 4.5, max: 10}} : {})},
        ...(con ? {estilo: {color: {temperatura: -0.35, saturacion: 0.85}, contraste: 1.06, brillo: -0.02}} : {}),
        objetos: [
            ...fondo(con),
            elefanta(con),
            estaca(),
            ...(con ? lluvia() : []),
            ...(con ? [R("rayo_luz", -60, -60, 780, 1340, "#ffffff", {capa: 60, opacidad: 0.0001, mezcla: "suma", relampago: [[T.rayo1, 0.14], [T.rayo2, 0.16], [T.rayo2 + 260, 0.1]]})] : []),
            {...vineta("vineta", 0.45), capa: 70},
        ],
        dialogos: con ? rotulos.map(([desde, hasta, texto]) => ({texto, desde, hasta, estilo: "narrador", posicion: "arriba", velocidad: 90})) : [],
    };
}
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena(true), null, 1));
fs.writeFileSync(path.join(DIR, "escena_sin.json"), JSON.stringify(escena(false), null, 1));
process.stdout.write("escena.json + escena_sin.json\n");
