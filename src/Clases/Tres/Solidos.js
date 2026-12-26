// 3D proyectado, fase 3 (documento/planeacion_3d.md): primitivas 3D armadas con caras planas.
//
// compilarSolido(def, color) -> {caras, errores}. Cada cara es {p: [[x, y, z]...], c: color},
// en coordenadas del grupo (x a la derecha, y hacia abajo, z hacia adentro), con sus vertices en
// orden tal que la normal de Newell apunta HACIA AFUERA (el motor descarta las que miran para
// atras y les da luz segun esa normal). El origen es el de siempre: los pies.
//
//   caja:     {tipo: "caja", ancho, alto, fondo, caras?: {frente, atras, izquierda, derecha, arriba, abajo}}
//             apoyada en el piso (y de -alto a 0), centrada en x y en z. "frente" mira a la camara (z-).
//   cilindro: {tipo: "cilindro", radio, alto, lados? (24), caras?: {costado, arriba, abajo}}  eje vertical.
//   esfera:   {tipo: "esfera", radio, divisiones? (12)}  apoyada en el piso (centro en y = -radio).
//   suelo:    {tipo: "suelo", ancho, fondo, cuadros? (1), colores? [c1, c2]}  plano horizontal en y = 0,
//             centrado en x, de z = 0 hacia adentro; cuadros: damero de n x n.
//   extruir:  {tipo: "extruir", forma: [[x, y]...], fondo, caras?: {frente, atras, costado}}  la forma
//             2D con grosor (z de -fondo/2 a fondo/2).
//   terreno:  {tipo: "terreno", ancho, fondo, cuadros? (24), alturas?, picos?, ruido?, bandas?, roca?}
//             malla de alturas (montanas, dunas, colinas) sobre el mismo rectangulo que el suelo
//             (x centrado, z de 0 hacia adentro); la altura sube hacia -y. Cada cuadro son dos
//             triangulos con luz propia (estilo low poly). La altura en (x, z) es la suma de:
//               alturas: [[...], ...] filas de cerca a lejos, cada una de izquierda a derecha
//                        (al menos 2 x 2), interpoladas sobre todo el rectangulo;
//               picos:   [{x, z, alto, radio, forma?: "suave" | "cono"}]: se toma el mas alto;
//               ruido:   {alto, escala? (ancho / 6), semilla? (1)}: rugosidad determinista.
//             Color: bandas [[altura, color], ...] (el de la banda mas alta que la cara alcanza, por
//             la altura media) y roca {color, pendiente? (40 grados)}: las caras mas empinadas.
//             alturaTerreno(def, x, z) da la altura de la superficie (para apoyar cosas encima).

export const TIPOS_SOLIDO = ["caja", "cilindro", "esfera", "suelo", "extruir", "terreno", "malla"];
const r2 = (v) => Math.round(v * 100) / 100;
const num = (v) => typeof v === "number" && Number.isFinite(v);

// normal de Newell (sirve para poligonos concavos)
export function normalNewell(p) {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        x += (a[1] - b[1]) * (a[2] + b[2]);
        y += (a[2] - b[2]) * (a[0] + b[0]);
        z += (a[0] - b[0]) * (a[1] + b[1]);
    }
    return [x, y, z];
}
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// cara con la normal hacia `afuera` (si no, se invierte el orden)
function cara(p, color, afuera) {
    const q = p.map((v) => v.map(r2));
    return {p: punto(normalNewell(q), afuera) < 0 ? q.reverse() : q, c: color};
}
const centro = (p) => [0, 1, 2].map((k) => p.reduce((s, v) => s + v[k], 0) / p.length);
const desde = (c, p) => { const m = centro(p); return [m[0] - c[0], m[1] - c[1], m[2] - c[2]]; };

// ---- terreno ----
// ruido de valores (determinista por semilla), suave entre los nodos de una rejilla
function ruidoNodo(i, j, s) {
    let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function ruidoValor(x, y, s) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = ruidoNodo(i, j, s), b = ruidoNodo(i + 1, j, s), c = ruidoNodo(i, j + 1, s), d = ruidoNodo(i + 1, j + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// errores del terreno (los campos que no son ancho/fondo/cuadros)
function erroresTerreno(def) {
    const e = [];
    const a = def.alturas;
    if (a !== undefined && !(Array.isArray(a) && a.length >= 2 && a.every((f) => Array.isArray(f) && f.length >= 2 && f.length === a[0].length && f.every(num))))
        e.push("solido.alturas es una tabla de numeros de al menos 2 x 2, con todas las filas del mismo largo");
    if (def.picos !== undefined && !(Array.isArray(def.picos) && def.picos.every((p) => p && num(p.x) && num(p.z) && num(p.alto) && num(p.radio) && p.radio > 0 && (p.forma === undefined || p.forma === "suave" || p.forma === "cono"))))
        e.push('solido.picos es una lista de {x, z, alto, radio > 0, forma?: "suave" | "cono"}');
    const r = def.ruido;
    if (r !== undefined && !(r && num(r.alto) && (r.escala === undefined || (num(r.escala) && r.escala > 0)) && (r.semilla === undefined || num(r.semilla))))
        e.push("solido.ruido es {alto, escala? > 0, semilla?}");
    if (def.bandas !== undefined && !(Array.isArray(def.bandas) && def.bandas.every((b) => Array.isArray(b) && num(b[0]) && typeof b[1] === "string")))
        e.push('solido.bandas es una lista de [altura, "color"]');
    const k = def.roca;
    if (k !== undefined && !(k && typeof k.color === "string" && (k.pendiente === undefined || (num(k.pendiente) && k.pendiente > 0 && k.pendiente < 90))))
        e.push("solido.roca es {color, pendiente? (grados, entre 0 y 90)}");
    return e;
}
// altura (hacia arriba, positiva) del terreno "continuo" en (x, z) locales
function alturaContinua(def, x, z) {
    const W = def.ancho, F = def.fondo;
    let h = 0;
    const a = def.alturas;
    if (Array.isArray(a) && a.length >= 2) {
        const filas = a.length - 1, cols = a[0].length - 1;
        const u = Math.max(0, Math.min(1, (x + W / 2) / W)) * cols, v = Math.max(0, Math.min(1, z / F)) * filas;
        const i = Math.min(cols - 1, Math.floor(u)), j = Math.min(filas - 1, Math.floor(v)), fu = u - i, fv = v - j;
        h += (a[j][i] * (1 - fu) + a[j][i + 1] * fu) * (1 - fv) + (a[j + 1][i] * (1 - fu) + a[j + 1][i + 1] * fu) * fv;
    }
    if (Array.isArray(def.picos) && def.picos.length) {
        let m = 0;
        for (const p of def.picos) {
            const d = Math.hypot(x - p.x, z - p.z) / p.radio;
            if (d >= 1) continue;
            m = Math.max(m, p.alto * (p.forma === "cono" ? 1 - d : 0.5 + 0.5 * Math.cos(Math.PI * d)));
        }
        h += m;
    }
    const r = def.ruido;
    if (r && num(r.alto)) {
        const e = r.escala || W / 6, s = Math.round(r.semilla || 1);
        h += r.alto * (ruidoValor(x / e, z / e, s) * 0.7 + ruidoValor(x * 2.3 / e, z * 2.3 / e, s + 7) * 0.3 - 0.5);
    }
    return h;
}
const nTerreno = (def) => Math.max(2, Math.min(64, Math.round(def.cuadros || 24)));
// alturas de la malla: H[j][i], j de cerca (z = 0) a lejos, i de izquierda a derecha
const MALLAS = new WeakMap();
function mallaTerreno(def) {
    if (MALLAS.has(def)) return MALLAS.get(def);
    const n = nTerreno(def), H = [];
    for (let j = 0; j <= n; j++) {
        const fila = [];
        for (let i = 0; i <= n; i++) fila.push(alturaContinua(def, -def.ancho / 2 + def.ancho * i / n, def.fondo * j / n));
        H.push(fila);
    }
    MALLAS.set(def, H);
    return H;
}
// altura de la SUPERFICIE dibujada (los triangulos) en (x, z) locales del objeto; para apoyar
// personas, carpas o banderas encima: y = -alturaTerreno(...). Fuera del rectangulo, el borde.
export function alturaTerreno(def, x, z) {
    if (!def || def.tipo !== "terreno" || erroresTerreno(def).length || !(def.ancho > 0 && def.fondo > 0)) return 0;
    const n = nTerreno(def), H = mallaTerreno(def);
    const u = Math.max(0, Math.min(n - 1e-9, (x + def.ancho / 2) / def.ancho * n)), v = Math.max(0, Math.min(n - 1e-9, z / def.fondo * n));
    const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    // misma diagonal que las caras: (i, j) - (i + 1, j + 1)
    return fu >= fv
        ? H[j][i] + (H[j][i + 1] - H[j][i]) * fu + (H[j + 1][i + 1] - H[j][i + 1]) * fv
        : H[j][i] + (H[j + 1][i + 1] - H[j + 1][i]) * fu + (H[j + 1][i] - H[j][i]) * fv;
}

export function compilarSolido(def, color = "#888888") {
    const errores = [], caras = [];
    if (!def || typeof def !== "object" || !TIPOS_SOLIDO.includes(def.tipo)) {
        return {caras, errores: [`solido.tipo es ${TIPOS_SOLIDO.map((t) => `"${t}"`).join(", ")}`]};
    }
    const positivo = (k, defecto) => {
        const v = def[k] === undefined ? defecto : def[k];
        if (!num(v) || v <= 0) { errores.push(`solido.${k} es un numero mayor que 0`); return 1; }
        return v;
    };
    const cc = def.caras && typeof def.caras === "object" ? def.caras : {};
    const col = (k) => (typeof cc[k] === "string" ? cc[k] : color);

    if (def.tipo === "caja") {
        const w = positivo("ancho") / 2, h = positivo("alto"), f = positivo("fondo") / 2;
        const C = [0, -h / 2, 0];
        const lados = {
            frente: [[-w, -h, -f], [w, -h, -f], [w, 0, -f], [-w, 0, -f]],
            atras: [[-w, -h, f], [w, -h, f], [w, 0, f], [-w, 0, f]],
            izquierda: [[-w, -h, -f], [-w, -h, f], [-w, 0, f], [-w, 0, -f]],
            derecha: [[w, -h, -f], [w, -h, f], [w, 0, f], [w, 0, -f]],
            arriba: [[-w, -h, -f], [w, -h, -f], [w, -h, f], [-w, -h, f]],
            abajo: [[-w, 0, -f], [w, 0, -f], [w, 0, f], [-w, 0, f]],
        };
        for (const [k, p] of Object.entries(lados)) caras.push(cara(p, col(k), desde(C, p)));
    } else if (def.tipo === "cilindro") {
        const r = positivo("radio"), h = positivo("alto"), n = Math.max(3, Math.min(96, Math.round(def.lados || 24)));
        const ring = (y) => Array.from({length: n}, (_, i) => { const a = 2 * Math.PI * i / n; return [r * Math.cos(a), y, r * Math.sin(a)]; });
        const arriba = ring(-h), abajo = ring(0);
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n, p = [arriba[i], arriba[j], abajo[j], abajo[i]];
            const m = centro(p);
            caras.push(cara(p, col("costado"), [m[0], 0, m[2]]));
        }
        caras.push(cara(arriba, col("arriba"), [0, -1, 0]));
        caras.push(cara(abajo, col("abajo"), [0, 1, 0]));
    } else if (def.tipo === "esfera") {
        const r = positivo("radio"), n = Math.max(3, Math.min(48, Math.round(def.divisiones || 12))), m = 2 * n;
        const C = [0, -r, 0];
        const v = (i, j) => { const t = Math.PI * i / n, f = 2 * Math.PI * j / m; return [r * Math.sin(t) * Math.cos(f), -r - r * Math.cos(t), r * Math.sin(t) * Math.sin(f)]; };
        for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
            const p = [v(i, j), v(i, j + 1), v(i + 1, j + 1), v(i + 1, j)];
            // en los polos dos vertices coinciden: queda un triangulo
            const q = p.filter((a, k) => k === 0 || Math.hypot(a[0] - p[k - 1][0], a[1] - p[k - 1][1], a[2] - p[k - 1][2]) > 1e-6);
            if (q.length >= 3) caras.push(cara(q, color, desde(C, q)));
        }
    } else if (def.tipo === "suelo") {
        const w = positivo("ancho") / 2, f = positivo("fondo"), n = Math.max(1, Math.min(64, Math.round(def.cuadros || 1)));
        const cols = Array.isArray(def.colores) && def.colores.length ? def.colores : [color];
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            const x0 = -w + 2 * w * i / n, x1 = -w + 2 * w * (i + 1) / n, z0 = f * j / n, z1 = f * (j + 1) / n;
            caras.push(cara([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], cols[(i + j) % cols.length], [0, -1, 0]));
        }
    } else if (def.tipo === "extruir") {
        const forma = def.forma;
        if (!Array.isArray(forma) || forma.length < 3 || !forma.every((p) => Array.isArray(p) && num(p[0]) && num(p[1]))) {
            errores.push("solido.forma es una lista de al menos 3 puntos [x, y]");
        } else {
            const f = positivo("fondo") / 2;
            let area = 0;
            for (let i = 0; i < forma.length; i++) { const a = forma[i], b = forma[(i + 1) % forma.length]; area += a[0] * b[1] - b[0] * a[1]; }
            caras.push(cara(forma.map(([x, y]) => [x, y, -f]), col("frente"), [0, 0, -1]));
            caras.push(cara(forma.map(([x, y]) => [x, y, f]), col("atras"), [0, 0, 1]));
            for (let i = 0; i < forma.length; i++) {
                const a = forma[i], b = forma[(i + 1) % forma.length], dx = b[0] - a[0], dy = b[1] - a[1];
                const afuera = area > 0 ? [dy, -dx, 0] : [-dy, dx, 0];
                caras.push(cara([[a[0], a[1], -f], [b[0], b[1], -f], [b[0], b[1], f], [a[0], a[1], f]], col("costado"), afuera));
            }
        }
    } else if (def.tipo === "terreno") {
        positivo("ancho"); positivo("fondo");
        errores.push(...erroresTerreno(def));
        if (errores.length) return {caras, errores};
        const n = nTerreno(def), H = mallaTerreno(def), W = def.ancho, F = def.fondo;
        const P = (i, j) => [-W / 2 + W * i / n, -H[j][i], F * j / n];
        const bandas = Array.isArray(def.bandas) ? [...def.bandas].sort((a, b) => a[0] - b[0]) : [];
        const roca = def.roca, cosRoca = roca ? Math.cos((roca.pendiente || 40) * Math.PI / 180) : -1;
        const colorDe = (p) => {
            const nn = normalNewell(p), L = Math.hypot(nn[0], nn[1], nn[2]) || 1;
            if (roca && Math.abs(nn[1]) / L < cosRoca) return roca.color;
            const h = -(p[0][1] + p[1][1] + p[2][1]) / 3;
            let c = color;
            for (const [alto, cb] of bandas) if (h >= alto) c = cb;
            return c;
        };
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
            const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
            for (const t of [[a, b, c], [a, c, d]]) {
                const f = cara(t, color, [0, -1, 0]);
                f.c = colorDe(f.p);
                caras.push(f);
            }
        }
    } else if (def.tipo === "malla") {
        // Fase 1B: malla 3D arbitraria {vertices: [[x,y,z]...], caras: [[i,j,k...] | {p: [...], color?}], doble_cara?, invertir?}
        const vs = def.vertices, cs = def.caras;
        const v3 = (v) => Array.isArray(v) && v.length === 3 && num(v[0]) && num(v[1]) && num(v[2]);
        if (!Array.isArray(vs) || vs.length < 3 || !vs.every(v3)) {
            errores.push("solido.vertices es una lista de al menos 3 puntos [x, y, z]");
        }
        if (!Array.isArray(cs) || !cs.length) {
            errores.push("solido.caras es una lista de al menos 1 cara ([i, j, k...] o {p: [...], color?})");
        }
        if (def.doble_cara !== undefined && typeof def.doble_cara !== "boolean") {
            errores.push("solido.doble_cara es true o false");
        }
        if (def.invertir !== undefined && typeof def.invertir !== "boolean") {
            errores.push("solido.invertir es true o false");
        }
        if (!errores.length) {
            const nV = vs.length;
            const doble = def.doble_cara === true, inv = def.invertir === true;
            for (let ci = 0; ci < cs.length; ci++) {
                const item = cs[ci];
                const esObj = item && typeof item === "object" && !Array.isArray(item);
                const idxs = esObj ? item.p : item;
                if (!Array.isArray(idxs) || idxs.length < 3 || !idxs.every((k) => Number.isInteger(k) && k >= 0 && k < nV)) {
                    errores.push(`solido.caras[${ci}] necesita al menos 3 indices validos (0..${nV - 1})`);
                    continue;
                }
                if (esObj && item.color !== undefined && typeof item.color !== "string") {
                    errores.push(`solido.caras[${ci}].color es un color`);
                    continue;
                }
                const c = (esObj && typeof item.color === "string") ? item.color : color;
                const pts = idxs.map((k) => vs[k].map(r2));
                const f = inv ? pts.slice().reverse() : pts;
                caras.push({p: f, c});
                if (doble) caras.push({p: f.slice().reverse(), c});
            }
        }
    }
    return {caras, errores};
}
