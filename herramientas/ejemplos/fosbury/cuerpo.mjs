// "El peor saltador" (Fosbury): el saltador de perfil como esqueleto de segmentos.
// Cada segmento es un objeto suelto con claves x, y, rotacion (cinematica directa calculada aca), asi el Flop
// (carrera, giro, arco sobre la barra, caida) se controla con angulos por pose y no con dibujos sueltos.
// Angulos de pose en grados, "como si mirara a la derecha": 0 = arriba, 90 = adelante, 180 = abajo, 270 = atras.
// f = 1 mira a la derecha, -1 a la izquierda (el giro del Flop); b = giro de todo el cuerpo (horario).
import {r2, S, C, PI, T0, pts2} from "../comun/papel.mjs";
import {curva, cinta} from "../anime/dibujo.mjs";
export const G = PI / 180;
export const PX = 150;                       // px por metro (Dick medía 1,93 m: ~290 px)
export const L = {torso: 92, cuello: 14, brazo: 52, ante: 50, muslo: 74, pierna: 70, pie: 26};
export const CADERA = L.muslo + L.pierna + 8;   // altura de la cadera de pie

const dir = (th, f, b) => { const x = f * S(th * G), y = -C(th * G), c = C(b * G), s = S(b * G); return [x * c - y * s, x * s + y * c]; };
// rotacion del motor para un segmento dibujado hacia abajo (de 0 a +y) que debe apuntar hacia v
const giro = ([dx, dy]) => Math.atan2(-dx, dy) / G;
const mas = ([a, b], [c, d], k = 1) => [a + c * k, b + d * k];

// pose -> posiciones de las articulaciones y angulo de cada segmento
export function esqueleto(p) {
    const {cad, f, b} = p, a = p.a, seg = {};
    const pon = (n, de, th, largo) => { const v = dir(th, f, b); seg[n] = {en: de, rot: giro(v), v}; return mas(de, v, largo); };
    const cuello = pon("torso", cad, a.torso, L.torso);
    pon("cabeza", mas(cuello, dir(a.cabeza, f, b), -2), a.cabeza, L.cuello);
    const hom = mas(cuello, dir(a.torso, f, b), -10);
    for (const k of [1, 2]) {
        const codo = pon("brazo" + k, hom, a["brazo" + k], L.brazo); pon("ante" + k, codo, a["ante" + k], L.ante);
        const rod = pon("muslo" + k, cad, a["muslo" + k], L.muslo), tob = pon("pierna" + k, rod, a["pierna" + k], L.pierna);
        pon("pie" + k, tob, a["pierna" + k] - 90 + (a["pie" + k] || 0), L.pie);
    }
    return seg;
}

// ---------------------------------------------------------------- dibujo de cada segmento (local: de [0,0] hacia +y)
const palo = (largo, g0, g1) => cinta(curva([[0, 0], [0, largo * 0.5], [0, largo]], 4, false), (u) => g0 + (g1 - g0) * u);
const disco = (r, cx = 0, cy = 0, n = 14) => Array.from({length: n}, (_, i) => [cx + r * C(i * 2 * PI / n), cy + r * S(i * 2 * PI / n)]);
const pz = (nombre, pts, color, extra = {}) => ({nombre, color, borde: T0, poligono: pts2(pts), ...extra});

export const DICK = {piel: "#e3a37a", pielS: "#b97a56", pelo: "#5e3f26", camiseta: "#e0602f", camisetaS: "#a8401e", franja: "#f3e6c8",
    short: "#22406e", shortS: "#162c4f", media: "#f3ecdc", zapa: "#2a2626", ojo: "#2a2020"};
export const GRIS = {piel: "#a9a8a2", pielS: "#8a8984", pelo: "#5d5c58", camiseta: "#9a9994", camisetaS: "#7c7b77", franja: "#c4c2bb",
    short: "#6f6e6a", shortS: "#5a5955", media: "#c9c7c0", zapa: "#4a4946", ojo: "#3a3a38"};

// manga: brazos con manga larga (color de la camiseta); largo: pantalon largo (color del short)
// partes de cada segmento. lado: "cerca" | "lejos" (lejos un poco mas oscuro). mira: 1 derecha, -1 izquierda (solo cabeza)
function forma(n, P, lado, mira = 1) {
    const os = lado === "lejos", m = (a, b) => os ? b : a;
    switch (n) {
        // torso redondeado (hombros y cintura sin esquinas); de la cadera (y = 0) al cuello (y = L.torso)
        // el torso trae solo el short; la polera es otra pieza que se dibuja DESPUES de las piernas, por encima del short, y baja
        // un poco de la cintura: asi tapa la union del short con el muslo (idea del usuario, 2026-12-16)
        case "torso": return [pz("sh", curva([[-12, -10], [0, -12], [12, -10], [16, 2], [18, 14], [18, 26], [0, 29], [-18, 26], [-18, 14], [-16, 2]], 5), P.short)];
        case "polera": return [pz("t", curva([[-20, -9], [-10, -13], [0, -14], [10, -13], [20, -9], [20, 14], [21, 62], [19, 82], [11, 95], [0, 98], [-11, 95], [-19, 82], [-21, 62], [-20, 14]], 5), P.camiseta),
            pz("tf", cinta([[0, 0], [0, L.torso + 2]], () => 4), P.franja),
            pz("ru", cinta(curva([[-20, -8], [-10, -12], [0, -13], [10, -12], [20, -8]], 4, false), () => 1.6), P.camisetaS)];
        case "cabeza": {
            // el segmento de la cabeza apunta hacia ARRIBA (girado 180): se dibuja como se ve (X hacia donde mira, Y negativa
            // hacia arriba, cuello en 0,0) y se pasa al segmento invirtiendo los dos ejes
            const W = (l) => l.map(([X, Y]) => [-mira * X, -Y]);
            return [pz("cu", palo(L.cuello + 4, 7, 7).map(([x, y]) => [x, y - 2]), P.pielS),
                pz("ca", W(curva([[-6, -6], [7, -5], [13, -12], [16, -21], [16, -34], [10, -46], [0, -52], [-12, -50], [-19, -40], [-20, -26], [-15, -13]], 4)), P.piel),
                pz("na", W([[15, -33], [23, -26], [15, -22]]), P.piel),
                pz("pe", W(curva([[-21, -22], [-21, -40], [-12, -51], [2, -56], [14, -51], [18, -42], [9, -45], [-2, -45], [-9, -40], [-13, -27], [-16, -16]], 4)), P.pelo),
                pz("oj", W(disco(2.4, 9, -33, 8)), P.ojo), pz("or", W(disco(4.5, -6, -28, 10)), P.pielS),
                P.sonrisa ? pz("bo", W(cinta(curva([[6, -18], [10, -14.5], [15, -17]], 3, false), () => 1.4)), "#7a3a2a") : pz("bo", W([[9, -15], [13, -15], [12, -13], [9, -13]]), P.pielS),
                ...(P.gorra ? [pz("go", W(curva([[-23, -34], [-20, -50], [-8, -59], [6, -59], [17, -51], [19, -40], [36, -38], [36, -34]], 4)), P.gorra),
                    pz("gv", W([[18, -40], [36, -38], [36, -34], [18, -36]]), "rgba(0,0,0,0.25)")] : [])]; }
        case "brazo1": case "brazo2": return [pz("b", palo(L.brazo, 8, 6.5), P.manga ? m(P.camiseta, P.camisetaS) : m(P.piel, P.pielS)), pz("m", curva([[-10, -6], [10, -6], [9, 16], [-9, 16]], 3), m(P.camiseta, P.camisetaS))];
        case "ante1": case "ante2": return [pz("a", palo(L.ante, 6.5, 5.5), P.manga ? m(P.camiseta, P.camisetaS) : m(P.piel, P.pielS)),
            // libreta en la mano del brazo de cerca; la mano encima
            ...(P.libreta && !os ? [pz("lb", [[-15, L.ante - 6], [15, L.ante - 6], [15, L.ante + 30], [-15, L.ante + 30]], "#8a6a3e"), pz("lh", [[-12, L.ante - 3], [12, L.ante - 3], [12, L.ante + 27], [-12, L.ante + 27]], "#f4eedc"),
                ...[0, 1, 2].map((k) => pz("ll" + k, [[-9, L.ante + 4 + k * 7], [9, L.ante + 4 + k * 7], [9, L.ante + 5.4 + k * 7], [-9, L.ante + 5.4 + k * 7]], "#9a9284"))] : []),
            pz("h", disco(7, 0, L.ante + 3, 10), m(P.piel, P.pielS))];
        case "muslo1": case "muslo2": return [pz("u", palo(L.muslo, 11, 8.5), P.largo ? m(P.short, P.shortS) : m(P.piel, P.pielS)), pz("s", curva([[-11.5, -2], [-6, -6], [0, -7], [6, -6], [11.5, -2], [12, 28, 1], [-12, 28, 1]], 4), m(P.short, P.shortS))];
        case "pierna1": case "pierna2": return [pz("p", palo(L.pierna, P.largo ? 9 : 8.5, P.largo ? 7.5 : 5.5), P.largo ? m(P.short, P.shortS) : m(P.piel, P.pielS)), pz("me", palo(16, 6, 6).map(([x, y]) => [x, y + L.pierna - 14]), m(P.media, "#d6cfbf"))];
        case "pie1": case "pie2": return [pz("z", curva([[-7, -6], [7, -6], [8, L.pie + 2, 1], [-5, L.pie + 4, 1]], 3), P.zapa)];
    }
    return [];
}

// el saltador como lista de objetos de escena. poses(t ms) -> pose; ts: tiempos de muestreo (ms).
// Los segmentos de "cerca" y "lejos" se intercambian cuando cambia f (al darse vuelta, el brazo de atras queda adelante).
export function saltador(pre, poses, ts, {P = DICK, plano = 0} = {}) {
    const S0 = ts.map((t) => ({t, p: poses(t), s: esqueleto(poses(t))}));
    const lado = (k, f) => (k === 1) === (f > 0) ? "cerca" : "lejos";
    const obj = (n, cual, vis, mira = 1, fn = n) => {
        const K = {x: [], y: [], rotacion: [], opacidad: []};
        let ant = null;
        S0.forEach(({t, s, p}, i) => { const q = s[n]; K.x.push([t, r2(q.en[0]), "lineal"]); K.y.push([t, r2(q.en[1]), "lineal"]);
            let r = q.rot; if (ant !== null) { while (r - ant > 180) r -= 360; while (r - ant < -180) r += 360; } ant = r; K.rotacion.push([t, r2(r), "lineal"]);
            const o = vis(p) ? 1 : 0; if (!K.opacidad.length || K.opacidad[K.opacidad.length - 1][1] !== o) K.opacidad.push([t, o, "mantener"]); });
        return {nombre: `${pre}${fn}_${cual}`, en: S0[0].s[n].en.map(r2), pivote: [0, 0], plano, claves: K, partes: forma(fn, P, cual.startsWith("lejos") ? "lejos" : "cerca", mira).map((q) => ({...q, nombre: `${pre}${fn}_${cual}_${q.nombre}`}))};
    };
    const L2 = (n, k, cual) => obj(n + k, cual, (p) => lado(k, p.f) === cual);
    const lejos = [1, 2].flatMap((k) => [L2("brazo", k, "lejos"), L2("ante", k, "lejos"), L2("muslo", k, "lejos"), L2("pierna", k, "lejos"), L2("pie", k, "lejos")]);
    const cerca = [1, 2].flatMap((k) => [L2("muslo", k, "cerca"), L2("pierna", k, "cerca"), L2("pie", k, "cerca")]);
    const brazos = [1, 2].flatMap((k) => [L2("brazo", k, "cerca"), L2("ante", k, "cerca")]);
    return [...lejos, obj("torso", "cerca", () => true), ...cerca, obj("torso", "cerca", () => true, 1, "polera"), obj("cabeza", "der", (p) => p.f > 0, 1), obj("cabeza", "izq", (p) => p.f < 0, -1), ...brazos];
}

// silueta fija (para la medalla): los mismos segmentos como poligonos en coordenadas del mundo
export function silueta(pre, pose, color, e = 1, [ox, oy] = [0, 0]) {
    const s = esqueleto(pose), out = [];
    const tr = (q, pts) => pts.map(([x, y]) => { const c = C(q.rot * G), sn = S(q.rot * G); return [ox + e * (q.en[0] + x * c - y * sn), oy + e * (q.en[1] + x * sn + y * c)]; });
    for (const n of ["brazo2", "ante2", "muslo2", "pierna2", "pie2", "torso", "muslo1", "pierna1", "pie1", "polera", "cabeza", "brazo1", "ante1"])
        forma(n, DICK, "cerca", pose.f).forEach((p, i) => out.push(pz(`${pre}${n}${i}`, tr(s[n === "polera" ? "torso" : n], p.poligono), color)));
    return out;
}

// ---------------------------------------------------------------- personas de la historia (ademas de DICK y GRIS)
export const COLEGIO = {...DICK, camiseta: "#3f7a58", camisetaS: "#2c5a40", franja: "#f3e6c8", short: "#f1ead8", shortS: "#d2c9b3"};
export const ENT1 = {...GRIS, piel: "#d9a07c", pielS: "#ad7855", pelo: "#8d877c", camiseta: "#3c5d7a", camisetaS: "#2b4559", franja: "#e9e2cf", short: "#2b3a4a", shortS: "#1f2b37", manga: true, largo: true, zapa: "#2a2626", ojo: "#2a2020", gorra: "#c8402a", libreta: true};
export const ENT2 = {...ENT1, piel: "#c98f6a", pielS: "#9c6a4c", pelo: "#3d2f25", camiseta: "#7a4f32", camisetaS: "#5b3a24", franja: "#d8c7a5", short: "#4b4f55", shortS: "#383b40", gorra: null, libreta: false};
export const OBRERO = {...ENT1, piel: "#d3976f", pielS: "#a66f4f", pelo: "#5a4030", camiseta: "#c9a24a", camisetaS: "#9f7f33", franja: "#c9a24a", short: "#3e5f86", shortS: "#2d4766", gorra: "#e0b23c", libreta: false};
export const DE_PIE = {f: 1, b: 0, a: {torso: 0, cabeza: 0, muslo1: 182, pierna1: 180, pie1: 0, muslo2: 174, pierna2: 176, pie2: 0, brazo1: 186, ante1: 172, brazo2: 176, ante2: 168}};
export const ANOTA = {...DE_PIE, a: {...DE_PIE.a, brazo1: 168, ante1: 92, brazo2: 176, ante2: 168, cabeza: 10}};
// una persona que no salta: poses(t) sin cadera; x(t) o un numero. Los pies quedan en el suelo (gy).
// En las poses, el brazo y la pierna "1" son siempre los de cerca: si mira a la izquierda se cambian 1 y 2
const espejo = (a) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k.replace(/[12]$/, (d) => d === "1" ? "2" : "1"), v]));
export function persona(pre, x, poses, ts, P, {plano = 0, mira = 1, gy = 1000} = {}) {
    const X = typeof x === "function" ? x : () => x;
    return saltador(pre, (t) => { const p = {f: mira, b: 0, ...poses(t)}; if (mira < 0) p.f = -1; if (p.f < 0) p.a = espejo(p.a); return {...p, cad: [X(t), gy - apoyoCadera({...p, cad: [0, 0]})]}; }, ts, {P, plano});
}
// caminar: como correr pero con menos amplitud y la rodilla casi recta
export function camina(fase, {brazos = true} = {}) {
    const c = corre(fase), k = (v, m, a) => m + (v - m) * a;
    return {torso: 3, cabeza: 2, muslo1: k(c.muslo1, 172, 0.45), pierna1: k(c.muslo1, 172, 0.45) + 0.4 * (c.pierna1 - c.muslo1), pie1: 0,
        muslo2: k(c.muslo2, 172, 0.45), pierna2: k(c.muslo2, 172, 0.45) + 0.4 * (c.pierna2 - c.muslo2), pie2: 0,
        ...(brazos ? {brazo1: k(c.brazo1, 180, 0.4), ante1: k(c.brazo1, 180, 0.4) - 20, brazo2: k(c.brazo2, 180, 0.4), ante2: k(c.brazo2, 180, 0.4) - 20} : {})};
}
// reirse: el cuerpo se sacude hacia atras y adelante, una mano a la panza
export const rie = (t, d = 0) => { const w = Math.sin((t + d) / 95), v = Math.sin((t + d) / 340);
    return {...DE_PIE, a: {...DE_PIE.a, torso: -6 + 4 * w + 6 * v, cabeza: -18 + 6 * w, brazo1: 150, ante1: 70, brazo2: 196 + 6 * w, ante2: 186}}; };

// ---------------------------------------------------------------- poses
const lerp = (a, b, u) => a + (b - a) * u, suave = (u) => u * u * (3 - 2 * u);
export function mezclaPose(A, B, u) {
    const v = suave(Math.max(0, Math.min(1, u))), a = {};
    for (const k of Object.keys(A.a)) a[k] = lerp(A.a[k], B.a[k] ?? A.a[k], v);
    return {cad: [lerp(A.cad[0], B.cad[0], v), lerp(A.cad[1], B.cad[1], v)], f: u < 0.5 ? A.f : B.f, b: lerp(A.b, B.b, v), a};
}
// carrera: ciclo de per ms (dos pasos), en el lugar (la cadera se mueve afuera)
// interpolacion periodica (Catmull-Rom) de una tabla [[fase, valor]...] con fase en 0..1
const tabla = (l) => (u) => { u = ((u % 1) + 1) % 1; const n = l.length; let i = 0; while (i < n - 1 && u > l[i + 1][0]) i++;
    const P = (k) => { const m = ((k % n) + n) % n, d = Math.floor(k / n); return [l[m][0] + d, l[m][1]]; };
    const [x0, a] = P(i - 1), [x1, b] = P(i), [x2, c] = P(i + 1), [x3, d] = P(i + 2), t = (u - x1) / ((x2 - x1) || 1);
    const m1 = (c - a) / ((x2 - x0) || 1) * (x2 - x1), m2 = (d - b) / ((x3 - x1) || 1) * (x2 - x1), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c + (t3 - t2) * m2; };
// muslo: adelante al tocar, atras al despegar (0,32), sube adelante en el vuelo. rodilla: casi recta al apoyar, muy doblada
// al recoger (el talon cerca del gluteo). pie: en punta al despegar.
const MUSLO = tabla([[0, 150], [0.16, 180], [0.32, 210], [0.45, 196], [0.6, 150], [0.75, 122], [0.88, 128]]);
const RODILLA = tabla([[0, 14], [0.08, 30], [0.2, 20], [0.32, 28], [0.45, 80], [0.58, 112], [0.72, 82], [0.85, 30], [0.95, 12]]);
const PUNTA = tabla([[0, -8], [0.2, 0], [0.32, 30], [0.5, 26], [0.8, 4]]);
// carrera: per ms = dos pasos. Brazos opuestos a las piernas, codos a ~90 grados
export function corre(fase) {
    const p1 = fase, p2 = fase + 0.5, m1 = MUSLO(p1), m2 = MUSLO(p2);
    return {torso: 11, cabeza: 6,
        muslo1: m1, pierna1: m1 + RODILLA(p1), pie1: PUNTA(p1), muslo2: m2, pierna2: m2 + RODILLA(p2), pie2: PUNTA(p2),
        brazo1: 180 + 1.25 * (m2 - 166), ante1: 180 + 1.25 * (m2 - 166) - 84, brazo2: 180 + 1.25 * (m1 - 166), ante2: 180 + 1.25 * (m1 - 166) - 84};
}
// altura de la cadera al correr (px sobre el suelo), por fase: en el apoyo, el pie de apoyo toca el suelo; entre un apoyo y
// el otro los dos pies estan en el aire y el cuerpo SUBE un poco (antes se hundia: "corre raro", usuario, 2026-12-16)
const AP = 0.32;
export function caderaCarrera(fase) {
    const ph = ((fase % 1) + 1) % 1;
    const alto = (u, k) => { const s = esqueleto({f: 1, b: 0, a: corre(u), cad: [0, 0]}), q = s["pie" + k]; return Math.max(q.en[1], q.en[1] + q.v[1] * L.pie); };
    if (ph < AP) return alto(ph, 1);
    if (ph >= 0.5 && ph < 0.5 + AP) return alto(ph, 2);
    const [a, b, k1, k2] = ph < 0.5 ? [AP, 0.5, 1, 2] : [0.5 + AP, 1, 2, 1], u = (ph - a) / (b - a);
    return alto(a, k1) + (alto(b % 1, k2) - alto(a, k1)) * u + 12 * Math.sin(Math.PI * u);
}
// punto mas bajo de todo el cuerpo (con la cabeza y los hombros), relativo a la cadera: para apoyarlo en la colchoneta
export function bajoCuerpo(p) {
    const s = esqueleto({...p, cad: [0, 0]}); let bajo = -1e9;
    for (const [n, q] of Object.entries(s)) { const largo = n === "cabeza" ? 50 : n.startsWith("pie") ? L.pie : n.startsWith("ante") ? L.ante + 8 : n.startsWith("torso") ? L.torso + 10 : 0;
        bajo = Math.max(bajo, q.en[1] + 10, q.en[1] + q.v[1] * largo + 10); }
    return bajo;
}
// altura de la cadera para que el pie mas bajo toque el suelo (sin flotar ni hundirse)
export function apoyoCadera(p) {
    const s = esqueleto({...p, cad: [0, 0]}); let bajo = -1e9;
    for (const k of [1, 2]) { const q = s["pie" + k]; bajo = Math.max(bajo, q.en[1], q.en[1] + q.v[1] * L.pie); }
    return bajo;
}
// poses clave del Flop (cuerpo de perfil; despues del giro mira a la izquierda y avanza de espaldas)
export const FLOP = {
    apoyo: {f: 1, b: 0, a: {torso: -10, cabeza: -4, muslo1: 160, pierna1: 172, pie1: 6, muslo2: 118, pierna2: 205, pie2: 0, brazo1: 150, ante1: 110, brazo2: 150, ante2: 110}},
    despega: {f: 1, b: 0, a: {torso: 0, cabeza: 4, muslo1: 196, pierna1: 204, pie1: 20, muslo2: 96, pierna2: 190, pie2: 0, brazo1: 25, ante1: 12, brazo2: 35, ante2: 20}},
    gira: {f: -1, b: 18, a: {torso: 0, cabeza: -6, muslo1: 186, pierna1: 222, pie1: 20, muslo2: 150, pierna2: 210, pie2: 0, brazo1: 30, ante1: 20, brazo2: 25, ante2: 15}},
    tumba: {f: -1, b: 55, a: {torso: -14, cabeza: -32, muslo1: 196, pierna1: 238, pie1: 10, muslo2: 192, pierna2: 244, pie2: 10, brazo1: 168, ante1: 172, brazo2: 172, ante2: 176}},
    arco: {f: -1, b: 92, a: {torso: -12, cabeza: -52, muslo1: 188, pierna1: 250, pie1: 0, muslo2: 186, pierna2: 244, pie2: 0, brazo1: 198, ante1: 206, brazo2: 192, ante2: 200}},
    patea: {f: -1, b: 104, a: {torso: -18, cabeza: -30, muslo1: 150, pierna1: 158, pie1: 0, muslo2: 146, pierna2: 152, pie2: 0, brazo1: 176, ante1: 180, brazo2: 172, ante2: 176}},
    plega: {f: -1, b: 122, a: {torso: 0, cabeza: 14, muslo1: 112, pierna1: 120, pie1: 0, muslo2: 108, pierna2: 116, pie2: 0, brazo1: 170, ante1: 150, brazo2: 166, ante2: 146}},
    cae: {f: -1, b: 132, a: {torso: 4, cabeza: 22, muslo1: 104, pierna1: 116, pie1: 0, muslo2: 100, pierna2: 112, pie2: 0, brazo1: 230, ante1: 240, brazo2: 226, ante2: 236}},
    tendido: {f: -1, b: 92, a: {torso: 0, cabeza: 6, muslo1: 150, pierna1: 205, pie1: 0, muslo2: 158, pierna2: 214, pie2: 0, brazo1: 176, ante1: 168, brazo2: 182, ante2: 174}},
};

// ---------------------------------------------------------------- tecnicas para crearSalto (salto.mjs)
// vuelo(cumbre, caida): poses por ms desde el despegue. cadera: altura de la cadera sobre el suelo al caer (para medir la caida)
export const TEC_FLOP = {apoyo: FLOP.apoyo, despega: FLOP.despega, cadera: 18,
    vuelo: (c, k) => [[0, FLOP.despega], [100, FLOP.gira], [280, FLOP.tumba], [c, FLOP.arco], [c + 170, FLOP.patea], [c + 380, FLOP.plega], [k, FLOP.cae], [k + 400, FLOP.tendido]]};
// tijera: de costado, erguido; la pierna de adelante pasa estirada y despues la de atras, como unas tijeras. Cae de pie.
export const TIJ = {
    apoyo: {f: 1, b: 0, a: {torso: -8, cabeza: 0, muslo1: 162, pierna1: 172, pie1: 6, muslo2: 130, pierna2: 200, pie2: 0, brazo1: 150, ante1: 110, brazo2: 160, ante2: 120}},
    despega: {f: 1, b: 0, a: {torso: -6, cabeza: 2, muslo1: 196, pierna1: 204, pie1: 20, muslo2: 104, pierna2: 112, pie2: -10, brazo1: 40, ante1: 30, brazo2: 60, ante2: 50}},
    sube: {f: 1, b: 0, a: {torso: -14, cabeza: 0, muslo1: 186, pierna1: 214, pie1: 10, muslo2: 90, pierna2: 96, pie2: -20, brazo1: 70, ante1: 60, brazo2: 100, ante2: 90}},
    cruza: {f: 1, b: 0, a: {torso: -18, cabeza: 4, muslo1: 150, pierna1: 196, pie1: 0, muslo2: 92, pierna2: 98, pie2: -20, brazo1: 90, ante1: 80, brazo2: 120, ante2: 110}},
    cambia: {f: 1, b: 0, a: {torso: -6, cabeza: 6, muslo1: 98, pierna1: 104, pie1: -20, muslo2: 168, pierna2: 176, pie2: 0, brazo1: 120, ante1: 100, brazo2: 140, ante2: 120}},
    cae: {f: 1, b: 0, a: {torso: 14, cabeza: 10, muslo1: 132, pierna1: 196, pie1: 10, muslo2: 140, pierna2: 204, pie2: 10, brazo1: 140, ante1: 110, brazo2: 150, ante2: 120}},
    queda: {f: 1, b: 0, a: {torso: 4, cabeza: 4, muslo1: 172, pierna1: 184, pie1: 0, muslo2: 176, pierna2: 186, pie2: 0, brazo1: 184, ante1: 176, brazo2: 178, ante2: 172}},
};
export const TEC_TIJERA = {apoyo: TIJ.apoyo, despega: TIJ.despega, cadera: CADERA - 34,
    vuelo: (c, k) => [[0, TIJ.despega], [Math.round(c * 0.55), TIJ.sube], [c, TIJ.cruza], [c + 160, TIJ.cambia], [k, TIJ.cae], [k + 450, TIJ.queda]]};
// rodillo ventral: la pierna de adelante patea arriba y el cuerpo rueda boca abajo sobre la barra; cae de costado
const VEN = {
    apoyo: {f: 1, b: 0, a: {torso: -10, cabeza: -2, muslo1: 160, pierna1: 172, pie1: 6, muslo2: 124, pierna2: 196, pie2: 0, brazo1: 150, ante1: 110, brazo2: 150, ante2: 110}},
    despega: {f: 1, b: 4, a: {torso: -4, cabeza: 4, muslo1: 194, pierna1: 204, pie1: 20, muslo2: 96, pierna2: 102, pie2: -10, brazo1: 30, ante1: 20, brazo2: 40, ante2: 30}},
    gira: {f: 1, b: 46, a: {torso: 0, cabeza: 10, muslo1: 196, pierna1: 230, pie1: 10, muslo2: 98, pierna2: 104, pie2: -10, brazo1: 60, ante1: 70, brazo2: 70, ante2: 80}},
    cruza: {f: 1, b: 86, a: {torso: 4, cabeza: 18, muslo1: 200, pierna1: 252, pie1: 0, muslo2: 112, pierna2: 116, pie2: 0, brazo1: 96, ante1: 110, brazo2: 110, ante2: 124}},
    rueda: {f: 1, b: 112, a: {torso: 6, cabeza: 20, muslo1: 168, pierna1: 210, pie1: 0, muslo2: 150, pierna2: 160, pie2: 0, brazo1: 120, ante1: 130, brazo2: 130, ante2: 140}},
    cae: {f: 1, b: 96, a: {torso: 10, cabeza: 24, muslo1: 150, pierna1: 200, pie1: 0, muslo2: 140, pierna2: 196, pie2: 0, brazo1: 110, ante1: 100, brazo2: 120, ante2: 110}},
    queda: {f: 1, b: 92, a: {torso: 8, cabeza: 14, muslo1: 160, pierna1: 214, pie1: 0, muslo2: 150, pierna2: 206, pie2: 0, brazo1: 140, ante1: 120, brazo2: 150, ante2: 130}},
};
export const TEC_VENTRAL = {apoyo: VEN.apoyo, despega: VEN.despega, cadera: 24,
    vuelo: (c, k) => [[0, VEN.despega], [Math.round(c * 0.6), VEN.gira], [c, VEN.cruza], [c + 200, VEN.rueda], [k, VEN.cae], [k + 450, VEN.queda]]};

// ---------------------------------------------------------------- de frente (quieto): para el podio. Pies en (x, gy).
// Mismas medidas que el esqueleto (cadera a CADERA del suelo, torso L.torso). saluda: el brazo derecho (a la izquierda del
// que mira) arriba, saludando. medalla: cinta y disco al centro del pecho. (pedido del usuario, 2026-12-16)
export function frente(n, x, gy, P, {saluda = true, medalla = true} = {}) {
    const q = (l) => l.map(([a, b]) => [Math.round((x + a) * 100) / 100, Math.round((gy + b) * 100) / 100]);
    const c = (nn, l, col, k = 4) => pz(`${n}_${nn}`, q(curva(l, k)), col), out = [];
    const cad = -CADERA, hom = cad - L.torso + 8, cue = hom - 10, cab = cue - 30;
    // piernas, medias y zapatillas
    for (const s of [-1, 1]) {
        out.push(pz(`${n}_pi${s}`, q(cinta([[s * 11, cad + 4], [s * 10.5, -70], [s * 10, -10]], (u) => 9 - 3 * u)), P.piel),
            pz(`${n}_me${s}`, q(cinta([[s * 10, -30], [s * 10, -10]], () => 6.5)), P.media),
            c(`za${s}`, [[s * 10 - 12, -2, 1], [s * 10 - 10, -12], [s * 10 + 10, -12], [s * 10 + 13, -2, 1]], P.zapa, 3));
    }
    // short (con la separacion de las piernas)
    out.push(c("sh", [[-24, cad - 8], [24, cad - 8], [27, cad + 30, 1], [3, cad + 30, 1], [0, cad + 22], [-3, cad + 30, 1], [-27, cad + 30, 1]], P.short, 3));
    // brazo izquierdo (de el) colgando, detras va primero para que la polera lo tape en el hombro
    const brazo = (s, l) => [pz(`${n}_br${s}`, q(cinta(curva(l, 4, false), (u) => 8 - 2.5 * u)), P.piel), pz(`${n}_mano${s}`, q(disco(7, ...l[l.length - 1], 10)), P.piel)];
    out.push(...brazo("i", [[30, hom + 6], [36, hom + 50], [38, hom + 92]]));
    out.push(...(saluda ? brazo("d", [[-30, hom + 6], [-48, hom - 30], [-54, hom - 80]]) : brazo("d", [[-30, hom + 6], [-36, hom + 50], [-38, hom + 92]])));
    // polera: hombros redondeados, mangas cortas, cuello en V con ribete; baja un poco sobre el short
    out.push(c("po", [[-31, hom + 2], [-24, hom - 6], [-8, hom - 8], [0, hom + 6], [8, hom - 8], [24, hom - 6], [31, hom + 2], [33, hom + 22], [26, hom + 26], [26, cad + 2], [24, cad + 8], [-24, cad + 8], [-26, cad + 2], [-26, hom + 26], [-33, hom + 22]], P.camiseta, 4));
    out.push(pz(`${n}_cv`, q(cinta([[-9, hom - 7], [0, hom + 7], [9, hom - 7]], () => 2.2)), P.franja),
        pz(`${n}_f1`, q(cinta([[-26, hom + 30], [-25, cad + 4]], () => 2.6)), P.franja), pz(`${n}_f2`, q(cinta([[26, hom + 30], [25, cad + 4]], () => 2.6)), P.franja));
    // cuello y cabeza de frente: cara, orejas, pelo, ojos, cejas, nariz y sonrisa
    out.push(pz(`${n}_cu`, q([[-6.5, cue - 4], [6.5, cue - 4], [7, hom - 2], [-7, hom - 2]]), P.pielS));
    out.push(pz(`${n}_or1`, q(disco(5, -18.5, cab + 2, 10)), P.pielS), pz(`${n}_or2`, q(disco(5, 18.5, cab + 2, 10)), P.pielS));
    out.push(c("ca", [[0, cab - 27], [14, cab - 23], [19, cab - 8], [18, cab + 10], [11, cab + 23], [0, cab + 27], [-11, cab + 23], [-18, cab + 10], [-19, cab - 8], [-14, cab - 23]], P.piel, 4));
    out.push(c("pe", [[-20, cab - 2], [-21, cab - 18], [-12, cab - 29], [2, cab - 31], [15, cab - 27], [21, cab - 16], [20, cab - 3], [15, cab - 14], [4, cab - 19], [-8, cab - 17], [-15, cab - 11]], P.pelo, 4));
    for (const s of [-1, 1]) out.push(pz(`${n}_oj${s}`, q(disco(2.3, s * 7, cab + 1, 8)), P.ojo), pz(`${n}_ce${s}`, q(cinta([[s * 4, cab - 6], [s * 11, cab - 7]], () => 1.4)), P.pelo));
    out.push(pz(`${n}_na`, q(cinta([[0, cab + 2], [1.5, cab + 9], [-1, cab + 10]], () => 1.3)), P.pielS),
        pz(`${n}_bo`, q(cinta(curva([[-7, cab + 15], [0, cab + 19], [7, cab + 15]], 3, false), () => 1.6)), "#7a3a2a"));
    if (medalla) out.push(pz(`${n}_mc1`, q([[-10, hom - 6], [-5, hom - 6], [2, hom + 38], [-2, hom + 39]]), "#c8402a"), pz(`${n}_mc2`, q([[5, hom - 6], [10, hom - 6], [2, hom + 39], [-2, hom + 38]]), "#f3e6c8"),
        pz(`${n}_md`, q(disco(11, 0, hom + 48, 16)), "#e2ac3f", {degradado: {tipo: "lineal", de: [x - 11, gy + hom + 37], a: [x + 11, gy + hom + 59], colores: [[0, "#f6d27a"], [1, "#b07c22"]]}}),
        pz(`${n}_ma`, q(cinta([...disco(7, 0, hom + 48, 16), [7, hom + 48]], () => 1.2)), "#b07c22"));
    return {nombre: n, en: [0, 0], partes: out};
}
