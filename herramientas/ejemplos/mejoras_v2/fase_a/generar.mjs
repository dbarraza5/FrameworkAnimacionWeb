// Fase A de planeacion_mejoras_animacion.md: escena de prueba de las articulaciones.
// Dos personas (vector con luz, 9:16). Ana le pasa un regalo a Beto mano a mano, con los codos
// doblados (ik + ik.suave); el regalo cambia de mano con `agarre`; Beto lo esconde detras de la
// espalda (`claves.capa` del regalo y de sus brazos) y lo deja en la mesa (agarre null + mezcla).
// Ningun punto del regalo se calcula a mano: va donde esta la mano.
//   node herramientas/ejemplos/mejoras_v2/fase_a/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {R, C, P, G, lin, rad2} from "../../vuelo143/mundo.mjs";
import {resplandor, vineta, sombraPiso} from "../../comun/luz.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PISO = 1010, DUR = 12000;
const r1 = (v) => Math.round(v * 10) / 10;

// ------------------------------------------------------------------ guion (ms) y recorrido del regalo (su centro)
const T = {extiende: 700, llega: 2300, beto: 1900, toma: 3000, anaBaja: 3200, alPecho: 4400, afuera: 5300,
    detras: 6700, quieto: 7500, vuelve: 8700, mesa: 9900, suelta: 10000, retira: 10900};
const C0 = [300, 770], C1 = [360, 752], C2 = [418, 762], C4 = [372, 805], C3 = [588, 858], MESA = [360, 818];
// claves [t, valor] de una lista de puntos [t, [x, y]] (interpolacion suave)
const ruta = [[0, C0], [T.extiende, C0], [T.llega, C1], [T.toma, C1], [T.alPecho, C2], [T.afuera, C4], [T.detras, C3], [T.quieto, C3],
    [T.vuelve, C4], [T.mesa, MESA]];
const pista = (lista, eje, desfase = 0) => lista.map(([t, p], i) => (i ? [t, r1(p[eje] + desfase), "suave"] : [t, r1(p[eje] + desfase)]));
const tramo = (t0, t1) => ruta.filter(([t]) => t >= t0 && t <= t1);

// ------------------------------------------------------------------ una persona (de frente, gira la cara hacia f)
const piel = {ana: ["#f1c4a0", "#c98d6a"], beto: ["#c98e62", "#8f5e3c"]};
function persona(n, x, f, ropa, ropaOsc, pelo) {
    const [pc, po] = piel[n];
    const brazo = (lado, sx, capa) => ({nombre: `${n}_brazo_${lado}`, capa, pivote: [sx, -345],
        poligono: [[sx - 14, -356], [sx + 14, -356], [sx + 12, -248], [sx - 11, -248]], degradado: lin([sx - 14, 0], [sx + 14, 0], [[0, ropaOsc], [1, ropa]]),
        ik: {hasta: `${n}_antebrazo_${lado}`, punta: [sx, -142], objetivo: `${n}_obj_${lado}`, doblez: lado === "a" ? -f : 1, suave: 0.9},
        claves: {ik_peso: pesoDe(n)},
        partes: [{nombre: `${n}_antebrazo_${lado}`, pivote: [sx, -252],
            poligono: [[sx - 11, -258], [sx + 11, -258], [sx + 9, -150], [sx - 9, -150]], degradado: lin([sx - 11, 0], [sx + 11, 0], [[0, ropaOsc], [1, ropa]]),
            partes: [
                {nombre: `${n}_codo_${lado}`, en: [sx, -252], circulo: {r: 12, lados: 16}, color: ropa},
                {nombre: `${n}_mano_${lado}`, en: [sx, -142], circulo: {r: 15, lados: 18}, degradado: rad2(15, [[0, pc], [1, po]])},
            ]}]});
    return G(n, [x, PISO], [
        // piernas y zapatos
        P(`${n}_pierna_i`, [[-32, -215], [-4, -215], [-6, -14], [-30, -14]], "#2e3448"),
        P(`${n}_pierna_d`, [[4, -215], [32, -215], [30, -14], [6, -14]], "#384058"),
        P(`${n}_zap_i`, [[-34, -16], [-4, -16], [-2 + 10 * f, 0], [-36, 0]], "#3a2618"),
        P(`${n}_zap_d`, [[4, -16], [34, -16], [36 + 10 * f, 0], [4, 0]], "#3a2618"),
        // brazo del lado hacia donde mira: detras del torso
        brazo("a", 36 * f, 2),
        // torso
        P(`${n}_torso`, [[-44, -358], [44, -358], [38, -205], [-38, -205]], ropa, {degradado: lin([-44 * f, 0], [44 * f, 0], [[0, ropaOsc], [0.65, ropa], [1, ropa]]), capa: 3}),
        P(`${n}_cuello`, [[-10, -372], [10, -372], [10, -354], [-10, -354]], po, {capa: 4}),
        // cabeza
        G(`${n}_cabeza`, [8 * f, -410], [
            C(`${n}_cara`, 0, 0, 44, pc, 32, {degradado: rad2(46, [[0, pc], [0.75, pc], [1, po]])}),
            P(`${n}_pelo`, n === "ana"
                ? [[-48, 8], [-50, -22], [-36, -46], [-8, -56], [22, -52], [44, -34], [48, -6], [40, -14], [20, -32], [-6, -34], [-30, -26], [-40, -6], [-44, 30]]
                : [[-44, -10], [-40, -36], [-16, -52], [14, -52], [38, -38], [46, -14], [34, -22], [10, -36], [-14, -34], [-34, -22]], pelo),
            C(`${n}_ojo1`, 8 * f, -6, 5, "#20160f", 12), C(`${n}_ojo2`, 26 * f, -6, 5, "#20160f", 12),
            C(`${n}_brillo1`, 8 * f + 1.6, -7.6, 1.6, "#ffffff", 8), C(`${n}_brillo2`, 26 * f + 1.6, -7.6, 1.6, "#ffffff", 8),
            P(`${n}_boca`, [[10 * f, 16], [26 * f, 16], [18 * f, 23]], "#a2483c"),
            C(`${n}_mejilla`, 30 * f, 8, 7, "rgba(230,110,100,0.35)", 12),
        ], {capa: 5}),
        // brazo del otro lado: cruza por delante del torso
        brazo("b", -36 * f, 6),
    ], {ancla: [0, 0], capa: n === "ana" ? 10 : 11});
}
// peso de la IK: Ana sostiene desde el principio y suelta al dar el regalo; Beto al reves
function pesoDe(n) {
    return n === "ana" ? [[0, 1], [T.anaBaja, 1], [T.anaBaja + 700, 0, "suave"]]
        : [[0, 0], [T.beto, 0], [T.beto + 500, 1, "suave"], [T.suelta + 300, 1], [T.retira + 500, 0, "suave"]];
}
// capas de los brazos de Beto: detras del torso mientras el regalo esta detras de la espalda
const ESCONDE = 5600, SACA = 8700;
const capasBeto = (g) => {
    for (const p of g.partes) {
        if (p.nombre === "beto_brazo_a") p.claves.capa = [[0, 2], [ESCONDE, 1], [SACA, 2]];
        if (p.nombre === "beto_brazo_b") p.claves.capa = [[0, 6], [ESCONDE, 1.5], [SACA, 6]];
    }
    return g;
};

// objetivos de las manos: puntos vacios con claves (donde tiene que llegar cada mano)
const objetivo = (n, claves) => ({nombre: n, en: [0, 0], circulo: {r: 1}, color: "rgba(0,0,0,0)", opacidad: 0, capa: 1, claves});
// mano en reposo (colgando): hombro + largo del brazo
const reposo = (x, f, lado) => [x + (lado === "a" ? 36 : -36) * f + 4 * f, PISO - 140];
const AX = 228, BX = 494;
// Ana: manos a los costados del regalo (abajo) mientras lo sostiene; despues bajan
const offAna = {a: [48, 16], b: [-48, 16]}, offBeto = {a: [-42, -26], b: [42, -26]};
function clavesAna(lado) {
    const [dx, dy] = offAna[lado], rep = reposo(AX, 1, lado);
    const dur = tramo(0, T.toma);
    const x = [...pista(dur, 0, dx), [T.anaBaja, r1(C1[0] + dx)], [T.anaBaja + 700, rep[0], "suave"]];
    const y = [...pista(dur, 1, dy), [T.anaBaja, r1(C1[1] + dy)], [T.anaBaja + 700, rep[1], "suave"]];
    return {x, y};
}
function clavesBeto(lado) {
    const [dx, dy] = offBeto[lado], rep = reposo(BX, -1, lado);
    const lleva = tramo(T.toma, T.mesa);
    const x = [[0, rep[0]], [T.beto, rep[0]], [T.toma - 150, r1(C1[0] + dx), "suave"], ...pista(lleva, 0, dx).map((k, i) => (i ? k : [k[0], k[1]])),
        [T.suelta + 300, r1(MESA[0] + dx)], [T.retira, rep[0], "suave"]];
    const y = [[0, rep[1]], [T.beto, rep[1]], [T.toma - 150, r1(C1[1] + dy), "suave"], ...pista(lleva, 1, dy).map((k, i) => (i ? k : [k[0], k[1]])),
        [T.suelta + 300, r1(MESA[1] + dy)], [T.retira, rep[1], "suave"]];
    return {x, y};
}

// ------------------------------------------------------------------ el regalo
function regalo() {
    return {nombre: "regalo", en: MESA, ancla: [0, 0], capa: 20,
        // va en la mano izquierda de Ana (su desfase en ejes del dibujo), pasa a la de Beto y queda en la mesa
        agarre: [[0, "ana_mano_a", [-offAna.a[0], -offAna.a[1]]], [T.toma, "beto_mano_a", [-offBeto.a[0], -offBeto.a[1]]], [T.suelta, null]],
        agarre_mezcla: 220,
        // detras de Beto (capa 11) mientras lo esconde
        claves: {capa: [[0, 20], [ESCONDE, 9], [SACA, 20]]},
        partes: [
            R("regalo_caja", -46, -40, 46, 40, "#c8323a", {degradado: lin([-46, -40], [46, 40], [[0, "#e4505a"], [1, "#9c1e2a"]])}),
            R("regalo_cinta_v", -8, -40, 8, 40, "#f2c95a"),
            R("regalo_cinta_h", -46, -7, 46, 7, "#e8b84a"),
            P("regalo_lazo_i", [[0, -40], [-26, -62], [-30, -44]], "#f6d470"),
            P("regalo_lazo_d", [[0, -40], [26, -62], [30, -44]], "#f6d470"),
            C("regalo_nudo", 0, -41, 7, "#d9a83a", 14),
        ]};
}

// ------------------------------------------------------------------ cuarto (vector con luz)
function cuarto() {
    return [
        R("pared", -60, -60, 780, PISO, "#e9c9a0", {degradado: lin([0, 0], [0, PISO], [[0, "#f4dcb6"], [1, "#d8b088"]]), capa: 0}),
        R("ventana", 470, 180, 680, 520, "#bfe0f2", {degradado: lin([0, 180], [0, 520], [[0, "#dff1fb"], [1, "#a9cfe6"]]), capa: 0}),
        R("ventana_marco_v", 571, 180, 579, 520, "#f8efe2", {capa: 0}), R("ventana_marco_h", 470, 346, 680, 354, "#f8efe2", {capa: 0}),
        resplandor("luz_ventana", 575, 360, 380, "255,236,200", 0.45, {capa: 0}),
        R("zocalo", -60, PISO - 26, 780, PISO, "#b88a5e", {capa: 0}),
        R("piso", -60, PISO, 780, 1400, "#a87450", {degradado: lin([0, PISO], [0, 1300], [[0, "#b98458"], [1, "#7e5234"]]), capa: 0}),
        {...sombraPiso("sombra_ana", AX, PISO + 4, 170, {opacidad: 0.35}), capa: 1},
        {...sombraPiso("sombra_beto", BX, PISO + 4, 170, {opacidad: 0.35}), capa: 1},
        // la mesa (entre los dos)
        G("mesa", [MESA[0], 0], [
            R("mesa_tapa", -86, 858, 86, 872, "#8a5634", {degradado: lin([0, 858], [0, 872], [[0, "#b07448"], [1, "#7a4a2a"]])}),
            R("mesa_pata_i", -74, 872, -62, PISO, "#6e4226"), R("mesa_pata_d", 62, 872, 74, PISO, "#6e4226"),
        ], {capa: 8}),
    ];
}

// ------------------------------------------------------------------ rotulos (que mirar en cada momento)
const rotulos = [
    [300, 3000, "IK: los codos se doblan solos"],
    [3000, 4600, "agarre: el regalo pasa de una mano a otra"],
    [4800, 8900, "capa animable: lo esconde detrás de la espalda"],
    [9200, 11800, "agarre null: lo suelta en la mesa"],
];

const escena = {
    tipo: "escena", nombre: "Fase A — El regalo de mano en mano (IK, agarre y capas)", duracion: DUR, sonido: "no_lleva",
    camara: {centro: [360, 640], tamano: [720, 1280]},
    objetos: [
        ...cuarto(),
        objetivo("ana_obj_a", clavesAna("a")), objetivo("ana_obj_b", clavesAna("b")),
        objetivo("beto_obj_a", clavesBeto("a")), objetivo("beto_obj_b", clavesBeto("b")),
        persona("ana", AX, 1, "#3f7fb0", "#2a5a84", "#4a2c1a"),
        capasBeto(persona("beto", BX, -1, "#5c9a62", "#3c7044", "#1e1612")),
        regalo(),
        {...vineta("vineta", 0.35), capa: 50},
    ],
    dialogos: rotulos.map(([desde, hasta, texto]) => ({texto, desde, hasta, estilo: "narrador", posicion: "arriba", velocidad: 90})),
};
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
process.stdout.write(`escena.json: ${escena.objetos.length} objetos, ${DUR} ms\n`);
