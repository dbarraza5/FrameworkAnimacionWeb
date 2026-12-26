// "Sin una gota" (Vuelo 143, 1983), fase 2 (segunda vuelta): el gancho en PAPEL RECORTADO 2D, pedido por el usuario
// (2026-12-23, "es mejor en 2d papel recortado"). Dos variantes de color: P1 de dia y P2 al atardecer.
// Plan: documento/planeacion_vuelo143.md · guion: documento/guion_vuelo143.md (escena 1).
// Planos (cada uno en el cuadro 0..720 x 0..1280; montar() los pone uno detras de otro):
//   A (0–3,5 s) el 767 de perfil sobre las nubes; el motor izquierdo (el del lado que vemos) echa humo
//   B (3,5–6 s) el ventilador de ese motor, de frente y de cerca: las aspas se frenan hasta pararse
//   C (6–8,6 s) el avion de frente: ahora se para el derecho (a la izquierda de la pantalla)
//   D (8,6–12 s) de perfil, mas lejos: baja la nariz y planea; el indicador de combustible en blanco
//   node herramientas/ejemplos/vuelo143/gancho_papel.mjs  ->  escena_p1.json, escena_p2.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r1, T0, texto, sv} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {R, C, E, P, G, lin, rad2, curva, pista, sombras, giro, perfil, frente, bocanadas, cielo, nubes, nubesSueltas, franja, VARIANTES, LUZ} from "./mundo.mjs";
import {sol, rayos, resplandor, vineta, turb, barrido} from "../comun/luz.mjs";
// variante "vector con luz" (2026-12-24): sol con rayos, turbulencia, borde de luz y una nube que tapa el primer corte
const esLuz = (K) => !!K.cieloMedio;
const LUZ_SOL = "255,190,130";
const DIR = path.dirname(fileURLToPath(import.meta.url));

const TA = 3500, TB = 2500, TC = 2600, TD = 4800, FIN = TA + TB + TC + TD;   // 13,4 s (TD era 3400: en la fase 7 se alargo para que entre la voz)
const HUMO_A = 1800, PARA_B = [200, 2100], PARA_C = [500, 2300], BAJA_D = 300, INDICA = TA + TB + TC + 100;
// ================================================================ planos
function planoA(K) {
    if (esLuz(K)) return (dur) => [cielo(K), ...sol("sol", 590, 770, 58, {luz: LUZ_SOL}), ...rayos("rayo", 590, 770, dur, LUZ_SOL), ...nubesSueltas(K, dur), ...nubes(K, dur),
        perfil("av", K, {x: 318, y: 560, e: 0.9, claves: {y: pista(dur, (t) => r1(560 + 8 * turb(t))), x: pista(dur, (t) => r1(318 + 3 * turb(t, 4))), rotacion: pista(dur, (t) => r1(1.1 * turb(t + 200, 2) * 10) / 10)},
            humo: bocanadas("hA", HUMO_A, -8, 60, 300, -20, dur)}), vineta("vin", 0.4), franja(), barrido("barr_a", dur, "entra", [K.nube1, K.nube2])];
    return (dur) => sombras([cielo(K), ...nubesSueltas(K, dur), ...nubes(K, dur),
        perfil("av", K, {x: 318, y: 560, e: 0.9, claves: {y: pista(dur, (t) => 560 + 5 * Math.sin(t / 500))},
            humo: bocanadas("hA", HUMO_A, -8, 60, 300, -20, dur)}), franja()]);
}
function planoB(K) {
    // el ventilador gigante, un poco de costado (escala_x 0,92); detras, el cielo y una capa de nubes que pasa rapido
    return (dur) => {
        const f = pista(dur, giro(PARA_B[0], PARA_B[1], 9), 40);
        const aspas = G("bf_aspas", [0, 0], Array.from({length: 16}, (_, i) => G(`bf_a${i}`, [0, 0], [P(`bf_a${i}p`, curva([[-14, -30], [14, -30], [40, -270], [-6, -272]], 2), K.aspa,
            {degradado: lin([0, -30], [0, -270], [[0, K.fusLuz], [1, K.aspa]])})], {rotacion: i * 22.5})), {claves: {rotacion: f}});
        return sombras([cielo(K), ...(esLuz(K) ? [resplandor("halo_b", 660, 980, 520, LUZ_SOL, 0.5)] : []), ...nubes(K, dur, 1080, 1.4),
            G("bf", [380, 600], [C("bf_cap", 0, 0, 330, K.motor, 48, {degradado: rad2(330, [[0, K.fusLuz], [0.85, K.motor], [1, K.alaSombra]])}),
                C("bf_labio", 0, 0, 300, K.fusLuz, 48), C("bf_hueco", 0, 0, 286, K.ventana, 48), aspas,
                C("bf_cono", 0, 0, 62, K.fusLuz, 32, {degradado: rad2(62, [[0, "#ffffff"], [1, K.alaSombra]])}), P("bf_esp", curva([[-6, -40], [10, -30], [4, 8], [-10, 0]], 2), K.ventana, {opacidad: 0.5})],
                {escala_x: 0.92}),
            ...bocanadas("hB", 0, 600, 740, 260, -40, dur, 6, "#6a6a6e"), franja(),
            ...(esLuz(K) ? [vineta("vin", 0.45), barrido("barr_b", dur, "sale", [K.nube1, K.nube2])] : [])]);
    };
}
function planoC(K) {
    return (dur) => sombras([cielo(K), ...(esLuz(K) ? sol("sol", 520, 880, 44, {luz: LUZ_SOL}) : []), ...nubes(K, dur, 960, 1.1),
        frente("fr", K, {x: 360, y: 600, e: 0.78, aspasI: [[0, 0]], aspasD: pista(dur, giro(PARA_C[0], PARA_C[1]), 40),
            humo: bocanadas("hC", PARA_C[0], -150, 40, 0, -46, dur, 6)}), ...(esLuz(K) ? [vineta("vin", 0.4)] : []), franja()]);
}
function planoD(K) {
    const op = (t) => sv((t - 100) / 250);
    const tb = (t, s = 0) => (esLuzD ? turb(t, s) : 0);
    let esLuzD = false;
    return (dur) => { esLuzD = esLuz(K); return [...sombras([cielo(K), ...(esLuzD ? [...sol("sol", 190, 800, 52, {luz: LUZ_SOL}), ...rayos("rayo", 190, 800, dur, LUZ_SOL, {desde: -120})] : []), ...nubesSueltas(K, dur), ...nubes(K, dur, 940, 0.9),
        perfil("avd", K, {x: 380, y: 700, e: 0.62, claves: {rotacion: pista(dur, (t) => r1((-5 * sv((t - BAJA_D) / 1600) + 0.9 * tb(t + 200, 2)) * 10) / 10), y: pista(dur, (t) => r1(700 + 50 * sv((t - BAJA_D) / dur) + 6 * tb(t)))}}),
        // el indicador de combustible: marco y vidrio (las rayas rojas son texto)
        G("indicador", [360, 330], [R("ind_m", -170, -70, 170, 70, "#1a1c20"), R("ind_v", -150, -30, 150, 54, "#0a0c0e")], {claves: {opacidad: pista(dur, op)}}), ...(esLuzD ? [vineta("vin", 0.4)] : []), franja()])]; };
}

// ================================================================ textos (tiempos absolutos de la escena)
const SUB = {fuente: "sans", color: "#ffffff", sombra: "rgba(2,2,2,0.95)", resplandor: 12, entrada: 160, vertical: "abajo"};
const ROT = {fuente: "sans", sombra: "rgba(0,0,0,0.85)", resplandor: 8, entrada: 200, vertical: "centro", color: "#ffffff"};
function textos() {
    const l = [texto("VUELO 143 · 23 DE JULIO DE 1983", 300, 4200, 0.1, 34, ROT),
        texto("~12.500 m · 69 PERSONAS", 4300, INDICA, 0.1, 40, {...ROT, color: "#ffd166"}),
        texto("COMBUSTIBLE", INDICA + 100, FIN, 0.235, 24, {...ROT, color: "#c8ccd2", entrada: 60}),
        texto("SIN COMBUSTIBLE", INDICA + 600, FIN, 0.1, 46, {...ROT, color: "#ff4a3a"}),
        texto("A doce mil metros, se apagaron\nlos dos motores", 200, 4300, 0.87, 40, SUB),
        texto("de un Boeing 767\ncon sesenta y nueve personas.", 4400, 7900, 0.87, 40, SUB),
        texto("No quedaba ni una gota\nde combustible.", 8000, 10300, 0.87, 40, SUB),
        texto("Y nadie a bordo lo sabía.", 10400, FIN, 0.87, 40, SUB)];
    for (let t = INDICA + 200; t < FIN; t += 700) l.push(texto("— — —", t, Math.min(FIN, t + 450), 0.27, 54, {...ROT, color: "#ff3a2a", entrada: 60, resplandor: 14}));
    return l;
}

// ================================================================ variantes de color
function escena(clave) {
    const V = VARIANTES[clave], K = V.K;
    const planos = [{dur: TA, objs: planoA(K), de: [360, 640, 1.0], a: [340, 640, 1.04]},
        {dur: TB, objs: planoB(K), de: [360, 640, 1.0], a: [360, 640, 1.08]},
        {dur: TC, objs: planoC(K), de: [360, 640, 1.0], a: [360, 640, 1.05]},
        {dur: TD, objs: planoD(K), de: [360, 640, 1.0], a: [360, 660, 1.0]}];
    const {escena: e} = montar(V.nombre, planos, {dialogos: (p, t, k) => (k ? [] : textos()), estilo: esLuz(K) ? {contraste: 1.05, brillo: 0.02} : {papel: {intensidad: 0.08, fibras: 0.45, escala: 1}}});
    if (esLuz(K)) e.camara.temblor = [{desde: 0, hasta: FIN, amplitud: 1.3, entrada: 300, decae: false}];
    return e;
}
for (const k of Object.keys(VARIANTES)) {
    const e = escena(k), f = `escena_${k.toLowerCase()}.json`;
    fs.writeFileSync(path.join(DIR, f), JSON.stringify(e));
    console.log(f, Math.round(JSON.stringify(e).length / 1024), "KB,", e.duracion, "ms,", e.objetos.length, "objetos");
}
