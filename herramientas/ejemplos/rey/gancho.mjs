// "El traje nuevo del emperador", fase 2: el gancho (8 s, 9:16) en dos estilos, con los mismos personajes.
//   escena_g_3d.json    -> "G1. 3D simple"      (mundo 3D de cartones, como Alcatraz E5)
//   escena_g_papel.json -> "G2. Papel recortado" (capas de papel con sombra, como "27 horas")
// El desfile ya empezado: el emperador camina orgulloso en ropa interior larga, dos chambelanes sostienen en el aire
// una cola invisible, el pueblo aplaude detras de la soga. Al decir "no existia", la imagen se congela y la camara se acerca.
// Narrador (audio mas adelante): por ahora la narracion va como subtitulos.
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto} from "../enfield/base.mjs";
import {Df} from "../camara4/escuela.mjs";
import {montar} from "../cueva/montar.mjs";
import {emperador, chambelan, aldeano, casa, guirnalda, mezcla} from "./personajes.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
// fase 7: ajustado a la voz real (se congela cuando dice "no existía")
let DUR = 9000, FREEZE = 7100, EMP_OPC = {};
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 200, vertical: "abajo"};
const NARRA = [texto("Todo el reino aplaudía\nel traje nuevo del emperador.", 200, 3800, 0.8, 40, SUB),
    texto("Había un pequeño problema:\nel traje no existía.", 3900, DUR - 100, 0.8, 40, SUB)];
const sv = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const muestras = (t0, t1, f, paso = 50) => { const l = []; for (let t = t0; t <= t1; t += paso) l.push([t, r1(f(t))]); return l; };
// azar fijo
let semilla = 1837; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
// el cortejo avanza a velocidad pareja hasta el congelado
const avance = (x0, vel) => (t) => x0 + vel * Math.min(t, FREEZE) / 1000;
const cortejo = (x0, vel, y0, extra = {}) => {
    const X = avance(x0, vel), per = 1000;
    const con = (o, dx, opc = {}) => ({...o, ...opc, claves: {...o.claves, x: muestras(0, DUR, (t) => X(t) + dx)}});
    return [con(chambelan("cham2", {dur: DUR, hasta: FREEZE, per, fase: 300, y0}), -270, extra.ch2 || {}),
        con(chambelan("cham1", {dur: DUR, hasta: FREEZE, per, fase: 0, y0}), -150, extra.ch1 || {}),
        con(emperador("emperador", {dur: DUR, hasta: FREEZE, per, y0, ...EMP_OPC}), 0, extra.emp || {})];
};

// ================================================================ G1: 3D simple (140 u = 1 m; y negativa arriba)
const TRES_D = {cerca: 20, luz: {direccion: [0.3, 1, 0.4], intensidad: 0.62, ambiente: 0.62, cartones: true, color: "#fff4de"}};
const ESTILO3D = {pantalla: {barrido: 0, curvatura: 0, aberracion: 0, ruido: 0.02, vineta: 0.4, parpadeo: 0}};
const V3 = 75, X3 = -240;   // el emperador camina de x -240 a ~255 (0,53 m/s: paso de desfile)
function mundo3d() {
    const l = [];
    l.push({nombre: "cielo", en: [0, -1500], z: 4000, partes: [{nombre: "cie", rect: [-9000, -5000, 9000, 1500], color: "#9cc4e4", borde: T0,
        degradado: {tipo: "lineal", de: [0, -5000], a: [0, 1500], colores: [[0, "#5e9ad0"], [1, "#d8ecf4"]]}}]});
    // el palacio lejos, al fondo de la calle
    l.push({nombre: "palacio", en: [700, 0], z: 3200, partes: [
        {nombre: "pal_m", rect: [-500, -700, 500, 0], color: "#e8dcc4", borde: T0},
        ...[-420, 0, 420].map((x, i) => ({nombre: `pal_t${i}`, poligono: [[x - 90, -700], [x - 90, -1050], [x, -1250], [x + 90, -1050], [x + 90, -700]], color: i === 1 ? "#d8c8a8" : "#e0d0b4", borde: T0})),
        ...[-420, 0, 420].map((x, i) => ({nombre: `pal_c${i}`, poligono: [[x - 100, -1050], [x, -1300], [x + 100, -1050]], color: "#3a5a8a", borde: T0}))]});
    // suelo de adoquines: calle y vereda
    l.push({nombre: "calle", en: [0, 0], z: -300, solido: {tipo: "suelo", ancho: 4000, fondo: 1100, cuadros: 1, colores: ["#b8a890", "#b8a890"]}, color: "#b8a890"});
    l.push({nombre: "vereda", en: [0, -1], z: 800, solido: {tipo: "suelo", ancho: 4000, fondo: 600, cuadros: 1, colores: ["#a89880", "#a89880"]}, color: "#a89880"});
    // juntas de adoquines (franjas planas en el piso, a lo largo de la calle)
    for (let i = 0; i < 8; i++) l.push({nombre: `junta${i}`, en: [0, -0.5], z: 40 + i * 90, rot_x: 90, partes: [{nombre: `junta${i}_r`, rect: [-2000, -2, 2000, 2], color: "#9a8a72", borde: T0}]});
    // las casas: fachadas de frente, una al lado de la otra
    for (let i = 0; i < 12; i++) { const x = -1300 + i * 240, alto = 360 + (i * 53) % 80;
        l.push({nombre: `casa${i}`, en: [x, 0], z: 1000 + (i % 2) * 14, partes: casa(`casa${i}`, i, 236, alto)}); }
    // guirnaldas entre las casas, por encima del pueblo
    l.push({nombre: "guirnaldas", en: [0, 0], z: 960, partes: [...guirnalda("g1", -1300, -340, -400, 50), ...guirnalda("g2", -340, 620, -420, 60), ...guirnalda("g3", 620, 1580, -400, 50)]});
    // la soga con sus postes
    for (let i = 0; i < 16; i++) l.push({nombre: `poste${i}`, en: [-1200 + i * 170, 0], z: 520, partes: [{nombre: `poste${i}_p`, rect: [-4, -110, 4, 0], color: "#6a4a2a", borde: T0}, {nombre: `poste${i}_b`, en: [0, -112], circulo: {r: 7, lados: 10}, color: "#d8b04a", borde: T0}]});
    l.push({nombre: "soga", en: [0, 0], z: 518, partes: Array.from({length: 15}, (_, i) => ({nombre: `soga${i}`, poligono: [[-1200 + i * 170, -100], [-1115 + i * 170, -84], [-1030 + i * 170, -100], [-1030 + i * 170, -96], [-1115 + i * 170, -80], [-1200 + i * 170, -96]], color: "#c8402e", borde: T0}))});
    // el pueblo: dos filas detras de la soga (la de atras, mas alta y escalonada)
    let k = 0;
    for (const [z, x0, paso, n] of [[600, -1150, 62, 40], [680, -1120, 58, 42]]) for (let i = 0; i < n; i++) {
        const x = x0 + i * paso + (azar() - 0.5) * 20, alto = 1.5 + azar() * 0.35;
        l.push({...aldeano(`p${k}`, k, {dur: DUR, hasta: FREEZE, alto, banderita: k % 7 === 3}), en: [r1(x), 0], z: z + (i % 3) * 6}); k++; }
    // dos niños delante de la soga
    l.push({...aldeano("nino1", 21, {dur: DUR, hasta: FREEZE, alto: 1.05}), en: [-60, 0], z: 470}, {...aldeano("nino2", 34, {dur: DUR, hasta: FREEZE, alto: 0.95, banderita: true}), en: [430, 0], z: 470});
    l.push(...cortejo(X3, V3, 0).map((o, i) => ({...o, en: [o.claves.x[0][1], 0], z: 300 + i * 4})));
    return l;
}
const cam3 = (t) => { const xe = avance(X3, V3)(t), u = sv((t - FREEZE) / 700);
    return {P: [xe - 100 + 110 * u, -168, -40], B: [xe - 70 + 110 * u, -150, 600], fov: 56 - 14 * u}; };
function escena3d() {
    const K = {x: [], y: [], z: [], giro_y: [], giro_x: [], fov: []};
    for (let t = 0; t <= DUR; t += 50) { const c = cam3(t), dx = c.B[0] - c.P[0], dy = c.B[1] - c.P[1], dz = c.B[2] - c.P[2];
        const gy = Math.atan2(dx, dz) * 180 / Math.PI, gx = -Math.atan2(dy, Math.hypot(dx, dz)) * 180 / Math.PI;
        K.x.push([t, r1(c.P[0])]); K.y.push([t, r1(c.P[1])]); K.z.push([t, r1(c.P[2] + Df(60))]); K.giro_y.push([t, r1(gy)]); K.giro_x.push([t, r1(gx)]); K.fov.push([t, r1(c.fov)]); }
    for (const q of Object.keys(K)) K[q] = K[q].filter((c, i, l) => !i || i === l.length - 1 || c[1] !== l[i - 1][1] || c[1] !== l[i + 1][1]);
    return {tipo: "escena", nombre: "G1. 3D simple", duracion: DUR, precision: "decimal", profundidad: false, sonido: "no_lleva", objetos: mundo3d(), efectos: [],
        estilo: ESTILO3D, tres_d: TRES_D, camara: {tamano: [720, 1280], centro: [K.x[0][1], K.y[0][1]], fov: 60, claves: K}, dialogos: NARRA};
}

// ================================================================ G2: papel recortado (cuadro 720 × 1280; capas con sombra de papel)
// sombra de papel: la misma figura, oscura y translucida, corrida unos px (sigue las mismas claves)
const oscura = (o, a = 0.32) => ({...o, nombre: o.nombre + "_s", ...(o.color ? {color: `rgba(20,14,10,${a})`, degradado: undefined} : {}), ...(o.partes ? {partes: o.partes.map((p) => oscura(p, a))} : {})});
const conSombra = (o, dx = 7, dy = 9) => [{...oscura(o), en: [o.en[0] + dx, o.en[1] + dy], ...(o.claves ? {claves: {...o.claves, ...(o.claves.x ? {x: o.claves.x.map(([t, v, i]) => [t, r1(v + dx), ...(i ? [i] : [])])} : {}), ...(o.claves.y ? {y: o.claves.y.map(([t, v, i]) => [t, r1(v + dy), ...(i ? [i] : [])])} : {})}} : {})}, o];
const VP = 62, XP = 130, YP = 1010, EP = 1.45;   // cortejo en el piso de la calle (y 1010), escala 1,45
function laminaPapel() {
    const l = [];
    l.push({nombre: "cielo", en: [0, 0], partes: [{nombre: "cie", rect: [-1200, -400, 2400, 760], color: "#9cc4e4", borde: T0, degradado: {tipo: "lineal", de: [0, -400], a: [0, 760], colores: [[0, "#6aa4d6"], [1, "#e4f0f0"]]}}]});
    // nubes de papel
    for (let i = 0; i < 5; i++) { const x = -600 + i * 520, y = 120 + (i % 2) * 90;
        l.push(...conSombra({nombre: `nube${i}`, en: [x, y], partes: [{nombre: `nube${i}_f`, poligono: [[-90, 20], [-70, -10], [-30, -24], [0, -40], [40, -26], [80, -14], [96, 20]], color: "#f8f6f0", borde: T0}]}, 4, 6)); }
    // el palacio lejos (papel claro)
    l.push(...conSombra({nombre: "palacio", en: [1250, 640], escala: 0.7, partes: [
        {nombre: "pal_m", rect: [-260, -260, 260, 0], color: "#ece0c8", borde: T0},
        ...[-220, 0, 220].map((x, i) => ({nombre: `pal_t${i}`, poligono: [[x - 50, -260], [x - 50, -420], [x + 50, -420], [x + 50, -260]], color: "#e4d6bc", borde: T0})),
        ...[-220, 0, 220].map((x, i) => ({nombre: `pal_c${i}`, poligono: [[x - 60, -420], [x, -540], [x + 60, -420]], color: "#3a5a8a", borde: T0}))]}, 5, 6));
    // las casas
    for (let i = 0; i < 9; i++) { const x = -700 + i * 330, alto = 380 + (i * 53) % 80;
        l.push(...conSombra({nombre: `casa${i}`, en: [x, 800], escala: 1.35, partes: casa(`casa${i}`, i, 236, alto)}, 8, 10)); }
    l.push({nombre: "guirnaldas", en: [0, 0], partes: [...guirnalda("g1", -700, 300, 330, 60), ...guirnalda("g2", 300, 1300, 350, 70), ...guirnalda("g3", 1300, 2300, 330, 60)]});
    // el piso de la calle: vereda y adoquines (franjas de papel)
    l.push({nombre: "vereda", en: [0, 0], partes: [{nombre: "ve", rect: [-1200, 790, 2400, 900], color: "#b0a088", borde: T0}]},
        {nombre: "calle", en: [0, 0], partes: [{nombre: "ca", rect: [-1200, 900, 2400, 1500], color: "#c4b49a", borde: T0},
            ...Array.from({length: 7}, (_, i) => ({nombre: `ca_j${i}`, rect: [-1200, 930 + i * 60, 2400, 933 + i * 60], color: "#a8987e", borde: T0}))]});
    // el pueblo: fila de atras y fila de adelante, detras de la soga
    let k = 0;
    for (const [y, x0, paso, n, E] of [[850, -650, 74, 40, 1.12], [885, -620, 70, 42, 1.22]]) for (let i = 0; i < n; i++) {
        const x = x0 + i * paso + (azar() - 0.5) * 24, alto = 1.5 + azar() * 0.35, a = aldeano(`p${k}`, k, {dur: DUR, hasta: FREEZE, alto, banderita: k % 7 === 3});
        l.push(...conSombra({...a, en: [r1(x), y], escala: r1(a.escala * E * 100) / 100}, 5, 6)); k++; }
    // la soga y sus postes
    for (let i = 0; i < 18; i++) l.push(...conSombra({nombre: `poste${i}`, en: [-650 + i * 170, 905], partes: [{nombre: `poste${i}_p`, rect: [-5, -150, 5, 0], color: "#6a4a2a", borde: T0}, {nombre: `poste${i}_b`, en: [0, -152], circulo: {r: 9, lados: 10}, color: "#d8b04a", borde: T0}]}, 4, 5));
    l.push({nombre: "soga", en: [0, 905], partes: Array.from({length: 17}, (_, i) => ({nombre: `soga${i}`, poligono: [[-650 + i * 170, -140], [-565 + i * 170, -118], [-480 + i * 170, -140], [-480 + i * 170, -134], [-565 + i * 170, -112], [-650 + i * 170, -134]], color: "#c8402e", borde: T0}))});
    // el cortejo, grande, en la calle
    for (const o of cortejo(XP, VP, YP)) {
        const ox = o.claves.x.map(([t, v]) => [t, r1(XP + (v - XP) * EP)]);   // la distancia entre figuras tambien escala
        l.push(...conSombra({...o, en: [ox[0][1], YP], escala: EP, claves: {...o.claves, x: ox}}, 9, 6)); }
    // cabezas del publico en primer plano, abajo a los costados (siluetas de espaldas)
    for (let i = 0; i < 9; i++) { const x = -500 + i * 190 + (i % 2) * 40, y = 1330 + (i % 3) * 20;
        l.push({nombre: `frente${i}`, en: [x, y], partes: [{nombre: `fr${i}_h`, poligono: [[-96, 0], [-90, -60], [-60, -92], [-24, -100], [24, -100], [60, -92], [90, -60], [96, 0]], color: "#2a2228", borde: T0},
            {nombre: `fr${i}_c`, en: [0, -136], circulo: {r: 44, lados: 20}, color: "#2a2228", borde: T0}, ...(i % 3 === 1 ? [{nombre: `fr${i}_g`, poligono: [[-50, -150], [-44, -184], [44, -184], [50, -150]], color: "#2a2228", borde: T0}] : [])]}); }
    return l;
}
// la camara sigue al cortejo; al congelar, se acerca al emperador
const camPapel = () => { const K = {x: [], y: [], zoom: []};
    for (let t = 0; t <= DUR; t += 100) { const xe = XP + VP * EP * Math.min(t, FREEZE) / 1000, u = sv((t - FREEZE) / 700);
        K.x.push([t, r1(xe - 150 + 110 * u), "lineal"]); K.y.push([t, r1(720 + 60 * u), "lineal"]); K.zoom.push([t, r1((1 + 0.45 * u) * 100) / 100, "lineal"]); }
    return K; };
function escenaPapel() {
    const {escena} = montar("G2. Papel recortado", [{dur: DUR, objs: laminaPapel, de: [0, 0, 1], a: [0, 0, 1], claves_cam: camPapel()}],
        {dialogos: () => NARRA, estilo: {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}}});
    return escena;
}

// el desfile de papel para otras escenas (9 y 11): dur, freeze (hasta cuando caminan), emp: opciones del emperador
export function desfile({dur, freeze = dur, emp = {}}) { DUR = dur; FREEZE = freeze; EMP_OPC = emp; semilla = 1837;
    return {objs: laminaPapel(), cam: camPapel(), xEmp: (t) => XP + VP * EP * Math.min(t, FREEZE) / 1000, yPiso: YP, escala: EP}; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const [f, e] of [["escena_g_3d.json", escena3d()], ["escena_g_papel.json", escenaPapel()]]) {
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.nombre, Math.round(JSON.stringify(e).length / 1024), "KB,", e.objetos.length, "objetos"); }
