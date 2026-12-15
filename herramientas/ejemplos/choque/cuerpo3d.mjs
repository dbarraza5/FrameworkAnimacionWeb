// Luchadores vistos desde CUALQUIER angulo: el esqueleto se calcula en 3D, se proyecta con perspectiva y cada cuadro se
// dibuja como figuras planas (tinta + sombra dura), de lejos a cerca. Cada cuadro es un grupo que se prende un instante.
//   Ejes del personaje: x a su izquierda/derecha, y hacia abajo, z hacia adelante. yaw 0 = de espaldas a la camara, 180 = de frente.
import {r2, S, C, PI, T0, pts2} from "../comun/papel.mjs";
import {cel, pieza, cinta, curva} from "../anime/dibujo.mjs";

const G = PI / 180, TINTA = "#1a1224";
const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const entre = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
export const mezclar = (a, b, u) => Object.fromEntries(Object.keys(a).map((k) => [k, Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * u) : a[k] + (b[k] - a[k]) * u]));
function casco(p) {     // envolvente convexa
    const q = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const m = (l) => { const r = []; for (const x of l) { while (r.length > 1 && cr(r[r.length - 2], r[r.length - 1], x) <= 0) r.pop(); r.push(x); } r.pop(); return r; };
    return [...m(q), ...m([...q].reverse())];
}
// agranda un contorno convexo hacia afuera (la tinta)
const engorda = (p, g) => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length; return p.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy) || 1; return [x + (x - cx) / l * g, y + (y - cy) / l * g]; }); };

export const camara = ({en = [0, -200, 0], foco = 700, baja = 0} = {}) => (p) => {
    const x = p[0] - en[0], y0 = p[1] - en[1], z0 = p[2] - en[2], y = y0 * C(baja * G) - z0 * S(baja * G), z = Math.max(12, y0 * S(baja * G) + z0 * C(baja * G)), s = foco / z;
    return {x: 640 + x * s, y: 360 + y * s, z, s};
};

// cfg: colores y accesorios. P: {pos, yaw, tronco, ladeo, giro, cabeza: [arriba/abajo, giro], mD/mI: [adelante, abrir, rodilla], bD/bI: [adelante, abrir, codo, hacia adentro]}
// extra.puno: {lado: "D"|"I", grande} agranda la mano que viene hacia la camara (perspectiva forzada)
export function dibujar(pre, P, cfg, cam, fase = 0, {puno, altura} = {}) {
    const cy = C(P.yaw * G), sy = S(P.yaw * G), giraY = ([x, y, z]) => [x * cy + z * sy, y, -x * sy + z * cy];
    const ANCHO = cfg.ancho || 1, LM = 88, LC = 86, LB = 56, LA = 52;
    const dir = (a, b, lado) => [S(b * G) * lado, C(a * G) * C(b * G), S(a * G) * C(b * G)];
    const pies = ["mD", "mI"].map((k) => LM * C(P[k][0] * G) * C(P[k][1] * G) + LC * C((P[k][0] - P[k][2]) * G) * C(P[k][1] * G));
    const pel = [0, -(altura ?? Math.max(...pies) + 14), 0];
    const M = (q) => mas(P.pos, giraY(q)), V = (q) => cam(M(q));
    const U = unit([S(P.ladeo * G), -C(P.tronco * G), S(P.tronco * G)]), bF = [-S(P.giro * G), 0, C(P.giro * G)], F = unit(mas(bF, U, -punto(bF, U))), X = [U[1] * F[2] - U[2] * F[1], U[2] * F[0] - U[0] * F[2], U[0] * F[1] - U[1] * F[0]].map((v) => -v);
    const tr = (x, h, z) => mas(mas(mas(pel, X, x), U, h), F, z);
    const capas = [];
    let n = 0; const id = (t) => `${pre}${t}${n++}`;
    const G0 = (s) => 1.2 + 1.5 * Math.sqrt(s);
    const luzDe = (a, b, r, m) => { let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny); if (l < r * 0.5) { nx = 0.8; ny = -0.6; } else { nx /= l; ny /= l; } if (nx * 0.8 - ny * 0.6 < 0) { nx = -nx; ny = -ny; } const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return cel([c[0] - nx * r, c[1] - ny * r], [c[0] + nx * r, c[1] + ny * r], 0.36, m[1], m[0], m[2] || m[0], 0.86); };
    // miembro con volumen: anchos [a, medio, b] y tapas redondas
    const hueso = (A, B, w, m, k = [1, 1]) => {
        const a = V(A), b = V(B), ang = Math.atan2(b.y - a.y, b.x - a.x), ra = w[0] * a.s * k[0], rb = w[2] * b.s * k[1], rm = w[1] * (a.s * k[0] + b.s * k[1]) / 2, pts = [];
        for (let i = 0; i <= 5; i++) { const q = ang + PI / 2 + PI * i / 5; pts.push([a.x + ra * C(q), a.y + ra * S(q)]); }
        const md = [a.x + (b.x - a.x) * 0.4, a.y + (b.y - a.y) * 0.4], nx = C(ang - PI / 2), ny = S(ang - PI / 2);
        pts.push([md[0] + nx * rm, md[1] + ny * rm]);
        for (let i = 0; i <= 5; i++) { const q = ang - PI / 2 + PI * i / 5; pts.push([b.x + rb * C(q), b.y + rb * S(q)]); }
        pts.push([md[0] - nx * rm, md[1] - ny * rm]);
        const g = G0((a.s + b.s) / 2);
        return {z: (a.z + b.z) / 2, tinta: pieza(id("t"), [...cinta([...pts, pts[0], pts[1]], () => g)], TINTA), color: pieza(id("c"), pts, m[0], {degradado: luzDe([a.x, a.y], [b.x, b.y], Math.max(ra, rm, rb), m)}), largo: Math.hypot(b.x - a.x, b.y - a.y), r: rm};
    };
    const cadena = (hs) => { // sin acortar: tinta junta y luego color; acortado: cada hueso con su tinta, de lejos a cerca
        const corto = hs.some((h) => h.largo < h.r * 1.7), z = hs.reduce((s, h) => s + h.z, 0) / hs.length;
        if (corto) [...hs].sort((a, b) => b.z - a.z).forEach((h) => capas.push({z: h.z - 5, p: [h.tinta, h.color, ...(h.mas || [])]}));
        else capas.push({z: z - 5, p: [...hs.map((h) => h.tinta), ...hs.flatMap((h) => [h.color, ...(h.mas || [])])]});
    };
    // ---- piernas
    for (const [k, lado] of [["mD", 1], ["mI", -1]]) {
        const A = mas(pel, X, 13 * lado), K = mas(A, dir(P[k][0], P[k][1], lado), LM), T = mas(K, dir(P[k][0] - P[k][2], P[k][1], lado), LC), pa = Math.max(20, 90 + (P[k][0] - P[k][2]) * 0.8), D = mas(T, dir(pa, P[k][1], lado), 25);
        const pie = hueso(mas(T, [0, 4, 0]), D, [9.5, 10, 7], cfg.pie), cana = hueso(K, T, [12.5, 17, 8.5], cfg.cana);
        if (cfg.venda) cana.mas = [hueso(entre(K, T, 0.55), entre(K, T, 0.95), [12.5, 11.5, 9.5], cfg.venda).color];
        cadena([hueso(A, K, [20, 21, 13], cfg.muslo), cana, pie]);
    }
    // ---- brazos
    for (const [k, lado] of [["bD", 1], ["bI", -1]]) {
        const q = P[k], e = puno && puno.lado === k[1] ? puno.grande : 1, H = tr(31 * ANCHO * lado, 84, 0), K = mas(H, dir(q[0], q[1], lado), LB), W = mas(K, dir(q[0] + q[2], q[1] - q[3], lado), LA * (1 + (e - 1) * 0.1)), u = unit(mas(W, K, -1)), Z = mas(W, u, 9);
        const a = hueso(H, K, [15 * ANCHO, 16 * ANCHO, 10.5 * ANCHO], cfg.brazo, [1, 1 + (e - 1) * 0.12]), b = hueso(K, W, [11 * ANCHO, 12.5 * ANCHO, 8 * ANCHO], cfg.ante, [1 + (e - 1) * 0.15, 1 + (e - 1) * 0.6]);
        if (cfg.muneca) b.mas = [hueso(entre(K, W, 0.5), entre(K, W, 0.96), [10.5, 10, 9], cfg.muneca, [1 + (e - 1) * 0.35, 1 + (e - 1) * 0.58]).color];
        const w = V(Z), g = G0(w.s), mira = -giraY(u)[2];        // 1 = apunta a la camara
        const r = 12.5 * w.s * e, m = cfg.mano, f = mira > 0.55 ? punoFrente(id("p"), w.x, w.y, r, m, g, lado * Math.sign(-cy || 1)) : (() => { const h = hueso(W, mas(W, u, 13), [10.5, 13, 10.5], m); return [h.tinta, h.color]; })();
        cadena([a, b]); capas.push({z: w.z - 9, p: f});
    }
    // ---- tronco: secciones elipticas; lo que va pegado al cuerpo se dibuja por angulo (0 = pecho) y se recorta en la silueta
    const SEC = [[-8, 18, 13], [8, 19, 14], [30, 18, 13], [55, 24, 16], [76, 31, 18], [90, 25, 14], [98, 11, 10]].map(([h, a, b]) => [h, a * ANCHO, b]);
    const sec = (h) => { let i = SEC.findIndex((q) => q[0] >= h); if (i <= 0) i = 1; const a = SEC[i - 1], b = SEC[i], u = (h - a[0]) / (b[0] - a[0]); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
    const cil = (t, h) => { const [a, b] = sec(h); return tr(a * S(t * G), h, b * C(t * G)); };
    const centro = V(tr(0, 50, 0)), ojo = unit(mas([0, 0, 0], giraInv(mas(M(tr(0, 50, 0)), camPos(cam), -1), cy, sy), -1)), tv = Math.atan2(punto(ojo, X), punto(ojo, F)) / G;
    const silueta = []; for (const [h] of SEC) for (let t = 0; t < 360; t += 30) { const q = V(cil(t, h)); silueta.push([q.x, q.y]); }
    const lado = (s) => SEC.map(([h]) => { const q = V(cil(tv + 90 * s, h)); return [q.x, q.y]; });
    const contorno = curva([...lado(1), ...lado(-1).reverse()], 3), gt = G0(centro.s);
    const dt = (t) => { let d = ((t - tv + 540) % 360) - 180; return d; };
    const faja = (n0, h0, h1, t0, t1, m) => {   // banda entre dos angulos (t0 < t1), solo lo visible
        const fi = (f) => { const r = []; for (let i = 0; i <= 10; i++) { const t = t0 + (t1 - t0) * i / 10; if (Math.abs(dt(t)) <= 94) r.push(Math.max(-90, Math.min(90, dt(t)))); } return r; };
        const l = fi(); if (l.length < 2) return []; l.sort((a, b) => a - b); if (l[0] < -70) l[0] = -90; if (l[l.length - 1] > 70) l[l.length - 1] = 90;
        // separar si la banda da la vuelta por detras y se ve en los dos bordes
        const g = [[l[0]]]; for (let i = 1; i < l.length; i++) { if (l[i] - l[i - 1] > (t1 - t0) / 10 * 1.6 + 21) g.push([]); g[g.length - 1].push(l[i]); }
        return g.filter((q) => q.length > 1).map((q) => { const hs = []; for (let i = 0; i <= 4; i++) hs.push(h0 + (h1 - h0) * i / 4); const P2 = (d, h) => { const v = V(cil(tv + d, h)); return [v.x, v.y]; };
            const pts = [...q.map((d) => P2(d, h0)), ...hs.slice(1, -1).map((h) => P2(q[q.length - 1], h)), ...[...q].reverse().map((d) => P2(d, h1)), ...hs.slice(1, -1).reverse().map((h) => P2(q[0], h))];
            return pieza(id(n0), pts, m[0], {degradado: luzDe([centro.x, centro.y], [centro.x, centro.y + 90 * centro.s], 30 * centro.s, m)}); });
    };
    const raya = (pts, g, color) => { const v = pts.map(([t, h]) => [dt(t), h]); if (v.some(([d]) => Math.abs(d) > 80)) return []; return [pieza(id("r"), cinta(curva(v.map(([d, h]) => { const q = V(cil(tv + d, h)); return [q.x, q.y]; }), 3, false), (u) => g * centro.s * (0.2 + 0.8 * S(PI * u)) / 2), color)]; };
    capas.push({z: centro.z, p: [pieza(id("tt"), cinta([...contorno, contorno[0], contorno[1]], () => gt), TINTA), pieza(id("tc"), contorno, cfg.torso[0], {degradado: luzDe([centro.x, centro.y], [centro.x, centro.y + 90 * centro.s], 31 * centro.s * ANCHO, cfg.torso)}), ...cfg.ropa({faja, raya})]});
    // ---- cabeza
    const cab = tr(0, 128, 4), gc = (P.cabeza[1] + P.giro * 0.4) * G, ic = (P.cabeza[0] - P.tronco * 0.1) * G;
    const Fc = [-S(gc) * C(ic), -S(ic), C(gc) * C(ic)], Xc = [C(gc), 0, S(gc)], Uc = [-S(gc) * S(ic), -C(ic), C(gc) * S(ic)].map((v, i) => [S(gc) * S(ic) * -1, -C(ic), -C(gc) * S(ic) * -1][i]);
    const en = (x, y, z) => mas(mas(mas(cab, Xc, x), Uc, -y), Fc, z), cc = V(cab), E = [22, 27, 25];
    const esf = (lo, la, k = 1) => en(E[0] * k * S(lo * G) * C(la * G), -E[1] * k * S(la * G), E[2] * k * C(lo * G) * C(la * G));
    const nube = []; for (let la = -60; la <= 90; la += 25) for (let lo = 0; lo < 360; lo += 24) { if (la < -20) continue; const q = V(esf(lo, la)); nube.push([q.x, q.y]); }
    for (const q of [[0, 34, 17], [7, 33, 15], [-7, 33, 15], [18, 15, 4], [-18, 15, 4], [15, 22, 12], [-15, 22, 12]]) { const v = V(en(...q)); nube.push([v.x, v.y]); }
    const cr = casco(nube), gh = G0(cc.s), cuello = hueso(tr(0, 90, 0), en(0, 20, -3), [11, 10, 10], cfg.cuello);
    const ojoC = unit(mas(giraInv(camPos(cam), cy, sy, P.pos), cab, -1)), lv = Math.atan2(punto(ojoC, Xc), punto(ojoC, Fc)) / G;
    const dl = (lo) => ((lo - lv + 540) % 360) - 180;
    // dibujo pegado a la cara: puntos [dx, dy] alrededor de (longitud, latitud)
    const cara = (n0, lo, la, pts, color, ext = {}) => Math.abs(dl(lo)) > 72 ? [] : [pieza(id(n0), pts.map(([x, y]) => { const q = V(esf(lo + x * 2.6, la - y * 2.1, 1.01)); return [q.x, q.y]; }), color, ext)];
    const linea = (n0, pts, g, color) => { const v = pts.filter(([lo]) => Math.abs(dl(lo)) < 84); return v.length < 2 ? [] : [pieza(id(n0), cinta(curva(v.map(([lo, la]) => { const q = V(esf(lo, la, 1.01)); return [q.x, q.y]; }), 3, false), (u) => g * cc.s * (0.25 + 0.75 * S(PI * u)) / 2), color)]; };
    // zona del craneo por encima de una linea de pelo: latitud(longitud)
    const calota = (f) => { const b = []; for (let d = -90; d <= 90; d += 12) { const q = V(esf(lv + d, f(lv + d))); b.push([q.x, q.y]); } const t = []; const r = b[b.length - 1], l = b[0]; for (const q of casco(nube)) if (q[1] < Math.max(r[1], l[1]) - 1) t.push(q); t.sort((a, c) => Math.atan2(a[0] - cc.x, cc.y - a[1]) - Math.atan2(c[0] - cc.x, cc.y - c[1])); return b[0][0] < b[b.length - 1][0] ? [...b, ...t.reverse()] : [...b, ...t]; };
    const deFrente = Math.abs(dl(0)) < 90;
    const cabeza = [pieza(id("kt"), engorda(cr, gh), TINTA), pieza(id("kc"), cr, cfg.piel[0], {degradado: luzDe([cc.x, cc.y - 20], [cc.x, cc.y + 20], 25 * cc.s, cfg.piel)}), ...cfg.cabeza({cara, linea, calota, deFrente, pieza: (n0, p, c, e) => pieza(id(n0), p, c, e), oreja: (s) => Math.abs(dl(90 * s)) < 88 ? cara("or", 92 * s, -4, [[-3, -5], [3, -4], [2, 4], [-2, 5]], cfg.piel[1]) : []})];
    capas.push({z: cc.z + 14, p: [cuello.tinta, cuello.color]}, {z: cc.z - 2, p: cabeza});
    // ---- tela y pelo: cintas en el espacio
    const tira = (pts3, w, c, g = 1) => { const v = pts3.map(V); const l = v.map((q) => [q.x, q.y]), s = (u) => v[Math.min(v.length - 1, Math.round(u * (v.length - 1)))].s; return {z: v.reduce((a, q) => a + q.z, 0) / v.length, p: [pieza(id("xt"), cinta(l, (u) => (w(u) + 1.2 * g) * s(u) + 0.6), TINTA), pieza(id("xc"), cinta(l, (u) => w(u) * s(u)), c)]}; };
    capas.push(...(cfg.suelto || (() => []))({tr, en, tira, V, fase, pieza: (n0, p, c, e) => pieza(id(n0), p, c, e), deFrente, TINTA, G0}));
    return capas.sort((a, b) => b.z - a.z).flatMap((c) => c.p);
}
// posicion de la camara y vuelta a los ejes del personaje
const CAMS = new WeakMap();
export function camaraEn(o) { const f = camara(o); CAMS.set(f, o.en || [0, -200, 0]); return f; }
const camPos = (c) => CAMS.get(c);
const giraInv = (v, cy, sy, pos = [0, 0, 0]) => { const [x, y, z] = mas(v, pos, -1); return [x * cy - z * sy, y, x * sy + z * cy]; };

// puño de frente: bloque de nudillos con cuatro dedos y el pulgar cruzado
export function punoFrente(n, x, y, r, m, g = 3, lado = 1) {
    const q = (l) => l.map(([a, b]) => [x + a * r * lado, y + b * r]);
    const B = curva([[-0.95, -0.55], [-0.5, -0.86], [0.1, -0.92], [0.7, -0.8], [1.0, -0.4], [1.02, 0.25], [0.72, 0.78], [-0.1, 0.92], [-0.8, 0.74], [-1.05, 0.15]], 3), v = [pieza(n + "t", cinta([...q(B), ...q(B).slice(0, 2)], () => g), TINTA)];
    v.push(pieza(n + "b", q(B), m[0], {degradado: cel([x - r, y + r * 0.5], [x + r, y - r * 0.6], 0.3, m[1], m[0], m[2] || m[0], 0.85)}));
    for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.47, D = curva([[a, -0.42], [a + 0.1, -0.66], [a + 0.36, -0.68], [a + 0.46, -0.4], [a + 0.45, 0.22], [a + 0.24, 0.4], [a + 0.02, 0.24]], 3); v.push(pieza(n + "d" + i, q(D), m[0], {degradado: cel([x, y + r * 0.4], [x, y - r * 0.7], 0.42, m[1], m[0], m[2] || m[0], 0.8)}), pieza(n + "e" + i, cinta([...q(D), ...q(D).slice(0, 2)], () => Math.max(0.7, g * 0.55)), TINTA)); }
    const P = curva([[-0.98, 0.3], [-0.5, 0.2], [0.2, 0.3], [0.52, 0.46], [0.4, 0.68], [-0.1, 0.72], [-0.75, 0.72]], 3); v.push(pieza(n + "p", q(P), m[0], {degradado: cel([x, y + r * 0.8], [x, y + r * 0.1], 0.4, m[1], m[0])}), pieza(n + "q", cinta([...q(P), ...q(P).slice(0, 2)], () => Math.max(0.7, g * 0.6)), TINTA));
    return v;
}

// ------------------------------------------------------------------ los dos personajes
const ojos = (h, iris, ceja, alto = 4) => h.deFrente ? [1, -1].flatMap((s) => [...h.cara("oj", 21 * s, 2, [[-4 * s, 1.6], [-1 * s, -1], [4.6 * s, -2.2], [4 * s, 2], [-1 * s, 2.8]], "#ffffff"), ...h.cara("ir", 21 * s, 1, [[-1.3, -2], [1.6, -2], [1.6, 2.2], [-1.3, 2.2]], iris), ...h.linea("pe", [[12 * s, 0], [20 * s, 7], [34 * s, 9]], 3, TINTA), ...h.linea("ce", [[7 * s, 6], [20 * s, 17], [36 * s, 21]], alto, ceja)]) : [];
export const KAEL = {ancho: 1.08, piel: ["#9a5c38", "#63341f", "#e0a06a"], cuello: ["#7c4629", "#63341f"], torso: ["#9a5c38", "#63341f", "#e0a06a"], brazo: ["#9a5c38", "#63341f", "#e0a06a"], ante: ["#9a5c38", "#63341f", "#e0a06a"], mano: ["#9a5c38", "#63341f", "#e0a06a"], muneca: ["#d9c9a8", "#9c8a70", "#fff4d8"],
    muslo: ["#34333f", "#1c1a26", "#5e5a70"], cana: ["#34333f", "#1c1a26", "#5e5a70"], venda: ["#d9c9a8", "#9c8a70", "#fff4d8"], pie: ["#b5532a", "#6e2c1a", "#f08a4a"],
    ropa: ({faja, raya}) => [...raya([[-38, 70], [-14, 64], [0, 70], [14, 64], [38, 70]], 3, "#63341f"), ...raya([[0, 68], [0, 50], [0, 32]], 2.4, "#63341f"), ...raya([[-28, 50], [0, 47], [28, 50]], 2, "#63341f"), ...faja("fj", 2, 28, 0, 360, ["#d9c9a8", "#9c8a70", "#fff4d8"]), ...faja("fk", -8, 2, 0, 360, ["#34333f", "#1c1a26"]),
        ...faja("ch", 36, 94, 36, 324, ["#1f8f8a", "#0f4f5c", "#58c9b4"]), ...raya([[34, 94], [38, 66], [40, 36]], 5, "#f2b04a"), ...raya([[326, 94], [322, 66], [320, 36]], 5, "#f2b04a"), ...raya([[150, 82], [180, 52], [210, 82]], 6, "#f2b04a"), ...raya([[160, 60], [180, 42], [200, 60]], 4, "#f2b04a"), ...raya([[120, 37], [180, 35], [240, 37]], 3, "#0f4f5c")],
    cabeza: (h) => [...h.oreja(1), ...h.oreja(-1), ...ojos(h, "#c8741e", "#f1eff8", 5), ...(h.deFrente ? [...h.linea("nz", [[3, -4], [6, -17], [-2, -19]], 2.2, "#63341f"), ...h.linea("bo", [[-15, -37], [0, -34], [15, -37]], 3, TINTA), ...h.linea("ci", [[-30, -8], [-24, -22]], 2.6, "#e8b48c")] : []),
        (() => h.pieza("pl", h.calota((lo) => { const a = Math.abs(((lo + 540) % 360) - 180); return a < 50 ? 34 : a < 90 ? 34 - (a - 50) * 0.9 : -12 - (a - 90) * 0.3; }), "#f4f3fa"))(), ...[-60, -35, -12, 12, 35, 60].flatMap((x) => [...h.linea("sf", [[x, 40], [x * 1.2, 62], [x * 2, 80]], 2, "#8d8fb4"), ...h.linea("sb", [[180 + x, -8], [180 + x, 25], [180 + x * 1.2, 58], [180 + x * 1.8, 78]], 2.4, "#8d8fb4")])],
    suelto: ({en, tira, fase}) => [[-13, -4, 0], [-6, 4, 0.22], [2, -6, 0.45], [8, 5, 0.6], [14, -2, 0.85]].map(([x, y, f]) => tira(Array.from({length: 15}, (_, i) => { const u = i / 14; return en(x - 74 * u, y + 34 * u * u + 8 * u * S(2 * PI * (fase + f) - u * 5), -24 - 34 * u + 9 * u * C(2 * PI * (fase + f) - u * 5)); }), (u) => 5.4 * (0.74 + 0.26 * Math.abs(S(u * 15))) * (1 - 0.45 * u), f > 0.4 ? "#f4f3fa" : "#cfd3e6"))};
export const VORA = {ancho: 0.9, piel: ["#d9b3a6", "#9a6f78", "#ffe4d2"], cuello: ["#b58a8c", "#9a6f78"], torso: ["#4a3a6b", "#2a1f45", "#8a78bd"], brazo: ["#4a3a6b", "#2a1f45", "#8a78bd"], ante: ["#a9b4c6", "#646c8a", "#f2f8ff"], mano: ["#3a2f58", "#171026", "#6cc6e8"],
    muslo: ["#4a3a6b", "#2a1f45", "#8a78bd"], cana: ["#a9b4c6", "#646c8a", "#f2f8ff"], pie: ["#4a3a6b", "#2a1f45", "#8a78bd"],
    ropa: ({faja, raya}) => [...faja("pt", 58, 90, -62, 62, ["#a9b4c6", "#646c8a", "#f2f8ff"]), ...raya([[-60, 59], [0, 52], [60, 59]], 3, TINTA), ...raya([[0, 88], [0, 60]], 2, "#646c8a"), ...raya([[0, 82], [0, 66]], 11, "#6fe0ff"), ...faja("cn", -4, 6, 0, 360, ["#2b3f78", "#1a2650"])],
    cabeza: (h) => [...h.oreja(1), ...h.oreja(-1), ...ojos(h, "#39b7e6", "#3a2436", 3.4), ...(h.deFrente ? [...h.linea("nz", [[3, -4], [6, -17], [-2, -19]], 2.2, "#9a6f78"), ...h.linea("bo", [[-12, -36], [0, -34], [12, -36]], 3.6, "#7a2f4c")] : []),
        ...[1, -1].flatMap((s) => [...h.linea("ta", [[14 * s, 34], [26 * s, 52], [60 * s, 60], [110 * s, 40]], 4, "#2d4fb0"), ...h.linea("tb", [[40 * s, 30], [58 * s, 42], [100 * s, 24]], 4, "#2d4fb0"), ...h.linea("tc", [[40 * s, -8], [36 * s, -22], [26 * s, -32]], 3.4, "#2d4fb0")])],
    // capa: cuelga de los hombros y se abre detras; el borde ondea
    suelto: ({tr, V, fase, pieza: pz, TINTA: T}) => {
        const N = 8, b = [], a = []; let z = 0;
        for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, o = S(2 * PI * fase + i * 1.7); a.push(tr(30 * u, 92 - 8 * u * u, -12)); b.push(tr(86 * u + 9 * o, -66 + (i % 2 ? 14 : -10) + 8 * o, -78 - 16 * C(2 * PI * fase + i))); }
        const P = [...a, ...[...b].reverse()].map(V); P.forEach((q) => { z += q.z / P.length; }); const l = P.map((q) => [q.x, q.y]), s = P[0].s;
        const pl = [1, 3, 5, 7].map((i) => { const x = V(entre(a[i], b[i], 0.25)), y = V(b[i]), w = V(b[i - 1]); return pz("cp", [[x.x, x.y], [y.x, y.y], [w.x, w.y]], "#4b4e66"); });
        const C1 = [[-26, 88, -6], [-24, 112, -14], [0, 118, -20], [24, 112, -14], [26, 88, -6]].map((q) => V(tr(...q))), cl = C1.map((q) => [q.x, q.y]);
        return [{z: z + 6, p: [pz("ct", cinta([...l, l[0], l[1]], () => 1.2 + 1.5 * Math.sqrt(s)), T), pz("cc", l, "#8d93a8"), ...pl]}, {z: C1[2].z, p: [pz("kt", cinta([...cl, cl[0], cl[1]], () => 1 + Math.sqrt(s)), T), pz("kk", cl, "#6d7188")]}];
    }};

// ------------------------------------------------------------------ cuadro a cuadro -> asset con el evento "Plano"
export function peliculaDe(nombre, n, fps, f) {
    const dt = 1000 / fps, D = Math.round(n * dt), ev = (nm, padre) => ({nombre: nm, nodo_padre: padre, visible: true, bucle: false, tiempo_bucle: 0, tiempo_inicio: 0, tiempo_final: D, x: 0, y: 0, reposicionar: true, tiempo_relativo: 0, objetos: [], macros: [], script: null});
    return {tipo: "asset", nombre, duracion: D, eventos: [ev("EventoGeneral", "Nodo_Default"), ev("Plano", "EventoGeneral")], partes: Array.from({length: n}, (_, i) => {
        const a = Math.round(i * dt), b = Math.round((i + 1) * dt), op = [[0, i ? 0 : 1, "mantener"]]; if (i) op.push([a, 1, "mantener"]); if (i < n - 1) op.push([b, 0, "mantener"]);
        return {nombre: "c" + i, partes: f(i, `c${i}_`), claves: {opacidad: op}}; })};
}
