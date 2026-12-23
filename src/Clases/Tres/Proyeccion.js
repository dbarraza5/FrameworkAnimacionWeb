// 3D proyectado, fase 1 (documento/planeacion_3d.md): profundidad y camara con perspectiva.
//
// Se activa solo si la escena tiene `escena.tres_d` ({cerca?, lejos?}). Entonces:
//   - cada objeto puede tener `tres_d.z` (profundidad, + = mas lejos; se suma con la de sus padres);
//   - la camara (el grupo camara) puede tener `tres_d: {z, giro_x, giro_y, giro_z, fov, mira}`.
//
// Ejes: x a la derecha, y hacia abajo (como el dibujo), z hacia adentro de la pantalla.
// La camara por defecto (z = 0, sin giros) deja el plano z = 0 EXACTAMENTE como el dibujo 2D:
// su distancia al plano es D0 = (ancho / 2) / tan(fov / 2), asi lo que ve en z = 0 mide lo
// mismo que el rectangulo de la camara 2D. El resultado de proyectar son coordenadas "del
// plano z = 0", y la camara 2D (centro, ancho, zoom) sigue encuadrando como siempre.
//
// fov: el valor fijo da la fuerza de la perspectiva (sin mover el plano z = 0); con claves es
// un zoom de lente (la camara no se mueve). Un "vertigo" se logra animando fov y z juntos.
//
// En esta fase los objetos son "cartones": siempre de frente a la camara. Cada objeto se
// proyecta como una transformacion afin (escala + giro + traslacion) alrededor de su ancla
// (los pies): exacta para planos paralelos a la pantalla; con la camara girada es la
// aproximacion de un cartel que siempre mira a la camara.
//
// Giros de la camara (grados): giro_y mira a la derecha (+), giro_x mira hacia arriba (+),
// giro_z inclina la camara en sentido horario (+), asi la imagen gira al reves.
// `mira`: [x, y, z] o el nombre de un objeto: calcula giro_x y giro_y para apuntarle.

import {cadenaTransformaciones, mapaGrupos, normalizarTransformacion, transformarPunto} from "../EditorAnimacion/TransformacionInstancia";
import {leerColor, valorEn} from "../EditorEvento/Claves";
import {normalNewell, compilarSolido} from "./Solidos";
import * as Mat4 from "./Mat4";

// caras de un solido (grupo.tres_d.solido = {tipo, ..., color}), armadas una vez por definicion
const CARAS_SOLIDO = new WeakMap();
export function carasSolido(def) {
    if (!def || typeof def !== "object") return [];
    if (!CARAS_SOLIDO.has(def)) CARAS_SOLIDO.set(def, compilarSolido(def, def.color || "#888888").caras);
    return CARAS_SOLIDO.get(def);
}

// ---- fase 3: luz de los solidos ----
// escena.tres_d.luz: {direccion: [x, y, z] (hacia donde va la luz), color, intensidad, ambiente,
// claves: {direccion: [{t, v: [x, y, z], interp}], intensidad: [...], ambiente: [...]}}
export const LUZ_DEFECTO = {direccion: [0.45, 1, 0.75], color: "#ffffff", intensidad: 0.6, ambiente: 0.5};
export function luzEn(def, t = 0) {
    const L = {...LUZ_DEFECTO, ...(def || {})};
    const cl = (def && def.claves) || {};
    let d = Array.isArray(L.direccion) ? L.direccion.slice(0, 3).map((v) => parseFloat(v) || 0) : LUZ_DEFECTO.direccion;
    if (Array.isArray(cl.direccion) && cl.direccion.length) d = [0, 1, 2].map((k) => valorEn(cl.direccion.map((c) => ({...c, v: c.v[k]})), t));
    const intensidad = Array.isArray(cl.intensidad) && cl.intensidad.length ? valorEn(cl.intensidad, t) : num(L.intensidad, LUZ_DEFECTO.intensidad);
    const ambiente = Array.isArray(cl.ambiente) && cl.ambiente.length ? valorEn(cl.ambiente, t) : num(L.ambiente, LUZ_DEFECTO.ambiente);
    const n = Math.hypot(d[0], d[1], d[2]) || 1;
    const c = leerColor(L.color) || [255, 255, 255, 1];
    // Fase 1B: luz hemisferica opcional (cielo arriba -y, suelo abajo +y)
    const hemisferica = !!(L.cielo || L.suelo);
    const cielo = hemisferica ? (leerColor(L.cielo) || [255, 255, 255, 1]) : null;
    const suelo = hemisferica ? (leerColor(L.suelo) || [102, 102, 102, 1]) : null;
    return {haciaLuz: [-d[0] / n, -d[1] / n, -d[2] / n], intensidad, ambiente, color: c, hemisferica, cielo, suelo};
}
// color de una cara con normal n (unitaria, hacia afuera)
export function sombrear(color, n, luz) {
    const c = leerColor(color) || [136, 136, 136, 1];
    const dif = Math.max(0, n[0] * luz.haciaLuz[0] + n[1] * luz.haciaLuz[1] + n[2] * luz.haciaLuz[2]);
    let v;
    if (luz.hemisferica) {
        // -y apunta al cielo (up = 1), +y al suelo (up = 0)
        const up = Math.max(0, Math.min(1, (-n[1] + 1) * 0.5));
        v = [0, 1, 2].map((i) => {
            const amb = (luz.suelo[i] * (1 - up) + luz.cielo[i] * up) / 255 * luz.ambiente;
            const dir = (luz.color[i] / 255) * luz.intensidad * dif;
            return Math.max(0, Math.min(255, Math.round(c[i] * (amb + dir))));
        });
    } else {
        const k = luz.ambiente + luz.intensidad * dif;
        v = [0, 1, 2].map((i) => Math.max(0, Math.min(255, Math.round(c[i] * k * luz.color[i] / 255))));
    }
    return c[3] < 1 ? `rgba(${v[0]},${v[1]},${v[2]},${c[3]})` : `rgb(${v[0]},${v[1]},${v[2]})`;
}

// Fase 1B: niebla por profundidad (escena.tres_d.niebla = {color?, desde?, hasta?, densidad?, claves?})
export function nieblaEn(def, t = 0) {
    if (!def || typeof def !== "object") return null;
    const cl = def.claves || {};
    const desde = Array.isArray(cl.desde) && cl.desde.length ? valorEn(cl.desde, t) : num(def.desde, 500);
    const hasta = Array.isArray(cl.hasta) && cl.hasta.length ? valorEn(cl.hasta, t) : num(def.hasta, 3500);
    const densidad = Math.max(0, Math.min(1, Array.isArray(cl.densidad) && cl.densidad.length ? valorEn(cl.densidad, t) : num(def.densidad, 1)));
    if (densidad <= 0.001 || hasta <= desde) return null;
    const c = leerColor(def.color || "#d8e6f3") || [216, 230, 243, 1];
    return {r: c[0], g: c[1], b: c[2], desde, hasta, invSpan: 1 / (hasta - desde), densidad, css: `rgb(${c[0]},${c[1]},${c[2]})`};
}
export function factorNiebla(niebla, prof) {
    if (!niebla || !Number.isFinite(prof) || prof <= niebla.desde) return 0;
    const u = Math.min(1, (prof - niebla.desde) * niebla.invSpan);
    return u * niebla.densidad;
}
export function mezclarConNiebla(colorCss, niebla, prof) {
    const f = factorNiebla(niebla, prof);
    if (f <= 0.001) return colorCss;
    const c = leerColor(colorCss);
    if (!c) return colorCss;
    const r = Math.round(c[0] + (niebla.r - c[0]) * f);
    const g = Math.round(c[1] + (niebla.g - c[1]) * f);
    const b = Math.round(c[2] + (niebla.b - c[2]) * f);
    return c[3] < 1 ? `rgba(${r},${g},${b},${c[3]})` : `rgb(${r},${g},${b})`;
}

// Fase 1B: normaliza contorno cel (true | {color?, grosor?, umbral?})
function normalizarContorno(v, base = null) {
    if (v === false) return null;
    if (v === undefined || v === null) return base;
    const o = v === true ? {} : v;
    if (!o || typeof o !== "object") return base;
    return {
        color: typeof o.color === "string" ? o.color : (base ? base.color : "#1a1a22"),
        grosor: Math.max(0.5, num(o.grosor, base ? base.grosor : 1.5)),
        umbral: Math.max(0, Math.min(180, num(o.umbral, base ? base.umbral : 35))),
    };
}

export const FOV_DEFECTO = 45;
export const CERCA_DEFECTO = 10;
const RAD = Math.PI / 180;

const num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };

export function escenaEs3d(escena) {
    return !!(escena && escena.tres_d && typeof escena.tres_d === "object");
}

// distancia de la camara al plano z = 0 para que en ese plano vea `ancho` de lado a lado
export function distanciaPlano(ancho, fov = FOV_DEFECTO) {
    const f = Math.max(1, Math.min(170, num(fov, FOV_DEFECTO)));
    return (ancho / 2) / Math.tan(f * RAD / 2);
}

// Orientacion de la camara: matriz 3x3 (filas) que lleva un vector del mundo a la camara
// (la traspuesta de Ry(yaw) * Rx(pitch) * Rz(roll)).
export function matrizCamara(giro_x = 0, giro_y = 0, giro_z = 0) {
    const a = giro_y * RAD, b = giro_x * RAD, c = giro_z * RAD;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
    // columnas = ejes de la camara en el mundo
    const Ry = [[ca, 0, sa], [0, 1, 0], [-sa, 0, ca]];   // adelante -> (sa, 0, ca): mira a la derecha
    const Rx = [[1, 0, 0], [0, cb, -sb], [0, sb, cb]];   // adelante -> (0, -sb, cb): mira arriba (y hacia abajo)
    const Rz = [[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]];   // eje x -> (cc, sc, 0): inclina en sentido horario
    const mul = (A, B) => A.map((f) => [0, 1, 2].map((j) => f[0] * B[0][j] + f[1] * B[1][j] + f[2] * B[2][j]));
    const R = mul(mul(Ry, Rx), Rz);
    return [[R[0][0], R[1][0], R[2][0]], [R[0][1], R[1][1], R[2][1]], [R[0][2], R[1][2], R[2][2]]];
}

// giro_x / giro_y para que una camara en C apunte a T
export function giroHacia(C, T) {
    const dx = T.x - C.x, dy = T.y - C.y, dz = T.z - C.z;
    return {giro_y: Math.atan2(dx, dz) / RAD, giro_x: Math.atan2(-dy, Math.hypot(dx, dz)) / RAD};
}

// Camara 3D en el instante actual desde el grupo camara (copia en vivo, con sus claves ya aplicadas).
export function camara3d(gcam, buscarPunto) {
    const cam = (gcam && gcam.camara) || {};
    const t = (gcam && gcam.tres_d) || {};
    const ancho = num(cam.ancho, 1280);
    const cx = num(gcam && gcam.cx, 640), cy = num(gcam && gcam.cy, 360);
    const fov = Math.max(1, Math.min(170, num(t.fov, FOV_DEFECTO)));
    // la posicion sale del fov sin claves (fov_base, lo pone el motor si el fov esta animado):
    // asi el fov fijo da la fuerza de la perspectiva y el fov animado es un zoom de lente
    const C = {x: cx, y: cy, z: num(t.z, 0) - distanciaPlano(ancho, num(t.fov_base, fov))};
    const D0 = distanciaPlano(ancho, fov);          // distancia focal (en pixeles del plano z = 0)
    let giro_x = num(t.giro_x, 0), giro_y = num(t.giro_y, 0);
    if (t.mira !== undefined && t.mira !== null) {
        const T = Array.isArray(t.mira) ? {x: num(t.mira[0], cx), y: num(t.mira[1], cy), z: num(t.mira[2], 0)}
            : (buscarPunto ? buscarPunto(String(t.mira)) : null);
        if (T) ({giro_x, giro_y} = giroHacia(C, T));
    }
    const giro_z = num(t.giro_z, 0);
    return {cx, cy, C, D0, fov, giro_x, giro_y, giro_z, R: matrizCamara(giro_x, giro_y, giro_z)};
}

// Punto del mundo -> {x, y} en el plano z = 0 (lo que encuadra la camara 2D) y profundidad
// (distancia sobre el eje de la camara). null si queda detras de la camara.
export function proyectarPunto(cam, x, y, z) {
    const dx = x - cam.C.x, dy = y - cam.C.y, dz = z - cam.C.z;
    const R = cam.R;
    const rx = R[0][0] * dx + R[0][1] * dy + R[0][2] * dz;
    const ry = R[1][0] * dx + R[1][1] * dy + R[1][2] * dz;
    const rz = R[2][0] * dx + R[2][1] * dy + R[2][2] * dz;
    if (rz <= 1e-6) return null;
    const k = cam.D0 / rz;
    return {x: cam.cx + rx * k, y: cam.cy + ry * k, prof: rz, escala: k};
}

const raizDe = (g) => !g.nodo_padre || g.nodo_padre === "root";
const tieneZ = (g) => !!(g && g.tres_d && Number.isFinite(parseFloat(g.tres_d.z)));

// ---- fase 2: giro 3D de los objetos ----
// rot_y: gira sobre el eje vertical (+ = el lado derecho se aleja); rot_x: sobre el horizontal
// (+ = el borde de arriba se aleja). Orden Y -> X -> Z (Z es la rotacion 2D de siempre, que el
// dibujo ya aplico). El giro es alrededor del ancla del grupo (pies o pivote).
export function tieneGiro3d(g) {
    const t = g && g.tres_d;
    return !!(t && ((parseFloat(t.rot_x) || 0) !== 0 || (parseFloat(t.rot_y) || 0) !== 0));
}
// matriz (filas) de Ry(rot_y) * Rx(rot_x): lleva un vector del objeto al mundo
export function matrizGiro(rot_x = 0, rot_y = 0) {
    const a = rot_y * RAD, b = rot_x * RAD;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    // Ry: x -> (ca, 0, sa) (el lado derecho se aleja con a > 0)
    // Rx: y -> (0, cb, -sb), z -> (0, sb, cb) (el "arriba", -y, se aleja con b > 0)
    return [[ca, sa * sb, -sa * cb], [0, cb, sb], [sa, -ca * sb, ca * cb]];
}
const aplicarM = (M, v) => ({x: M[0][0] * v.x + M[0][1] * v.y + M[0][2] * v.z, y: M[1][0] * v.x + M[1][1] * v.y + M[1][2] * v.z, z: M[2][0] * v.x + M[2][1] * v.y + M[2][2] * v.z});

// Proyeccion de un cuadro. `grupos`: la copia en vivo (con cx_solid ya calculado),
// `escena`: escena.tres_d activa. Devuelve null si la escena no es 3D.
export function crearProyeccion(escena, grupos, gcam, t_ms = 0, viewport = null) {
    if (!escenaEs3d(escena)) return null;
    const conf = escena.tres_d;
    const cerca = Math.max(0.001, num(conf.cerca, CERCA_DEFECTO));
    const lejos = num(conf.lejos, Infinity);
    const zbuffer = conf.zbuffer === true;
    const niebla = nieblaEn(conf.niebla, t_ms);
    const contornoEscena = normalizarContorno(conf.contorno, null);
    const mapa = mapaGrupos(grupos);

    const cacheNodo = new Map(), cacheZ = new Map(), cacheAfin = new Map();

    // grupo que da la profundidad: el mismo o el ancestro mas cercano con z; si nadie tiene,
    // el objeto de primer nivel (en z = 0)
    const nodo = (g) => {
        if (cacheNodo.has(g.nombre)) return cacheNodo.get(g.nombre);
        const vistos = new Set();
        let x = g, ultimo = g, n = null;
        while (x && !vistos.has(x.nombre)) {
            vistos.add(x.nombre);
            if (tieneZ(x)) { n = x; break; }
            ultimo = x;
            x = raizDe(x) ? null : mapa.get(x.nodo_padre);
        }
        n = n || ultimo;
        cacheNodo.set(g.nombre, n);
        return n;
    };
    // z del grupo: la suya mas la de sus ancestros
    const zTotal = (g) => {
        if (cacheZ.has(g.nombre)) return cacheZ.get(g.nombre);
        const vistos = new Set();
        let x = g, z = 0;
        while (x && !vistos.has(x.nombre)) {
            vistos.add(x.nombre);
            z += num(x.tres_d && x.tres_d.z, 0);
            x = raizDe(x) ? null : mapa.get(x.nodo_padre);
        }
        cacheZ.set(g.nombre, z);
        return z;
    };
    // ancla del grupo en el dibujo 2D (con las transformaciones de sus ancestros)
    const ancla = (g) => {
        const t = normalizarTransformacion(g.transformacion);
        const p = {x: num(g.cx_solid, num(g.cx, 0)) + (t ? t.ancla_x : 0), y: num(g.cy_solid, num(g.cy, 0)) + (t ? t.ancla_y : 0)};
        return transformarPunto(cadenaTransformaciones(g, mapa), p);
    };
    const buscarPunto = (nombre) => {
        const g = mapa.get(nombre);
        if (!g) return null;
        const a = ancla(g);
        return {x: a.x, y: a.y, z: zTotal(g)};
    };
    const cam = camara3d(gcam, buscarPunto);
    const rot = -cam.giro_z * RAD;
    const cr = Math.cos(rot), sr = Math.sin(rot);

    // afin del nodo: p -> A' + s * Rot(p - A); oculto si queda detras de la camara o fuera de cerca/lejos
    const afinNodo = (n) => {
        if (cacheAfin.has(n.nombre)) return cacheAfin.get(n.nombre);
        const A = ancla(n);
        const P = proyectarPunto(cam, A.x, A.y, zTotal(n));
        const r = !P || P.prof < cerca || P.prof > lejos
            ? {oculto: true, prof: P ? P.prof : -Infinity, A}
            : {oculto: false, prof: P.prof, s: P.escala, A, B: {x: P.x, y: P.y}};
        cacheAfin.set(n.nombre, r);
        return r;
    };

    // objetos "en pantalla" (tres_d.pantalla en el o en un ancestro): no pasan por la camara 3D. Sus
    // coordenadas son de la PANTALLA, en px del cuadro de la camara (0, 0 arriba a la izquierda), sin
    // importar como se mueva: rotulos, velos, rayas de VHS. Se dibujan encima de todo
    const cachePantalla = new Map();
    const enPantalla = (g) => {
        if (cachePantalla.has(g.nombre)) return cachePantalla.get(g.nombre);
        let r = false;
        const vistos = new Set();
        for (let x = g; x && !vistos.has(x.nombre); x = raizDe(x) ? null : mapa.get(x.nodo_padre)) {
            vistos.add(x.nombre);
            if (x.tres_d && x.tres_d.pantalla === true) { r = true; break; }
        }
        cachePantalla.set(g.nombre, r);
        return r;
    };
    // de la pantalla al plano que encuadra la camara 2D: esquina de arriba a la izquierda y 1 / zoom
    const cuadro = (gcam && gcam.camara) || {};
    const zoomCam = Math.max(0.01, num(cuadro.zoom, 1));
    const PANTALLA = Object.freeze({oculto: false, pantalla: true, prof: -1e12, s: 1 / zoomCam, A: {x: 0, y: 0},
        B: {x: cam.cx - num(cuadro.ancho, 1280) / (2 * zoomCam), y: cam.cy - num(cuadro.alto, 720) / (2 * zoomCam)}});
    const afin = (g) => (enPantalla(g) ? PANTALLA : afinNodo(nodo(g)));

    // ---- fase 2: grupos con giro 3D (ellos o algun ancestro) ----
    // Cada giro es alrededor del ancla de su grupo, en la pose sin girar; se aplican del mas
    // interno al mas externo (un picaporte gira con la puerta, la puerta con el ropero).
    const cacheGiros = new Map(), cacheEstado = new Map();
    const giros = (g) => {
        if (cacheGiros.has(g.nombre)) return cacheGiros.get(g.nombre);
        const lista = [], vistos = new Set();
        for (let x = g; x && !vistos.has(x.nombre); x = raizDe(x) ? null : mapa.get(x.nodo_padre)) {
            vistos.add(x.nombre);
            if (!tieneGiro3d(x)) continue;
            const A = ancla(x);
            lista.push({A3: {x: A.x, y: A.y, z: zTotal(x)}, M: matrizGiro(num(x.tres_d.rot_x, 0), num(x.tres_d.rot_y, 0))});
        }
        cacheGiros.set(g.nombre, lista);
        return lista;
    };
    // campo de texto de tres_d del grupo o del ancestro mas cercano que lo tenga (cara, dorso)
    const heredado3d = (g, campo) => {
        const vistos = new Set();
        for (let x = g; x && !vistos.has(x.nombre); x = raizDe(x) ? null : mapa.get(x.nodo_padre)) {
            vistos.add(x.nombre);
            if (x.tres_d && typeof x.tres_d[campo] === "string") return x.tres_d[campo];
        }
        return null;
    };
    // ---- Fase 1B: matriz Mat4 unificada por nodo (composicion exacta padre -> hijo en 2D + 3D) ----
    // Cadena de ancestros de raiz a g; cada nodo aplica su T(A) * Ry * Rx * Rz * S(sx, sy, sz) * T(-A)
    // alrededor de su ancla en el espacio sin girar. Conserva exactitud 100% en escenas existentes.
    const cacheMat4 = new Map(), cacheUsaMat4 = new Map(), cacheSinNiebla = new Map(), cacheContorno = new Map();
    const ancestros = (g) => {
        const lista = [], vistos = new Set();
        for (let x = g; x && !vistos.has(x.nombre); x = raizDe(x) ? null : mapa.get(x.nodo_padre)) {
            vistos.add(x.nombre);
            lista.unshift(x);
        }
        return lista;
    };
    const tieneEscalaZ = (g) => !!(g && g.tres_d && Number.isFinite(parseFloat(g.tres_d.escala_z)) && parseFloat(g.tres_d.escala_z) !== 1);
    const usaMat4 = (g) => {
        if (cacheUsaMat4.has(g.nombre)) return cacheUsaMat4.get(g.nombre);
        const lista = ancestros(g);
        // se activa si algun nodo tiene escala_z explicita o si hay mezcla de rotacion 2D en un ancestro y giro 3D en un descendiente
        let hayEscZ = false, hayRot2d = false, hayMix = false;
        for (const x of lista) {
            if (tieneEscalaZ(x)) hayEscZ = true;
            if (tieneGiro3d(x) && hayRot2d) hayMix = true;
            const tx = normalizarTransformacion(x.transformacion);
            if (tx && tx.rotacion) hayRot2d = true;
        }
        const r = hayEscZ || hayMix;
        cacheUsaMat4.set(g.nombre, r);
        return r;
    };
    const mat4De = (g) => {
        if (cacheMat4.has(g.nombre)) return cacheMat4.get(g.nombre);
        let M = Mat4.identidad();
        for (const x of ancestros(g)) {
            const t = normalizarTransformacion(x.transformacion) || {rotacion: 0, escala_x: 1, escala_y: 1, ancla_x: 0, ancla_y: 0};
            const t3 = x.tres_d || {};
            const rot_x = num(t3.rot_x, 0), rot_y = num(t3.rot_y, 0);
            const sx = t.escala_x, sy = t.escala_y;
            const sz = Number.isFinite(parseFloat(t3.escala_z)) ? parseFloat(t3.escala_z) : Math.sqrt(Math.abs(sx * sy)) || 1;
            if (!t.rotacion && sx === 1 && sy === 1 && sz === 1 && !rot_x && !rot_y) continue;
            const A = {
                x: num(x.cx_solid, num(x.cx, 0)) + t.ancla_x,
                y: num(x.cy_solid, num(x.cy, 0)) + t.ancla_y,
                z: zTotal(x),
            };
            M = Mat4.multiplicar(M, Mat4.matrizNodo(A, {rotacion: t.rotacion, escala_x: sx, escala_y: sy, escala_z: sz, rot_x, rot_y}));
        }
        cacheMat4.set(g.nombre, M);
        return M;
    };
    const sinNiebla = (g) => {
        if (cacheSinNiebla.has(g.nombre)) return cacheSinNiebla.get(g.nombre);
        let r = false;
        for (const x of ancestros(g)) if (x.tres_d && x.tres_d.sin_niebla === true) r = true;
        cacheSinNiebla.set(g.nombre, r);
        return r;
    };
    const contornoDe = (g) => {
        if (cacheContorno.has(g.nombre)) return cacheContorno.get(g.nombre);
        let c = contornoEscena;
        for (const x of ancestros(g)) if (x.tres_d && x.tres_d.contorno !== undefined) c = normalizarContorno(x.tres_d.contorno, c);
        cacheContorno.set(g.nombre, c);
        return c;
    };

    const porPuntos = (g) => !enPantalla(g) && (giros(g).length > 0 || usaMat4(g));
    // punto del dibujo 2D -> mundo 3D. Si usaMat4(g), p debe venir SIN cadena 2D (o se invierte);
    // para cartones con giro puro (sin mezcla 2D+3D) mantiene el camino exacto de siempre.
    const mundo3d = (g, p, espejo, dz = 0) => {
        if (usaMat4(g)) {
            const v = {x: p.x, y: p.y, z: zTotal(g) + dz};
            if (espejo) {
                const gs = giros(g);
                if (gs.length) v.x = 2 * gs[0].A3.x - v.x;
            }
            return Mat4.aplicarPunto(mat4De(g), v);
        }
        const gs = giros(g);
        let v = {x: p.x, y: p.y, z: zTotal(g) + dz};
        if (espejo && gs.length) v.x = 2 * gs[0].A3.x - v.x;
        for (const {A3, M} of gs) {
            const d = aplicarM(M, {x: v.x - A3.x, y: v.y - A3.y, z: v.z - A3.z});
            v = {x: A3.x + d.x, y: A3.y + d.y, z: A3.z + d.z};
        }
        return v;
    };
    // proyeccion de un punto de un plano girado (si una esquina pasa detras de la camara, se
    // aplasta contra `cerca` en vez de dar vuelta)
    const proyectarPlano = (v) => {
        const dx = v.x - cam.C.x, dy = v.y - cam.C.y, dz = v.z - cam.C.z, R = cam.R;
        const rx = R[0][0] * dx + R[0][1] * dy + R[0][2] * dz;
        const ry = R[1][0] * dx + R[1][1] * dy + R[1][2] * dz;
        const rz = Math.max(cerca * 0.5, R[2][0] * dx + R[2][1] * dy + R[2][2] * dz);
        const k = cam.D0 / rz;
        return {x: cam.cx + rx * k, y: cam.cy + ry * k};
    };
    // estado de un grupo con giro: si se ve de frente o de espaldas, si se dibuja, su profundidad
    const estadoGiro = (g) => {
        if (cacheEstado.has(g.nombre)) return cacheEstado.get(g.nombre);
        let n;
        let P3;
        if (usaMat4(g)) {
            const M = mat4De(g);
            const t = normalizarTransformacion(g.transformacion);
            const A0 = {x: num(g.cx_solid, num(g.cx, 0)) + (t ? t.ancla_x : 0), y: num(g.cy_solid, num(g.cy, 0)) + (t ? t.ancla_y : 0), z: zTotal(g)};
            P3 = Mat4.aplicarPunto(M, A0);
            const nv = Mat4.aplicarVector(M, {x: 0, y: 0, z: -1});
            const L = Math.hypot(nv.x, nv.y, nv.z) || 1;
            n = {x: nv.x / L, y: nv.y / L, z: nv.z / L};
        } else {
            n = {x: 0, y: 0, z: -1};                                   // el frente mira a la camara
            for (const {M} of giros(g)) n = aplicarM(M, n);
            P3 = mundo3d(g, ancla(g), heredado3d(g, "cara") === "atras");
        }
        const cara = heredado3d(g, "cara"), dorso = heredado3d(g, "dorso");
        const deFrente = n.x * (P3.x - cam.C.x) + n.y * (P3.y - cam.C.y) + n.z * (P3.z - cam.C.z) < 0;
        const P = proyectarPunto(cam, P3.x, P3.y, P3.z);
        // Fase 1A: si el ancla pasa detras de la camara, NO ocultar si alguna parte podria cruzar
        // por delante cuando se recorta contra `cerca`: solo ocultar si cara/dorso lo oculta o lejos.
        let oculto = (P && P.prof > lejos);
        if (cara === "frente" && !deFrente) oculto = true;
        if (cara === "atras" && deFrente) oculto = true;
        if (!cara && dorso === "oculto" && !deFrente) oculto = true;
        const r = {oculto, deFrente, espejo: cara === "atras", prof: P ? P.prof : -Infinity, escala: P ? P.escala : 1, n, P3};
        cacheEstado.set(g.nombre, r);
        return r;
    };

    // ---- fase 3: solidos (grupo.tres_d.solido, ver Solidos.js) ----
    // Cada vertice (x, y, z) del grupo: (x, y) pasa por la cadena 2D como cualquier punto del
    // dibujo, z se escala con ella y se suma a la profundidad del grupo; despues, los giros 3D y
    // la camara. Se descartan las caras que miran para atras y cada una toma su luz.
    const luz = luzEn(conf.luz, t_ms);
    const esSolido = (g) => !!(g && g.tres_d && g.tres_d.solido && !enPantalla(g) && carasSolido(g.tres_d.solido).length);
    const cacheCaras = new Map(), cacheMundo = new Map();
    // espacio de la camara [x, y, profundidad], recorte contra la profundidad `cerca`
    // (Sutherland-Hodgman) y de ahi a la pantalla
    const aCamara = (v) => {
        const dx = v.x - cam.C.x, dy = v.y - cam.C.y, dz = v.z - cam.C.z, R = cam.R;
        return [R[0][0] * dx + R[0][1] * dy + R[0][2] * dz, R[1][0] * dx + R[1][1] * dy + R[1][2] * dz, R[2][0] * dx + R[2][1] * dy + R[2][2] * dz];
    };
    const recortarCerca = (pts) => {
        const r = [];
        for (let i = 0; i < pts.length; i++) {
            const a = pts[i], b = pts[(i + 1) % pts.length], ia = a[2] >= cerca, ib = b[2] >= cerca;
            if (ia) r.push(a);
            if (ia !== ib) { const t = (cerca - a[2]) / (b[2] - a[2]); r.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), cerca]); }
        }
        return r;
    };
    const deCamara = (c) => { const k = cam.D0 / c[2]; return {x: cam.cx + c[0] * k, y: cam.cy + c[1] * k}; };
    // caras del solido en el mundo 3D: {signo, caras: [{w: [vertices], c: color}]}
    const carasMundo = (g) => {
        if (cacheMundo.has(g.nombre)) return cacheMundo.get(g.nombre);
        const ox = num(g.cx_solid, num(g.cx, 0)), oy = num(g.cy_solid, num(g.cy, 0));
        let r;
        if (usaMat4(g)) {
            const M = mat4De(g), z0 = zTotal(g);
            const signo = Mat4.det3(M) < 0 ? -1 : 1;
            r = {signo, caras: carasSolido(g.tres_d.solido).map((f) => ({c: f.c,
                w: f.p.map(([x, y, z]) => Mat4.aplicarPunto(M, {x: ox + x, y: oy + y, z: z0 + z}))}))};
        } else {
            const cad = cadenaTransformaciones(g, mapa);
            const o = transformarPunto(cad, {x: 0, y: 0}), ex = transformarPunto(cad, {x: 1, y: 0}), ey = transformarPunto(cad, {x: 0, y: 1});
            const det = (ex.x - o.x) * (ey.y - o.y) - (ex.y - o.y) * (ey.x - o.x);
            const sz = Math.sqrt(Math.abs(det)) || 1, signo = det < 0 ? -1 : 1;      // (un espejo da vuelta las normales)
            r = {signo, caras: carasSolido(g.tres_d.solido).map((f) => ({c: f.c,
                w: f.p.map(([x, y, z]) => mundo3d(g, transformarPunto(cad, {x: ox + x, y: oy + y}), false, z * sz))}))};
        }
        cacheMundo.set(g.nombre, r);
        return r;
    };
    const claveVert = (v) => `${Math.round(v.x * 20)},${Math.round(v.y * 20)},${Math.round(v.z * 20)}`;
    const recortarSegCerca = (a, b) => {
        const ia = a[2] >= cerca, ib = b[2] >= cerca;
        if (!ia && !ib) return null;
        if (ia && ib) return [a, b];
        const t = (cerca - a[2]) / (b[2] - a[2]);
        const m = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), cerca];
        return ia ? [a, m] : [m, b];
    };
    const carasDe = (g) => {
        if (cacheCaras.has(g.nombre)) return cacheCaras.get(g.nombre);
        const {signo, caras: enMundo} = carasMundo(g);
        const caras = [], aristas = [];
        const cont = contornoDe(g);
        const sinN = sinNiebla(g);
        const aristasMapa = cont ? new Map() : null;
        let sx = 0, sy = 0, szz = 0, nv = 0, profMax = -Infinity;
        for (const {w, c} of enMundo) {
            const f = {c};
            const m = {x: 0, y: 0, z: 0};
            for (const v of w) { m.x += v.x / w.length; m.y += v.y / w.length; m.z += v.z / w.length; sx += v.x; sy += v.y; szz += v.z; nv++; }
            const P = proyectarPunto(cam, m.x, m.y, m.z);
            for (const v of w) { const Q = proyectarPunto(cam, v.x, v.y, v.z); if (Q) profMax = Math.max(profMax, Q.prof); }
            const nn = normalNewell(w.map((v) => [v.x, v.y, v.z])), L = Math.hypot(nn[0], nn[1], nn[2]) || 1;
            const n = nn.map((v) => v * signo / L);
            const deFrente = n[0] * (m.x - cam.C.x) + n[1] * (m.y - cam.C.y) + n[2] * (m.z - cam.C.z) < 0;
            // Fase 1B: registrar aristas para silueta y pliegues de contorno cel
            if (aristasMapa) {
                for (let i = 0; i < w.length; i++) {
                    const va = w[i], vb = w[(i + 1) % w.length];
                    const ka = claveVert(va), kb = claveVert(vb);
                    const k = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
                    let e = aristasMapa.get(k);
                    if (!e) { e = {va, vb, caras: []}; aristasMapa.set(k, e); }
                    e.caras.push({n, deFrente});
                }
            }
            if (!deFrente) continue;
            // fase 4: la cara se recorta contra el plano cercano (una cara grande del piso que pasa
            // por detras de la camara se dibuja hasta ahi, en vez de desaparecer entera)
            const cs = recortarCerca(w.map(aCamara));
            if (cs.length < 3) continue;
            const prof = P && P.prof >= cerca ? P.prof : cs.reduce((s, c) => s + c[2], 0) / cs.length;
            if (prof > lejos) continue;
            const pts = cs.map(deCamara);
            // Fase 1A: frustum culling cuando se conoce el rectangulo visible de la camara
            if (viewport) {
                let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
                for (const q of pts) { if (q.x < x0) x0 = q.x; if (q.x > x1) x1 = q.x; if (q.y < y0) y0 = q.y; if (q.y > y1) y1 = q.y; }
                const mg = 4;
                if (x1 < viewport.x0 - mg || x0 > viewport.x0 + viewport.w + mg || y1 < viewport.y0 - mg || y0 > viewport.y0 + viewport.h + mg) continue;
            }
            const invZs = cs.map((c) => 1 / c[2]);
            // En modo pintor, la niebla se aplica por cara; en Z-buffer se aplica por pixel en Rasterizador
            let colorCara = sombrear(f.c, n, luz);
            if (!zbuffer && niebla && !sinN) colorCara = mezclarConNiebla(colorCara, niebla, prof);
            caras.push({pts, invZs, prof, color: colorCara, n, plano: n[0] * m.x + n[1] * m.y + n[2] * m.z, m, sinNiebla: sinN});
        }
        // Fase 1B: extraer aristas de silueta o pliegue (>= umbral) del contorno cel
        if (aristasMapa && caras.length) {
            const cosU = Math.cos(cont.umbral * RAD);
            for (const {va, vb, caras: inc} of aristasMapa.values()) {
                const frente = inc.filter((x) => x.deFrente);
                if (!frente.length) continue;
                let dibujar = false;
                if (inc.length === 1) dibujar = true;                                              // borde abierto (malla/terreno)
                else if (frente.length < inc.length) dibujar = true;                               // silueta (frente + atras)
                else if (frente.length >= 2) {                                                     // pliegue entre dos caras visibles
                    const a = frente[0].n, b = frente[1].n;
                    if (a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < cosU) dibujar = true;
                }
                if (!dibujar) continue;
                const seg = recortarSegCerca(aCamara(va), aCamara(vb));
                if (!seg) continue;
                const prof = (seg[0][2] + seg[1][2]) * 0.5;
                if (prof > lejos) continue;
                const p0 = deCamara(seg[0]), p1 = deCamara(seg[1]);
                if (viewport) {
                    const mg = 6;
                    if (Math.max(p0.x, p1.x) < viewport.x0 - mg || Math.min(p0.x, p1.x) > viewport.x0 + viewport.w + mg
                        || Math.max(p0.y, p1.y) < viewport.y0 - mg || Math.min(p0.y, p1.y) > viewport.y0 + viewport.h + mg) continue;
                }
                const col = (!zbuffer && niebla && !sinN) ? mezclarConNiebla(cont.color, niebla, prof) : cont.color;
                aristas.push({p0, p1, invZ0: 1 / seg[0][2], invZ1: 1 / seg[1][2], prof, color: col, grosor: cont.grosor, sinNiebla: sinN});
            }
        }
        const C = nv ? proyectarPunto(cam, sx / nv, sy / nv, szz / nv) : null;
        // el suelo y el terreno se ordenan por su borde mas lejano (asi quedan detras de lo que esta encima)
        const prof = ["suelo", "terreno"].includes(g.tres_d.solido.tipo) ? profMax : (C ? C.prof : -Infinity);
        const r = {caras, aristas, prof, profMax};
        cacheCaras.set(g.nombre, r);
        return r;
    };

    // ---- fase 4: sombras sobre el piso (objeto con tres_d.sombra) ----
    // Un punto del mundo se lleva al plano y = piso siguiendo la luz y se proyecta con la camara.
    // piso: el de la sombra, el de la escena (tres_d.piso) o la altura del ancla (los pies) del objeto.
    const haciaDonde = [-luz.haciaLuz[0], -luz.haciaLuz[1], -luz.haciaLuz[2]];
    const alSueloMundo = (v, piso) => {
        if (haciaDonde[1] < 0.02) return null;                       // luz horizontal o desde abajo: sin sombra
        const t = Math.max(0, (piso - v.y) / haciaDonde[1]);
        return {x: v.x + haciaDonde[0] * t, y: piso, z: v.z + haciaDonde[2] * t};
    };
    const alSuelo = (v, piso) => {
        const w = alSueloMundo(v, piso);
        return w ? proyectarPlano(w) : null;
    };
    const vecACamara = (v) => {
        const R = cam.R;
        return [R[0][0] * v.x + R[0][1] * v.y + R[0][2] * v.z, R[1][0] * v.x + R[1][1] * v.y + R[1][2] * v.z, R[2][0] * v.x + R[2][1] * v.y + R[2][2] * v.z];
    };
    const planoPiso = (piso) => {
        const nCam = vecACamara({x: 0, y: -1, z: 0});
        const pCam = aCamara({x: cam.C.x, y: piso, z: cam.C.z});
        return {nCam, d: nCam[0] * pCam[0] + nCam[1] * pCam[1] + nCam[2] * pCam[2]};
    };
    const planoGrupo = (g) => {
        if (porPuntos(g)) {
            const e = estadoGiro(g);
            const nCam = vecACamara(e.n);
            const pCam = aCamara(e.P3);
            return {nCam, d: nCam[0] * pCam[0] + nCam[1] * pCam[1] + nCam[2] * pCam[2]};
        }
        const a = afin(g);
        return {nCam: [0, 0, 1], d: a.prof};
    };
    const pisoDe = (raiz) => {
        const s = raiz.tres_d && raiz.tres_d.sombra;
        if (s && Number.isFinite(parseFloat(s.piso))) return parseFloat(s.piso);
        if (Number.isFinite(parseFloat(conf.piso))) return parseFloat(conf.piso);
        return ancla(raiz).y;
    };
    // objetos que hacen de piso: el solido "suelo" o un objeto con tres_d.piso (franjas de carton)
    const esPiso = (g) => !!(g && g.tres_d && (g.tres_d.piso === true || (g.tres_d.solido && g.tres_d.solido.tipo === "suelo")));
    // un objeto con piso: true (un libro sobre la mesa, una tarima) se ordena por su punto mas lejano,
    // como el suelo: asi queda detras de lo que tiene encima
    let hijosDe = null;
    const cacheProfPiso = new Map();
    const profPiso = (g) => {
        if (cacheProfPiso.has(g.nombre)) return cacheProfPiso.get(g.nombre);
        if (!hijosDe) {
            hijosDe = new Map();
            for (const x of grupos) { const p = x.nodo_padre || "root"; if (!hijosDe.has(p)) hijosDe.set(p, []); hijosDe.get(p).push(x); }
        }
        let prof = -Infinity;
        const pila = [g], vistos = new Set();
        while (pila.length) {
            const x = pila.pop();
            if (vistos.has(x.nombre)) continue;
            vistos.add(x.nombre);
            prof = Math.max(prof, esSolido(x) ? carasDe(x).profMax : porPuntos(x) ? estadoGiro(x).prof : afin(x).prof);
            pila.push(...(hijosDe.get(x.nombre) || []));
        }
        cacheProfPiso.set(g.nombre, prof);
        return prof;
    };

    return {
        activa: true,
        zbuffer,
        niebla,
        cerca,
        lejos,
        viewport,
        camara: cam,
        nodo,
        zTotal,
        afin,
        luz,
        usaMat4,
        mat4De,
        sinNiebla,
        contornoDe,
        nieblaCarton(g) {
            if (!niebla || enPantalla(g) || sinNiebla(g)) return null;
            const prof = porPuntos(g) ? estadoGiro(g).prof : afin(g).prof;
            const f = factorNiebla(niebla, prof);
            return f > 0.005 ? {r: niebla.r, g: niebla.g, b: niebla.b, f} : null;
        },
        mezclarNiebla: (colorCss, prof, sinN = false) => (!niebla || sinN ? colorCss : mezclarConNiebla(colorCss, niebla, prof)),
        // fase 3: solidos
        esSolido,
        carasDe,
        // fase 4 + Fase 1A: sombras sobre el piso (recortadas contra `cerca`)
        esPiso,
        pisoDe,
        planoPiso,
        planoGrupo,
        aCamara: (g, p) => {
            const e = porPuntos(g) ? estadoGiro(g) : null;
            return aCamara(mundo3d(g, p, e ? e.espejo : false));
        },
        deCamara,
        aSuelo: (g, p, piso) => alSuelo(mundo3d(g, p, false), piso),
        aSueloCamara: (g, p, piso) => {
            const w = alSueloMundo(mundo3d(g, p, false), piso);
            return w ? aCamara(w) : null;
        },
        // todas las caras de un solido (tambien las de atras) llevadas al piso y recortadas contra cerca
        carasEnSuelo: (g, piso) => carasMundo(g).caras.map(({w}) => {
            const sw = w.map((v) => alSueloMundo(v, piso));
            if (!sw.every(Boolean)) return null;
            const cs = recortarCerca(sw.map(aCamara));
            return cs.length >= 3 ? cs.map(deCamara) : null;
        }).filter(Boolean),
        // fase 2: true si el grupo (o un ancestro) gira en X o Y: se dibuja punto por punto
        porPuntos,
        estadoGiro,
        // profundidad para ordenar (lejos = mayor)
        profundidad: (g) => (g.tres_d && g.tres_d.piso === true ? profPiso(g)
            : esSolido(g) ? carasDe(g).prof : porPuntos(g) ? estadoGiro(g).prof : afin(g).prof),
        // un carton sin giro siempre se ve de frente: su cara "atras" no se dibuja
        oculto: (g) => (esSolido(g) ? !carasDe(g).caras.length : porPuntos(g) ? estadoGiro(g).oculto : afin(g).oculto || heredado3d(g, "cara") === "atras"),
        // luz sobre un carton (tres_d.luz.cartones: true): 0..1, como la de una cara de solido con la
        // normal del plano del carton (girada con sus giros 3D) del lado que se ve; null si no se usa
        luzCarton(g) {
            if (!(conf.luz && conf.luz.cartones === true) || enPantalla(g)) return null;
            let n;
            if (usaMat4(g)) {
                const e = estadoGiro(g);
                n = e.deFrente ? e.n : {x: -e.n.x, y: -e.n.y, z: -e.n.z};
            } else {
                n = {x: 0, y: 0, z: -1};
                for (const {M} of giros(g)) n = aplicarM(M, n);
                if (porPuntos(g) && !estadoGiro(g).deFrente) n = {x: -n.x, y: -n.y, z: -n.z};
            }
            const k = luz.ambiente + luz.intensidad * Math.max(0, n.x * luz.haciaLuz[0] + n.y * luz.haciaLuz[1] + n.z * luz.haciaLuz[2]);
            return Math.max(0, Math.min(1, k));
        },
        // caja proyectada de un solido (null si no se ve ninguna cara)
        cajaSolido(g) {
            const pts = carasDe(g).caras.flatMap((c) => c.pts);
            if (!pts.length) return null;
            const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
            return {x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys)};
        },
        // cuanto se agranda el grupo en su ancla (grosor de lineas, radios)
        escala: (g) => (porPuntos(g) ? estadoGiro(g).escala : afin(g).s || 1),
        // punto del dibujo 2D de un grupo -> plano proyectado
        transformarPunto(g, p) {
            if (porPuntos(g)) {
                const e = estadoGiro(g);
                return e.oculto ? null : proyectarPlano(mundo3d(g, p, e.espejo));
            }
            const a = afin(g);
            if (a.oculto) return null;
            if (a.pantalla) return {x: a.B.x + a.s * p.x, y: a.B.y + a.s * p.y};
            const dx = p.x - a.A.x, dy = p.y - a.A.y;
            return {x: a.B.x + a.s * (dx * cr - dy * sr), y: a.B.y + a.s * (dx * sr + dy * cr)};
        },
        enPantalla,
        // aplica la afin del grupo al canvas (el llamador hace save/restore). ox/oy: el paneo
        // que el dibujo suma a cada coordenada. false si el grupo no se dibuja.
        aplicarEnCanvas(ctx, g, ox = 0, oy = 0) {
            const a = afin(g);
            if (a.oculto) return false;
            if (a.pantalla) {          // (sin el giro de la camara: la pantalla no se inclina)
                ctx.translate(a.B.x + ox, a.B.y + oy);
                ctx.scale(a.s, a.s);
                ctx.translate(-ox, -oy);
                return true;
            }
            ctx.translate(a.B.x + ox, a.B.y + oy);
            if (rot) ctx.rotate(rot);
            ctx.scale(a.s, a.s);
            ctx.translate(-(a.A.x + ox), -(a.A.y + oy));
            return true;
        },
        proyectar: (x, y, z) => proyectarPunto(cam, x, y, z),
    };
}
