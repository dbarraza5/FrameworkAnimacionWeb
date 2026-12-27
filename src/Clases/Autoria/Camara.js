// Fase E2 de mejoras v2: movimientos de camara como atajos. Se resuelven al compilar en claves x / y / zoom
// de la camara (como el temblor), asi el motor no cambia y se exportan igual en paralelo.
//
//   camara.movimientos: [{tipo, desde, hasta, a?: [x, y], zoom?, arco?, curva?}]
//     acercar / alejar: el zoom va hasta `zoom` (y el centro hasta `a`, si lo hay)
//     paneo:            el centro va hasta `a` (el zoom no cambia, salvo que pongas zoom)
//     grua:             el centro va hasta `a` por un arco (arco: px que sube a mitad de camino; negativo = baja)
//     curva: la interpolacion ("suave" por defecto: arranca y frena despacio, como una camara de verdad)
//   camara.mano: true | {amplitud?: px (5), velocidad?: (1), desde?, hasta?, semilla?}
//     camara en mano: un vaiven lento y sin ciclo, que se SUMA al resto del movimiento de la camara

import {valorEn, INTERPOLACIONES} from "../EditorEvento/Claves";

export const TIPOS_MOVIMIENTO = ["acercar", "alejar", "paneo", "grua"];
const CAMPOS_MOV = ["tipo", "desde", "hasta", "a", "zoom", "arco", "curva"];
const CAMPOS_MANO = ["amplitud", "velocidad", "desde", "hasta", "semilla"];
const num = (v) => typeof v === "number" && Number.isFinite(v);
const par = (v) => Array.isArray(v) && v.length === 2 && num(v[0]) && num(v[1]);
const r1 = (v) => Math.round(v * 10) / 10;
const r3 = (v) => Math.round(v * 1000) / 1000;
const suave = (u) => u * u * (3 - 2 * u);

const aPista = (l) => (Array.isArray(l) ? l.filter((k) => Array.isArray(k) && num(k[0]) && num(k[1])).map(([t, v, interp]) => ({t, v, interp: interp || "lineal"})).sort((a, b) => a.t - b.t) : []);
const deLista = (p) => p.map((k) => (k.interp && k.interp !== "lineal" ? [k.t, k.v, k.interp] : [k.t, k.v]));

// valor de una pista en t, o el de reposo si no tiene claves
const en = (p, t, reposo) => (p.length ? valorEn(p, t) : reposo);

// pone en la pista una clave en t0 (con la interpolacion del tramo) y una en t1, y borra las de en medio
function tramo(p, t0, v0, t1, v1, curva, intermedias = []) {
    const rige = [...p].reverse().find((k) => k.t <= t1);
    const fuera = p.filter((k) => k.t < t0 || k.t > t1);
    const nuevo = [{t: t0, v: v0, interp: intermedias.length ? "lineal" : curva}, ...intermedias.map(([t, v]) => ({t, v, interp: "lineal"})), {t: t1, v: v1, interp: "lineal"}];
    // la ultima clave sigue hacia la proxima con la interpolacion que regia ese tramo (con "mantener", un corte de plano)
    if (rige) nuevo[nuevo.length - 1].interp = rige.interp;
    return [...fuera, ...nuevo].sort((a, b) => a.t - b.t).filter((k, j, l) => j === 0 || k.t !== l[j - 1].t);
}

export function movimientosCamara(claves, centro, zoom0, movs) {
    const errores = [];
    const lista = Array.isArray(movs) ? movs : [movs];
    const px = aPista(claves && claves.x), py = aPista(claves && claves.y), pz = aPista(claves && claves.zoom);
    let x = px, y = py, z = pz;
    const ok = [];
    lista.forEach((m, i) => {
        const d = `movimientos[${i}]`;
        if (!m || typeof m !== "object" || Array.isArray(m)) { errores.push(`${d}: es {tipo, desde, hasta, a?, zoom?, arco?, curva?}`); return; }
        const malos = Object.keys(m).filter((k) => !CAMPOS_MOV.includes(k));
        if (malos.length) { errores.push(`${d}: campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS_MOV.join(", ")})`); return; }
        if (!TIPOS_MOVIMIENTO.includes(m.tipo)) { errores.push(`${d}: tipo "${m.tipo}" desconocido (validos: ${TIPOS_MOVIMIENTO.join(", ")})`); return; }
        if (!num(m.desde) || !num(m.hasta) || m.hasta <= m.desde) { errores.push(`${d}: desde y hasta son ms, con hasta > desde`); return; }
        if (m.a !== undefined && !par(m.a)) { errores.push(`${d}: a es [x, y] (a donde va el centro de la camara)`); return; }
        if (m.zoom !== undefined && !(num(m.zoom) && m.zoom > 0)) { errores.push(`${d}: zoom es un numero mayor que 0 (1 = normal; 1.5 = mas cerca)`); return; }
        if (m.arco !== undefined && !num(m.arco)) { errores.push(`${d}: arco es px (lo que sube a mitad de camino; negativo = baja)`); return; }
        if (m.curva !== undefined && !(typeof m.curva === "string" && INTERPOLACIONES[m.curva])) { errores.push(`${d}: curva es una interpolacion (${Object.keys(INTERPOLACIONES).join(", ")})`); return; }
        if ((m.tipo === "acercar" || m.tipo === "alejar") && m.zoom === undefined) { errores.push(`${d}: ${m.tipo} necesita zoom (el de llegada)`); return; }
        if ((m.tipo === "paneo" || m.tipo === "grua") && !m.a) { errores.push(`${d}: ${m.tipo} necesita a: [x, y]`); return; }
        ok.push(m);
    });
    ok.sort((a, b) => a.desde - b.desde);
    for (const m of ok) {
        const curva = m.curva || "suave", t0 = Math.round(m.desde), t1 = Math.round(m.hasta);
        if (m.zoom !== undefined) {
            const z0 = en(z, t0, zoom0);
            if (m.tipo === "acercar" && m.zoom < z0) errores.push(`movimiento acercar en ${t0}: el zoom baja (${r3(z0)} -> ${m.zoom}); para eso es alejar`);
            if (m.tipo === "alejar" && m.zoom > z0) errores.push(`movimiento alejar en ${t0}: el zoom sube (${r3(z0)} -> ${m.zoom}); para eso es acercar`);
            z = tramo(z, t0, r3(z0), t1, m.zoom, curva);
        }
        if (m.a) {
            const x0 = en(x, t0, centro[0]), y0 = en(y, t0, centro[1]);
            if (m.tipo === "grua" && m.arco !== 0) {
                // arco: muestras de la curva (la camara sube y baja como en una grua)
                const arco = m.arco === undefined ? 120 : m.arco, f = INTERPOLACIONES[curva].f, N = 8, ix = [], iy = [];
                for (let k = 1; k < N; k++) {
                    const u = k / N, e = f(u), t = Math.round(t0 + (t1 - t0) * u);
                    ix.push([t, r1(x0 + (m.a[0] - x0) * e)]);
                    iy.push([t, r1(y0 + (m.a[1] - y0) * e - arco * Math.sin(Math.PI * u))]);
                }
                x = tramo(x, t0, r1(x0), t1, m.a[0], curva, ix);
                y = tramo(y, t0, r1(y0), t1, m.a[1], curva, iy);
            } else {
                x = tramo(x, t0, r1(x0), t1, m.a[0], curva);
                y = tramo(y, t0, r1(y0), t1, m.a[1], curva);
            }
        }
    }
    const r = {...(claves || {})};
    if (x.length) r.x = deLista(x);
    if (y.length) r.y = deLista(y);
    if (z.length) r.zoom = deLista(z);
    return {claves: r, errores};
}

// vaiven de camara en mano: suma de ondas lentas con fases de la semilla (sin ciclo visible)
function vaiven(t, s, v) {
    const k = t / 1000 * v;
    return 0.5 * Math.sin(k * 2.1 + s) + 0.3 * Math.sin(k * 3.7 + 2.3 * s + 1) + 0.2 * Math.sin(k * 6.3 + 4.1 * s + 2);
}

export function normalizarMano(m, dur) {
    if (m === true) m = {};
    if (!m || typeof m !== "object" || Array.isArray(m)) return {error: "mano es true o {amplitud?: px, velocidad?, desde?, hasta?, semilla?}"};
    const malos = Object.keys(m).filter((k) => !CAMPOS_MANO.includes(k));
    if (malos.length) return {error: `mano: campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS_MANO.join(", ")})`};
    const r = {amplitud: m.amplitud ?? 5, velocidad: m.velocidad ?? 1, desde: m.desde ?? 0, hasta: m.hasta ?? dur, semilla: m.semilla ?? 1};
    if (!(num(r.amplitud) && r.amplitud > 0 && r.amplitud <= 60)) return {error: "mano.amplitud: px de 0 a 60"};
    if (!(num(r.velocidad) && r.velocidad > 0 && r.velocidad <= 5)) return {error: "mano.velocidad: de 0 a 5 (1 = respiracion tranquila)"};
    if (!(num(r.desde) && num(r.hasta) && r.hasta > r.desde)) return {error: "mano: desde y hasta son ms, con hasta > desde"};
    if (!num(r.semilla)) return {error: "mano.semilla es un numero"};
    return {mano: r};
}

// sacudida de la mano como "temblor" (claves alrededor del centro): la suma Compilador.temblorSobreClaves
export function claveMano(centro, m) {
    const paso = 90, entra = Math.min(500, (m.hasta - m.desde) / 4), x = [], y = [];
    for (let t = m.desde; t <= m.hasta; t += paso) {
        const env = Math.min(1, (t - m.desde) / entra, (m.hasta - t) / entra);
        x.push([Math.round(t), r1(centro[0] + m.amplitud * env * vaiven(t, m.semilla, m.velocidad))]);
        y.push([Math.round(t), r1(centro[1] + m.amplitud * 0.8 * env * vaiven(t + 7919, m.semilla + 3, m.velocidad * 0.9))]);
    }
    if (x[x.length - 1][0] !== m.hasta) { x.push([m.hasta, centro[0]]); y.push([m.hasta, centro[1]]); }
    return {x, y};
}
