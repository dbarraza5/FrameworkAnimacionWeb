// "La ballena explosiva" (TikTok vertical): documento/planeacion_ballena.md y guion_ballena.md.
// Fase 2: PRUEBA DE TRES ESTILOS (comun/estilos.mjs): cartoon calido, acuarela e infografia plana.
// La ballena, el trabajador y su detonador, el publico, el auto, la gaviota, los trozos, la explosion, la playa,
// la pizarra del plan y el estacionamiento se construyen UNA vez y se visten con cada estilo.
//   node herramientas/ejemplos/ballena/generar.mjs   -> asset_NN.json + estilo_*.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {S, C, PI, lim, max0, lineal, radial, fase, T0, pts2, trazo, rect, conAcciones, persona, NEUTRO, ACCIONES_BASE, piernas, SUELO, LUGAR, ZONA, camaraPlanos, narrador, alcanzar, VERT} from "../comun/papel.mjs";
import {estilos} from "../comun/estilos.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const suave = (u) => { const a = lim(u); return a * a * (3 - 2 * a); };

const COL = {
    ballena: "#5f6b7a", ballenaOsc: "#4a5462", ballenaClara: "#8a96a4", vientre: "#b9c2cc", arruga: "#48515e",
    grasa: "#d9a6a0", grasaOsc: "#b98078", piel: "#5f6b7a",
    cielo1: "#9ccbe4", cielo2: "#e9eef0", mar: "#4f8fb0", marOsc: "#3d7596", espuma: "#f2f6f6", arena1: "#e7d3a6", arena2: "#d2b886", arenaMoj: "#c2a777",
    duna: "#dcc493", dunaOsc: "#c8ad7a", pasto: "#8fa35a", asfalto: "#5a5d63", linea: "#e8e4d6",
    pizarra: "#2f4a3c", marco: "#8a5e3a", pared: "#e8dcc4", tiza: "#f4f2ea", tizaAmarilla: "#f2d86a", tizaRoja: "#f08a7a",
};

// ================================================================== CACHALOTE tendido en la arena (de costado, la cabeza a la derecha; panza en y = 0)
function ballena({restos = false} = {}) {
    const partes = [
        // la cola (aleta caudal) levantada apenas, atras
        {nombre: "ba_cola", pivote: [-600, -60], color: COL.ballenaOsc, poligono: [[-590, -70], [-690, -150], [-790, -200], [-760, -120], [-820, -60], [-740, -40], [-660, -30], [-600, -30]]},
        // el cuerpo: la cabeza cuadrada del cachalote y el lomo que baja hacia la cola
        {nombre: "ba_cuerpo", color: COL.ballena, poligono: pts2([[700, -30], [712, -150], [706, -280], [680, -320], [600, -338], [380, -345], [160, -330], [-60, -290], [-260, -230], [-420, -170], [-540, -110], [-610, -70], [-640, -30], [-620, 0], [690, 0]])},
        {nombre: "ba_vientre", color: COL.vientre, poligono: pts2([[640, -6], [380, -26], [100, -40], [-200, -40], [-450, -26], [-600, -10], [-600, 0], [650, 0]])},
        {nombre: "ba_brillo", color: COL.ballenaClara, poligono: pts2([[640, -318], [420, -330], [200, -318], [40, -292], [210, -305], [420, -315], [600, -310]])},
        // arrugas del lomo (los cachalotes las tienen) y el labio
        ...Array.from({length: 7}, (_, k) => trazo(`ba_arruga${k}`, [[-380 + k * 70, -190 + k * 18], [-350 + k * 70, -150 + k * 14], [-370 + k * 70, -110 + k * 10]], 3, COL.arruga)),
        trazo("ba_boca", [[706, -60], [560, -46], [380, -40]], 4, COL.arruga),
        // el ojo cerrado (una curva) y la aleta
        trazo("ba_ojo", [[466, -118], [480, -110], [496, -118]], 4, "#2a2f36"),
        {nombre: "ba_aleta", pivote: [400, -70], color: COL.ballenaOsc, poligono: [[420, -80], [360, -60], [300, -20], [340, -14], [410, -40]]},
        // el olor: tres lineas verdes onduladas que suben (se ven con la accion "Oler")
        ...(restos ? [
            {nombre: "ba_crater_borde", color: COL.ballenaOsc, poligono: pts2(Array.from({length: 15}, (_, i) => { const a = PI + i * PI / 14; return [120 + 210 * C(a) + (i % 2) * 8, -300 + 90 * S(a) - (i % 2) * 14]; }))},
            {nombre: "ba_crater", color: COL.grasaOsc, poligono: pts2(Array.from({length: 13}, (_, i) => { const a = PI + i * PI / 12; return [120 + 180 * C(a), -296 + 70 * S(a)]; }))},
            {nombre: "ba_crater_grasa", en: [120, -300], elipse: [120, 26], color: COL.grasa},
            ...trozo(2, 40).map((p) => ({...p, nombre: p.nombre + "_a", ...(p.poligono ? {poligono: p.poligono.map(([x, y]) => [x - 420, y - 8])} : {en: [p.en[0] - 420, p.en[1] - 8]})})),
            ...trozo(3, 30).map((p) => ({...p, nombre: p.nombre + "_b", ...(p.poligono ? {poligono: p.poligono.map(([x, y]) => [x + 770, y - 6])} : {en: [p.en[0] + 770, p.en[1] - 6]})}))] : []),
        ...[0, 1, 2].map((k) => ({nombre: `ba_olor${k}`, partes: [trazo(`ba_olor${k}_l`, Array.from({length: 9}, (_, i) => [k * 220 - 100 + 14 * S(i * 1.2), -380 - i * 22]), 5, "#8fbf5a")]})),
    ];
    const N = {ba_cola: {rotacion: 0}, ba_aleta: {rotacion: 0}, ...Object.fromEntries([0, 1, 2].map((k) => [`ba_olor${k}`, {y: 0, opacidad: 0}]))};
    const ACC = [
        {nombre: "Quieta", dur: 2000, pose: () => ({})},
        // el olor sube en ciclos (cada linea con su desfase)
        {nombre: "Oler", dur: 1800, pose: (tl, d) => Object.fromEntries([0, 1, 2].map((k) => { const u = ((tl / d) + k / 3) % 1; return [`ba_olor${k}`, {y: -90 * u, opacidad: S(PI * u) * 0.9}]; }))},
        // el estallido la sacude (una vez): cola y aleta saltan y se aquietan
        {nombre: "Sacudida", dur: 1200, pose: (tl) => { const a = Math.exp(-tl / 300); return {ba_cola: {rotacion: 18 * a * S(tl / 40)}, ba_aleta: {rotacion: -30 * a * S(tl / 35)}}; }},
    ];
    return {partes, N, ACC};
}

// ================================================================== TROZOS DE GRASA (caricaturescos: gris por fuera, rosado por dentro; centro en 0,0)
const trozo = (k, r) => {
    const n = 9, pts = Array.from({length: n}, (_, i) => { const a = i * 2 * PI / n, q = r * (0.75 + 0.3 * ((i * 7 + k * 3) % 5) / 4); return [q * C(a), q * 0.8 * S(a)]; });
    return [{nombre: `tr_piel${k}`, color: COL.ballena, poligono: pts2(pts)},
        {nombre: `tr_grasa${k}`, color: COL.grasa, poligono: pts2(pts.map(([x, y]) => [x * 0.62 + r * 0.12, y * 0.62 - r * 0.1]))},
        {nombre: `tr_brillo${k}`, en: [r * 0.3, -r * 0.3], elipse: [r * 0.16, r * 0.1], color: "rgba(255,255,255,0.55)"}];
};

// ================================================================== EXPLOSION (nube de arena y humo; centro en la base, 0,0)
function explosion() {
    const bolas = Array.from({length: 11}, (_, k) => { const a = -PI * (0.1 + 0.8 * ((k * 4) % 11) / 10), d = 110 + (k * 37) % 150, r = 60 + (k * 23) % 55;
        return {nombre: `ex_bola${k}`, en: [r2(d * C(a)), r2(-50 + d * S(a) * 1.3)], circulo: {r, lados: 22}, color: k % 3 === 0 ? "rgba(246,230,196,0.9)" : k % 3 === 1 ? "rgba(217,196,154,0.85)" : "rgba(185,171,146,0.8)"}; });
    const partes = [
        {nombre: "ex_destello", en: [0, -160], circulo: {r: 360, lados: 32}, degradado: radial([0, 0], 360, [[0, "rgba(255,250,220,1)"], [0.5, "rgba(255,220,140,0.75)"], [1, "rgba(255,200,120,0)"]])},
        {nombre: "ex_nube", pivote: [0, 0], partes: [
            {nombre: "ex_columna", color: "rgba(205,185,142,0.85)", poligono: [[-70, 0], [-46, -260], [46, -260], [70, 0]]}, ...bolas]},
    ];
    const N = {ex_destello: {opacidad: 0, escala_x: 1, escala_y: 1}, ex_nube: {opacidad: 0, escala_x: 0.1, escala_y: 0.1}};
    const ACC = [
        {nombre: "Nada", dur: 500, pose: () => ({})},
        // estallar (una vez): destello de 0,25 s; la nube crece en 0,6 s, sube un poco y se disipa en 2 s
        {nombre: "Estallar", dur: 3200, pose: (tl) => { const g = 1 - (1 - lim(tl / 600)) ** 3, f = lim((tl - 1200) / 2000);
            return {ex_destello: {opacidad: tl < 60 ? tl / 60 : Math.max(0, 1 - (tl - 60) / 300), escala_x: 0.6 + 0.8 * lim(tl / 300), escala_y: 0.6 + 0.8 * lim(tl / 300)},
                ex_nube: {opacidad: 1 - f, escala_x: 0.1 + 1.1 * g + 0.15 * f, escala_y: 0.1 + 1.2 * g + 0.25 * f}}; }},
    ];
    return {partes, N, ACC};
}
const r2 = (v) => Math.round(v * 100) / 100;

// ================================================================== DETONADOR (caja con manija en T; base en 0,0)
function detonador() {
    const partes = [
        {nombre: "de_cable", partes: [trazo("de_cable_l", [[-40, -6], [-140, -2], [-260, -8], [-400, -2]], 3, "#2a2a2a")]},
        rect("de_caja", -34, -70, 34, 0, "#b8432e"), rect("de_tapa", -38, -76, 38, -66, "#7a2a1e"),
        rect("de_rotulo", -24, -50, 24, -30, "#f2e6c8"),
        {nombre: "de_manija", partes: [rect("de_varilla", -4, -150, 4, -72, "#8a8a8a"), rect("de_mango", -34, -160, 34, -148, "#3a3a3a")]},
    ];
    const N = {de_manija: {y: 0}};
    const ACC = [{nombre: "Arriba", dur: 1000, pose: () => ({})},
        // la manija baja de golpe (una vez)
        {nombre: "Bajar", dur: 600, pose: (tl) => ({de_manija: {y: 56 * suave(tl / 220)}})}];
    return {partes, N, ACC};
}

// ================================================================== AUTO de los 70 (sedan de costado, mira a la derecha; ruedas en y = 0)
function auto() {
    const rueda = (n, x) => ({nombre: n, en: [x, -36], partes: [{nombre: `${n}_goma`, circulo: {r: 36, lados: 20}, color: "#1e1e22"}, {nombre: `${n}_llanta`, circulo: {r: 18, lados: 14}, color: "#c9ccd2"}]});
    const partes = [
        // la cabina (techo y ventanas): se aplasta con su base como pivote
        {nombre: "au_cabina", pivote: [0, -110], partes: [
            {nombre: "au_techo", color: "#2f7d74", poligono: [[-170, -110], [-120, -186], [110, -186], [170, -110]]},
            {nombre: "au_vidrio1", color: "#bfe0ea", poligono: [[-150, -114], [-110, -176], [-10, -176], [-10, -114]]},
            {nombre: "au_vidrio2", color: "#bfe0ea", poligono: [[4, -114], [4, -176], [100, -176], [150, -114]]},
            // el cartel de la promocion pegado en el vidrio de atras
            rect("au_cartel", -136, -172, -22, -118, "#f8e04a"),
            // rajaduras (aparecen al aplastarse)
            {nombre: "au_raja", partes: [trazo("au_raja1", [[60, -150], [30, -130], [44, -118]], 2, "#ffffff"), trazo("au_raja2", [[60, -150], [90, -166], [118, -140]], 2, "#ffffff")]}]},
        {nombre: "au_carroceria", pivote: [0, -30], partes: [
            {nombre: "au_cuerpo", color: "#36968a", poligono: pts2([[-290, -40], [-292, -96], [-260, -112], [250, -116], [292, -96], [296, -40], [270, -30], [-270, -30]])},
            rect("au_franja", -288, -78, 292, -70, "#e8e0c8"),
            rect("au_paragolpe1", 286, -52, 302, -36, "#c9ccd2"), rect("au_paragolpe2", -300, -52, -284, -36, "#c9ccd2"),
            {nombre: "au_faro", en: [284, -88], elipse: [8, 10], color: "#fff4c0"}, rect("au_luz", -292, -92, -282, -80, "#d0402e"),
            trazo("au_puerta", [[-10, -112], [-10, -40]], 2, "#24695f"), rect("au_manija", 20, -98, 44, -94, "#c9ccd2")]},
        rueda("au_rueda1", -190), rueda("au_rueda2", 190),
    ];
    const N = {au_cabina: {escala_y: 1}, au_carroceria: {escala_y: 1, rotacion: 0}, au_raja: {opacidad: 0}};
    const ACC = [{nombre: "Quieto", dur: 1000, pose: () => ({})},
        // aplastarse (una vez): la cabina baja a un tercio en 0,15 s y rebota apenas; la carroceria se hunde un poco
        {nombre: "Aplastarse", dur: 900, pose: (tl) => { const u = lim(tl / 150), reb = tl > 150 ? 0.05 * Math.exp(-(tl - 150) / 120) * S((tl - 150) / 30) : 0;
            return {au_cabina: {escala_y: 1 - 0.66 * u + reb}, au_carroceria: {escala_y: 1 - 0.18 * u, rotacion: 2 * u}, au_raja: {opacidad: u}}; }}];
    return {partes, N, ACC};
}

// ================================================================== GAVIOTA (de pie, de costado, mira a la derecha; patas en y = 0)
function gaviota() {
    const partes = [
        {nombre: "ga_patas", partes: [trazo("ga_pata1", [[-4, -26], [-6, 0]], 2.4, "#e8a03a"), trazo("ga_pata2", [[4, -26], [6, 0]], 2.4, "#e8a03a")]},
        {nombre: "ga_cuerpo", pivote: [0, -30], partes: [
            {nombre: "ga_cola", color: "#3a3d44", poligono: [[-26, -42], [-48, -48], [-40, -36]]},
            {nombre: "ga_torso", en: [0, -40], elipse: [28, 15], color: "#fafafa"},
            {nombre: "ga_cabeza", pivote: [20, -50], partes: [
                {nombre: "ga_craneo", en: [24, -60], circulo: {r: 11, lados: 14}, color: "#fafafa"},
                {nombre: "ga_pico", color: "#f0c03a", poligono: [[33, -62], [48, -59], [33, -56]]}, {nombre: "ga_pico_punta", en: [43, -58], circulo: {r: 1.6, lados: 6}, color: "#d8402e"},
                {nombre: "ga_ojo", en: [28, -63], circulo: {r: 2, lados: 8}, color: "#1a1a1a"},
                // la servilleta (escena del plan)
                {nombre: "ga_servilleta", color: "#ffffff", borde: "#c0c0c0", poligono: [[22, -52], [34, -52], [36, -34], [20, -34]]}]},
            {nombre: "ga_ala", pivote: [-4, -48], color: "#9aa2ac", poligono: [[6, -50], [-30, -52], [-40, -38], [-6, -34]]},
            // bracitos de palo con tenedor y cuchillo (solo al comer con servilleta): salen del pecho, por delante de la servilleta
            {nombre: "ga_cubiertos", partes: [
                {nombre: "ga_brazo_tenedor", pivote: [8, -40], partes: [trazo("ga_palo1", [[8, -40], [16, -28], [28, -33]], 1.8, "#3a3d44"), {nombre: "ga_mano1", en: [28, -33], circulo: {r: 2.4, lados: 8}, color: "#3a3d44"},
                    trazo("ga_tenedor_mango", [[28, -28], [28, -50]], 2, "#b8bec6"), trazo("ga_tenedor_base", [[25, -50], [31, -50]], 1.6, "#b8bec6"),
                    ...[25, 28, 31].map((x, k) => trazo(`ga_diente${k}`, [[x, -50], [x, -57]], 1.2, "#b8bec6"))]},
                {nombre: "ga_brazo_cuchillo", pivote: [14, -38], partes: [trazo("ga_palo2", [[14, -38], [30, -25], [44, -31]], 1.8, "#3a3d44"), {nombre: "ga_mano2", en: [44, -31], circulo: {r: 2.4, lados: 8}, color: "#3a3d44"},
                    trazo("ga_cuchillo_mango", [[44, -26], [44, -36]], 2.4, "#7a5232"),
                    {nombre: "ga_cuchillo_hoja", color: "#d8dde2", borde: "#9aa2ac", poligono: [[42.5, -36], [46, -36], [46.5, -52], [43, -56], [42.5, -52]]}]}]}]},
    ];
    const N = {ga_cuerpo: {y: 0, rotacion: 0}, ga_cabeza: {rotacion: 0}, ga_ala: {rotacion: 0}, ga_patas: {opacidad: 1}, ga_servilleta: {opacidad: 0}, ga_cubiertos: {opacidad: 0}, ga_brazo_tenedor: {rotacion: 0}, ga_brazo_cuchillo: {rotacion: 0}};
    const ACC = [
        {nombre: "Quieta", dur: 1600, pose: (tl, d) => ({ga_cabeza: {rotacion: 6 * S(fase(tl, d))}})},
        {nombre: "Picotear", dur: 900, pose: (tl, d) => { const u = max0(S(fase(tl, d))) ** 2; return {ga_cabeza: {rotacion: 50 * u}, ga_cuerpo: {rotacion: 14 * u}}; }},
        // volar: el ala aletea (gira arriba y abajo), las patas se esconden
        {nombre: "Volar", dur: 360, pose: (tl, d) => ({ga_ala: {rotacion: 60 * S(fase(tl, d))}, ga_cuerpo: {y: -3 * S(fase(tl, d))}, ga_patas: {opacidad: 0}})},
        // comer con servilleta: tenedor y cuchillo en alto, cortan por turnos (el cuchillo serrucha, el tenedor golpea la mesa invisible)
        {nombre: "Comer con servilleta", dur: 1200, pose: (tl, d) => { const p = fase(tl, d);
            return {ga_servilleta: {opacidad: 1}, ga_cubiertos: {opacidad: 1}, ga_cabeza: {rotacion: -8 + 6 * S(p)}, ga_ala: {rotacion: 10 * max0(S(p))},
                ga_brazo_tenedor: {rotacion: -6 + 10 * max0(S(p))}, ga_brazo_cuchillo: {rotacion: -4 + 8 * S(2 * p)}}; }},
    ];
    return {partes, N, ACC};
}

// ================================================================== PERSONAS: el trabajador (casco) y el publico de 1970
const TRABAJADOR = {piel: "#e9c3a0", pielOsc: "#d0a682", pelo: "#5a4030", peloTipo: "corto", torso: "#d88a3a", manga: "#d88a3a", mangaLejos: "#bd7630",
    pantalon: "#4a5a7a", pantalonLejos: "#3c4a66", zapatos: "#3a2a1e", casco: "#f2c230", cascoNervio: "#d9a820"};
// el trabajador frente al detonador (escenas 1 y galeria): la manija vista desde el, en unidades del asset, y cuanto baja
const MANIJA = [68, -132], BAJA = 37;
// un punto del dibujo llevado al marco del cuerpo (que gira r grados en la cadera y baja dy)
const enCuerpo = ([x, y], r, dy) => { const t = -r * PI / 180, py = y - dy + 106; return [x * C(t) - py * S(t), x * S(t) + py * C(t) - 106]; };
// a: da un paso y toma la manija (0..1); b: la empuja hacia abajo (0..1). Estocada: la pierna de adelante dobla la rodilla con la espinilla
// vertical (el zapato queda plano) y la de atras queda estirada, en punta de pie; el cuerpo baja lo que baja la cadera
function agacharse(a, b) {
    const th = 20 * a + 16 * b, r = 9 * a + 7 * b, baja = 48 * (1 - C(th * PI / 180)), fi = Math.acos((106 - baja) / 106) * 180 / PI;
    const m = alcanzar(enCuerpo([MANIJA[0], MANIJA[1] + BAJA * b], r, baja)), m2 = alcanzar(enCuerpo([MANIJA[0] - 6, MANIJA[1] + 2 + BAJA * b], r, baja));
    const mez = (v, n) => n + (v - n) * a;
    return {cuerpo: {rotacion: r, y: baja}, muslo_del: {rotacion: -th - r}, espinilla_del: {rotacion: th}, muslo_tras: {rotacion: fi + 6 * a - r}, espinilla_tras: {rotacion: 4 * a},
        brazo_del: {rotacion: mez(m.brazo, 0)}, antebrazo_del: {rotacion: mez(m.antebrazo, -6)}, brazo_tras: {rotacion: mez(m2.brazo, 0)}, antebrazo_tras: {rotacion: mez(m2.antebrazo, -6)},
        cabeza: {rotacion: -10 * a + 8 * b}};
}
const ACC_TRABAJADOR = [...ACCIONES_BASE,
    // empujar el detonador (una vez): flexiona las rodillas y se agacha (los pies quedan en el suelo), toma la manija y la baja con todo el cuerpo
    {nombre: "Detonar", dur: 1400, pose: (tl) => agacharse(suave(tl / 300), suave((tl - 500) / 200))},
    {nombre: "Palear", dur: 1200, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {rotacion: 14 + 10 * S(p)}, brazo_del: {rotacion: -50 - 20 * S(p)}, antebrazo_del: {rotacion: -30}, brazo_tras: {rotacion: -40 - 20 * S(p)}, antebrazo_tras: {rotacion: -40}}; }},
];
const PUBLICO = [
    {piel: "#f0cfae", pielOsc: "#d8b392", pelo: "#3a2a1e", peloTipo: "melena", torso: "#c86a3a", manga: "#c86a3a", mangaLejos: "#a85a32", pantalon: "#7a5a3a", pantalonLejos: "#654a30", zapatos: "#3a2a1e"},
    {piel: "#c99a72", pielOsc: "#b0835e", pelo: "#2a1e16", peloTipo: "afro", torso: "#e8c24a", manga: "#e8c24a", mangaLejos: "#c9a63e", pantalon: "#3f5f8a", pantalonLejos: "#344f74", zapatos: "#2a2a2a"},
    {piel: "#f2d2b4", pielOsc: "#dab696", pelo: "#a8743a", peloTipo: "largo", torso: "#6a9a5a", manga: "#6a9a5a", mangaLejos: "#5a844c", falda: "#8a4a6a", medias: "#f2d2b4", zapatos: "#5a3a2a"},
    {piel: "#e6bd98", pielOsc: "#cca47e", pelo: "#6a6a6a", peloTipo: "canoso", torso: "#8a6a9a", manga: "#8a6a9a", mangaLejos: "#745a84", pantalon: "#5a5a5a", pantalonLejos: "#4a4a4a", zapatos: "#2a2a2a"},
];
const ACC_PUBLICO = [...ACCIONES_BASE,
    // cubrirse la cabeza con los dos brazos (cuando llueve ballena)
    {nombre: "Cubrirse", dur: 600, pose: (tl, d) => { const p = fase(tl, d); return {brazo_del: {rotacion: -160}, antebrazo_del: {rotacion: -70}, brazo_tras: {rotacion: -150}, antebrazo_tras: {rotacion: -80}, cabeza: {rotacion: 12}, cuerpo: {y: 3 + 1.5 * S(p), rotacion: 6}}; }},
    {nombre: "Correr", dur: 500, pose: (tl, d) => { const p = fase(tl, d); return {...piernas(p, 34, 50), brazo_del: {rotacion: -160 + 10 * S(p)}, antebrazo_del: {rotacion: -70}, brazo_tras: {rotacion: 30 * S(p)}, cuerpo: {y: -4 * Math.abs(C(p)), rotacion: 10}, cabeza: {rotacion: 10}}; }},
];

// ================================================================== FONDOS (suelo en y = 0; ancho de -1000 a 1000)
const X0 = -1000, X1 = 1000;
function playa() {
    return [
        {nombre: "pl_cielo", rect: [X0, -1500, X1, -260], degradado: lineal([0, -1500], [0, -260], [[0, COL.cielo1], [1, COL.cielo2]])},
        ...[[-620, -1000, 1.2], [180, -1140, 1], [700, -900, 0.8]].map(([x, y, e], k) => ({nombre: `pl_nube${k}`, partes: [0, 1, 2].map((i) => ({nombre: `pl_nube${k}_${i}`, en: [x + (i - 1) * 60 * e, y - (i === 1 ? 26 : 0) * e], circulo: {r: (i === 1 ? 60 : 44) * e, lados: 18}, color: "#ffffff"}))})),
        {nombre: "pl_mar", rect: [X0, -260, X1, -120], degradado: lineal([0, -260], [0, -120], [[0, COL.marOsc], [1, COL.mar]])},
        ...Array.from({length: 7}, (_, k) => trazo(`pl_ola${k}`, Array.from({length: 7}, (_, i) => [X0 + 80 + k * 290 + i * 24, -200 + (k % 3) * 22 + 4 * S(i * 1.3)]), 3, "rgba(242,246,246,0.7)")),
        {nombre: "pl_espuma", color: COL.espuma, poligono: pts2(Array.from({length: 21}, (_, i) => [X0 + i * 100, -122 + 8 * S(i * 1.7)]).concat([[X1, -108], [X0, -108]]))},
        {nombre: "pl_arena_mojada", rect: [X0, -112, X1, -70], color: COL.arenaMoj},
        {nombre: "pl_arena", rect: [X0, -72, X1, 1100], degradado: lineal([0, -72], [0, 600], [[0, COL.arena1], [1, COL.arena2]])},
        ...Array.from({length: 18}, (_, k) => ({nombre: `pl_piedrita${k}`, en: [X0 + 60 + ((k * 211) % 1880), 20 + ((k * 137) % 500)], elipse: [5 + (k % 3), 3], color: "#b99e6e"})),
        ...Array.from({length: 6}, (_, k) => trazo(`pl_alga${k}`, [[X0 + 140 + k * 330, 60 + (k % 2) * 140], [X0 + 170 + k * 330, 50 + (k % 2) * 140], [X0 + 200 + k * 330, 64 + (k % 2) * 140]], 4, "#6a7a3a")),
    ];
}
function dunas() {     // el publico mira desde las dunas; atras, la playa y el mar a lo lejos
    return [
        {nombre: "du_cielo", rect: [X0, -1500, X1, -330], degradado: lineal([0, -1500], [0, -330], [[0, COL.cielo1], [1, COL.cielo2]])},
        {nombre: "du_mar", rect: [X0, -330, X1, -280], color: COL.mar},
        {nombre: "du_playa", rect: [X0, -280, X1, -200], color: COL.arena1},
        {nombre: "du_duna_lejos", color: COL.dunaOsc, poligono: pts2([[X0, -170], [-600, -260], [-200, -190], [200, -250], [600, -180], [X1, -230], [X1, -120], [X0, -120]])},
        {nombre: "du_suelo", rect: [X0, -140, X1, 1100], degradado: lineal([0, -140], [0, 600], [[0, COL.duna], [1, COL.arena2]])},
        ...Array.from({length: 16}, (_, k) => trazo(`du_pasto${k}`, [[X0 + 50 + k * 125, -120 + (k % 3) * 30], [X0 + 40 + k * 125, -160 + (k % 3) * 30], [X0 + 60 + k * 125, -128 + (k % 3) * 30], [X0 + 70 + k * 125, -166 + (k % 3) * 30]], 4, COL.pasto)),
    ];
}
function estacionamiento() {
    return [
        {nombre: "es_cielo", rect: [X0, -1500, X1, -300], degradado: lineal([0, -1500], [0, -300], [[0, COL.cielo1], [1, COL.cielo2]])},
        {nombre: "es_duna", color: COL.duna, poligono: pts2([[X0, -300], [-500, -420], [0, -330], [500, -440], [X1, -320], [X1, -150], [X0, -150]])},
        ...Array.from({length: 12}, (_, k) => trazo(`es_pasto${k}`, [[X0 + 80 + k * 170, -300 + (k % 3) * 40], [X0 + 70 + k * 170, -340 + (k % 3) * 40], [X0 + 90 + k * 170, -306 + (k % 3) * 40]], 4, COL.pasto)),
        {nombre: "es_asfalto", rect: [X0, -150, X1, 1100], degradado: lineal([0, -150], [0, 600], [[0, "#6a6d73"], [1, COL.asfalto]])},
        ...Array.from({length: 6}, (_, k) => ({nombre: `es_linea${k}`, color: COL.linea, poligono: [[X0 + 120 + k * 360, -140], [X0 + 134 + k * 360, -140], [X0 + 214 + k * 360, 160], [X0 + 196 + k * 360, 160]]})),
    ];
}
// la pizarra del plan: el esquema se DIBUJA con la accion "Dibujar" (cada paso aparece uno tras otro)
function pizarra() {
    const T = COL.tiza;
    const paso = (n, partes) => ({nombre: n, partes});
    const flecha = (n, x0, x1, y) => paso(n, [trazo(`${n}_l`, [[x0, y], [x1, y]], 5, T), trazo(`${n}_p`, [[x1 - 22, y - 16], [x1, y], [x1 - 22, y + 16]], 5, T)]);
    const ballenita = paso("pz_p1", [trazo("pz_bal", [[-400, -560], [-400, -620], [-340, -640], [-260, -620], [-220, -590], [-240, -560], [-400, -560]], 5, T),
        trazo("pz_bal_cola", [[-240, -575], [-200, -610], [-190, -560], [-240, -575]], 5, T), trazo("pz_bal_ojo", [[-370, -600], [-360, -596]], 5, T)]);
    const bum = paso("pz_p3", [{nombre: "pz_bum_estrella", color: "rgba(0,0,0,0)", borde: T0, poligono: [[0, 0], [1, 0], [0, 1]]},
        trazo("pz_bum", Array.from({length: 17}, (_, i) => { const a = i * 2 * PI / 16, r = i % 2 ? 50 : 100; return [-60 + r * C(a), -590 + r * S(a)]; }), 5, COL.tizaAmarilla)]);
    const pedacitos = paso("pz_p5", Array.from({length: 7}, (_, k) => ({nombre: `pz_ped${k}`, en: [140 + (k % 3) * 36, -630 + Math.floor(k / 3) * 34 + (k % 2) * 10], circulo: {r: 8 + (k % 2) * 3, lados: 8}, color: COL.tizaRoja})));
    const gaviotas = paso("pz_p7", [0, 1].map((k) => trazo(`pz_gav${k}`, [[300 + k * 70, -600 - k * 40], [325 + k * 70, -620 - k * 40], [345 + k * 70, -604 - k * 40], [365 + k * 70, -622 - k * 40], [390 + k * 70, -600 - k * 40]], 5, T)));
    const sonrisa = paso("pz_p8", [trazo("pz_check", [[-120, -420], [-90, -390], [-30, -460]], 7, "#8ad07a")]);
    const pasos = [ballenita, flecha("pz_p2", -190, -150, -590), bum, flecha("pz_p4", 30, 100, -590), pedacitos, flecha("pz_p6", 230, 280, -590), gaviotas, sonrisa];
    const partes = [
        {nombre: "pz_pared", rect: [X0, -1500, X1, 1100], color: COL.pared},
        rect("pz_marco", -520, -860, 520, -300, COL.marco), {nombre: "pz_tabla", rect: [-500, -840, 500, -320], color: COL.pizarra},
        rect("pz_repisa", -540, -306, 540, -286, COL.marco), rect("pz_tiza", -300, -300, -260, -292, T), rect("pz_borrador", 300, -304, 360, -290, "#c8b89a"),
        rect("pz_piso", X0, 0, X1, 1100, "#a88a6a"),
        ...pasos,
    ];
    const N = Object.fromEntries(pasos.map((p) => [p.nombre, {opacidad: 0}]));
    const ACC = [{nombre: "Vacia", dur: 500, pose: () => ({})},
        {nombre: "Dibujar", dur: 3200, pose: (tl) => Object.fromEntries(pasos.map((p, i) => [p.nombre, {opacidad: lim((tl - i * 330) / 150)}]))}];
    return {partes, N, ACC};
}

// ================================================================== LOS ESTILOS (cielo, mar, arena, pared, pizarra, asfalto: sin contorno ni mancha)
const ESTILOS = estilos({fondo: /^(pl_cielo|pl_mar|pl_arena|pl_arena_mojada|du_cielo|du_suelo|du_mar|du_playa|es_cielo|es_asfalto|pz_pared|pz_tabla|pz_piso)$/});
const PROBAR = ["cartoon", "acuarela", "plano"];
const ASSETS = [];
for (const clave of PROBAR) {
    const E = ESTILOS[clave], X = E.sufijo;
    const ba = ballena(), ex = explosion(), de = detonador(), au = auto(), ga = gaviota(), pz = pizarra();
    ASSETS.push(
        conAcciones(`Ballena ${X}`, E.partes(ba.partes), ba.ACC, ba.N),
        conAcciones(`Explosión ${X}`, E.partes(ex.partes), ex.ACC, ex.N),
        conAcciones(`Detonador ${X}`, E.partes(de.partes), de.ACC, de.N),
        conAcciones(`Auto ${X}`, E.partes(au.partes), au.ACC, au.N),
        conAcciones(`Gaviota ${X}`, E.partes(ga.partes), ga.ACC, ga.N),
        conAcciones(`Pizarra del plan ${X}`, E.partes(pz.partes), pz.ACC, pz.N),
        conAcciones(`Trabajador ${X}`, E.partes(persona(TRABAJADOR)), ACC_TRABAJADOR, NEUTRO),
        ...PUBLICO.map((r, k) => conAcciones(`Público ${k + 1} ${X}`, E.partes(persona(r)), ACC_PUBLICO, NEUTRO)),
        {tipo: "asset", nombre: `Trozo chico ${X}`, partes: [{nombre: "trozo_chico", partes: E.partes(trozo(0, 22))}]},
        {tipo: "asset", nombre: `Trozo grande ${X}`, partes: [{nombre: "trozo_grande", partes: E.partes(trozo(1, 120))}]},
        {tipo: "asset", nombre: `Fondo playa ${X}`, partes: [{nombre: `playa_${clave}`, partes: E.partes(playa())}]},
        {tipo: "asset", nombre: `Fondo dunas ${X}`, partes: [{nombre: `dunas_${clave}`, partes: E.partes(dunas())}]},
        {tipo: "asset", nombre: `Fondo estacionamiento ${X}`, partes: [{nombre: `estac_${clave}`, partes: E.partes(estacionamiento())}]},
    );
}
for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ================================================================== ESCENAS DE PRUEBA (una por estilo, 9 s, tres planos)
// A (0-3,6 s): la playa; el trabajador baja la manija y la ballena estalla: destello, nube y trozos por el aire.
// B (3,6-6,2 s): la pizarra del plan se dibuja sola: ballena -> BUM -> pedacitos -> gaviotas -> visto bueno.
// C (6,2-9 s): el estacionamiento; cae un trozo enorme sobre el auto, que se aplasta; el publico se cubre la cabeza.
const L = (k) => 360 + k * LUGAR, TB = 3600, TC = 6200, TF = 9000, T_BUM = 1500, T_CAE = TC + 900;
const EP = 1.35;
// un objeto que vuela en parabola: claves x, y (cada 100 ms) y rotacion
const parabola = (x0, y0, vx, vy, t0, dur, g = 0.0016) => {
    const ts = Array.from({length: Math.ceil(dur / 100) + 1}, (_, i) => Math.min(dur, i * 100));
    return {x: [[0, x0, "mantener"], ...ts.map((t) => [t0 + t, Math.round(x0 + vx * t)])], y: [[0, y0, "mantener"], ...ts.map((t) => [t0 + t, Math.round(y0 + vy * t + g * t * t)])]};
};
function prueba(clave) {
    const X = ESTILOS[clave].sufijo, i = (n) => `${n} ${X}`;
    const BX = L(0) - 30;     // la ballena
    const trozosA = Array.from({length: 9}, (_, k) => { const vx = (k - 4) * 0.12, vy = -0.9 - (k % 3) * 0.18, t0 = T_BUM + 80, p = parabola(BX + (k - 4) * 60, SUELO - 200, vx, vy, t0, 1900);
        return {instancia: i(k % 3 ? "Trozo chico" : "Trozo grande"), nombre: `trozoA${k}`, en: [p.x[1][1], p.y[1][1]], escala: k % 3 ? 1.2 : 0.35, plano: 6,
            claves: {...p, rotacion: [[t0, 0], [t0 + 1900, (k % 2 ? 1 : -1) * 540]], opacidad: [[0, 0, "mantener"], [t0, 1]]}}; });
    const lluviaC = Array.from({length: 8}, (_, k) => { const x = L(2) - 300 + k * 85, t0 = TC + 200 + (k * 310) % 1600;
        return {instancia: i("Trozo chico"), nombre: `lluvia${k}`, en: [x, -200], escala: 0.9, plano: 2, claves: {y: [[0, -200, "mantener"], [t0, -200, "entrar"], [t0 + 900, SUELO - 40 + (k % 3) * 30]], rotacion: [[t0, 0], [t0 + 900, 300]]}}; });
    return {
        tipo: "escena", nombre: `Prueba de estilo: ${{cartoon: "Cartoon cálido", acuarela: "Acuarela", plano: "Infografía plana"}[clave]}`,
        duracion: TF, precision: "decimal", zona_segura: ZONA,
        camara: camaraPlanos([
            {t: 0, de: [L(0) - 20, 900, 0.68], a: [L(0) - 10, 900, 0.72]},
            {t: TB, de: [L(1), 600, 0.66], a: [L(1), 600, 0.69]},
            {t: TC, de: [L(2), 880, 0.8], a: [L(2), 880, 0.84]}], TF),
        objetos: [
            {instancia: i("Fondo playa"), nombre: "fondo_playa", en: [L(0), SUELO], plano: -10},
            {instancia: i("Ballena"), nombre: "ballena", en: [BX, SUELO - 40], escala: 0.62, acciones: [[0, "Oler"], [T_BUM, "Sacudida", false], [T_BUM + 1200, "Quieta"]]},
            {instancia: i("Detonador"), nombre: "detonador", en: [L(0) - 140, SUELO + 53], escala: 0.9, plano: 3, acciones: [[0, "Arriba"], [T_BUM - 150, "Bajar", false]]},
            {instancia: i("Trabajador"), nombre: "trabajador", en: [L(0) - 232, SUELO + 90], escala: EP, plano: 4, acciones: [[0, "Quieto"], [T_BUM - 650, "Detonar", false]]},
            {instancia: i("Explosión"), nombre: "explosion", en: [BX, SUELO - 40], escala: 1.0, plano: 5, acciones: [[0, "Nada"], [T_BUM, "Estallar", false]]},
            ...trozosA,
            {instancia: i("Pizarra del plan"), nombre: "pizarra", en: [L(1), SUELO], plano: -5, acciones: [[0, "Vacia"], [TB + 200, "Dibujar", false]]},
            {instancia: i("Gaviota"), nombre: "gaviota_plan", en: [L(1) + 300, SUELO - 296], escala: 1.6, acciones: [[0, "Quieta"], [TB + 2900, "Comer con servilleta"]], claves: {opacidad: [[0, 0, "mantener"], [TB + 2700, 0, "suave"], [TB + 2900, 1]]}},
            {instancia: i("Fondo estacionamiento"), nombre: "fondo_estac", en: [L(2), SUELO], plano: -10},
            ...lluviaC,
            {instancia: i("Auto"), nombre: "auto", en: [L(2) + 20, SUELO - 20], escala: 0.9, plano: 1, acciones: [[0, "Quieto"], [T_CAE, "Aplastarse", false]]},
            {instancia: i("Trozo grande"), nombre: "trozo_cae", en: [L(2) + 40, -300], escala: 0.9, plano: 3, claves: {y: [[0, -300, "mantener"], [T_CAE - 500, -300, "entrar"], [T_CAE, SUELO - 170], [T_CAE + 120, SUELO - 150, "suave"], [T_CAE + 300, SUELO - 156]], rotacion: [[T_CAE - 500, -40], [T_CAE, 10]]}},
            {instancia: i("Público 1"), nombre: "pub1", en: [L(2) - 300, SUELO + 40], escala: EP, plano: 4, acciones: [[0, "Mirar arriba"], [TC + 500, "Cubrirse"]]},
            {instancia: i("Público 2"), nombre: "pub2", en: [L(2) + 290, SUELO + 50], escala: EP, plano: 4, espejo: true, acciones: [[0, "Mirar arriba"], [TC + 700, "Correr"]], claves: {x: [[0, L(2) + 290, "mantener"], [TC + 700, L(2) + 290], [TF, L(2) + 60]]}},
            {instancia: i("Gaviota"), nombre: "gaviota_huye", en: [L(2) + 200, 300], escala: 1.4, espejo: true, acciones: [[0, "Volar"]], claves: {x: [[0, L(2) + 300, "mantener"], [TC, L(2) + 300], [TF, L(2) - 500]], y: [[0, 300, "mantener"], [TC, 300], [TF, 160]]}},
        ],
        efectos: [
            // arena que salta con la explosion (de una vez) y humo que queda
            {tipo: "particulas", nombre: "Arena de la explosión", en: [BX, SUELO - 80], inicio: T_BUM, fin: T_BUM + 260, tasa: 260, vida: 1500, velocidad: 520, angulo: -90, dispersion: 70,
                gravedad: 520, tam_ini: 9, tam_fin: 4, color_ini: "#e7d3a6", color_fin: "#c2a777", sonido: "no_lleva"},
            {tipo: "particulas", nombre: "Humo de la explosión", en: [BX, SUELO - 120], inicio: T_BUM + 300, fin: TB, tasa: 10, vida: 2600, velocidad: 40, angulo: -95, dispersion: 40,
                gravedad: -14, tam_ini: 40, tam_fin: 130, color_ini: "#c9bca4", color_fin: "#8f877a", sonido: "no_lleva"},
        ],
        dialogos: [
            narrador("En 1970, en Oregón, intentaron deshacerse de una ballena muerta… con media tonelada de dinamita.", 150, TB - 150),
            narrador("El plan: volarla en pedacitos tan chicos que las gaviotas se encargaran del resto.", TB + 150, TC - 150),
            narrador("Un trozo enorme aplastó un auto recién comprado…", TC + 150, TF - 100),
            {texto: "¡OFERTA", desde: TC, hasta: T_CAE, estilo: "texto", en: [L(2) - 92, SUELO - 172], tamano: 15, color: "#b8302a", fuente: "sans", velocidad: 0, entrada: 0, salida: 0},
            {texto: "BALLENA!", desde: TC, hasta: T_CAE, estilo: "texto", en: [L(2) - 92, SUELO - 152], tamano: 15, color: "#b8302a", fuente: "sans", velocidad: 0, entrada: 0, salida: 0},
            {texto: "¡BUM!", desde: TB + 860, hasta: TC - 60, estilo: "texto", en: [L(1) - 100, SUELO - 600], tamano: 40, color: "#f2d86a", fuente: "serif", velocidad: 0, entrada: 150},
        ],
    };
}
PROBAR.forEach((c) => guardar(`estilo_${c}.json`, prueba(c)));
// ================================================================== ESTILO ELEGIDO: INFOGRAFIA PLANA (resto de la fase 2)
const P = ESTILOS.plano.partes;
const NARIZ = alcanzar([24, -206]), CARA = alcanzar([26, -214]);
// la camara de fotos en la mano de adelante, con su flash (se enciende con la accion "Foto")
const camaraFoto = (id) => id !== "del" ? [] : [rect("cam_cuerpo", -9, -116, 11, -100, "#2a2a2e"), {nombre: "cam_lente", en: [11, -108], circulo: {r: 5, lados: 12}, color: "#5a6a7a"},
    rect("cam_flash", -6, -121, 4, -116, "#d8d8d8"), {nombre: "cam_destello", en: [0, -122], circulo: {r: 26, lados: 16}, color: "rgba(255,255,230,0.9)"}];
// la pala: el mango sale de la mano siguiendo el antebrazo y la hoja va abajo (detras del brazo)
const pala = (id) => id !== "del" ? [] : [{nombre: "pala", detras: true, partes: [rect("pala_mango", -2, -128, 2, -40, "#9a6a44"),
    {nombre: "pala_hoja", color: "#8f9aa4", poligono: [[-12, -44], [12, -44], [10, -14], [0, -6], [-10, -14]]}]}];
const ACC_FOTO = [...ACC_PUBLICO,
    {nombre: "Taparse la nariz", dur: 1400, pose: (tl, d) => ({brazo_del: {rotacion: NARIZ.brazo}, antebrazo_del: {rotacion: NARIZ.antebrazo}, cabeza: {rotacion: -6 + 2 * S(fase(tl, d))}, cuerpo: {rotacion: -4}})},
    // sacar una foto: la camara a la cara y un destello cada vez
    {nombre: "Foto", dur: 1600, pose: (tl) => ({brazo_del: {rotacion: CARA.brazo}, antebrazo_del: {rotacion: CARA.antebrazo}, cam_destello: {opacidad: tl > 700 && tl < 820 ? 1 : 0}})}];
const N_FOTO = {...NEUTRO, cam_destello: {opacidad: 0}};

function camioneta() {      // pickup de los 70 de la Oficina de Carreteras (escudo propio, sin logo real); ruedas en y = 0
    const rueda = (n, x) => ({nombre: n, en: [x, -34], partes: [{nombre: `${n}_goma`, circulo: {r: 34, lados: 20}, color: "#1e1e22"}, {nombre: `${n}_llanta`, circulo: {r: 17, lados: 14}, color: "#c9ccd2"},
        rect(`${n}_rayo`, -2, -15, 2, 15, "#8a8d93")]});
    const partes = [
        {nombre: "cm_cuerpo", color: "#e8a23a", poligono: [[-300, -36], [-300, -110], [40, -110], [60, -190], [190, -190], [230, -118], [300, -106], [304, -36]]},
        {nombre: "cm_vidrio", color: "#bfe0ea", poligono: [[74, -180], [178, -180], [212, -122], [70, -122]]},
        rect("cm_caja_borde", -300, -118, 40, -108, "#c88830"), rect("cm_franja", -300, -80, 304, -72, "#f4ead2"),
        {nombre: "cm_escudo", en: [130, -88], circulo: {r: 14, lados: 6}, color: "#2e6a4a"}, {nombre: "cm_escudo_in", en: [130, -88], circulo: {r: 7, lados: 6}, color: "#f4ead2"},
        rect("cm_paragolpe", 296, -54, 312, -38, "#c9ccd2"), {nombre: "cm_faro", en: [296, -92], elipse: [7, 9], color: "#fff4c0"},
        // las palas en la caja
        trazo("cm_pala1", [[-260, -110], [-120, -170]], 5, "#9a6a44"), trazo("cm_pala2", [[-220, -110], [-60, -160]], 5, "#9a6a44"),
        rueda("cm_rueda1", -190), rueda("cm_rueda2", 190)];
    const N = {cm_rueda1: {rotacion: 0}, cm_rueda2: {rotacion: 0}};
    const ACC = [{nombre: "Quieta", dur: 1000, pose: () => ({})}, {nombre: "Andar", dur: 600, pose: (tl, d) => ({cm_rueda1: {rotacion: 360 * tl / d}, cm_rueda2: {rotacion: 360 * tl / d}})}];
    return {partes, N, ACC};
}
// cartel de carretera verde (el texto va en la escena); base del poste en 0,0
const cartelCarretera = () => [rect("cc_poste1", -110, -300, -96, 0, "#9aa0a6"), rect("cc_poste2", 96, -300, 110, 0, "#9aa0a6"),
    rect("cc_borde", -190, -420, 190, -250, "#f4f4f0"), rect("cc_panel", -182, -412, 182, -258, "#2e7a4e")];
// cartel de madera del parque, con una ballenita sonriente (el texto va en la escena)
const cartelParque = () => [rect("cp_poste1", -200, -300, -180, 0, "#7a5232"), rect("cp_poste2", 180, -300, 200, 0, "#7a5232"),
    rect("cp_tabla", -240, -440, 240, -250, "#a8743e"), rect("cp_tabla_borde", -240, -446, 240, -436, "#7a5232"),
    {nombre: "cp_ballena", color: "#5f8ab0", poligono: [[120, -270], [120, -310], [160, -326], [210, -310], [220, -280], [200, -266]]},
    {nombre: "cp_ballena_cola", color: "#5f8ab0", poligono: [[122, -288], [96, -310], [100, -270]]},
    {nombre: "cp_ballena_ojo", en: [190, -300], circulo: {r: 3, lados: 8}, color: "#1a1a1a"}, trazo("cp_ballena_sonrisa", [[196, -284], [206, -280], [214, -286]], 2, "#1a1a1a"),
    ...[0, 1, 2].map((k) => trazo(`cp_chorro${k}`, [[170, -328], [150 + k * 20, -360]], 3, "#8ab8e0"))];
function parque() {
    return [
        {nombre: "pq_cielo", rect: [X0, -1500, X1, -200], degradado: lineal([0, -1500], [0, -200], [[0, COL.cielo1], [1, COL.cielo2]])},
        {nombre: "pq_mar", rect: [X0, -260, X1, -200], color: COL.mar},
        {nombre: "pq_pasto", rect: [X0, -200, X1, 1100], degradado: lineal([0, -200], [0, 600], [[0, "#9cbf6a"], [1, "#7ea456"]])},
        {nombre: "pq_camino", color: "#d8c49a", poligono: [[-120, -200], [-60, -200], [260, 1100], [-40, 1100]]},
        ...[[-700, -200, 1], [-420, -230, 0.8], [520, -210, 1.1], [800, -190, 0.9]].map(([x, y, e], k) => ({nombre: `pq_arbol${k}`, partes: [rect(`pq_tronco${k}`, x - 14 * e, y - 160 * e, x + 14 * e, y, "#7a5232"),
            {nombre: `pq_copa${k}`, en: [x, y - 220 * e], circulo: {r: 110 * e, lados: 20}, color: "#4f8a4a"}, {nombre: `pq_copa${k}b`, en: [x - 50 * e, y - 170 * e], circulo: {r: 70 * e, lados: 16}, color: "#5e9a56"}]})),
        {nombre: "pq_banco", partes: [rect("pq_banco_asiento", 300, -80, 480, -66, "#9a6a44"), rect("pq_banco_respaldo", 300, -130, 480, -116, "#9a6a44"), rect("pq_banco_pata1", 310, -66, 320, 0, "#4a4a4a"), rect("pq_banco_pata2", 460, -66, 470, 0, "#4a4a4a")]},
    ];
}
// el monticulo de arena donde entierran lo que quedo (crece con escala_y en la escena); base en 0,0
const monticulo = () => [{nombre: "mo_arena", color: COL.arena2, poligono: pts2(Array.from({length: 17}, (_, i) => { const a = PI + i * PI / 16; return [260 * C(a), 120 * S(a)]; }))},
    {nombre: "mo_luz", color: COL.arena1, poligono: pts2(Array.from({length: 9}, (_, i) => { const a = PI + i * PI / 16; return [240 * C(a) + 10, 100 * S(a)]; }).concat([[10, -20]]))}];
// el puntero de la pizarra: la punta en 0,0 y el mango abajo a la derecha (la escena lo mueve con x, y)
const puntero = () => [{nombre: "pu_vara", color: "#c89a5a", poligono: [[0, -3], [360, 190], [366, 178], [4, 2]]}, {nombre: "pu_punta", en: [2, 0], circulo: {r: 6, lados: 10}, color: "#f4f2ea"},
    {nombre: "pu_mano", en: [380, 196], circulo: {r: 26, lados: 14}, color: "#e9c3a0"}];

const ba2 = ballena({restos: true}), cm = camioneta();
const ELEGIDOS = [
    conAcciones("Restos de ballena (plano)", P(ba2.partes), ba2.ACC, ba2.N),
    conAcciones("Camioneta de Carreteras (plano)", P(cm.partes), cm.ACC, cm.N),
    conAcciones("Trabajador con pala (plano)", P(persona({...TRABAJADOR, prop: pala})), ACC_TRABAJADOR, NEUTRO),
    conAcciones("Trabajador con pala 2 (plano)", P(persona({...TRABAJADOR, torso: "#4f8fb0", manga: "#4f8fb0", mangaLejos: "#437c9a", piel: "#c99a72", pielOsc: "#b0835e", prop: pala})), ACC_TRABAJADOR, NEUTRO),
    conAcciones("Turista con cámara (plano)", P(persona({...PUBLICO[1], prop: camaraFoto})), ACC_FOTO, N_FOTO),
    conAcciones("Reportero con cámara (plano)", P(persona({...PUBLICO[3], torso: "#5a6a7a", manga: "#5a6a7a", mangaLejos: "#4a5866", prop: camaraFoto})), ACC_FOTO, N_FOTO),
    ...PUBLICO.map((r, k) => conAcciones(`Curioso ${k + 1} (plano)`, P(persona(r)), ACC_FOTO, NEUTRO)),
    {tipo: "asset", nombre: "Cartel de carretera (plano)", partes: [{nombre: "cartel_carretera", partes: P(cartelCarretera())}]},
    {tipo: "asset", nombre: "Cartel del parque (plano)", partes: [{nombre: "cartel_parque", partes: P(cartelParque())}]},
    {tipo: "asset", nombre: "Montículo de arena (plano)", partes: [{nombre: "monticulo", partes: P(monticulo())}]},
    {tipo: "asset", nombre: "Puntero (plano)", partes: [{nombre: "puntero", partes: P(puntero())}]},
    {tipo: "asset", nombre: "Fondo parque (plano)", partes: [{nombre: "parque_plano", partes: P(parque())}]},
];
ELEGIDOS.forEach((a, k) => guardar(`asset_${String(ASSETS.length + k + 1).padStart(2, "0")}.json`, a));

// ================================================================== GALERIA DEL ESTILO ELEGIDO (para revisar la fase 2), 3 s por plano
const TG = 3000, G = (k) => 360 + k * LUGAR, ep = 1.35;
const o = (asset, nombre, x, y, escala, acciones, extra = {}) => ({instancia: `${asset} (plano)`, nombre, en: [x, y], escala, ...(acciones ? {acciones} : {}), ...extra});
const GAL = [
    {fondo: "Fondo playa", titulo: "La playa: olor, curiosos, cartel y camioneta", cam: [G(0), 900, 0.68]},
    {fondo: "Fondo playa", titulo: "El detonador y la explosión", cam: [G(1), 900, 0.68]},
    {fondo: null, titulo: "La pizarra del plan, con puntero", cam: [G(2), 600, 0.66]},
    {fondo: "Fondo dunas", titulo: "El público y la prensa en las dunas", cam: [G(3), 880, 0.8]},
    {fondo: "Fondo estacionamiento", titulo: "El auto aplastado", cam: [G(4), 880, 0.8]},
    {fondo: "Fondo playa", titulo: "Los restos: gaviotas que huyen y palas", cam: [G(5), 900, 0.68]},
    {fondo: "Fondo parque", titulo: "El parque de hoy", cam: [G(6), 880, 0.8]},
];
const PZ = [[-310, -600], [-170, -590], [-60, -590], [65, -590], [175, -610], [255, -590], [370, -610], [-75, -430]];    // los pasos de la pizarra
const t2 = (k) => 2 * TG + 100 + k * 330 + 150;
guardar("galeria_plano.json", {
    tipo: "escena", nombre: "0. Galería (plano)", duracion: TG * GAL.length, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: Object.fromEntries(["x", "y", "zoom"].map((c, j) => [c, GAL.map((g, i) => [TG * i, g.cam[j], "mantener"])]))},
    objetos: [
        ...GAL.map((g, i) => g.fondo ? o(g.fondo, `fondo_${i}`, G(i), SUELO, 1, null, {plano: -10}) : null).filter(Boolean),
        // 0. la ballena huele; dos curiosos se tapan la nariz; el cartel; llega la camioneta
        o("Ballena", "ballena0", G(0) - 30, SUELO - 40, 0.62, [[0, "Oler"]]),
        o("Cartel de carretera", "cartel0", G(0) + 300, SUELO + 20, 0.8, null, {plano: 2}),
        o("Curioso 1", "cur0a", G(0) - 280, SUELO + 80, ep, [[0, "Taparse la nariz"]], {plano: 3}),
        o("Curioso 3", "cur0b", G(0) - 160, SUELO + 90, ep, [[0, "Taparse la nariz"]], {plano: 3}),
        o("Camioneta de Carreteras", "camioneta0", G(0) + 600, SUELO + 100, 0.7, [[0, "Andar"], [1800, "Quieta"]], {plano: 4, espejo: true, claves: {x: [[0, G(0) + 700], [1800, G(0) + 200, "suave"]]}}),
        // 1. el detonador y la explosion
        o("Ballena", "ballena1", G(1) - 30, SUELO - 40, 0.62, [[0, "Quieta"], [TG + 1500, "Sacudida", false]]),
        o("Detonador", "detonador1", G(1) - 140, SUELO + 53, 0.9, [[0, "Arriba"], [TG + 1350, "Bajar", false]], {plano: 3}),
        o("Trabajador", "trabajador1", G(1) - 232, SUELO + 90, ep, [[0, "Quieto"], [TG + 850, "Detonar", false]], {plano: 4}),
        o("Explosión", "explosion1", G(1) - 30, SUELO - 40, 1.0, [[0, "Nada"], [TG + 1500, "Estallar", false]], {plano: 5}),
        // 2. la pizarra se dibuja y el puntero toca cada paso; la gaviota con servilleta
        o("Pizarra del plan", "pizarra2", G(2), SUELO, 1, [[0, "Vacia"], [2 * TG + 100, "Dibujar", false]], {plano: -5}),
        o("Puntero", "puntero2", G(2) + PZ[0][0], SUELO + PZ[0][1] + 20, 1, null, {plano: 3, claves: {x: PZ.map(([x], k) => [t2(k), G(2) + x, "suave"]), y: PZ.map(([, y], k) => [t2(k), SUELO + y + 20, "suave"])}}),
        o("Gaviota", "gaviota2", G(2) + 300, SUELO - 296, 1.6, [[0, "Comer con servilleta"]]),
        // 3. el publico y la prensa miran desde lejos; la ballena chiquita en la playa del fondo
        o("Ballena", "ballena3", G(3) + 60, SUELO - 250, 0.12, [[0, "Quieta"]], {plano: -9}),
        o("Curioso 2", "cur3a", G(3) - 260, SUELO + 40, ep, [[0, "Mirar arriba"]], {plano: 3}),
        o("Reportero con cámara", "rep3", G(3) - 80, SUELO + 60, ep, [[0, "Foto"]], {plano: 3}),
        o("Curioso 4", "cur3b", G(3) + 120, SUELO + 50, ep, [[0, "Espanto"]], {plano: 3}),
        o("Curioso 1", "cur3c", G(3) + 280, SUELO + 70, ep, [[0, "Cubrirse"]], {plano: 3}),
        // 4. el auto aplastado
        o("Auto", "auto4", G(4) + 20, SUELO - 20, 0.9, [[0, "Quieto"], [4 * TG + 1000, "Aplastarse", false]], {plano: 1}),
        o("Trozo grande", "trozo4", G(4) + 40, SUELO - 156, 0.9, null, {plano: 3, claves: {y: [[0, -300, "mantener"], [4 * TG + 500, -300, "entrar"], [4 * TG + 1000, SUELO - 170], [4 * TG + 1300, SUELO - 156]]}}),
        // 5. los restos: las gaviotas se van, dos trabajadores palean, el monticulo crece
        o("Restos de ballena", "restos5", G(5) - 30, SUELO - 40, 0.62, [[0, "Oler"]]),
        o("Montículo de arena", "monticulo5", G(5) + 280, SUELO + 60, 0.8, null, {plano: 2, claves: {escala_y: [[0, 0.3, "mantener"], [5 * TG, 0.3, "suave"], [6 * TG, 1]]}}),
        o("Trabajador con pala", "pala5a", G(5) - 260, SUELO + 90, ep, [[0, "Palear"]], {plano: 4}),
        o("Trabajador con pala 2", "pala5b", G(5) + 60, SUELO + 100, ep, [[0, "Palear"]], {plano: 4, espejo: true}),
        ...[0, 1, 2].map((k) => o("Gaviota", `gav5_${k}`, G(5) - 100 + k * 120, 500 - k * 60, 1.4, [[0, "Volar"]], {plano: 5, claves: {x: [[0, G(5) - 100 + k * 120], [6 * TG, G(5) + 500 + k * 160]], y: [[0, 500 - k * 60], [6 * TG, 200 - k * 60]]}})),
        // 6. el parque de hoy: el cartel y un turista que saca una foto
        o("Cartel del parque", "cartel6", G(6) - 40, SUELO - 40, 1.0, null, {plano: 1}),
        o("Turista con cámara", "turista6", G(6) + 300, SUELO + 60, ep, [[0, "Foto"]], {plano: 3, espejo: true}),
    ],
    dialogos: [
        ...GAL.map((g, i) => ({texto: g.titulo, desde: TG * i + 100, hasta: TG * (i + 1) - 100, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 22, color: "#2a2a3a", fuente: "sans", velocidad: 0})),
        {texto: "PLAYA = CARRETERA", desde: 100, hasta: TG - 100, estilo: "texto", en: [G(0) + 300 - 132, SUELO + 20 - 316], tamano: 26, color: "#f4f4f0", fuente: "sans", velocidad: 0},
        {texto: "PARQUE MEMORIAL DE LA", desde: 6 * TG + 100, hasta: 7 * TG - 100, estilo: "texto", en: [G(6) - 40 - 220, SUELO - 40 - 420], tamano: 22, color: "#fff4dc", fuente: "serif", velocidad: 0},
        {texto: "BALLENA EXPLOSIVA", desde: 6 * TG + 100, hasta: 7 * TG - 100, estilo: "texto", en: [G(6) - 40 - 220, SUELO - 40 - 386], tamano: 26, color: "#fff4dc", fuente: "serif", velocidad: 0},
    ],
});
console.log(`escrito en ${DIR}: ${ASSETS.length + ELEGIDOS.length} assets, ${PROBAR.length} pruebas de estilo y la galeria`);
