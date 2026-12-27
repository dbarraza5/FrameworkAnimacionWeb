// Fase E1 de planeacion_mejoras_animacion.md: AMBIENTE (clima, relampago y profundidad de campo).
// Todo se calcula solo con el instante t (determinista, para exportar en paralelo).
//
// 1. Clima: una parte (o un objeto dibujado) sin forma propia con
//      clima: {tipo: "lluvia" | "nieve" | "polvo", cantidad?, zona?: [x0, y0, x1, y1], velocidad?, largo?,
//              grosor?, viento?: grados | [[t, grados]...], densidad?: 0..1 | [[t, v]...], semilla?,
//              piso?: y, salpicar?: n}
//    El motor rehace en cada cuadro sus figuras: `cantidad` gotas (trazos finos), copos o motas, cada una
//    un contorno del mismo pintado (color, opacidad, mezcla y desenfoque de la parte). Con varias partes
//    a distinta capa, desenfoque y velocidad se arman las capas de profundidad (lejos, medio, cerca).
//    `zona` y `piso` van en coordenadas de la parte. `densidad` apaga una fraccion (la tormenta crece).
//    Con `piso`, `salpicar` agrega n salpicaduras que nacen y se apagan en esa linea (solo lluvia).
// 2. Relampago (procedural de opacidad, en Organico): relampago: [[t, intensidad?]...]. Suma a la
//    opacidad un destello doble (pico, baja, segundo pico y se apaga en ~0,6 s). Va en una capa de luz
//    (un rectangulo claro con mezcla "suma") y, si se quiere, en otras partes (el cielo, un borde de luz).
// 3. Profundidad de campo: escena.foco = {plano: n | [{t, v, interp}], fuerza?: px por unidad, max?: px}
//    (en el formato simple, camara.foco) y cada objeto con `distancia: n` (0 = el plano del sujeto;
//    mas = mas lejos; menos = mas cerca). Desenfoque = min(max, fuerza * |distancia - plano(t)|),
//    sumado al suyo. Con escena.desenfoque "capa" es un desenfoque de verdad.
import {mapaGrupos} from "../EditorAnimacion/TransformacionInstancia";
import {valorEn} from "./Claves";

const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const mod = (a, b) => ((a % b) + b) % b;
// (igual que Organico.azar; copiado para no importar en circulo)
function azar(semilla, k) {
    let h = (Math.imul(num(semilla) | 0, 374761393) + Math.imul(k | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
}

export const TIPOS_CLIMA = {
    lluvia: {cantidad: 120, velocidad: 1400, largo: 34, grosor: 2, puntos: 4},
    nieve: {cantidad: 90, velocidad: 90, largo: 0, grosor: 6, puntos: 6},
    polvo: {cantidad: 60, velocidad: 12, largo: 0, grosor: 2.5, puntos: 6},
};
export const ZONA_CLIMA = [-60, -60, 780, 1340];
const PUNTOS_SALPICADURA = 4;

// valor de un numero o de una lista de claves [[t, v, interp?]] en t
export function valorParametro(v, t, def) {
    if (Array.isArray(v)) {
        if (!v.length) return def;
        return valorEn(v.map((k) => ({t: num(k[0]), v: num(k[1]), interp: k[2] || "lineal"})), t);
    }
    return num(v, def);
}

export const puntosClima = (c) => {
    const d = TIPOS_CLIMA[c.tipo] || TIPOS_CLIMA.lluvia;
    return {contornos: Math.round(num(c.cantidad, d.cantidad)), puntos: d.puntos,
        salpicaduras: c.tipo === "lluvia" && c.piso !== undefined ? Math.round(num(c.salpicar, 0)) : 0};
};

// contornos [[x, y]...] (cantidad fija) del clima en t
export function contornosClima(c, t_ms) {
    const d = TIPOS_CLIMA[c.tipo] || TIPOS_CLIMA.lluvia;
    const {contornos: n, salpicaduras} = puntosClima(c);
    const [x0, y0, x1, y1] = Array.isArray(c.zona) && c.zona.length === 4 ? c.zona.map(Number) : ZONA_CLIMA;
    const W = Math.max(1, x1 - x0), sem = num(c.semilla, 1);
    const v = num(c.velocidad, d.velocidad), L = num(c.largo, d.largo), g = num(c.grosor, d.grosor);
    const viento = valorParametro(c.viento, t_ms, 0) * Math.PI / 180;
    const densidad = Math.max(0, Math.min(1, valorParametro(c.densidad, t_ms, 1)));
    const t = t_ms / 1000, sx = Math.sin(viento), cy = Math.cos(viento), tan = Math.tan(Math.max(-1.3, Math.min(1.3, viento)));
    const cerrado = (x, y, k) => Array.from({length: k}, () => [x, y]);   // contorno apagado (sin area)
    const r = [];
    const piso = c.piso !== undefined ? num(c.piso) : null;
    for (let i = 0; i < n; i++) {
        const rx = azar(sem, i), ry = azar(sem, i + 7919), rv = azar(sem, i + 15887), on = azar(sem, i + 23831);
        if (on > densidad) { r.push(cerrado(x0, y0, d.puntos)); continue; }
        if (c.tipo === "nieve" || c.tipo === "polvo") {
            const nieve = c.tipo === "nieve";
            const H = (piso !== null ? piso : y1) - y0 + 2 * g;
            const vel = v * (0.6 + 0.8 * rv);
            const caida = nieve ? vel * t : 0;
            // vaiven: nieve de lado a lado; polvo flota en todas direcciones despacio
            const fase = azar(sem, i + 31) * 2 * Math.PI, per = nieve ? 2.2 + 2 * rv : 5 + 6 * rv;
            const amp = nieve ? 18 + 20 * azar(sem, i + 53) : 30 + 40 * azar(sem, i + 59);
            const dy = nieve ? caida : amp * 0.6 * Math.sin(2 * Math.PI * t / (per * 1.3) + fase * 1.7) + v * t * (rv - 0.5);
            const y = y0 - g + mod(ry * H + dy, H);
            const x = x0 + mod(rx * W + amp * Math.sin(2 * Math.PI * t / per + fase) + (nieve ? (y - y0) * tan : v * t * (azar(sem, i + 71) - 0.5)), W);
            const rr = g * (0.5 + 0.7 * azar(sem, i + 97)) / 2;
            const giro = fase + t * (nieve ? 0.8 : 0.3);
            r.push(Array.from({length: d.puntos}, (_, k) => {
                const a = giro + k * 2 * Math.PI / d.puntos, rk = k % 2 ? rr * 0.8 : rr;
                return [x + Math.cos(a) * rk, y + Math.sin(a) * rk];
            }));
            continue;
        }
        // lluvia: un trazo fino inclinado por el viento (la cabeza abajo, la cola arriba, mas fina)
        const largo = L * (0.7 + 0.6 * rv), vel = v * (0.75 + 0.5 * rv);
        const H = (piso !== null ? piso : y1) - y0 + largo;
        const y = y0 + mod(ry * H + vel * t, H);
        const x = x0 + mod(rx * W + (y - y0) * tan, W);
        const nx = cy * g / 2, ny = -sx * g / 2;           // perpendicular al trazo
        const cola = [x - sx * largo, y - cy * largo];
        r.push([[x + nx, y + ny], [cola[0] + nx * 0.3, cola[1] + ny * 0.3], [cola[0] - nx * 0.3, cola[1] - ny * 0.3], [x - nx, y - ny]]);
    }
    // salpicaduras: cada una nace y se apaga en el piso, en un lugar al azar en cada vuelta
    for (let i = 0; i < salpicaduras; i++) {
        const per = 0.35 + 0.35 * azar(sem, i + 401), fase = azar(sem, i + 409);
        const ciclo = t / per + fase, k = Math.floor(ciclo), u = ciclo - k;
        if (u > 0.55 || azar(sem, i + 419) > densidad) { r.push(cerrado(x0, piso, PUNTOS_SALPICADURA)); continue; }
        const x = x0 + azar(sem * 31 + i, k) * W, s = u / 0.55, ancho = g * (2 + 5 * s), alto = g * 1.6 * Math.sin(Math.PI * s);
        r.push([[x - ancho, piso], [x, piso - alto - g * 0.4], [x + ancho, piso], [x, piso - g * 0.3]]);
    }
    return r;
}

// figuras + contornos del pintado (mismos nombres que el compilador: c<k>_frec<i>)
export function figurasClima(contornos) {
    const lista_figuras = [], elementos = [];
    contornos.forEach((pts, k) => {
        const contorno = [];
        pts.forEach((a, i) => {
            const b = pts[(i + 1) % pts.length];
            const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, nombre = `c${k}_frec${i}`;
            lista_figuras.push({nombre, tipo_figura: "RECTA", atributos: {x1: a[0] - cx, y1: a[1] - cy, x2: b[0] - cx, y2: b[1] - cy, cx, cy}});
            contorno.push({nombre, componente: "PUNTO1"});
        });
        elementos.push(contorno);
    });
    return {lista_figuras, elementos};
}

export function aplicarClima(dinamicosLista, t_ms) {
    let hay = false;
    for (const g of dinamicosLista) {
        if (!g.clima) continue;
        g.lista_figuras = figurasClima(contornosClima(g.clima, t_ms)).lista_figuras;
        hay = true;
    }
    return hay;
}

// ---------------- relampago ----------------
// destello doble: sube en 30 ms, baja a 0.25 a los 80, segundo pico 0.8 a los 140 y se apaga hacia los 650
export function destello(dt) {
    if (dt < 0 || dt > 700) return 0;
    if (dt < 30) return dt / 30;
    if (dt < 80) return 1 - 0.75 * (dt - 30) / 50;
    if (dt < 140) return 0.25 + 0.55 * (dt - 80) / 60;
    return 0.8 * Math.exp(-(dt - 140) / 130);
}
export function relampagoEn(lista, t_ms) {
    let v = 0;
    for (const k of lista || []) {
        const t0 = num(Array.isArray(k) ? k[0] : k.t), i = num(Array.isArray(k) ? k[1] : k.intensidad, 1);
        v = Math.max(v, i * destello(t_ms - t0));
    }
    return v;
}

// ---------------- profundidad de campo ----------------
export function planoFoco(foco, t_ms) {
    if (!foco) return 0;
    const p = foco.plano;
    if (Array.isArray(p)) return p.length ? valorEn(p, t_ms) : 0;
    return num(p, 0);
}
export const desenfoqueFoco = (foco, distancia, t_ms) =>
    Math.min(num(foco.max, 14), num(foco.fuerza, 4) * Math.abs(num(distancia) - planoFoco(foco, t_ms)));

// desenfoque de cada objeto con distancia (sobre el suyo de reposo: no se acumula)
export function aplicarFoco(foco, originales, dinamicosLista, t_ms) {
    const mapa = mapaGrupos(dinamicosLista);
    for (const o of originales) {
        if (o.distancia === undefined || o.distancia === null) continue;
        const d = mapa.get(o.nombre);
        if (!d) continue;
        const extra = desenfoqueFoco(foco, o.distancia, t_ms);
        const total = num(o.desenfoque) + extra;
        d.desenfoque = total > 0.05 ? Math.round(total * 10) / 10 : (o.desenfoque || 0);
    }
}
