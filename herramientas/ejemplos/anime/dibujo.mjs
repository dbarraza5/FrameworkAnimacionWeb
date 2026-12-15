// Herramientas de dibujo estilo ANIME (cel shading) para el formato simple:
//   - curva(): contornos suaves a partir de pocos puntos (Catmull-Rom; tercer valor 1 = esquina)
//   - cel(): sombra de borde duro = degradado con dos paradas casi juntas (queda recortada a la forma, sin mascaras)
//   - ciclo(): algo que ondula o corre = una funcion de la fase (0..1) muestreada en N formas (morphing en bucle)
//   - figura(): cuerpo entero en poses por angulos (parada, corriendo, corte, aterrizaje)
import {r2, S, C, PI, T0, pts2} from "../comun/papel.mjs";

export const G = PI / 180;
export const rot = ([x, y], a, [cx, cy] = [0, 0]) => [cx + (x - cx) * C(a) - (y - cy) * S(a), cy + (x - cx) * S(a) + (y - cy) * C(a)];
export const mueve = (pts, dx, dy, e = 1) => pts.map(([x, y]) => [x * e + dx, y * e + dy]);

export function curva(p, n = 5, cerrada = true) {
    const N = p.length, at = (i) => cerrada ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))], r = [];
    for (let i = 0; i < (cerrada ? N : N - 1); i++) {
        const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
        const m1 = b[2] ? [(c[0] - b[0]) * 0.6, (c[1] - b[1]) * 0.6] : [(c[0] - a[0]) / 2, (c[1] - a[1]) / 2];
        const m2 = c[2] ? [(c[0] - b[0]) * 0.6, (c[1] - b[1]) * 0.6] : [(d[0] - b[0]) / 2, (d[1] - b[1]) / 2];
        for (let k = 0; k < n; k++) {
            const u = k / n, u2 = u * u, u3 = u2 * u;
            const h = [2 * u3 - 3 * u2 + 1, u3 - 2 * u2 + u, -2 * u3 + 3 * u2, u3 - u2];
            r.push([0, 1].map((j) => h[0] * b[j] + h[1] * m1[j] + h[2] * c[j] + h[3] * m2[j]));
        }
    }
    if (!cerrada) r.push(p[N - 1].slice(0, 2));
    return r;
}
// cinta alrededor de una linea: g(u) = medio grosor en u (0..1)
export function cinta(linea, g) {
    const a = [], b = [], n = linea.length;
    linea.forEach((q, i) => {
        const s = linea[Math.max(0, i - 1)], t = linea[Math.min(n - 1, i + 1)], dx = t[0] - s[0], dy = t[1] - s[1], l = Math.hypot(dx, dy) || 1, w = g(i / (n - 1));
        a.push([q[0] - dy / l * w, q[1] + dx / l * w]); b.push([q[0] + dy / l * w, q[1] - dx / l * w]);
    });
    return [...a, ...b.reverse()];
}
// mechon de pelo: nace con cuerpo, se ensancha un poco y termina en punta
export const perfilMechon = (w) => (u) => w * Math.min(1, 0.62 + u * 1.3) * Math.pow(Math.max(0, 1 - u), 0.72);
export const mechonPts = (espina, w, n = 5) => cinta(curva(espina, n, false), perfilMechon(w));
// trazo de tinta: fino en las puntas, grueso al medio
export const tinta = (nombre, espina, g, color = "#1c1626", n = 5) => ({nombre, color, borde: T0, poligono: pts2(cinta(curva(espina, n, false), (u) => g * (0.18 + 0.82 * S(PI * u)) / 2))});
export const pieza = (nombre, pts, color, extra = {}) => ({nombre, color, borde: T0, poligono: pts2(pts), ...extra});

const par2 = (u) => Math.max(0, Math.min(1, u));
export const cel = (de, a, corte, c1, c2, c3, corte2) => ({tipo: "lineal", de: de.map(r2), a: a.map(r2), colores: c3
    ? [[0, c1], [par2(corte), c1], [par2(corte + 0.006), c2], [par2(corte2), c2], [par2(corte2 + 0.006), c3], [1, c3]]
    : [[0, c1], [par2(corte), c1], [par2(corte + 0.006), c2], [1, c2]]});

// f(p) -> puntos | {poligono, degradado}; p = fase 0..1
export function ciclo(nombre, f, color, ms, {fases = 6, ...extra} = {}) {
    const forma = (p) => { const r = f(p); return Array.isArray(r) ? {poligono: pts2(r)} : {...r, poligono: pts2(r.poligono)}; };
    const formas = {}, claves = [[0, "", "lineal"]];
    for (let i = 1; i < fases; i++) { formas["f" + i] = forma(i / fases); claves.push([r2(ms * i / fases), "f" + i, "lineal"]); }
    claves.push([ms, "", "lineal"]);
    return {nombre, color, borde: T0, ...forma(0), formas, claves: {forma: claves}, bucle: "repetir", ...extra};
}
// mechon que ondula con el viento: la onda viaja de la raiz a la punta y crece
export function mechonViento(nombre, espina, w, color, linea, ms, {amp = 14, desfase = 0, luz, g = 2.6, fases = 6} = {}) {
    const base = curva(espina, 6, false), n = base.length;
    const L = (p) => base.map(([x, y], i) => {
        const u = i / (n - 1), s = base[Math.max(0, i - 1)], t = base[Math.min(n - 1, i + 1)], dx = t[0] - s[0], dy = t[1] - s[1], l = Math.hypot(dx, dy) || 1;
        const o = amp * u * u * S(2 * PI * (p + desfase) - u * 4.2);
        return [x - dy / l * o, y + dx / l * o];
    });
    const r = [ciclo(nombre + "_l", (p) => cinta(L(p), (u) => perfilMechon(w)(u) + g * (1 - u * 0.6)), linea, ms, {fases}),
        ciclo(nombre, (p) => cinta(L(p), perfilMechon(w)), color, ms, {fases})];
    if (luz) r.push(ciclo(nombre + "_b", (p) => cinta(L(p).map(([x, y]) => [x, y - w * 0.34]).slice(Math.floor(n * 0.16), Math.ceil(n * 0.6)), (u) => w * 0.085 * S(PI * u)), luz, ms, {fases}));
    return r;
}

// ------------------------------------------------------------------ figura de cuerpo entero (mira a la derecha)
const capsula = (a, b, ra, rb) => {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), r = [];
    for (let i = 0; i <= 5; i++) { const q = ang + PI / 2 + PI * i / 5; r.push([a[0] + ra * C(q), a[1] + ra * S(q)]); }
    for (let i = 0; i <= 5; i++) { const q = ang - PI / 2 + PI * i / 5; r.push([b[0] + rb * C(q), b[1] + rb * S(q)]); }
    return r;
};
const ir = ([x, y], ang, l) => [x + l * S(ang * G), y + l * C(ang * G)];    // ang 0 = hacia abajo, + = adelante
export const PAL = {pelo: "#262a55", peloLuz: "#ff9d6e", piel: "#f3c3a6", pielLuz: "#ffe6c4", ropa: "#e9e3f2", ropaS: "#8d86b8", saya: "#39407e", sayaLuz: "#7d7fd0",
    bota: "#23203c", botaLuz: "#7a5480", tela: "#d8263f", telaS: "#8f1538", vaina: "#1a1528", oro: "#e8b04a", hoja: "#eef6ff"};
// P(p): {cadera, tronco (inclinacion), cabeza (giro), pies: [[muslo, rodilla] adelante, atras], brazos: [[hombro, codo] adelante, atras], espada: null|angulo, vaina}
export function figura(pre, P, ms, {fases = 8, pal = PAL, viento = 1, plana = null} = {}) {
    const M = (p) => {
        const q = P(p), cad = q.cadera, cue = ir(cad, 180 - q.tronco, 92), hom = ir(cad, 180 - q.tronco, 80), cab = ir(cue, 180 - q.tronco * 0.45 - (q.cabeza || 0), 36);
        const pierna = ([m, r]) => { const k = ir(cad, m, 74), t = ir(k, m - r, 74); return {k, t, p: ir(t, m - r + 78, 22)}; };
        const brazo = ([h, c]) => { const k = ir(hom, h, 44), m = ir(k, h + c, 44); return {k, m}; };
        return {q, cad, cue, hom, cab, A: pierna(q.pies[0]), B: pierna(q.pies[1]), D: brazo(q.brazos[0]), E: brazo(q.brazos[1])};
    };
    const color = (c) => plana || c;
    const cc = (n, f, base, luz, corte = 0.74) => ciclo(pre + n, (p) => {
        const [a, b, ra, rb] = f(M(p)), pts = capsula(a, b, ra, rb);
        if (plana) return pts;
        // luz de borde: del lado derecho (o de arriba si el miembro va acostado)
        let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx * 0.8 - ny * 0.6 < 0) { nx = -nx; ny = -ny; }
        const r = Math.max(ra, rb), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        return {poligono: pts, degradado: cel([m[0] - nx * r, m[1] - ny * r], [m[0] + nx * r, m[1] + ny * r], corte, base, luz)};
    }, color(base), ms, {fases});
    const pol = (n, f, base, extra) => ciclo(pre + n, (p) => f(M(p), p), color(base), ms, {fases, ...extra});
    const v = [];
    // cintas de la bufanda y pelo largo: nacen en el cuello y en la nuca y ondean hacia atras
    const flota = (o, largo, caida, amp, fs, w) => (p) => {
        const L = Array.from({length: 15}, (_, i) => { const u = i / 14; return [o(M(p))[0] - largo * u, o(M(p))[1] + caida * u * (2 - u) * 0.6 + amp * Math.pow(u, 0.9) * S(2 * PI * (p + fs) - u * 6.2) * viento]; });
        return cinta(L, w);
    };
    const telaW = (w) => (u) => w * (0.55 + 0.6 * u), peloW = (w) => perfilMechon(w);
    v.push(pol("bufanda2", (m, p) => flota((z) => z.cue, 205, 46, 22, 0.35, telaW(8))(p), PAL.telaS));
    [[150, 80, 13, 0.1, 13], [178, 34, 15, 0.45, 15], [165, 6, 14, 0.75, 13]].forEach(([l, c, a, f, w], i) =>
        v.push(pol("pelo" + i, (m, p) => flota((z) => [z.cab[0] - 12, z.cab[1] - 8 + i * 5 - 4], l, c, a, f, peloW(w))(p), pal.pelo)));
    // brazo y pierna de atras
    v.push(cc("brazoE1", (m) => [m.hom, m.E.k, 11, 9], pal.ropaS, pal.ropaS), cc("brazoE2", (m) => [m.E.k, m.E.m, 9, 7], pal.ropaS, pal.ropaS));
    v.push(cc("musloB", (m) => [m.cad, m.B.k, 18, 12], "#2a2d5c", pal.saya), cc("cañaB", (m) => [m.B.k, m.B.t, 12, 8], "#171429", pal.bota), cc("pieB", (m) => [m.B.t, m.B.p, 8, 5], "#171429", pal.bota));
    v.push(cc("musloA", (m) => [m.cad, m.A.k, 20, 13], pal.saya, pal.sayaLuz, 0.82), cc("cañaA", (m) => [m.A.k, m.A.t, 13, 8.5], pal.bota, pal.bota), cc("pieA", (m) => [m.A.t, m.A.p, 8.5, 5.5], pal.bota, pal.botaLuz, 0.88));
    // faldon del abrigo, que se abre con el viento
    v.push(pol("faldon", (m, p) => {
        const a = m.q.tronco * G, o = (x, y) => { const r = rot([x, y], a * 0.6); return [m.cad[0] + r[0], m.cad[1] + r[1]]; };
        const w = (f) => 8 * S(2 * PI * (p + f)) * viento;
        return curva([[...o(-19, -24), 1], [...o(19, -24), 1], [...o(26, 14), 0], [...o(30, 54 + w(0.2) * 0.4), 1], [...o(4, 46 + w(0.4)), 0], [...o(-30, 56 + w(0.6)), 1], [...o(-78, 40 + w(0.8) * 1.6), 1], [...o(-34, 2), 0]], 4);
    }, pal.ropaS));
    v.push(cc("tronco", (m) => [m.cad, m.hom, 18, 21], pal.ropa, plana || "#fff2d8"));
    v.push(cc("cinto", (m) => [ir(m.cad, 90 - m.q.tronco, -15).map((z, i) => z - (i ? 16 : 0)), ir(m.cad, 90 - m.q.tronco, 15).map((z, i) => z - (i ? 16 : 0)), 5, 5], pal.telaS, pal.tela));
    // vaina cruzada en la cintura
    if (P(0).vaina !== false) {
        const an = (m) => (m.q.vaina ?? 62) * G, c = (m) => [m.cad[0] + 6, m.cad[1] - 14];
        const en = (m, d) => [c(m)[0] + d * C(an(m) - PI / 2 + 0.55), c(m)[1] - d * S(an(m) - PI / 2 + 0.55) * -1];
        const pun = (m, d) => { const g = (m.q.vaina ?? 62) * G; return [c(m)[0] + d * S(g), c(m)[1] - d * C(g)]; };
        v.push(pol("vaina", (m) => cinta([pun(m, -118), pun(m, -60), pun(m, 0), pun(m, 20)], () => 4.6), pal.vaina));
        if (P(0).espada === undefined) v.push(pol("puño", (m) => cinta([pun(m, 24), pun(m, 40), pun(m, 56)], () => 3.8), pal.telaS), pol("guarda", (m) => cinta([pun(m, 19), pun(m, 25)], () => 8), pal.oro));
    }
    v.push(cc("cuello", (m) => [m.cue, m.cab, 8, 8], "#c98a7c", pal.piel));
    const cabeza = (pts) => (m) => pts.map((z) => { const r = rot(z, (m.q.tronco * 0.35 + (m.q.cabeza || 0)) * G); return [m.cab[0] + r[0], m.cab[1] + r[1]]; });
    v.push(ciclo(pre + "cabeza", (p) => { const m = M(p), pts = cabeza(curva([[-14, -22], [12, -24], [21, -12], [23, -3], [29, 5, 1], [23, 8], [23, 14], [17, 23], [4, 22], [-8, 14]], 3))(m);
        return plana ? pts : {poligono: pts, degradado: cel([m.cab[0] - 16, m.cab[1]], [m.cab[0] + 28, m.cab[1] - 6], 0.62, "#e2a08f", pal.pielLuz)}; }, color(pal.piel), ms, {fases}));
    if (!plana) v.push(pol("ojo", cabeza([[15, -3], [20, -4], [21, 3], [18, 5], [16, 3]]), "#22345a"), pol("ceja", cabeza([[12, -7], [22, -8], [22, -6], [13, -5]]), "#1b1838"));
    v.push(pol("gorro", cabeza(curva([[-26, 6], [-30, -12], [-16, -33], [8, -36], [25, -22], [27, -6, 1], [18, -13], [12, -3, 1], [7, -12], [1, 10, 1], [-5, 2], [-9, 20, 1], [-20, 20]], 3)), pal.pelo));
    if (!plana) v.push(pol("brillo", cabeza(curva([[-14, -27], [4, -33], [20, -24], [25, -14, 1], [16, -22], [2, -27]], 3)), pal.peloLuz));
    v.push(pol("bufanda1", (m, p) => flota((z) => z.cue, 240, 18, 26, 0, telaW(10))(p), PAL.tela));
    v.push(pol("nudo", (m) => capsula([m.cue[0] - 11, m.cue[1] - 3], [m.cue[0] + 12, m.cue[1] - 1], 12, 10), PAL.tela));
    // espada en la mano (debajo del brazo de adelante)
    if (P(0).espada !== undefined) v.push(pol("hoja", (m) => { const e = m.q.espada, L = [0, 60, 120, 175].map((d) => ir(m.D.m, e + d * 0.035, d)); return cinta(L, (u) => u > 0.99 ? 0.3 : 4); }, pal.hoja), pol("puño", (m) => cinta([ir(m.D.m, m.q.espada, -24), ir(m.D.m, m.q.espada, 12)], () => 4), pal.telaS),
        pol("guarda", (m) => cinta([ir(m.D.m, m.q.espada, 11), ir(m.D.m, m.q.espada, 16)], () => 9), pal.oro));
    v.push(cc("brazoD1", (m) => [m.hom, m.D.k, 13, 10], pal.ropa, "#fff2d8"), cc("brazoD2", (m) => [m.D.k, m.D.m, 10, 8], pal.ropa, "#fff2d8"), cc("mano", (m) => [m.D.m, ir(m.D.m, m.q.brazos[0][0] + m.q.brazos[0][1], 6), 7, 6], "#e2a08f", pal.pielLuz));
    return v;
}

// ------------------------------------------------------------------ cielo
// nube de verano: los mismos globos en tres tonos, cada pasada mas chica y corrida hacia la luz
export function cumulo(pre, globos, tonos, luz = [0.22, -0.26]) {
    const v = [];
    tonos.forEach((c, k) => globos.forEach(([x, y, r], i) => { const q = r * (1 - 0.2 * k); v.push({nombre: `${pre}${k}_${i}`, en: [r2(x + luz[0] * r * k), r2(y + luz[1] * r * k)], circulo: {r: r2(q), ry: r2(q * 0.9), lados: 26}, color: c, borde: T0}); }));
    return v;
}
export function semilla(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
// torre de nubes: globos grandes abajo y chicos arriba
export function torre(x, base, ancho, alto, n, sem) {
    const z = semilla(sem), g = [];
    for (let i = 0; i < n; i++) { const u = i / (n - 1), h = Math.pow(z(), 0.8), w = (1 - h * 0.72) * ancho / 2; g.push([x + (u * 2 - 1) * w, base - h * alto, (0.16 + 0.12 * z()) * ancho * (1 - 0.45 * h)]); }
    return g.sort((a, b) => a[1] - b[1]);
}
// pasto: una sola franja con hojas en punta que se inclinan; la onda recorre la loma
export function pasto(nombre, x0, x1, suelo, alto, paso, color, ms, sem, {fondo = 400, fuerza = 1} = {}) {
    const z = semilla(sem), H = [];
    for (let x = x0; x < x1; x += paso * (0.6 + 0.8 * z())) H.push([x, alto * (0.5 + 0.8 * z()), z()]);
    return ciclo(nombre, (p) => { const r = [[x0, suelo(x0) + fondo]]; H.forEach(([x, h, q]) => { const d = -h * fuerza * (0.55 + 0.35 * S(2 * PI * (p + x / 900) + q * 1.2)); r.push([x - paso * 0.4, suelo(x)], [x + d, suelo(x) - h], [x + paso * 0.45, suelo(x)]); }); r.push([x1, suelo(x1) + fondo]); return r; }, color, ms);
}
// corta un poligono por una recta (p·n >= d)
export function medio(pts, [nx, ny], d) {
    const f = ([x, y]) => x * nx + y * ny - d, r = [];
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], fa = f(a), fb = f(b); if (fa >= 0) r.push(a); if (fa * fb < 0) { const u = fa / (fa - fb); r.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } });
    return r;
}
