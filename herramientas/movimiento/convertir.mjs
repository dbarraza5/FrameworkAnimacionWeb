// Fase F de mejoras v2: captura de movimiento (BVH) -> gesto 2D para los personajes de cadena de huesos.
//
//   const g = convertir(bvh, {vista: "perfil" | "frente", desde: s, hasta: s, error: grados, nombre, fuente, licencia})
//
// - Elige el plano: perfil (de costado, mirando a la derecha) o frente (de cara a la camara). La direccion "adelante"
//   del actor sale de sus caderas en el primer cuadro (de la izquierda a la derecha, con el eje vertical).
// - Cada parte del personaje (hombro_i, codo_i, torso...) se asocia a un hueso del BVH, de una articulacion a la
//   siguiente (MAPA_CMU por defecto). Se copia su ANGULO 2D, no su largo: sirve con otras proporciones.
// - El angulo de cada parte es relativo a su padre en el personaje (PADRES) y a su direccion de reposo (REPOSO: el
//   brazo dibujado cuelga hacia abajo = 90 grados), que es como el motor gira las cadenas de partes.
// - La cadera se mueve: su desplazamiento sale en px de un personaje de `alto` px (raiz.x, raiz.y, relativos).
// - Se reduce a pocas claves por pista (Douglas-Peucker con `error` grados; px en la raiz).
// En el gesto, "_i" es el lado izquierdo DEL ACTOR (su brazo izquierdo).

import {posiciones, posicionesFin} from "./bvh.mjs";

// nombres de la conversion de CMU a BVH de Bruce Hahne (cgspeed)
export const MAPA_CMU = {
    torso: ["Hips", "Neck"], cabeza: ["Neck", "Head:fin"],
    hombro_i: ["LeftArm", "LeftForeArm"], codo_i: ["LeftForeArm", "LeftHand"],
    hombro_d: ["RightArm", "RightForeArm"], codo_d: ["RightForeArm", "RightHand"],
    cadera_i: ["LeftUpLeg", "LeftLeg"], rodilla_i: ["LeftLeg", "LeftFoot"], tobillo_i: ["LeftFoot", "LeftToeBase"],
    cadera_d: ["RightUpLeg", "RightLeg"], rodilla_d: ["RightLeg", "RightFoot"], tobillo_d: ["RightFoot", "RightToeBase"],
};
export const PADRES = {cabeza: "torso", hombro_i: "torso", hombro_d: "torso", codo_i: "hombro_i", codo_d: "hombro_d",
    rodilla_i: "cadera_i", rodilla_d: "cadera_d", tobillo_i: "rodilla_i", tobillo_d: "rodilla_d"};
// direccion del hueso dibujado en reposo (grados en pantalla: 0 = derecha, 90 = abajo, -90 = arriba)
export const REPOSO = {torso: -90, cabeza: -90, hombro_i: 90, codo_i: 90, hombro_d: 90, codo_d: 90,
    cadera_i: 90, rodilla_i: 90, cadera_d: 90, rodilla_d: 90, tobillo_i: 0, tobillo_d: 0};

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const r1 = (v) => Math.round(v * 10) / 10;

// Douglas-Peucker sobre [t, v]: quita las claves que una recta explica con error <= tol
export function reducir(pts, tol) {
    if (pts.length <= 2) return pts.slice();
    const keep = new Uint8Array(pts.length);
    keep[0] = keep[pts.length - 1] = 1;
    const pila = [[0, pts.length - 1]];
    while (pila.length) {
        const [a, b] = pila.pop();
        let peor = -1, max = tol;
        for (let k = a + 1; k < b; k++) {
            const u = (pts[k][0] - pts[a][0]) / (pts[b][0] - pts[a][0] || 1), v = pts[a][1] + (pts[b][1] - pts[a][1]) * u, e = Math.abs(pts[k][1] - v);
            if (e > max) { max = e; peor = k; }
        }
        if (peor >= 0) { keep[peor] = 1; pila.push([a, peor], [peor, b]); }
    }
    return pts.filter((_, k) => keep[k]);
}
// angulos sin saltos de 360
function desenrollar(l) {
    for (let k = 1; k < l.length; k++) { while (l[k] - l[k - 1] > 180) l[k] -= 360; while (l[k] - l[k - 1] < -180) l[k] += 360; }
    return l;
}

export function convertir(b, op = {}) {
    const vista = op.vista || "perfil", mapa = op.mapa || MAPA_CMU, padres = op.padres || PADRES, reposo = {...REPOSO, ...(op.reposo || {})};
    const error = op.error ?? 1.5, alto = op.alto ?? 300;
    // (el cuadro 0 de CMU es una pose de calibracion en T: por defecto se empieza en el 1)
    const f0 = Math.max(0, Math.round((op.desde ?? (b.cuadros > 2 ? b.dt : 0)) / b.dt)), f1 = Math.min(b.cuadros - 1, op.hasta !== undefined ? Math.round(op.hasta / b.dt) : b.cuadros - 1);
    if (f1 <= f0) throw new Error("convertir: el tramo no tiene cuadros (desde / hasta en segundos)");
    const paso = Math.max(1, Math.round((op.cada ?? 1 / 30) / b.dt));   // muestras a ~30 por segundo antes de reducir
    const idx = (n) => { const k = b.indice[n.replace(/:fin$/, "")]; if (k === undefined) throw new Error(`convertir: el BVH no tiene el hueso "${n}"`); return k; };
    // ejes del plano a partir del primer cuadro
    const P0 = posiciones(b, f0);
    const iz = b.indice[op.cadera_i || "LeftUpLeg"], de = b.indice[op.cadera_d || "RightUpLeg"];
    if (iz === undefined || de === undefined) throw new Error("convertir: faltan las caderas (LeftUpLeg / RightUpLeg) para saber hacia donde mira el actor");
    const arriba = [0, 1, 0];
    let izq = sub(P0[iz], P0[de]); izq[1] = 0; izq = norm(izq);
    const adelante = norm(cruz(izq, arriba));
    // pantalla: x a la derecha, y hacia abajo
    const pantalla = vista === "frente" ? (p) => [dot(p, izq), -p[1]] : (p) => [dot(p, adelante), -p[1]];
    // alto del actor (para escalar el desplazamiento de la cadera)
    const fin0 = posicionesFin(b, f0);
    const ys = [...P0.map((p) => p[1]), ...fin0.filter(Boolean).map((p) => p[1])];
    const altoActor = Math.max(...ys) - Math.min(...ys) || 1, esc = alto / altoActor;
    const partes = Object.keys(mapa).filter((n) => { try { idx(mapa[n][0]); idx(mapa[n][1]); return true; } catch { return false; } });
    const crudos = Object.fromEntries(partes.map((n) => [n, []])), raiz = {x: [], y: []}, tiempos = [];
    const cadera = b.indice[op.raiz || "Hips"] ?? 0;
    // pies apoyados: la altura de cada pie (el tobillo o la punta, lo mas bajo) en cada muestra
    const piesDe = {i: ["LeftFoot", "LeftToeBase"], d: ["RightFoot", "RightToeBase"]}, altura = {i: [], d: []};
    const c0 = pantalla(P0[cadera]);
    for (let f = f0; f <= f1; f += paso) {
        const P = posiciones(b, f), F = posicionesFin(b, f);
        const pos = (n) => (n.endsWith(":fin") ? F[idx(n)] : P[idx(n)]);
        const t = Math.round((f - f0) * b.dt * 1000);
        tiempos.push(t);
        const abs = {};
        for (const n of partes) {
            const a = pantalla(pos(mapa[n][0])), z = pantalla(pos(mapa[n][1]));
            abs[n] = Math.atan2(z[1] - a[1], z[0] - a[0]) * 180 / Math.PI - (reposo[n] ?? 0);
        }
        for (const n of partes) {
            const p = padres[n] && abs[padres[n]] !== undefined ? abs[padres[n]] : 0;
            crudos[n].push(abs[n] - p);
        }
        for (const l of ["i", "d"]) {
            const hs = piesDe[l].map((n) => b.indice[n]).filter((k) => k !== undefined).map((k) => P[k][1]);
            altura[l].push(hs.length ? Math.min(...hs) : NaN);
        }
        const c = pantalla(P[cadera]);
        raiz.x.push((c[0] - c0[0]) * esc); raiz.y.push((c[1] - c0[1]) * esc);
    }
    const pistas = {};
    for (const n of partes) {
        const l = desenrollar(crudos[n]);
        // centra la primera clave en -180..180 y mueve toda la pista igual
        const k = Math.round(l[0] / 360) * 360;
        pistas[n] = reducir(tiempos.map((t, j) => [t, l[j] - k]), error).map(([t, v]) => [t, r1(v)]);
    }
    const r = {x: reducir(tiempos.map((t, j) => [t, raiz.x[j]]), 1).map(([t, v]) => [t, r1(v)]), y: reducir(tiempos.map((t, j) => [t, raiz.y[j]]), 1).map(([t, v]) => [t, r1(v)])};
    // tramos con el pie en el piso: a menos del 3.5 % del alto sobre lo mas bajo del tramo
    const apoyos = {};
    const todas = [...altura.i, ...altura.d].filter(Number.isFinite);
    if (todas.length) {
        const piso = Math.min(...todas), umbral = (op.umbral_apoyo ?? 0.035) * altoActor;
        for (const l of ["i", "d"]) {
            const tramos = [];
            let ini = null;
            altura[l].forEach((h, j) => {
                const en = Number.isFinite(h) && h - piso < umbral;
                if (en && ini === null) ini = tiempos[j];
                if (!en && ini !== null) { tramos.push([ini, tiempos[j - 1]]); ini = null; }
            });
            if (ini !== null) tramos.push([ini, tiempos[tiempos.length - 1]]);
            apoyos[l] = tramos;
        }
    }
    return {
        nombre: op.nombre || "gesto", vista, alto, duracion: tiempos[tiempos.length - 1], apoyos,
        fuente: op.fuente || null, licencia: op.licencia || null, tramo: [f0 * b.dt, f1 * b.dt].map((v) => Math.round(v * 1000) / 1000),
        reposo: Object.fromEntries(partes.map((n) => [n, reposo[n] ?? 0])), padres: Object.fromEntries(partes.filter((n) => padres[n]).map((n) => [n, padres[n]])),
        pistas, raiz: r,
    };
}
