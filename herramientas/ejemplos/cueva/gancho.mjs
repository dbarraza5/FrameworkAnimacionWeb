// Fase 2: prueba de estilo. Solo la escena 1, el gancho de "Trece" (vertical 720x1280). Escribe escena_1.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r2, S, C, PI, T0, curva, cinta, tinta, pieza, rot, azarDe, radial, vertical, mezcla, borde, capa, estalactita, sentado, sombraDe, buzo} from "./mundo.mjs";
import {ponerVoz} from "./voz.mjs";
import {EFECTOS, suave} from "./ambiente.mjs";
import {TRECE as G, R, pared, repisa, techo} from "./repisa.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
// el narrador habla desde el cuadro 0; el buzo rompe el agua en "en esta cueva" y encuentra a los niños al terminar "si siguen vivos"
const SALE = 3600, FIN = 18800, TITULO = 16100;

// ---------------------------------------------------------------- la luz: [t, x, y, tamaño, intensidad]
const K = [[0, 340, 900, 0.3, 0], [SALE, 320, 800, 0.4, 0], [SALE + 350, 120, 270, 0.5, 0.9], [4650, 360, 205, 0.52, 1], [5400, 590, 270, 0.5, 1], [6150, 400, 200, 0.5, 1], [6900, 575, 285, 0.5, 1], [7500, 560, 520, 0.55, 1], [8700, 556, 526, 0.6, 1],
    [9500, 400, 560, 0.72, 1], [10300, 180, 600, 0.8, 1], [11200, 250, 650, 1.05, 1], [12300, 360, 600, 1.62, 1], [14400, 360, 590, 1.7, 1], [15900, 360, 560, 0.5, 0.35], [16500, 360, 560, 0.3, 0], [FIN, 360, 560, 0.3, 0]];
const sv = (u) => u * u * (3 - 2 * u);
const luz = (t) => { let i = 0; while (i < K.length - 2 && t >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], u = sv(Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))); const v = [1, 2, 3, 4].map((j) => a[j] + (b[j] - a[j]) * u);
    return {x: v[0] + 7 * S(t / 410) + 4 * S(t / 173), y: v[1] + 6 * S(t / 530 + 1), e: v[2], i: v[3]}; };
const TS = []; for (let t = 0; t <= FIN; t += 80) TS.push(t);
const pista = (f, d = 100) => { const l = TS.map((t) => [t, Math.round(f(t) * d) / d, "lineal"]); return l.filter((k, i) => !i || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]); };

// ---------------------------------------------------------------- los trece: tres filas sobre el barro
const z = azarDe(77);
const llega = ([x, y, e]) => { for (let t = SALE + 400; t < 13000; t += 40) { const l = luz(t); if (Math.hypot(x - l.x, y - 120 * e - l.y) < 165 * l.e) return t; } return 12300; };
const gente = G.map((g, i) => ({g, i, t: Math.round(llega(g) + z() * 160), fase: z()}));
const persona = ({g: [x, y, e, o], i, t, fase}) => ({nombre: `nino_${i}`, en: [x, y], partes: [sentado(`n${i}_`, {...o, e}, {sube: t, fin: FIN, fase})]});
// la sombra se corre al lado contrario de la luz
const sombra = ({g: [x, y, e], i}) => ({nombre: `sombra_${i}`, en: [x, y], opacidad: 0.5, partes: [sombraDe(`s${i}_`, e * 1.04)],
    claves: {x: pista((t) => x + Math.max(-34, Math.min(34, (x - luz(t).x) * 0.16)), 10), y: pista((t) => y - 10 - Math.max(0, Math.min(20, (luz(t).y - y + 200) * 0.06)), 10)}});

// ---------------------------------------------------------------- la cueva, por capas de papel
const fondo = pared(z);
// el agua: franjas de papel que se mecen
const agua = (n, y, color, per, amp, sem, extra = []) => ({nombre: n, en: [0, 0], partes: [...capa(n + "_p", [...curva(Array.from({length: 24}, (_, i) => [-300 + i * 58, y + (i % 2 ? 7 : -7) * (0.7 + 0.5 * S(i * sem))]), 4, false), [1034, 1700], [-300, 1700]], color, {}, [0, -7]), ...extra],
    claves: {x: Array.from({length: Math.floor(FIN * 2 / per) + 1}, (_, i) => [i * per / 2, i % 2 ? amp : -amp, "suave"]), y: Array.from({length: Math.floor(FIN * 2 / per - 0.5) + 1}, (_, i) => [r2(i * per / 2 + per / 4), i % 2 ? 3 : -3, "suave"])}});
// reflejo de la linterna en el agua: rayitas calidas que siguen a la luz
const reflejo = {nombre: "reflejo", en: [0, 0], mezcla: "suma", claves: {x: pista((t) => luz(t).x * 0.8 + 70, 10), opacidad: pista((t) => luz(t).i * 0.55 * Math.min(1, luz(t).e))}, partes: Array.from({length: 13}, (_, i) => { const y = 866 + i * 17, w = 120 - i * 4 + 40 * z(), dx = (z() - 0.5) * 50, per = 900 + z() * 900;
    return {...tinta(`rf${i}`, [[-w, 0], [0, 2], [w, 0]], 7, i % 2 ? "#a8743c" : "#7c6a4c"), en: [dx, y], pivote: [0, 0], claves: {escala_x: Array.from({length: Math.ceil(FIN / per) + 1}, (_, k) => [Math.round(k * per), k % 2 ? 0.55 : 1.1, "suave"])}}; })};

// ---------------------------------------------------------------- oscuridad con un agujero de luz, y el haz
const E = (f) => pista(f, 1000), OSC = (a) => `rgba(3,6,14,${a})`, GR = 9000;
const velo = {nombre: "velo", en: [360, 640], pivote: [0, 0], rect: [-GR, -GR, GR, GR], color: OSC(0.97), borde: T0,
    degradado: radial([0, 0], 250, [[0, OSC(0)], [0.45, OSC(0.06)], [0.72, OSC(0.45)], [0.9, OSC(0.86)], [1, OSC(0.965)]]),
    claves: {x: pista((t) => luz(t).x, 10), y: pista((t) => luz(t).y, 10), escala_x: E((t) => Math.max(0.12, luz(t).e * (0.25 + 0.75 * luz(t).i))), escala_y: E((t) => Math.max(0.12, luz(t).e * (0.25 + 0.75 * luz(t).i) * 0.98))}};
const apaga = {nombre: "apaga", en: [360, 640], rect: [-900, -1200, 900, 1200], color: OSC(0.97), borde: T0, claves: {opacidad: pista((t) => 1 - Math.min(1, luz(t).i * 1.1))}};
const calido = {nombre: "calido", en: [360, 640], pivote: [0, 0], circulo: {r: 250, lados: 40}, color: "#ffcf86", borde: T0, mezcla: "suma", degradado: radial([0, 0], 250, [[0, "rgba(255,206,128,0.34)"], [0.5, "rgba(255,180,96,0.15)"], [1, "rgba(255,160,80,0)"]]),
    claves: {x: pista((t) => luz(t).x, 10), y: pista((t) => luz(t).y, 10), escala_x: E((t) => Math.max(0.05, luz(t).e)), escala_y: E((t) => Math.max(0.05, luz(t).e)), opacidad: pista((t) => luz(t).i)}};
// buzo 1: sube del agua; las linternas del casco estan ~150 px arriba de su linea
const YB = 1112, hunde = (t) => 330 * sv(Math.max(0, Math.min(1, (t - 14700) / 1700))), subeBuzo = (t) => YB + hunde(t) + (t < SALE - 500 ? 330 : t > SALE + 500 ? 0 : 330 * (1 - sv((t - SALE + 500) / 1000))) + 5 * S(t / 620);
const XB = 330, giro = (t) => Math.max(-9, Math.min(9, (luz(t).x - XB) * 0.035));
const haz = (n, dx) => ({nombre: n, en: [XB, 900], pivote: [0, 0], poligono: [[-7, 0], [7, 0], [62, -100], [-62, -100]], color: "#ffe2a8", borde: T0, mezcla: "suma",
    degradado: vertical(0, -100, [[0, "rgba(255,232,180,0.5)"], [0.35, "rgba(255,220,150,0.16)"], [1, "rgba(255,210,130,0.0)"]]),
    claves: (() => { const o = (t) => { const p = rot([dx, -158], giro(t) * PI / 180); return [XB + p[0], subeBuzo(t) + p[1]]; }, d = (t) => [luz(t).x - o(t)[0], luz(t).y - o(t)[1]];
        return {x: pista((t) => o(t)[0], 10), y: pista((t) => o(t)[1], 10), rotacion: pista((t) => Math.atan2(d(t)[0], -d(t)[1]) * 180 / PI, 10), escala_y: E((t) => Math.hypot(...d(t)) / 100), escala_x: E((t) => 0.4 + luz(t).e * 1.5), opacidad: pista((t) => luz(t).i * 0.8)}; })()});
const buzo1 = {nombre: "buzo_1", en: [XB, YB], pivote: [0, 0], partes: buzo("z1_"), claves: {y: pista(subeBuzo, 10), rotacion: pista(giro, 10)}};
const S2 = 6000, buzo2 = {nombre: "buzo_2", en: [598, 1012], pivote: [0, 0], escala: 0.62, rotacion: -5, partes: buzo("z2_", {borde: "#3d6d8a"}), claves: {y: [[0, 1240, "mantener"], [S2, 1240, "salir"], [S2 + 1100, 1004, "suave"], [S2 + 2600, 1016, "suave"], [S2 + 4400, 1008, "suave"], [S2 + 6600, 1016, "suave"], [14500, 1010, "suave"], [16100, 1250]]}};
// resplandor bajo el agua antes de salir (desde el cuadro 0)
const bajo = {nombre: "bajo_agua", en: [XB, 1180], pivote: [0, 0], mezcla: "suma", circulo: {r: 300, lados: 40}, color: "#5fd0c8", borde: T0, degradado: radial([0, 0], 300, [[0, "rgba(190,255,236,0.85)"], [0.2, "rgba(80,190,186,0.5)"], [0.6, "rgba(24,92,112,0.2)"], [1, "rgba(10,50,70,0)"]]),
    claves: {y: [[0, 1230, "suave"], [SALE, 960, "salir"], [SALE + 500, 930]], x: [[0, 420, "suave"], [SALE, XB]], escala_x: [[0, 0.55, "suave"], [SALE, 1.15, "salir"], [SALE + 600, 1.6]], escala_y: [[0, 0.4, "suave"], [SALE, 0.75, "salir"], [SALE + 600, 0.5]], opacidad: [[0, 0.55, "suave"], [SALE - 150, 1, "salir"], [SALE + 650, 0]]}};
const burbujas = {nombre: "burbujas", en: [0, 0], mezcla: "suma", partes: Array.from({length: 16}, (_, i) => { const t0 = z() * (SALE - 400), x = XB + (z() - 0.5) * 150 + 40, r = 3 + 7 * z(); return {nombre: `bu${i}`, en: [x, 1200], circulo: {r, lados: 12}, color: "rgba(160,240,230,0.6)", borde: T0,
    claves: {y: [[0, 1230, "mantener"], [t0, 1230, "lineal"], [t0 + 900, 900 + 60 * z()]], x: [[t0, x, "suave"], [t0 + 450, x + 14, "suave"], [t0 + 900, x - 8]], opacidad: [[0, 0, "mantener"], [t0, 0.7, "lineal"], [t0 + 800, 0.6], [t0 + 900, 0]]}}; })};
// ondas y salpicadura al romper el agua
const onda = (n, x, y, t, R0, dur, o = 0.8) => ({nombre: n, en: [x, y], pivote: [0, 0], poligono: cinta(Array.from({length: 41}, (_, i) => [100 * C(i * PI / 20), 26 * S(i * PI / 20)]), () => 1.8).map(([a, b]) => [r2(a), r2(b)]), color: "#8fd8da", borde: T0,
    claves: {escala_x: [[0, 0.05, "mantener"], [t, 0.1, "salir"], [t + dur, R0]], escala_y: [[0, 0.05, "mantener"], [t, 0.1, "salir"], [t + dur, R0]], opacidad: [[0, 0, "mantener"], [t, o, "lineal"], [t + dur, 0]]}});
const salpica = {nombre: "salpica", en: [0, 0], partes: Array.from({length: 26}, (_, i) => { const a = -PI / 2 + (z() - 0.5) * 2.1, v = 130 + 230 * z(), x = XB + (z() - 0.5) * 110, d = 620 + 300 * z(), t0 = SALE - 120 + z() * 160, X = x + v * C(a), Y = 915 + v * S(a); return {nombre: `sp${i}`, en: [x, 920], circulo: {r: 1.5 + 3.2 * z(), lados: 10}, color: i % 3 ? "#9fe0e0" : "#ffe9c0", borde: T0,
    claves: {x: [[t0, x, "lineal"], [t0 + d, r2(x + (X - x) * 1.6)]], y: [[t0, 920, "salir"], [t0 + d * 0.42, r2(Y), "entrar"], [t0 + d, 950]], opacidad: [[0, 0, "mantener"], [t0, 1, "mantener"], [t0 + d * 0.8, 0.8, "lineal"], [t0 + d, 0]]}}; })};
// gotas que caen del techo
const gota = (i, x, y0, y1, t) => [{nombre: `gota_${i}`, en: [x, y0], poligono: curva([[0, -13, 1], [4, -1], [0, 5], [-4, -1]], 4).map((p) => p.map(r2)), color: "#b9ecf2", borde: T0, claves: {y: [[0, y0, "mantener"], [t, y0, "entrar"], [t + 420, y1]], opacidad: [[0, 0, "mantener"], [t, 0.9, "mantener"], [t + 420, 0, "mantener"]]}}, onda(`gota_o${i}`, x, y1, t + 420, 0.62, 900, 0.6)];
const GOTAS = [[0, 180, 700, 930, 60], [1, 560, 640, 960, 620], [2, 120, 700, 940, 2300], [3, 640, 690, 925, 9200], [4, 70, 690, 935, 12000], [5, 655, 690, 930, 14200], [6, 250, 690, 915, 15500], [7, 360, 420, 930, 16800]];
// roca muy cercana, casi negra, con un filo azul: enmarca el plano
const marco = {nombre: "marco", en: [0, 0], partes: [
    ...[[[[-300, 700], ...borde(0, 1, () => 0, 1, 9, 3).slice(0, 0), [40, 760], [22, 850], [70, 930], [38, 1030], [96, 1120], [60, 1230], [120, 1330], [100, 1500], [-300, 1500]], "ma"], [[[1020, 620], [690, 720], [712, 820], [664, 900], [690, 1010], [640, 1100], [668, 1210], [606, 1320], [640, 1500], [1020, 1500]], "mb"]]
        .flatMap(([p, n]) => [pieza(n + "l", curva(p, 4), "#23465c"), pieza(n, curva(p, 4).map(([x, y]) => [x + (n === "ma" ? -6 : 6), y + 5]), "#060c16")])]};

// trece lucecitas debajo del titulo: una por cada uno (la idea que se repite en toda la historia)
const luces = {nombre: "luces", en: [0, 0], mezcla: "suma", partes: Array.from({length: 13}, (_, i) => { const x = 360 + (i - 6) * 33, t = TITULO + 700 + i * 95; return {nombre: `lu${i}`, en: [x, 672 + 5 * S(i * 1.9)], pivote: [0, 0], partes: [
        {nombre: `lu${i}h`, circulo: {r: 24, lados: 20}, color: "#ffc46a", borde: T0, degradado: radial([0, 0], 24, [[0, "rgba(255,196,106,0.75)"], [1, "rgba(255,170,80,0)"]])}, {nombre: `lu${i}c`, circulo: {r: 5, lados: 12}, color: "#fff0cc", borde: T0}],
    claves: {opacidad: [[0, 0, "mantener"], [t, 0, "salir"], [t + 160, 1, "suave"], [t + 500, 0.85]], escala_x: [[0, 0.4, "mantener"], [t, 0.4, "salir"], [t + 160, 1.35, "suave"], [t + 480, 1]], escala_y: [[0, 0.4, "mantener"], [t, 0.4, "salir"], [t + 160, 1.35, "suave"], [t + 480, 1]]}}; })};

// ---------------------------------------------------------------- textos
const T = (texto, desde, hasta, fy, tamano = 34, color = "#ffffff", extra = {}) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color, alinear: "centro", velocidad: 0, entrada: 160, fuente: "sans", sombra: "rgba(2,5,12,0.95)", resplandor: 12, ...extra});
const SUB = 0.668;
const dialogos = [T("TAILANDIA · 2 DE JULIO DE 2018\nHISTORIA REAL", 0, 7000, 0.155, 27, "#dfeef2"),
    T("Doce niños\ny su entrenador", 0, 2000, 0.43, 50, "#ffffff", {entrada: 60, _sub: true}), T("llevan nueve días perdidos\nen esta cueva.", 2000, 5150, 0.43, 42, "#ffffff", {_sub: true}), T("Nadie sabe\nsi siguen vivos.", 5250, 7400, 0.43, 48, "#ffd27a", {_sub: true}),
    T("¿Cuántos son?", 7700, 8800, SUB, 46), T("Trece.", 9250, 10250, SUB, 58, "#ffd27a"), T("¿Trece? ¡Estupendo!", 10450, 12550, SUB, 46),
    T("Estaban todos vivos.", 12100, 13900, SUB, 46, "#ffffff", {_sub: true}), T("Pero sacarlos\niba a costar vidas.", 14000, 16300, SUB, 42, "#ffffff", {_sub: true}),
    T("TRECE", TITULO + 350, FIN, 0.44, 118, "#ffd27a", {entrada: 500, resplandor: 30, sombra: "rgba(255,160,60,0.55)"})];

const q = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.round(t), volumen, ...extra});
// voces (fase 6): el narrador en sus subtitulos; el buzo y el niño, voces genericas (no imitan a nadie)
const narra = dialogos.filter((d) => d._sub), voz = ponerVoz(1, narra, {duracion: FIN, ocupado: [[7800, 12500]]});
narra.forEach((d) => delete d._sub); voz.avisos.forEach((a) => console.log("  AVISO 1", a));
const voces = [...voz.clips, q("Voz: buzo", 7800, 1, {recorte: [0, 900], fundido: {entrada: 20, salida: 80}}), q("Voz: niño", 9300, 0.9, {recorte: [280, 1250], fundido: {entrada: 20, salida: 120}}),
    q("Voz: buzo", 10500, 1, {recorte: [1290, 3300], fundido: {entrada: 20, salida: 150}})];
const sonidos = [...voces, q("Cueva: ambiente", 0, 0.45), q("Cueva: respiración", 100, 0.35), q("Cueva: salpicadura", SALE - 130, 0.8), q("Cueva: salpicadura", S2 + 100, 0.3), q("Cueva: respiración", 8300, 0.15), q("Cueva: respiración", 14500, 0.3), q("Cueva: salpicadura", 15300, 0.35),
    ...GOTAS.map((g) => q("Cueva: gota", g[4] + 420, 0.6))].map(suave).map((c) => c.sonido === "Cueva: ambiente" || c.sonido.startsWith("Voz") ? c : {...c, volumen: Math.round(c.volumen * EFECTOS * 1000) / 1000});
const escena = {tipo: "escena", nombre: "1. Trece (gancho)", duracion: FIN, precision: "decimal", profundidad: false, sonido: "lleva", sonidos, estilo: {papel: {intensidad: 0.12, fibras: 0.6, escala: 1}},
    camara: {tamano: [720, 1280], centro: [360, 640], claves: {x: [[0, 360, "suave"], [7500, 385, "suave"], [8800, 385, "suave"], [12200, 360]], y: [[0, 790, "suave"], [SALE + 900, 650, "suave"], [7600, 600, "suave"], [12400, 640, "suave"], [FIN, 630]], zoom: [[0, 1.2, "suave"], [4600, 1.12, "suave"], [7700, 1.3, "suave"], [8900, 1.3, "suave"], [12400, 1.0, "suave"], [15800, 1.1, "suave"], [FIN, 1.12]]}},
    objetos: [fondo, techo,
        repisa("barro_1", 500, R[1], 11), ...gente.slice(0, 4).map(sombra), ...gente.slice(0, 4).map(persona),
        repisa("barro_2", 618, R[2], 23), ...gente.slice(4, 9).map(sombra), ...gente.slice(4, 9).map(persona),
        repisa("barro_3", 742, R[3], 37), ...gente.slice(9).map(sombra), ...gente.slice(9).map(persona),
        agua("agua_1", 850, "#2a5f6c", 3400, 12, 1.3), agua("agua_2", 900, "#1f4c5c", 2900, 16, 2.1),
        velo, apaga, calido, reflejo, haz("haz_1", -52), haz("haz_2", 52),
        buzo2, onda("onda_4", 598, 1010, S2 + 350, 1.5, 1500, 0.5), agua("agua_3", 1016, "#0c2533", 3100, 14, 0.7), onda("onda_1", XB, 1062, SALE, 2.6, 1500), onda("onda_2", XB, 1062, SALE + 250, 2.0, 1500, 0.6), onda("onda_3", XB, 1062, SALE + 900, 1.9, 1700, 0.4), onda("onda_5", XB, 1062, 15600, 2.2, 1700, 0.5),
        buzo1, salpica,
        ...GOTAS.flatMap((g) => gota(...g)), agua("agua_4", 1112, "#081a27", 2700, 18, 1.9), bajo, burbujas, luces, marco],
    efectos: [], dialogos};
fs.writeFileSync(path.join(DIR, "escena_1.json"), JSON.stringify(escena));
console.log("escena_1.json", Math.round(JSON.stringify(escena).length / 1024), "KB; se despiertan:", gente.map((g) => g.t).join(" "));
