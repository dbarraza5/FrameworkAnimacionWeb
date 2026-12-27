// Fase C de planeacion_mejoras_animacion.md: PERSONAJES EXPRESIVOS Y MOVIMIENTO ORGANICO.
//
// Todo se calcula en cada cuadro a partir del instante t (DETERMINISTA: ir a cualquier t da lo
// mismo, como piden los procesos en paralelo de exportar.mjs). Cuatro piezas:
//
// 1. Procedural (en una parte o un objeto dibujado): se suma a lo que dicten sus claves.
//      oscilar: {prop, amp, periodo (ms), fase? (0..1)} | [...]        seno: respirar, mecer, brisa
//      ruido:   {prop, amp, frecuencia? (Hz, 1), semilla?} | [...]       ruido suave: temblor de mano, camara en mano
//      parpadeo: {cada? (ms, 3500), duracion? (ms, 160), semilla?, cerrado? (0.1)}
//        (aplasta escala_y sobre el pivote: un parpado o un ojo; el momento de cada parpadeo varia
//         con la semilla, sin listas de claves)
//      prop: x | y | rotacion | escala (las dos) | escala_x | escala_y | sesgo_x | sesgo_y | opacidad
//      (x / y: en px del padre; escala: se suma al factor; opacidad: se suma)
//      relampago: [[t, intensidad?]...]   (fase E1, Ambiente.js: destello doble sumado a la opacidad)
// 2. Expresiones: cada parte dice que hace en cada expresion
//      expresiones: {"<nombre>": "<forma>" | {forma?, x?, y?, rotacion?, escala_x?, escala_y?, sesgo_x?, sesgo_y?, opacidad?}}
//      (forma: una de sus `formas`; x, y, rotacion y sesgos se suman; escalas y opacidad multiplican)
//    y el objeto (dibujo o instancia) lleva la linea de tiempo:
//      expresion: [{t, e: "<nombre>" | null, ms?}]   (null o una expresion que la parte no tiene = neutra;
//      ms: lo que tarda el paso desde la anterior, por defecto 200)
// 3. Mirada: el objeto mira algo; sus ojos (pupilas) se corren hacia alla, hasta su radio.
//      mirar_a: [{t, a: "<objeto>" | "<instancia>::<parte>" | [x, y] | null}]
//      mirar_ojos: {"<parte>": radio_px}, mirar_mezcla?: ms (250)
// 4. Cinta: una parte sin forma propia que se dibuja como una banda suave entre 2 o 3 puntos
//    (hombro, codo, mano), con tapas redondas: un brazo o una pierna sin cortes al doblar.
//      cinta: {puntos: ["<grupo>" | ["<grupo>", [dx, dy]], ...], grosor: g | [g0, g1, g2?]}
//      (cada punto es el origen de ese grupo, mas el desfase en sus coordenadas; en una instancia
//       los nombres son de partes del mismo asset)
import {cadenaTransformaciones, destransformarPunto, mapaGrupos, transformarPunto} from "../EditorAnimacion/TransformacionInstancia";
import {interpolarFiguras} from "./Claves";
import {relampagoEn} from "./Ambiente";

const num = (v, d = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const suave = (u) => u * u * (3 - 2 * u);
const lista = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const SEP = "::", SEP_FORMA = "~";

export const PROPS_ORGANICAS = ["x", "y", "rotacion", "escala", "escala_x", "escala_y", "sesgo_x", "sesgo_y", "opacidad"];
const PROPS_T = ["rotacion", "escala_x", "escala_y", "sesgo_x", "sesgo_y"];
const T0 = {rotacion: 0, escala_x: 1, escala_y: 1, ancla_x: 0, ancla_y: 0};

export const tieneProcedural = (g) => !!(g.oscilar || g.ruido || g.parpadeo || g.relampago || g.gestos);

// ---------------- gestos (fase E2 de mejoras v2): principios de animacion como atajos ----------------
// gestos: [{tipo, t, duracion?, fuerza?, prop?, amp?}]. Cada gesto suma algo a la escala o al giro del grupo
// solo cerca de su instante t (antes de t la anticipacion; despues el resto), sobre su pivote:
//   anticipacion: se encoge (aplasta) antes de t y suelta de golpe en t (antes de saltar, de lanzar, de arrancar)
//   estirar:      se estira en la direccion del movimiento justo despues de t (al despegar, al caer rapido)
//   aterrizar:    se aplasta al tocar el piso en t y rebota un poco hasta quedar quieto
//   asentarse:    sigue un poco despues de detenerse (prop rotacion por defecto, amp en grados): una antena, un pelo
export const TIPOS_GESTO = {anticipacion: 240, estirar: 260, aterrizar: 380, asentarse: 800};
export function gestosEn(gestos, t_ms) {
    const suma = {};
    const add = (k, v) => { suma[k] = (suma[k] || 0) + v; };
    for (const g of lista(gestos)) {
        const t0 = num(g.t), dur = Math.max(1, num(g.duracion, TIPOS_GESTO[g.tipo] || 300)), f = num(g.fuerza, 1);
        if (g.tipo === "anticipacion") {
            const suelta = Math.min(80, dur * 0.3);
            let env = 0;
            if (t_ms >= t0 - dur && t_ms < t0) env = suave(Math.min(1, (t_ms - (t0 - dur)) / (dur * 0.75)));
            else if (t_ms >= t0 && t_ms < t0 + suelta) env = 1 - (t_ms - t0) / suelta;
            if (env) { add("escala_y", -0.16 * f * env); add("escala_x", 0.11 * f * env); }
        } else if (g.tipo === "estirar") {
            if (t_ms >= t0 && t_ms < t0 + dur) { const env = Math.sin(Math.PI * (t_ms - t0) / dur); add("escala_y", 0.14 * f * env); add("escala_x", -0.09 * f * env); }
        } else if (g.tipo === "aterrizar") {
            if (t_ms >= t0 && t_ms < t0 + dur) {
                const u = (t_ms - t0) / dur, v = -Math.exp(-3 * u) * Math.cos(2 * Math.PI * 1.3 * u) * (1 - u);
                add("escala_y", 0.2 * f * v); add("escala_x", -0.14 * f * v);
            }
        } else if (g.tipo === "asentarse") {
            if (t_ms >= t0 && t_ms < t0 + dur) {
                const u = (t_ms - t0) / dur;
                add(g.prop || "rotacion", num(g.amp, 8) * f * Math.exp(-4 * u) * Math.sin(2 * Math.PI * 2.2 * u) * (1 - u));
            }
        }
    }
    return suma;
}
// grupos cuya transformacion / opacidad este modulo cambia: se reponen al empezar cada cuadro
export const necesitaReponer = (g) => tieneProcedural(g) || !!g.expresiones;

// ---------------- azar determinista ----------------
export function azar(semilla, k) {
    let h = (Math.imul(num(semilla) | 0, 374761393) + Math.imul(k | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
}

function ruido1(x, semilla) {
    const i = Math.floor(x), f = x - i;
    const a = azar(semilla, i), b = azar(semilla, i + 1);
    return (a + (b - a) * suave(f)) * 2 - 1;
}
// ruido suave en -1..1 (dos octavas)
export function ruidoEn(t_ms, frecuencia, semilla) {
    const x = (t_ms / 1000) * frecuencia;
    return (ruido1(x, semilla) + 0.5 * ruido1(x * 2.13 + 17.7, num(semilla) + 101)) / 1.5;
}

// factor de escala_y del parpadeo en t (1 = abierto)
export function parpadeoEn(p, t_ms) {
    const cada = Math.max(200, num(p.cada, 3500)), dur = Math.max(20, Math.min(cada * 0.8, num(p.duracion, 160)));
    const cerrado = Math.max(0.02, Math.min(1, num(p.cerrado, 0.1)));
    if (t_ms < 0) return 1;
    const k = Math.floor(t_ms / cada);
    const inicio = k * cada + azar(num(p.semilla), k) * (cada - dur);
    const u = (t_ms - inicio) / dur;
    if (u < 0 || u > 1) return 1;
    return 1 - (1 - cerrado) * Math.sin(Math.PI * u);
}

// desplazamientos procedurales de un grupo en t: {prop: suma} y factor de parpadeo
export function proceduralEn(g, t_ms) {
    const suma = {};
    const add = (prop, v) => {
        if (prop === "escala") { add("escala_x", v); add("escala_y", v); return; }
        suma[prop] = (suma[prop] || 0) + v;
    };
    for (const o of lista(g.oscilar)) add(o.prop, num(o.amp) * Math.sin(2 * Math.PI * (t_ms / Math.max(1, num(o.periodo, 1000)) + num(o.fase))));
    for (const r of lista(g.ruido)) add(r.prop, num(r.amp) * ruidoEn(t_ms, Math.max(0.01, num(r.frecuencia, 1)), num(r.semilla)));
    if (g.relampago) add("opacidad", relampagoEn(g.relampago, t_ms));   // fase E1 (Ambiente.js)
    if (g.gestos) { const s = gestosEn(g.gestos, t_ms); for (const k in s) add(k, s[k]); }   // fase E2
    const parpado = g.parpadeo ? parpadeoEn(g.parpadeo, t_ms) : 1;
    return {suma, parpado};
}

// Pone en la copia en vivo la transformacion / opacidad de reposo de los grupos que este modulo
// cambia (antes de claves e instancias): asi lo que se suma no se acumula de un cuadro al otro.
export function reponer(originales, dinamicos) {
    for (const o of originales) {
        if (!necesitaReponer(o)) continue;
        const d = dinamicos.get(o.nombre);
        if (!d) continue;
        d.transformacion = o.transformacion;
        d.opacidad = o.opacidad;
    }
}

function escribirTransformacion(d, cambios) {
    const t = {...T0, ...(d.transformacion || {})};
    for (const k in cambios) t[k] = cambios[k];
    d.transformacion = t;
}

// 1. procedural, sobre lo que ya tiene la copia en vivo (claves, pose de la instancia, expresion)
export function aplicarProcedural(originales, dinamicos, t_ms) {
    for (const o of originales) {
        if (!tieneProcedural(o)) continue;
        const d = dinamicos.get(o.nombre);
        if (!d) continue;
        const {suma, parpado} = proceduralEn(o, t_ms);
        if (suma.x) d.cx = num(d.cx) + suma.x;
        if (suma.y) d.cy = num(d.cy) + suma.y;
        if (suma.opacidad) d.opacidad = Math.max(0, Math.min(1, num(d.opacidad, 1) + suma.opacidad));
        const tr = d.transformacion || T0, cambios = {};
        for (const k of PROPS_T) if (suma[k]) cambios[k] = num(tr[k], k.startsWith("escala") ? 1 : 0) + suma[k];
        if (parpado !== 1) cambios.escala_y = num(cambios.escala_y ?? tr.escala_y, 1) * parpado;
        if (Object.keys(cambios).length) escribirTransformacion(d, cambios);
    }
}

// ---------------- 2. expresiones ----------------
// tramo vigente de una linea de tiempo [{t, ...}] (el ultimo con t <= t_ms), -1 antes del primero
function tramo(l, t_ms) {
    let k = -1;
    for (let i = 0; i < l.length; i++) { if (num(l[i].t) <= t_ms) k = i; else break; }
    return k;
}

// {a, b, u}: expresion anterior, actual y avance del paso
export function expresionEn(linea, t_ms) {
    const k = tramo(linea, t_ms);
    if (k < 0) return {a: null, b: null, u: 1};
    const e = linea[k], ms = num(e.ms, 200);
    const u = ms > 0 ? suave(Math.max(0, Math.min(1, (t_ms - num(e.t)) / ms))) : 1;
    return {a: k > 0 ? linea[k - 1].e : null, b: e.e, u};
}

// partes de un objeto: las virtuales de su instancia o sus descendientes
function partesDe(O, grupos, hijos) {
    if (O.instancia) return grupos.filter((g) => g._instancia === O.nombre);
    const r = [], pila = [O.nombre];
    while (pila.length) {
        const n = pila.pop();
        for (const h of hijos.get(n) || []) { r.push(h); pila.push(h.nombre); }
    }
    return r;
}

function hijosDe(grupos) {
    const m = new Map();
    for (const g of grupos) {
        const p = g.nodo_padre || "root";
        if (!m.has(p)) m.set(p, []);
        m.get(p).push(g);
    }
    return m;
}

export function aplicarExpresiones(originales, dinamicos, t_ms) {
    const duenos = originales.filter((o) => Array.isArray(o.expresion) && o.expresion.length);
    if (!duenos.length) return;
    const hijos = hijosDe(originales);
    for (const O of duenos) {
        const {a, b, u} = expresionEn(O.expresion, t_ms);
        if (!a && !b) continue;
        for (const p of partesDe(O, originales, hijos)) {
            const ex = p.expresiones;
            if (!ex) continue;
            const norm = (e) => (typeof e === "string" ? {forma: e} : e || null);
            const ea = a ? norm(ex[a]) : null, eb = b ? norm(ex[b]) : null;
            if (!ea && !eb) continue;
            const d = dinamicos.get(p.nombre);
            if (!d) continue;
            const wa = 1 - u, wb = u;
            // forma: de la forma de la anterior a la de la actual (sin forma = la que tiene ahora)
            if ((ea && ea.forma) || (eb && eb.forma)) {
                const figs = (e) => {
                    const f = e && e.forma ? dinamicos.get(`${p.nombre}${SEP_FORMA}${e.forma}`) : null;
                    return f ? f.lista_figuras : d.lista_figuras;
                };
                d.lista_figuras = interpolarFiguras(figs(ea), figs(eb), u);
            }
            const val = (k, def) => num(ea && ea[k], def) * wa + num(eb && eb[k], def) * wb;
            const dx = val("x", 0), dy = val("y", 0);
            if (dx) d.cx = num(d.cx) + dx;
            if (dy) d.cy = num(d.cy) + dy;
            const op = val("opacidad", 1);
            if (op !== 1) d.opacidad = Math.max(0, Math.min(1, num(d.opacidad, 1) * op));
            const tr = d.transformacion || T0, cambios = {};
            for (const k of ["rotacion", "sesgo_x", "sesgo_y"]) { const v = val(k, 0); if (v) cambios[k] = num(tr[k]) + v; }
            for (const k of ["escala_x", "escala_y"]) { const v = val(k, 1); if (v !== 1) cambios[k] = num(tr[k], 1) * v; }
            if (Object.keys(cambios).length) escribirTransformacion(d, cambios);
        }
    }
}

// ---------------- 3. mirada ----------------
function origenMundo(g, mapa, en) {
    const cad = cadenaTransformaciones(g, mapa);
    return transformarPunto(cad, {x: num(g.cx_solid) + num(en && en[0]), y: num(g.cy_solid) + num(en && en[1])});
}

// `procesar()` recalcula cx_solid / cy_solid (GestionAnimacion.procesarPosicionFinalFiguras)
export function aplicarMirada(originales, dinamicosLista, t_ms, procesar) {
    const duenos = originales.filter((o) => Array.isArray(o.mirar_a) && o.mirar_a.length && o.mirar_ojos);
    if (!duenos.length) return;
    procesar();
    const mapa = mapaGrupos(dinamicosLista);
    let cambio = false;
    for (const O of duenos) {
        const k = tramo(O.mirar_a, t_ms);
        if (k < 0) continue;
        const mezcla = num(O.mirar_mezcla, 250);
        const dt = t_ms - num(O.mirar_a[k].t);
        const u = mezcla > 0 ? suave(Math.max(0, Math.min(1, dt / mezcla))) : 1;
        const objetivo = (e) => {
            const a = e && e.a;
            if (Array.isArray(a)) return {x: num(a[0]), y: num(a[1])};
            const G = typeof a === "string" ? mapa.get(a) : null;
            return G ? origenMundo(G, mapa) : null;
        };
        const B = objetivo(O.mirar_a[k]), A = k > 0 ? objetivo(O.mirar_a[k - 1]) : null;
        if (!A && !B) continue;
        for (const [parte, radio] of Object.entries(O.mirar_ojos)) {
            const E = mapa.get(O.instancia ? `${O.nombre}${SEP}${parte}` : parte);
            if (!E) continue;
            const W0 = origenMundo(E, mapa);
            const desvio = (T) => {
                if (!T) return {x: 0, y: 0};
                const dx = T.x - W0.x, dy = T.y - W0.y, dist = Math.hypot(dx, dy);
                if (dist < 1e-6) return {x: 0, y: 0};
                const r = num(radio) * Math.min(1, dist / (num(radio) * 3 || 1));
                return {x: (dx / dist) * r, y: (dy / dist) * r};
            };
            const da = desvio(A), db = desvio(B);
            const off = {x: da.x + (db.x - da.x) * u, y: da.y + (db.y - da.y) * u};
            if (!off.x && !off.y) continue;
            // el desvio (en el dibujo) se lleva al espacio del padre del ojo
            const padre = E.nodo_padre && E.nodo_padre !== "root" ? mapa.get(E.nodo_padre) : null;
            const cad = padre ? cadenaTransformaciones(padre, mapa) : [];
            const L0 = destransformarPunto(cad, W0), L1 = destransformarPunto(cad, {x: W0.x + off.x, y: W0.y + off.y});
            E.cx = num(E.cx) + (L1.x - L0.x);
            E.cy = num(E.cy) + (L1.y - L0.y);
            cambio = true;
        }
    }
    if (cambio) procesar();
}

// ---------------- 4. cinta ----------------
const N_TRAMO = 10, N_CODO = 6, N_TAPA = 5;
export const PUNTOS_CINTA = 2 * (2 * N_TRAMO + N_CODO) + 2 * N_TAPA;

const unir = (a, b, u) => ({x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u});
function direccion(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
    return l > 1e-9 ? {x: dx / l, y: dy / l, l} : {x: 1, y: 0, l: 0};
}

// Contorno (PUNTOS_CINTA puntos [x, y]) de una banda entre 2 o 3 puntos {x, y} con grosores.
export function contornoCinta(pts, grosor) {
    const g = lista(grosor).map((v) => Math.max(0.5, num(v, 10)));
    const P0 = pts[0], P2 = pts[pts.length - 1];
    const P1 = pts.length >= 3 ? pts[1] : unir(P0, P2, 0.5);
    const g0 = g[0], g2 = g.length >= 3 ? g[2] : g[g.length - 1], g1 = g.length >= 3 ? g[1] : (g0 + g2) / 2;
    const dA = direccion(P0, P1), dB = direccion(P1, P2);
    const r = Math.min(0.45 * Math.min(dA.l, dB.l), g1 * 0.9);
    const Q1 = {x: P1.x - dA.x * r, y: P1.y - dA.y * r}, Q2 = {x: P1.x + dB.x * r, y: P1.y + dB.y * r};
    // linea central: tramo A, curva del codo (cuadratica con control en P1), tramo B
    const c = [];
    for (let i = 0; i < N_TRAMO; i++) c.push(unir(P0, Q1, i / N_TRAMO));
    for (let i = 0; i < N_CODO; i++) {
        const u = i / N_CODO, a = unir(Q1, P1, u), b = unir(P1, Q2, u);
        c.push(unir(a, b, u));
    }
    for (let i = 0; i < N_TRAMO; i++) c.push(unir(Q2, P2, i / (N_TRAMO - 1)));
    // grosor por largo recorrido (g0 en P0, g1 en el codo, g2 en P2)
    const largo = [0];
    for (let i = 1; i < c.length; i++) largo.push(largo[i - 1] + Math.hypot(c[i].x - c[i - 1].x, c[i].y - c[i - 1].y));
    const total = largo[largo.length - 1] || 1, s1 = (dA.l / ((dA.l + dB.l) || 1)) || 0.5;
    const ancho = (s) => (s <= s1 ? g0 + (g1 - g0) * (s / (s1 || 1)) : g1 + (g2 - g1) * ((s - s1) / ((1 - s1) || 1))) / 2;
    const izq = [], der = [];
    for (let i = 0; i < c.length; i++) {
        const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
        const d = direccion(a, b), w = ancho(largo[i] / total);
        izq.push([c[i].x - d.y * w, c[i].y + d.x * w]);
        der.push([c[i].x + d.y * w, c[i].y - d.x * w]);
    }
    // tapas redondas (medio circulo entre los dos bordes)
    const tapa = (C, de, hasta) => {
        const r0 = Math.hypot(de[0] - C.x, de[1] - C.y);
        const a0 = Math.atan2(de[1] - C.y, de[0] - C.x), a1 = Math.atan2(hasta[1] - C.y, hasta[0] - C.x);
        let da = a1 - a0;
        while (da > 0) da -= 2 * Math.PI;      // por fuera (sentido de las agujas)
        if (da < -2 * Math.PI + 1e-6) da += 2 * Math.PI;
        const r = [];
        for (let i = 1; i <= N_TAPA; i++) { const a = a0 + da * (i / (N_TAPA + 1)); r.push([C.x + Math.cos(a) * r0, C.y + Math.sin(a) * r0]); }
        return r;
    };
    const n = c.length;
    return [...izq, ...tapa(c[n - 1], izq[n - 1], der[n - 1]), ...der.reverse(), ...tapa(c[0], der[der.length - 1], izq[0])];
}

// mismas figuras que Compilador.figurasDePoligono (RECTA por lado, nombres frec<i>)
export function figurasDeContorno(pts) {
    return pts.map((a, i) => {
        const b = pts[(i + 1) % pts.length];
        const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
        return {nombre: "frec" + i, tipo_figura: "RECTA", atributos: {x1: a[0] - cx, y1: a[1] - cy, x2: b[0] - cx, y2: b[1] - cy, cx, cy}};
    });
}

export function aplicarCintas(dinamicosLista, procesar) {
    const cintas = dinamicosLista.filter((g) => g.cinta && Array.isArray(g.cinta.puntos) && g.cinta.puntos.length >= 2);
    if (!cintas.length) return;
    procesar();
    const mapa = mapaGrupos(dinamicosLista);
    for (const C of cintas) {
        const pref = C._virtual && C._instancia ? `${C._instancia}${SEP}` : "";
        const W = [];
        for (const pt of C.cinta.puntos) {
            const [nombre, en] = Array.isArray(pt) ? pt : [pt, null];
            const G = mapa.get(pref + nombre);
            if (!G) break;
            W.push(origenMundo(G, mapa, en));
        }
        if (W.length !== C.cinta.puntos.length) continue;
        const cad = cadenaTransformaciones(C, mapa);
        const ox = num(C.cx_solid), oy = num(C.cy_solid);
        const L = W.map((w) => { const q = destransformarPunto(cad, w); return {x: q.x - ox, y: q.y - oy}; });
        C.lista_figuras = figurasDeContorno(contornoCinta(L, C.cinta.grosor));
    }
    procesar();
}
