// "Choque en el cañón": pelea corta estilo anime de accion (16:9, 25 s). Personajes, poderes y lugar originales.
//   node herramientas/ejemplos/choque/generar.mjs   -> asset_NN.json + escena.json + para_voces.json + tiempos.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {r2, S, C, PI, T0, rect, pts2} from "../comun/papel.mjs";
import {curva, cinta, tinta, pieza, cel, semilla} from "../anime/dibujo.mjs";
import {kael, vora, mirada} from "./luchador.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url)), LUGAR = 60000, L = (k) => 640 + k * LUGAR;
const T = {ojosK: 3400, ojosV: 4700, carga: 6100, golpes: 7100, vuela: 10300, magma: 12700, hielo: 15500, duelo: 17100, impacto: 18600, fin: 19500}, FIN = 25000;
const objetos = [], assets = [];
const asset = (a) => { if (!assets.some((x) => x.nombre === a.nombre)) assets.push(a); return a.nombre; };
const paral = (k, lejos) => lejos ? {paralaje: {factor: lejos, centro: [L(k), 360]}} : {};
const pon = (nombre, k, partes, {lejos, ...extra} = {}) => objetos.push({nombre, en: [L(k) - 640, 0], partes, ...paral(k, lejos), ...extra});
const usa = (nombre, k, deAsset, [x, y], {lejos, ...extra} = {}) => objetos.push({nombre, instancia: deAsset, en: [L(k) - 640 + x, y], ancla: [0, 0], ...paral(k, lejos), ...extra});
const X = (k, l) => l.map(([t, x, ...r]) => [t, L(k) - 640 + x, ...r]);
const solo = (a, b) => ({opacidad: [[0, 0, "mantener"], [a, 1, "mantener"], [b, 0, "mantener"]]});
const aparece = (...l) => ({claves: {opacidad: [[0, 0, "mantener"], ...l]}});
const lleno = (n, color, extra) => rect(n, -600, -600, 1880, 1400, color, extra);
const cielo = (n, cols) => lleno(n, cols[0][1], {degradado: {tipo: "lineal", de: [0, -60], a: [0, 620], colores: cols}});
const brillo = (n, x, y, r, rgb, a = 0.8) => ({nombre: n, en: [x, y], circulo: {r, lados: 30}, color: `rgba(${rgb},0)`, borde: T0, mezcla: "suma", degradado: {tipo: "radial", centro: [0, 0], radio: r * 0.98, colores: [[0, `rgba(${rgb},${a})`], [0.4, `rgba(${rgb},${r2(a * 0.35)})`], [1, `rgba(${rgb},0)`]]}});

// ================================================================ el cañon de sal
const SAL = {luz: "#fff3e6", base: "#e6d3dc", sombra: "#9c86b0", oscura: "#5f5286"};
// columna o mesa de roca: silueta quebrada, lado en sombra y estratos
function roca(pre, x, base, w, h, sem, {tono = SAL, cabeza = 1.15} = {}) {
    const z = semilla(sem), N = 7, iz = [], de = [];
    for (let i = 0; i <= N; i++) { const u = i / N, q = w / 2 * (1 + (i === N ? cabeza - 1 : i === N - 1 ? (cabeza - 1) * 0.8 : 0) + 0.22 * (1 - u) + 0.1 * (z() - 0.5)); iz.push([x - q, base - h * u]); de.push([x + q * (0.9 + 0.2 * z()), base - h * u + (i === N ? 6 : 0)]); }
    const corte = iz.map(([a, y], i) => [a + (de[i][0] - a) * (0.38 + 0.12 * (z() - 0.5)), y]);
    return [pieza(pre, [...iz, ...[...de].reverse()], tono.base), pieza(pre + "s", [...iz, ...[...corte].reverse()], tono.sombra), pieza(pre + "t", [iz[N], [x, iz[N][1] - 8], de[N], [de[N][0] - w * 0.1, de[N][1] + 12], [iz[N][0] + w * 0.06, iz[N][1] + 12]], tono.luz),
        ...[0.2, 0.42, 0.6, 0.78].map((u, k) => { const i = Math.round(u * N); return tinta(pre + "e" + k, [[iz[i][0] + 3, iz[i][1]], [x, base - h * u + 5], [de[i][0] - 4, de[i][1] - 2]], 4 + w * 0.012, tono.oscura, 3); })];
}
const LEJOS = {luz: "#ffdcc8", base: "#b58fb0", sombra: "#7b639c", oscura: "#8f74a6"};
const CIELO = asset({tipo: "asset", nombre: "Cielo del cañón", partes: [cielo("c", [[0, "#122a4f"], [0.4, "#236a86"], [0.72, "#7fc3b0"], [0.92, "#ffe3a6"], [1, "#fff3cf"]]),
    ...Array.from({length: 40}, (_, i) => ({nombre: "e" + i, en: [(i * 397) % 1500 - 100, (i * 151) % 260 - 60], circulo: {r: 1 + i % 3 * 0.5, lados: 6}, color: "#e9fbff", borde: T0})),
    brillo("lb", 300, 150, 210, "255,240,210", 0.35), {nombre: "l1", en: [300, 150], circulo: {r: 78, lados: 44}, color: "#fff1d6", borde: T0, degradado: {tipo: "radial", centro: [26, -18], radio: 160, colores: [[0, "#fff6e2"], [0.5, "#fff6e2"], [0.506, "#d9b9b4"], [1, "#d9b9b4"]]}},
    ...[[272, 128, 15], [318, 176, 20], [330, 118, 9], [282, 184, 8]].map(([x, y, r], i) => ({nombre: "cr" + i, en: [x, y], circulo: {r, ry: r * 0.8, lados: 20}, color: "rgba(196,150,160,0.5)", borde: T0})),
    {nombre: "l2", en: [452, 92], circulo: {r: 26, lados: 30}, color: "#e98fa0", borde: T0, degradado: {tipo: "radial", centro: [9, -6], radio: 54, colores: [[0, "#ffc0b8"], [0.5, "#ffc0b8"], [0.51, "#b8607e"], [1, "#b8607e"]]}}]});
const MESAS = asset({tipo: "asset", nombre: "Mesas de sal", partes: [...roca("m1", -60, 600, 330, 250, 3, {tono: LEJOS}), ...roca("m2", 330, 600, 190, 170, 8, {tono: LEJOS}), ...roca("m3", 760, 600, 260, 210, 12, {tono: LEJOS}), ...roca("m4", 1110, 600, 150, 320, 17, {tono: LEJOS}), ...roca("m5", 1370, 600, 320, 260, 23, {tono: LEJOS})]});
const zs = semilla(4242);
const SUELO = asset({tipo: "asset", nombre: "Suelo de sal", partes: [rect("s", -600, 520, 1880, 1300, "#e9d8dc", {degradado: {tipo: "lineal", de: [0, 520], a: [0, 780], colores: [[0, "#fff0dc"], [0.3, "#e9d4dc"], [1, "#a68fb8"]]}}),
    ...Array.from({length: 30}, (_, i) => { const v = zs(), y = 530 + 220 * v * v, e = 0.3 + v * v * 1.6, x = -500 + zs() * 2280; return tinta("g" + i, [[x, y], [x + 46 * e, y + 9 * e], [x + 88 * e, y - 3 * e], [x + 150 * e, y + 8 * e]], 1.5 + 3 * e, "#8b76a6", 3); }),
    ...Array.from({length: 12}, (_, i) => { const v = zs(), y = 545 + 190 * v, e = 5 + 14 * v, x = -500 + zs() * 2280; return pieza("p" + i, [[x - e, y], [x - e * 0.5, y - e * 0.8], [x + e * 0.4, y - e * 0.7], [x + e, y]], "#fff6ea", {degradado: cel([x - e, 0], [x + e, 0], 0.45, "#9c86b0", "#fff6ea")}); })]});
const canon = (k, pre, {y = 0} = {}) => { usa(pre + "cielo", k, CIELO, [0, y * 0.3], {lejos: 0.9}); usa(pre + "mesas", k, MESAS, [0, -28 + y * 0.6], {lejos: 0.6}); usa(pre + "suelo", k, SUELO, [0, y]); };
// polvo de sal en rafagas
const polvo = (pre, n, sem, y0 = 560, y1 = 720, ms0 = 1500) => { const z = semilla(sem); return Array.from({length: n}, (_, i) => { const y = y0 + (y1 - y0) * z(), l = 90 + 220 * z(), ms = Math.round(ms0 * (0.7 + 0.7 * z())); return {nombre: pre + i, bucle: "repetir", color: "rgba(255,250,240,0.5)", borde: T0, claves: {x: [[0, r2(-l - 300 * z()), "lineal"], [ms, r2(1400 + l + 300 * z()), "lineal"]]}, poligono: pts2(cinta(curva([[-l, y + 6], [0, y - 4], [l, y + 2]], 5, false), (u) => (3 + 5 * z() * 0) * S(PI * u)))}; }); };
const rayas = (pre, n, sem, y0, y1, color, largo, g, ms0, signo = 1) => { const z = semilla(sem); return Array.from({length: n}, (_, i) => { const y = y0 + (y1 - y0) * z(), l = largo * (0.5 + z()), ms = Math.round(ms0 * (0.7 + 0.6 * z())), a = r2(1500 + l + z() * 400), b = r2(-220 - l - z() * 400); return {nombre: pre + i, bucle: "repetir", color, borde: T0, claves: {x: [[0, signo > 0 ? a : b, "lineal"], [ms, signo > 0 ? b : a, "lineal"]]}, poligono: pts2(cinta(curva([[-l, y], [0, y], [l, y]], 4, false), (u) => g * S(PI * u) + 0.2))}; }); };
const focales = (pre, color, n, sem, r0, [cx, cy] = [640, 360]) => { const z = semilla(sem); return Array.from({length: n}, (_, i) => { const a = (i + z() * 0.8) / n * 2 * PI, r = r0 * (0.8 + 0.6 * z()), w = 0.012 + 0.03 * z(); return pieza(pre + i, [[cx + r * C(a), cy + r * 0.7 * S(a)], [cx + 1300 * C(a - w), cy + 1300 * S(a - w)], [cx + 1300 * C(a + w), cy + 1300 * S(a + w)]], color); }); };
const estrella = (n, r, puntas, sem, color) => { const z = semilla(sem); return pieza(n, Array.from({length: puntas * 2}, (_, i) => { const a = i / (puntas * 2) * 2 * PI, q = i % 2 ? r * 0.34 : r * (0.7 + 0.5 * z()); return [q * C(a), q * S(a)]; }), color); };
// destello de golpe en un punto: dos estrellas superpuestas, 130 ms
let nG = 0;
const golpe = (k, x, y, t, r = 120, [c1, c2] = ["#ffb02e", "#ffffff"]) => { const n = "gol" + nG++; objetos.push({nombre: n, en: [L(k) - 640 + x, y], partes: [estrella(n + "a", r, 9, 31 + nG * 7, c1), estrella(n + "b", r * 0.62, 8, 57 + nG * 5, c2)], claves: {...solo(t, t + 140), escala_x: [[0, 0.5, "mantener"], [t, 0.5, "salir"], [t + 110, 1.2]], escala_y: [[0, 0.5, "mantener"], [t, 0.5, "salir"], [t + 110, 1.2]], rotacion: [[t, 0], [t + 140, 14]]}}); };
const onda = (n, k, x, y, t, r, color, ms = 420, plana = 1) => objetos.push({nombre: n, en: [L(k) - 640 + x, y], partes: [pieza(n + "o", cinta(Array.from({length: 41}, (_, i) => [r * C(i / 40 * 2 * PI), r * plana * S(i / 40 * 2 * PI)]), () => r * 0.035), color)], claves: {opacidad: [[0, 0, "mantener"], [t, 1, "lineal"], [t + ms, 0, "mantener"]], escala_x: [[0, 0.1, "mantener"], [t, 0.1, "salir"], [t + ms, 1.6]], escala_y: [[0, 0.1, "mantener"], [t, 0.1, "salir"], [t + ms, 1.6]]}});
const destello = (n, t, k, ms, color) => pon(n, k, [lleno(n + "_r", color)], aparece([t, 1, "salir"], [t + ms, 0, "mantener"]));
const efectos = [];
const KAEL = asset(kael("Kael")), MAGMA = asset(kael("Kael (magma)", {magma: true})), VORA = asset(vora("Vora"));

// ================================================================ 1. frente a frente, y 4. la embestida (mismo lugar)
const c = T.carga, choque = c + 640;
canon(0, "a_");
usa("a_col1", 0, asset({tipo: "asset", nombre: "Columna de sal", partes: roca("k", 0, 0, 120, 420, 31)}), [70, 590]); usa("a_col2", 0, "Columna de sal", [1230, 600], {escala: [-0.9, 1.15]});
const SOMBRA = (n, k, x, y, w, claves) => objetos.push({nombre: n, en: [L(k) - 640 + x, y], elipse: [w, w * 0.13], color: "rgba(70,50,110,0.4)", borde: T0, ...(claves ? {claves} : {})});
SOMBRA("a_sk", 0, 380, 628, 85, {x: X(0, [[0, 380, "mantener"], [c + 80, 380, "entrar"], [choque, 535]])}); SOMBRA("a_sv", 0, 900, 628, 85, {x: X(0, [[0, 900, "mantener"], [c + 80, 900, "entrar"], [choque, 745]])});
usa("vora", 0, VORA, [900, 628], {escala: [-0.98, 0.98], acciones: [[0, "Quieto"], [2500, "Guardia"], [c, "Embestir", false], [choque - 190, "Golpe", false]], claves: {x: X(0, [[0, 900, "mantener"], [c + 80, 900, "entrar"], [choque, 745]])}});
usa("kael", 0, KAEL, [380, 628], {escala: 0.98, acciones: [[0, "Quieto"], [2100, "Guardia"], [c, "Embestir", false], [choque - 190, "Golpe", false]], claves: {x: X(0, [[0, 380, "mantener"], [c + 80, 380, "entrar"], [choque, 535]])}});
pon("a_polvo", 0, polvo("a_p", 12, 5));
pon("a_veloz", 0, [...rayas("a_v", 14, 71, 380, 640, "rgba(255,255,255,0.8)", 240, 4, 260), ...rayas("a_w", 8, 73, 100, 640, "rgba(40,80,120,0.45)", 300, 9, 300, -1)], {claves: solo(c + 60, choque)});
onda("a_on1", 0, 640, 395, choque, 330, "#ffffff"); onda("a_on2", 0, 640, 620, choque + 40, 420, "#fff0d0", 500, 0.16); golpe(0, 640, 400, choque, 230);
efectos.push({tipo: "particulas", nombre: "a_tierra", en: [L(0), 620], inicio: choque, fin: choque + 220, tasa: 260, vida: 700, velocidad: 620, angulo: -90, dispersion: 150, gravedad: 1400, tam_ini: 9, tam_fin: 3, color_ini: "#fff3e6", color_fin: "#9c86b0", opacidad: 1});

// ================================================================ 2 y 3. las miradas
const bandas = (pre, inc) => [pieza(pre + "b1", [[-600, -600], [1880, -600], [1880, 190 - inc], [-600, 190 + inc]], "#0b0a16"), pieza(pre + "b2", [[-600, 530 + inc], [1880, 530 - inc], [1880, 1400], [-600, 1400]], "#0b0a16"), pieza(pre + "f1", [[-600, 186 + inc], [1880, 186 - inc], [1880, 194 - inc], [-600, 194 + inc]], "#ffffff"), pieza(pre + "f2", [[-600, 526 + inc], [1880, 526 - inc], [1880, 534 - inc], [-600, 534 + inc]], "#ffffff")];
pon("ok_f", 1, [lleno("ok_fondo", "#0f4f5c"), ...rayas("ok_r", 14, 81, 150, 560, "rgba(120,230,210,0.4)", 420, 9, 700)]);
objetos.push({nombre: "ok_cara", en: [L(1) - 40, 372], escala: 1.35, partes: mirada("ok_", {piel: "#9a5c38", sombra: "#63341f", luz: "#d8925c", iris: ["#5a2a0a", "#c8741e", "#ffc66b"], ceja: "#f1eff8", marca: [tinta("ok_cic", [[-190, 30], [-130, 78], [-96, 118]], 9, "#d9a077", 3)]}), claves: {x: [[T.ojosK, L(1) - 70, "salir"], [T.ojosV, L(1) - 30]]}});
pon("ok_pelo", 1, [[[-420, -240], [-330, -60], [-250, 60], [-260, 240]], [[-300, -250], [-230, -110], [-180, -20], [-200, 60]]].flatMap((l, i) => { const e = curva(l.map(([x, y]) => [x * 1.35 + 600, y * 1.35 + 372]), 6, false), w = (g) => (u) => g + 30 * (0.75 + 0.25 * Math.abs(S(u * 14))) * (1 - 0.3 * u); return [pieza("ok_tl" + i, cinta(e, w(5)), "#1a1224"), pieza("ok_t" + i, cinta(e, w(0)), i ? "#f4f3fa" : "#cfd3e6")]; }));
pon("ok_b", 1, bandas("ok_", 34));
pon("ov_f", 2, [lleno("ov_fondo", "#241a45"), ...rayas("ov_r", 14, 83, 150, 560, "rgba(120,190,255,0.4)", 420, 9, 700, -1)]);
objetos.push({nombre: "ov_cara", en: [L(2) + 40, 372], escala: [-1.35, 1.35], partes: mirada("ov_", {piel: "#d9b3a6", sombra: "#a07882", luz: "#ffe9da", iris: ["#123c78", "#2f9fe0", "#b5f2ff"], ceja: "#3a2436", marca: [[[-300, -110], [-200, -150], [-60, -140]], [[-300, -70], [-210, -110], [-90, -105]], [[-170, 60], [-120, 96], [-130, 160]], [[-205, 62], [-160, 110], [-172, 170]]].map((l, i) => tinta("ov_m" + i, l, 15, "#2d4fb0"))}), claves: {x: [[T.ojosV, L(2) + 70, "salir"], [T.carga, L(2) + 30]]}});
pon("ov_b", 2, bandas("ov_", -34));

// ================================================================ 5. intercambio de golpes
const g = T.golpes;
canon(3, "g_", {y: 70});
pon("g_estelas", 3, [...rayas("g_e1", 16, 91, 20, 520, "rgba(255,255,255,0.55)", 300, 5, 420), ...rayas("g_e2", 9, 93, 60, 540, "rgba(30,80,110,0.4)", 420, 14, 520)]);
const COREO = [["K", "Golpe", 0], ["V", "Bloquear", 40], ["V", "Golpe", 480], ["K", "Bloquear", 500], ["K", "Patada", 960], ["V", "Bloquear", 1040], ["V", "Golpe 2", 1560], ["K", "Recibir", 1730], ["K", "Golpe 2", 2060], ["V", "Recibir", 2230], ["V", "Patada", 2560], ["K", "Recibir", 2780]];
const accionesDe = (q) => { const l = COREO.filter((z) => z[0] === q).map(([, a, t]) => [g + t, a, false]); return l[0][0] > g ? [[g - 200, "Guardia"], ...l] : l; };
SOMBRA("g_sk", 3, 490, 690, 130); SOMBRA("g_sv", 3, 790, 690, 130);
usa("vora_g", 3, VORA, [790, 690], {escala: [-1.5, 1.5], acciones: accionesDe("V"), claves: {x: X(3, [[g, 790, "lineal"], [g + 180, 790, "salir"], [g + 330, 812, "suave"], [g + 660, 770, "suave"], [g + 1180, 775, "salir"], [g + 1330, 825, "suave"], [g + 1700, 775, "suave"], [g + 2240, 780, "salir"], [g + 2420, 850, "suave"], [g + 2780, 800]])}});
usa("kael_g", 3, KAEL, [490, 690], {escala: 1.5, acciones: accionesDe("K"), claves: {x: X(3, [[g, 470, "salir"], [g + 190, 515, "suave"], [g + 660, 500, "salir"], [g + 820, 470, "suave"], [g + 1200, 505, "suave"], [g + 1740, 500, "salir"], [g + 1920, 430, "suave"], [g + 2240, 520, "suave"], [g + 2790, 500, "entrar"], [T.vuela, -260]])}});
[[190, 660, 330], [670, 620, 340], [1200, 690, 370], [1750, 560, 310, 160], [2250, 715, 320, 160], [2800, 560, 350, 240]].forEach(([t, x, y, r]) => golpe(3, x, y, g + t, r || 110, t === 670 || t === 1750 || t === 2800 ? ["#58b8f0", "#ffffff"] : undefined));
onda("g_on", 3, 560, 360, g + 2800, 360, "#ffffff", 360);
[1750, 2250, 2800].forEach((t, i) => pon("g_foc" + i, 3, focales("g_f" + i + "_", "#ffffff", 40, 101 + i, 430, [640, 350]), {claves: solo(g + t, g + t + 150)}));

// ================================================================ 6. contra la columna (fisica: se desarma en bloques)
const v = T.vuela, hit = v + 620;
canon(4, "v_");
usa("v_col0", 4, "Columna de sal", [1120, 596], {escala: 0.8});
usa("kael_v", 4, KAEL, [1340, 520], {escala: 1, acciones: [[v - 200, "Volar", false]], claves: {x: X(4, [[v, 1340, "lineal"], [hit, 385, "mantener"]]), y: [[v, 560, "lineal"], [hit, 540]], opacidad: [[0, 1, "mantener"], [hit + 60, 0, "mantener"]]}});
const zc = semilla(808), bloques = [];
for (let f = 0; f < 9; f++) { const y = -f * 52, an = 72 - (f < 2 ? 0 : 6) + (f > 6 ? 16 : 0), m = (zc() - 0.5) * 40, j = () => (zc() - 0.5) * 7;
    const yb = y, ya = y - 53, A = [-an, ya + j()], B = [m, ya + j()], D = [an, ya + j()], A2 = [-an + j(), yb + 1], B2 = [m * 0.6, yb + 1], D2 = [an + j(), yb + 1];
    const mk = (n, p, c1, c2) => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length; bloques.push({nombre: n, en: [r2(cx), r2(cy)], pivote: [0, 0], color: c1, borde: "#5f5286", poligono: pts2(p.map(([x, yy]) => [x - cx, yy - cy])), partes: [pieza(n + "v", p.map(([x, yy]) => [(x - cx) * 0.8, (yy - cy) * 0.35 - 14]), c2)]}); };
    mk(`vb${f}a`, [A, B, B2, A2], SAL.sombra, "#b09ac2"); mk(`vb${f}b`, [B, D, D2, B2], SAL.base, SAL.luz); }
objetos.push({nombre: "v_columna", en: [L(4) - 640 + 330, 606], partes: bloques, fisica: {modo: "desarmar", nivel: 1, rebote: 0.25, friccion: 0.85}});
efectos.push({tipo: "explosion", nombre: "v_bum", en: [L(4) - 640 + 400, 450], t: hit, fuerza: 420, radio: 420, arriba: 0.3, umbral: 10}, {tipo: "explosion", nombre: "v_bum2", en: [L(4) - 640 + 330, 1300], t: hit + 160, fuerza: 300, radio: 1500, arriba: 0, umbral: 0.5},
    {tipo: "particulas", nombre: "v_nube", en: [L(4) - 640 + 340, 560], inicio: hit, fin: hit + 900, tasa: 70, vida: 1400, velocidad: 230, angulo: -90, dispersion: 170, gravedad: -40, tam_ini: 26, tam_fin: 85, color_ini: "#fff3e6", color_fin: "#c9b4cc", opacidad: 0.75});
golpe(4, 385, 430, hit, 260); onda("v_on", 4, 385, 440, hit, 340, "#ffffff");
pon("v_vel", 4, rayas("v_r", 14, 95, 300, 560, "rgba(255,255,255,0.8)", 280, 4, 220), {claves: solo(v, hit)});

// ================================================================ 7. se levanta: magma
const m = T.magma, enc = m + 1500;
canon(5, "m_");
pon("m_noche", 5, [cielo("m_n", [[0, "#1a0d22"], [0.6, "#5a1c2c"], [1, "#c24a22"]])], {mezcla: "multiplicar", ...aparece([m + 700, 0, "suave"], [enc, 0.8])});
usa("m_col", 5, "Columna de sal", [1130, 600], {escala: 0.9});
const grieta = (n, l, w) => [tinta(n + "a", l, w, "#ff5a1f", 2), tinta(n + "b", l, w * 0.42, "#ffe08a", 2)];
pon("m_grietas", 5, [...grieta("mg1", [[640, 632], [520, 640], [440, 660], [300, 655], [180, 690]], 11), ...grieta("mg2", [[640, 632], [760, 645], [850, 630], [1010, 660], [1150, 650]], 11), ...grieta("mg3", [[640, 632], [610, 670], [660, 700], [620, 760]], 14), ...grieta("mg4", [[440, 660], [400, 700], [330, 730]], 8), ...grieta("mg5", [[850, 630], [900, 680], [980, 720]], 8), brillo("mg_b", 640, 640, 420, "255,90,30", 0.6)], aparece([enc - 300, 0, "suave"], [enc + 200, 1]));
const zr = semilla(515);
pon("m_piedras", 5, Array.from({length: 22}, (_, i) => { const x = 260 + zr() * 780, e = 7 + 20 * zr(), y = 610 + zr() * 70, t = Math.round(enc - 300 + zr() * 900); return {nombre: "mp" + i, en: [r2(x), r2(y)], pivote: [0, 0], color: i % 2 ? "#9c86b0" : "#e6d3dc", borde: "#5f5286", poligono: pts2([[-e, e * 0.3], [-e * 0.5, -e * 0.7], [e * 0.4, -e * 0.8], [e, 0], [e * 0.3, e * 0.7]]), claves: {y: [[t, r2(y), "entrar"], [T.hielo, r2(y - 120 - 330 * zr())]], rotacion: [[t, 0], [T.hielo, 160 * (zr() - 0.5)]]}}; }));
const K7 = {escala: 1.3, en: 0};
usa("kael_r", 5, KAEL, [640, 650], {escala: 1.3, acciones: [[m, "Arrodillado"], [m + 650, "Levantarse", false]], claves: {opacidad: [[0, 1, "mantener"], [enc, 0, "mantener"]]}});
usa("kael_m", 5, MAGMA, [640, 650], {escala: 1.3, acciones: [[enc, "Poder"]], claves: solo(enc, T.hielo + 50)});
onda("m_on", 5, 640, 470, enc, 420, "#ffb35c", 520); onda("m_on2", 5, 640, 650, enc + 60, 520, "#ffe08a", 600, 0.16); destello("m_des", enc, 5, 260, "#ffe6b0");
efectos.push({tipo: "particulas", nombre: "m_brasas", en: [L(5), 660], inicio: enc, fin: T.hielo, tasa: 70, vida: 1100, velocidad: 420, angulo: -90, dispersion: 70, gravedad: -200, tam_ini: 6, tam_fin: 1, color_ini: "#ffe08a", color_fin: "#ff4a1a", opacidad: 1});

// ================================================================ 8. cuchillas de hielo negro
const h = T.hielo;
canon(6, "h_");
pon("h_noche", 6, [cielo("h_n", [[0, "#0c1038"], [0.6, "#27408a"], [1, "#5aa0d8"]])], {mezcla: "multiplicar", ...aparece([h, 0.35, "suave"], [h + 800, 0.85])});
const hielo = (n, l, w) => [pieza(n + "g", [[0, 10], [w * 1.25, -l * 0.42], [0, -l - 14], [-w * 1.25, -l * 0.42]], "#59d4ff"), pieza(n + "o", [[0, 4], [w, -l * 0.42], [0, -l], [-w, -l * 0.42]], "#10142e"), pieza(n + "c", [[0, 4], [w, -l * 0.42], [0, -l], [w * 0.1, -l * 0.42]], "#2a3f7c"), pieza(n + "l", [[w * 0.1, -l * 0.42], [w * 0.36, -l * 0.5], [0, -l]], "#d8f8ff")];
const CUCHILLA = asset({tipo: "asset", nombre: "Cuchilla de hielo negro", partes: hielo("h", 150, 22)});
const cuchillas = (pre, k, cx, cy, esp, t0, e, orden) => Array.from({length: 7}, (_, i) => { if (orden !== i % 2) return; const a = (-78 + i * 26) * PI / 180, x = cx + 205 * e * S(a), y = cy - 190 * e * C(a) + 40 * e, t = t0 + i * 90; usa(`${pre}${i}`, k, CUCHILLA, [x, y], {rotacion: -78 + i * 26, escala: 0.02, claves: {escala_x: [[0, 0.02, "mantener"], [t, 0.02, "salir"], [t + 200, 1.2 * e, "suave"], [t + 320, e]], escala_y: [[0, 0.02, "mantener"], [t, 0.02, "salir"], [t + 200, 1.2 * e, "suave"], [t + 320, e]], y: Array.from({length: 9}, (_, j) => [t0 + j * 250, r2(y + 7 * S(j * 1.4 + i))])}}); });
pon("h_aura", 6, [brillo("h_b", 640, 400, 430, "80,170,255", 0.55)], aparece([h + 200, 0, "suave"], [h + 900, 1]));
cuchillas("h_c", 6, 640, 420, 1, h + 350, 1.15, 0);
usa("vora_h", 6, VORA, [640, 660], {escala: [-1.3, 1.3], acciones: [[h, "Invocar", false]]});
cuchillas("h_d", 6, 640, 420, 1, h + 350, 1.15, 1);

// ================================================================ 9. el ultimo cruce: magma contra hielo
const d = T.duelo, I = T.impacto;
pon("d_fondo", 7, [lleno("d_iz", "#c9341a", {degradado: {tipo: "lineal", de: [-100, 0], a: [760, 0], colores: [[0, "#5e1020"], [0.6, "#d8401c"], [1, "#ffb63e"]]}}), pieza("d_de", [[760, -600], [1880, -600], [1880, 1400], [520, 1400]], "#1c3c92", {degradado: {tipo: "lineal", de: [560, 0], a: [1380, 0], colores: [[0, "#8fe4ff"], [0.35, "#2b62c4"], [1, "#0d1440"]]}}), pieza("d_filo", [[752, -600], [768, -600], [530, 1400], [510, 1400]], "#ffffff")]);
pon("d_r1", 7, rayas("d_a", 18, 111, 0, 720, "rgba(255,226,150,0.75)", 260, 6, 300, 1), {claves: {x: X(7, [[0, -620]])}});
pon("d_r2", 7, rayas("d_b", 18, 113, 0, 720, "rgba(200,245,255,0.75)", 260, 6, 300, -1), {claves: {x: X(7, [[0, 780]])}});
pon("d_brillos", 7, [brillo("d_bk", 0, 0, 260, "255,150,50", 0.8)], {en: [L(7) - 640, 400], claves: {x: X(7, [[d, 60, "salir"], [d + 700, 330, "lineal"], [I - 260, 380, "entrar"], [I, 560]])}});
pon("d_brillov", 7, [brillo("d_bv", 0, 0, 260, "90,190,255", 0.8)], {en: [L(7), 400], claves: {x: X(7, [[d, 1220, "salir"], [d + 700, 950, "lineal"], [I - 260, 900, "entrar"], [I, 720]])}});
[[-30, -120, 60], [60, -60, 78], [50, 60, 98], [-40, 130, 118]].forEach(([dx, dy, a], i) => usa("d_c" + i, 7, CUCHILLA, [1200, 420 + dy], {rotacion: -a, claves: {x: X(7, [[d, 1260 + dx, "salir"], [d + 700, 1010 + dx, "lineal"], [I - 260, 960 + dx, "entrar"], [I, 780 + dx]])}}));
usa("vora_d", 7, VORA, [1140, 600], {escala: [-1.45, 1.45], acciones: [[d - 200, "Lanzarse", false]], claves: {x: X(7, [[d, 1300, "salir"], [d + 700, 1010, "lineal"], [I - 260, 960, "entrar"], [I, 820]])}});
usa("kael_d", 7, MAGMA, [140, 600], {escala: 1.45, acciones: [[d - 200, "Lanzarse", false]], claves: {x: X(7, [[d, -20, "salir"], [d + 700, 270, "lineal"], [I - 260, 320, "entrar"], [I, 460]])}});

// ================================================================ 10. cuadros de impacto
const cuadro = (n, a, b, partes) => pon(n, 8, partes, {claves: solo(a, b)});
const mitad = (n, r, sem, color, izq) => { const z = semilla(sem), p = []; for (let i = 0; i <= 14; i++) { const a = (izq ? PI / 2 : -PI / 2) + PI * i / 14 + 0.12, q = i % 2 ? r * 0.45 : r * (0.8 + 0.5 * z()); p.push([640 + q * C(a), 360 + q * 0.8 * S(a)]); } return pieza(n, p, color); };
cuadro("i1", I - 5, I + 130, [lleno("i1f", "#ffffff"), ...focales("i1l", "#0b0a16", 54, 7, 300), mitad("i1a", 260, 3, "#0b0a16", true), mitad("i1b", 260, 5, "#0b0a16", false), pieza("i1c", [[670, -100], [700, 300], [640, 340], [690, 400], [600, 820], [618, 420], [570, 370], [630, 320]], "#ffffff")]);
cuadro("i2", I + 130, I + 260, [lleno("i2f", "#0b0a16"), ...focales("i2l", "#ffffff", 54, 11, 330), mitad("i2a", 330, 3, "#ff5a1f", true), mitad("i2b", 330, 5, "#39b7ff", false), mitad("i2c", 170, 8, "#ffe08a", true), mitad("i2d", 170, 9, "#d8f8ff", false)]);
cuadro("i3", I + 260, T.fin + 20, [lleno("i3f", "#ffe9c8"), pieza("i3z", [[760, -600], [1880, -600], [1880, 1400], [520, 1400]], "#cdeeff"), ...focales("i3l", "#ffffff", 40, 13, 260), mitad("i3a", 620, 3, "#ff8a3a", true), mitad("i3b", 620, 5, "#5cc4f6", false), mitad("i3c", 400, 8, "#ffe08a", true), mitad("i3d", 400, 9, "#d8f8ff", false)]);
pon("i_blanco", 8, [lleno("i_bl", "#ffffff")], aparece([I + 420, 0, "entrar"], [T.fin - 60, 1]));

// ================================================================ 11. los dos de pie entre el vapor
const f = T.fin;
canon(9, "f_");
pon("f_crater", 9, [{nombre: "f_c1", en: [640, 655], elipse: [330, 44], color: "#7b639c", borde: T0}, {nombre: "f_c2", en: [640, 662], elipse: [280, 32], color: "#4d3f70", borde: T0}, ...[[300, 650, 34], [372, 688, 22], [930, 692, 26], [985, 648, 38], [560, 700, 16]].map(([x, y, e], i) => pieza("f_r" + i, [[x - e, y], [x - e * 0.6, y - e * 0.9], [x + e * 0.3, y - e * 1.1], [x + e, y]], "#fff3e6", {degradado: cel([x - e, 0], [x + e, 0], 0.45, "#9c86b0", "#fff3e6")})),
    ...[[520, 640, -24, 0.5], [770, 636, 18, 0.6], [820, 660, 40, 0.4]].map(([x, y, a, e], i) => ({nombre: "f_h" + i, en: [x, y], rotacion: a, escala: e, pivote: [0, 0], partes: hielo("f_hh" + i, 150, 22)}))]);
SOMBRA("f_sk", 9, 400, 640, 100); SOMBRA("f_sv", 9, 890, 640, 100);
usa("vora_f", 9, VORA, [890, 640], {escala: [-1.12, 1.12], acciones: [[f, "Agotado"]]}); usa("kael_f", 9, KAEL, [400, 640], {escala: 1.12, acciones: [[f, "Agotado"], [f + 3400, "Quieto"]]});
efectos.push({tipo: "particulas", nombre: "f_vapor", en: [L(9), 650], inicio: f - 900, fin: FIN, tasa: 11, vida: 2600, velocidad: 110, angulo: -80, dispersion: 110, gravedad: -30, tam_ini: 18, tam_fin: 78, color_ini: "#ffffff", color_fin: "#e8f2ff", opacidad: 0.34});
pon("f_polvo", 9, polvo("f_p", 9, 15, 600, 720, 2200));
pon("f_blanco", 9, [lleno("f_bl", "#ffffff")], {claves: {opacidad: [[f, 1, "suave"], [f + 1300, 0]]}});
pon("negro", 0, [lleno("negro_r", "#05040a")], {claves: {opacidad: [[0, 1, "suave"], [600, 0]]}});

// ================================================================ camara y textos
const planos = [{t: 0, de: [0, 320, 1.0], a: [0, 380, 1.16]}, {t: T.ojosK, k: 1, de: [0, 360, 1], a: [0, 360, 1.06]}, {t: T.ojosV, k: 2, de: [0, 360, 1], a: [0, 360, 1.06]}, {t: c, de: [0, 395, 1.12], a: [0, 400, 1.3]}, {t: g, k: 3, de: [0, 385, 1.08], a: [-20, 375, 1.22]}, {t: v, k: 4, de: [60, 360, 1.05], a: [-70, 372, 1.14]},
    {t: m, k: 5, de: [0, 470, 1.5], a: [0, 385, 1.12]}, {t: h, k: 6, de: [0, 430, 1.4], a: [0, 385, 1.08]}, {t: d, k: 7, de: [0, 370, 1.05], a: [0, 380, 1.2]}, {t: I, k: 8, de: [0, 360, 1.05], a: [0, 360, 1.15]}, {t: f, k: 9, de: [0, 410, 1.2], a: [0, 365, 1.03]}];
const KC = {x: [], y: [], zoom: []};
planos.forEach((p, i) => { const ult = i + 1 === planos.length, t1 = ult ? FIN : planos[i + 1].t - 1, x0 = L(p.k || 0); ["x", "y", "zoom"].forEach((q, j) => KC[q].push([p.t, p.de[j] + (j ? 0 : x0), "suave"], [t1, p.a[j] + (j ? 0 : x0), ult ? "suave" : "mantener"])); });
const texto = (t, desde, hasta, cuadro, tamano, extra) => ({texto: t, desde, hasta, estilo: "texto", en: {cuadro}, tamano, color: "#ffffff", sombra: "#000000", fuente: "sans", velocidad: 0, entrada: 80, ...extra});
const sub = (quien, t, desde, hasta) => ({quien, d: texto(t, desde, hasta, "abajo-centro", 34)});
const SUB = [sub("kael", "¿Lista?", T.ojosK + 200, T.ojosV - 50), sub("vora", "Desde hace siglos.", T.ojosV + 50, c), sub("kael", "Ahora empieza.", enc - 250, T.hielo - 50), sub("vora", "Mañana, a la misma hora.", f + 1500, f + 3500)];
const titulo = [texto("CHOQUE EN EL CAÑÓN", f + 3500, FIN, [0.5, 0.24], 78, {sombra: "#123c58", resplandor: 12, fuente: "serif", entrada: 500, voz: false})];
const tiembla = (desde, dur, amplitud, extra = {}) => ({desde, hasta: desde + dur, amplitud, ...extra});
const escena = {tipo: "escena", nombre: "Choque en el cañón", duracion: FIN, precision: "decimal", profundidad: false, fps_animacion: 15,
    camara: {tamano: [1280, 720], centro: [L(0), 360], claves: KC, temblor: [tiembla(choque, 350, 22), tiembla(g + 1750, 200, 12), tiembla(g + 2250, 200, 12), tiembla(g + 2800, 300, 20), tiembla(hit, 900, 24), tiembla(enc - 400, 1600, 6, {entrada: 400, decae: false}), tiembla(h + 350, 700, 6), tiembla(d, I - d - 20, 5, {decae: false}), tiembla(I, 800, 26)]},
    objetos, efectos, dialogos: [...SUB.map((s) => s.d), ...titulo], voces: {kael: {voz: "em_alex", tono: -1}, vora: {voz: "ef_dora", tono: -2, velocidad: 0.95}}};
for (const x of fs.readdirSync(DIR)) if (/^asset_\d+\.json$/.test(x)) fs.unlinkSync(path.join(DIR, x));
assets.forEach((a, i) => fs.writeFileSync(path.join(DIR, `asset_${String(i + 1).padStart(2, "0")}.json`), JSON.stringify(a)));
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena));
// voces.mjs da voz a los textos con rol: para generarlas van como dialogo (sonido.mjs los deja como subtitulos)
fs.writeFileSync(path.join(DIR, "para_voces.json"), JSON.stringify({...escena, dialogos: [...SUB.map((s) => ({quien: s.quien, texto: s.d.texto, desde: s.d.desde, hasta: s.d.hasta})), ...titulo]}));
fs.writeFileSync(path.join(DIR, "tiempos.json"), JSON.stringify({...T, FIN, choque, hit, enc, golpesEn: [190, 670, 1200, 1750, 2250, 2800].map((t) => g + t)}));
console.log(`${objetos.length} objetos, ${assets.length} assets, escena ${(fs.statSync(path.join(DIR, "escena.json")).size / 1e6).toFixed(1)} MB`);
