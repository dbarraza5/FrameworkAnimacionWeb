// Piezas comunes para historias en PAPEL RECORTADO (de Dahmer en adelante): utilidades de geometria, acciones con claves,
// el esqueleto de una persona de perfil (mira a la derecha, pies en y = 0, cadera en y -106), acciones basicas, sombra de
// papel, digitos de 7 segmentos y letras de palo. Cada historia importa esto y define su paleta, su ropa y sus fondos.
//   import {persona, conAcciones, ACCIONES_BASE, NEUTRO, ...} from "../comun/papel.mjs";
export const r2 = (v) => typeof v === "number" ? Math.round(v * 100) / 100 : v;
export const S = Math.sin, C = Math.cos, PI = Math.PI;
export const max0 = (v) => Math.max(0, v);
export const lim = (v) => Math.max(0, Math.min(1, v));
export const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
export const radial = (centro, radio, colores) => ({tipo: "radial", centro, radio, colores});
export const fase = (tl, dur) => 2 * PI * tl / dur;
export const T0 = "rgba(0,0,0,0)";      // sin borde (el borde por defecto engruesa las partes finas)
export const pts2 = (l) => l.map(([x, y]) => [r2(x), r2(y)]);
export const trazo = (n, pts, g = 1.2, color) => {
    const ida = [], vuelta = [];
    for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * g / 2, ny = dx / l * g / 2;
        ida.push([pts[i][0] + nx, pts[i][1] + ny]); vuelta.push([pts[i][0] - nx, pts[i][1] - ny]);
    }
    return {nombre: n, color, borde: T0, poligono: pts2([...ida, ...vuelta.reverse()])};
};
export const rect = (n, x0, y0, x1, y1, color, extra = {}) => ({nombre: n, color, borde: T0, poligono: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ...extra});
// circulo hecho poligono (para aros con trazo)
export const aro = (n, cx, cy, rx, ry, g, color, lados = 32) => trazo(n, Array.from({length: lados + 1}, (_, i) => [cx + rx * C(i * 2 * PI / lados), cy + ry * S(i * 2 * PI / lados)]), g, color);

// ------------------------------------------------------------------ acciones (claves cada 50 ms, sin las que repiten valor)
const PASO = 50;
const ev = (nombre, padre, ti, tf) => ({nombre, nodo_padre: padre, visible: true, bucle: false, tiempo_bucle: 0,
    tiempo_inicio: ti, tiempo_final: tf, x: 0, y: 0, reposicionar: true, tiempo_relativo: 0, objetos: [], macros: [], script: null});
export function armarAcciones(acciones, neutro) {
    let t = 0;
    const K = {}, ventanas = [];
    for (const a of acciones) {
        const t0 = t, ts = [];
        for (let tl = 0; tl < a.dur; tl += PASO) ts.push(tl);
        ts.push(a.dur);
        const L = {};
        for (const tl of ts) {
            const p = a.pose(tl, a.dur), todo = {};
            for (const [parte, props] of Object.entries(neutro)) todo[parte] = {...props, ...(p[parte] || {})};
            for (const [parte, props] of Object.entries(todo)) for (const [prop, v] of Object.entries(props)) ((L[parte] ||= {})[prop] ||= []).push([t0 + tl, r2(v), "lineal"]);
        }
        for (const [parte, props] of Object.entries(L)) for (const [prop, l] of Object.entries(props))
            ((K[parte] ||= {})[prop] ||= []).push(...l.filter((k, i) => i === 0 || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]));
        ventanas.push({nombre: a.nombre, t0, t1: t0 + a.dur});
        t = t0 + a.dur + 200;
    }
    return {K, eventos: [ev("EventoGeneral", "Nodo_Default", 0, t), ...ventanas.map((v) => ev(v.nombre, "EventoGeneral", v.t0, v.t1))], total: t};
}
function ponerClaves(partes, K) {
    for (const p of partes) {
        if (K[p.nombre]) p.claves = {...(p.claves || {}), ...K[p.nombre]};
        if (p.partes) ponerClaves(p.partes, K);
    }
}
export function conAcciones(nombre, partes, acciones, neutro, extra = {}) {
    const {K, eventos, total} = armarAcciones(acciones, neutro);
    ponerClaves(partes, K);
    return {tipo: "asset", nombre, duracion: total, eventos, partes, ...extra};
}

// ------------------------------------------------------------------ PERSONA de perfil (papel recortado)
// r: {piel, pielOsc, pelo, peloTipo ("corto" | "rapado" | "afro" | "coleta" | "largo" | "mono" | "melena" | "canoso"),
//     torso, manga, mangaLejos, pantalon, pantalonLejos, zapatos, ojos ("normal" | "hueco" | "ninguno"),
//     falda?, medias?, gorra?, gorroAzafata?, gorroLana?, sombrero?, sombreroCinta?, casco?, cascoNervio?, tirantes?, placa?, cinto?, cuello?, panuelo?, descalzo?, prop?(id) -> partes (una parte con detras: true va detras del antebrazo y la mano)}
export function persona(r) {
    const conFalda = !!r.falda;
    const pierna = (id, lejos) => {
        const tela = conFalda ? (lejos ? r.mediasLejos || r.medias : r.medias) : (lejos ? r.pantalonLejos : r.pantalon);
        return {nombre: `muslo_${id}`, pivote: [0, -106], color: tela, borde: T0, poligono: conFalda ? [[-6, -112], [6, -112], [5, -58], [-5, -58]] : [[-8, -112], [8, -112], [6, -58], [-6, -58]], partes: [
            {nombre: `espinilla_${id}`, pivote: [0, -58], color: tela, borde: T0, poligono: conFalda ? [[-5, -60], [5, -60], [4, -6], [-4, -6]] : [[-6, -60], [6, -60], [5, -6], [-5, -6]],
                partes: [r.descalzo ? {nombre: `zapato_${id}`, color: lejos ? r.pielOsc : r.piel, borde: T0, poligono: [[-5, -8], [5, -8], [14, -2], [14, 0], [-5, 0]]}
                    : {nombre: `zapato_${id}`, color: r.zapatos, borde: T0, poligono: conFalda ? [[-5, -8], [5, -8], [15, -2], [15, 0], [-5, 0], [-3, -2]] : [[-7, -9], [6, -9], [17, -3], [17, 0], [-7, 0]]}]}]};
    };
    const prop = (id) => r.prop ? r.prop(id) : [];
    // el antebrazo y lo que sostiene. Lo que lleva detras: true (el mango de un hacha) va DETRAS del antebrazo y de la mano:
    // en ese caso el antebrazo es un grupo (mismo nombre y pivote, se anima igual) y su forma va adentro, despues de eso.
    const antebrazo = (id, lejos) => {
        const pr = prop(id), atras = pr.filter((x) => x.detras).map(({detras, ...x}) => x), delante = pr.filter((x) => !x.detras);
        const forma = {color: lejos ? r.mangaLejos : r.manga, borde: T0, poligono: [[-6, -142], [6, -142], [5, -110], [-5, -110]]};
        const mano = {nombre: `mano_${id}`, en: [0, -105], circulo: {r: 5.5, lados: 10}, color: lejos ? r.pielOsc : r.piel, borde: T0};
        return atras.length ? {nombre: `antebrazo_${id}`, pivote: [0, -141], partes: [...atras, {nombre: `antebrazo_${id}_forma`, ...forma}, mano, ...delante]}
            : {nombre: `antebrazo_${id}`, pivote: [0, -141], ...forma, partes: [mano, ...delante]};
    };
    const brazo = (id, lejos) => ({nombre: `brazo_${id}`, pivote: [0, -176], color: lejos ? r.mangaLejos : r.manga, borde: T0,
        poligono: [[-7, -182], [7, -182], [6, -140], [-6, -140]], partes: [antebrazo(id, lejos)]});
    const pelo = [], peloAtras = [];
    const tapa = [[-10, -212], [-6, -229], [8, -232], [21, -224], [19, -218], [6, -223], [-4, -218], [-9, -204]];
    if (r.peloTipo === "corto" || r.peloTipo === "canoso") pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: [[-10, -212], [-6, -228], [8, -231], [20, -224], [19, -219], [6, -223], [-4, -217], [-9, -200]]});
    if (r.peloTipo === "rapado") pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: [[-9, -210], [-4, -226], [8, -229], [19, -223], [18, -220], [6, -225], [-4, -219], [-8, -202]]});
    if (r.peloTipo === "afro") peloAtras.push({nombre: "pelo_atras", en: [2, -218], elipse: [24, 22], color: r.pelo, borde: T0});
    if (r.peloTipo === "coleta") { pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: tapa});
        peloAtras.push({nombre: "coleta", pivote: [-10, -218], color: r.pelo, borde: T0, poligono: [[-8, -222], [-20, -220], [-26, -196], [-22, -186], [-14, -200], [-8, -214]]}); }
    if (r.peloTipo === "largo") { pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: tapa});
        peloAtras.push({nombre: "pelo_atras", color: r.pelo, borde: T0, poligono: [[-12, -226], [2, -232], [4, -200], [-2, -176], [-16, -176], [-18, -206]]}); }
    // moño (recogido de azafata de los 70) y melena corta con flequillo
    if (r.peloTipo === "mono") { pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: [[-11, -210], [-7, -228], [8, -233], [21, -226], [20, -219], [8, -224], [-2, -221], [-8, -206]]});
        peloAtras.push({nombre: "mono", en: [-14, -222], elipse: [9, 9], color: r.pelo, borde: T0}); }
    if (r.peloTipo === "melena") { pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: [[-10, -212], [-6, -230], [8, -234], [22, -226], [22, -216], [14, -220], [6, -224], [-4, -218], [-8, -200]]});
        peloAtras.push({nombre: "pelo_atras", color: r.pelo, borde: T0, poligono: [[-14, -224], [0, -232], [6, -206], [2, -192], [-14, -190], [-18, -208]]}); }
    const ojos = r.ojos || "normal";
    const cara = ojos === "ninguno" ? [] : ojos === "hueco"
        ? [{nombre: "ojo", en: [15, -213], elipse: [3.4, 3.8], color: "#050505", borde: T0},
            {nombre: "boca", pivote: [18, -198], color: "#140c0c", borde: T0, poligono: [[14, -199], [21, -199.4], [21, -198.2], [14, -197.8]]}]
        : [{nombre: "ojo", en: [15, -213], elipse: [2.2, 2.8], color: "#1a1410", borde: T0},
            {nombre: "ceja", color: r.cejas || r.pelo, borde: T0, poligono: [[11, -219], [19, -219.8], [19, -218.4], [11, -217.6]]},
            {nombre: "mejilla", en: [12, -203], elipse: [4, 2.6], color: "rgba(214,110,96,0.35)", borde: T0},
            {nombre: "boca", pivote: [18, -198], color: r.labios || "#8a3a34", borde: T0, poligono: [[14, -199.4], [21, -199.8], [21, -197.8], [14, -197.6]]}];
    const gorra = r.gorra ? [{nombre: "gorra", color: r.gorra, borde: T0, poligono: [[-12, -222], [-10, -236], [6, -240], [20, -234], [20, -224]]},
        {nombre: "gorra_visera", color: "#0c0e12", borde: T0, poligono: [[12, -225], [30, -222], [30, -219], [12, -221]]},
        {nombre: "gorra_insignia", en: [10, -232], circulo: {r: 2.6, lados: 8}, color: r.placa || "#c8b06a", borde: T0}] : [];
    // gorrito de azafata (casquete ladeado con insignia)
    const gorroAz = r.gorroAzafata ? [{nombre: "gorro_azafata", color: r.gorroAzafata, borde: T0, poligono: [[-8, -230], [-4, -240], [12, -242], [22, -234], [18, -228], [2, -228]]},
        {nombre: "gorro_insignia", en: [14, -236], circulo: {r: 2.4, lados: 8}, color: r.insignia || "#d8c070", borde: T0}] : [];
    // sombrero de ala (granjero, anos 40): copa y ala
    const sombrero = r.sombrero ? [{nombre: "sombrero_copa", color: r.sombrero, borde: T0, poligono: [[-10, -224], [-8, -242], [6, -246], [20, -241], [21, -224]]},
        rect("sombrero_cinta", -10, -230, 21, -225, r.sombreroCinta || "#3a2a1e"), {nombre: "sombrero_ala", color: r.sombrero, borde: T0, poligono: [[-22, -224], [32, -224], [30, -219], [-20, -219]]}] : [];
    const gorroLana = r.gorroLana ? [{nombre: "gorro_lana", color: r.gorroLana, borde: T0, poligono: [[-13, -214], [-12, -232], [2, -242], [18, -236], [22, -222], [20, -214]]},
        rect("gorro_lana_borde", -13, -218, 21, -212, r.gorroLanaBorde || r.gorroLana)] : [];
    // casco de obra: cupula con nervio y ala corta
    const casco = r.casco ? [{nombre: "casco", color: r.casco, borde: T0, poligono: [[-13, -216], [-11, -232], [0, -242], [12, -242], [21, -232], [23, -216]]},
        rect("casco_nervio", 2, -243, 8, -216, r.cascoNervio || r.casco), {nombre: "casco_ala", color: r.cascoNervio || r.casco, borde: T0, poligono: [[-16, -218], [30, -218], [30, -214], [-16, -214]]}] : [];
    const cabeza = {nombre: "cabeza", pivote: [2, -190], partes: [
        {nombre: "cuello", color: r.pielOsc, borde: T0, poligono: [[-4, -194], [6, -194], [6, -184], [-4, -184]]},
        ...peloAtras,
        {nombre: "craneo", en: [6, -210], elipse: [16, 19], color: r.piel, borde: T0},
        // barba (r.barba = color; r.barbaLarga: hasta el pecho): debajo de los ojos y la boca
        ...(r.barba ? [{nombre: "barba", color: r.barba, borde: T0, poligono: r.barbaLarga ? [[-6, -206], [21, -207], [23, -196], [18, -178], [8, -170], [0, -178], [-6, -192]]
            : [[-6, -206], [21, -207], [23, -197], [16, -188], [6, -187], [-3, -193]]}] : []),
        {nombre: "nariz", color: r.piel, borde: T0, poligono: [[20, -216], [26, -205], [20, -203]]},
        ...cara, ...(r.gorra || r.gorroLana || r.sombrero || r.casco ? [] : pelo), ...gorra, ...gorroAz, ...gorroLana, ...sombrero, ...casco]};
    const torso = {nombre: "torso", color: r.torso, borde: T0, poligono: [[-13, -186], [10, -186], [14, -176], [13, -112], [-13, -112], [-15, -150]],
        partes: [
            ...(r.cuello ? [{nombre: "torso_cuello", color: r.cuello, borde: T0, poligono: [[-4, -186], [8, -186], [5, -176], [0, -174]]}] : []),
            ...(r.panuelo ? [{nombre: "panuelo", color: r.panuelo, borde: T0, poligono: [[0, -186], [10, -186], [12, -178], [4, -168], [2, -178]]}] : []),
            ...(r.botones ? [0, 1, 2].map((k) => ({nombre: `boton${k}`, en: [9, -170 + k * 16], circulo: {r: 1.8, lados: 8}, color: r.botones, borde: T0})) : []),
            ...(r.placa ? [{nombre: "placa", color: r.placa, borde: T0, poligono: [[4, -168], [9, -170], [10, -163], [7, -160], [4, -163]]}] : []),
            ...(r.cinto ? [rect("cinto", -13, -120, 13, -112, r.cinto)] : []),
            // tirantes (overol de granjero): dos bandas del hombro a la cintura
            ...(r.tirantes ? [rect("tirante1", -9, -186, -5, -112, r.tirantes), rect("tirante2", 4, -186, 8, -112, r.tirantes)] : [])]};
    // falda (hasta la rodilla): cubre los muslos; se mece apenas al caminar (pivote en la cintura)
    const falda = conFalda ? [{nombre: "falda", pivote: [0, -114], color: r.falda, borde: T0, poligono: [[-14, -116], [13, -116], [17, -60], [-16, -60]]}] : [];
    return [{nombre: "cuerpo", pivote: [0, -106], partes: [brazo("tras", true), pierna("tras", true), torso, pierna("del", false), ...falda,
        // el brazo delantero va DESPUES de la cabeza: al levantarlo pasa por delante de la cara
        cabeza, brazo("del", false)]}];
}
export const NEUTRO = Object.fromEntries([["cuerpo", {y: 0, rotacion: 0}], ["cabeza", {rotacion: 0}], ["falda", {rotacion: 0}],
    ...["del", "tras"].flatMap((id) => [[`muslo_${id}`, {rotacion: 0}], [`espinilla_${id}`, {rotacion: 0}], [`brazo_${id}`, {rotacion: 0}], [`antebrazo_${id}`, {rotacion: -6}]])]);
export const piernas = (p, a = 22, b = 28) => ({muslo_del: {rotacion: -a * S(p)}, espinilla_del: {rotacion: b * max0(S(p))}, muslo_tras: {rotacion: a * S(p)}, espinilla_tras: {rotacion: b * max0(-S(p))}});
// acciones que sirven a cualquier persona (cada historia agrega las suyas)
export const ACCIONES_BASE = [
    {nombre: "Quieto", dur: 2000, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {y: -0.6 * S(p)}, cabeza: {rotacion: 1.2 * S(p)}, brazo_del: {rotacion: 2 * S(p)}, brazo_tras: {rotacion: -2 * S(p)}}; }},
    {nombre: "Caminar", dur: 1000, pose: (tl, d) => { const p = fase(tl, d);
        return {...piernas(p), brazo_del: {rotacion: 16 * S(p)}, brazo_tras: {rotacion: -16 * S(p)}, cuerpo: {y: -2 * Math.abs(C(p))}, falda: {rotacion: 2 * S(p)}}; }},
    {nombre: "Señalar", dur: 1000, pose: (tl) => { const a = lim(tl / 250); return {brazo_del: {rotacion: -88 * a}, antebrazo_del: {rotacion: -4}, cabeza: {rotacion: -4 * a}}; }},
    {nombre: "Explicar", dur: 2000, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -45 - 10 * S(p)}, antebrazo_del: {rotacion: -55 - 8 * S(p)}, cabeza: {rotacion: 3 * S(p)}, cuerpo: {y: -0.5 * S(p)}}; }},
    {nombre: "Espanto", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -62}, antebrazo_del: {rotacion: -146}, cabeza: {rotacion: -6 + 2 * S(p)}, cuerpo: {y: -0.6 * S(p)}}; }},
    {nombre: "Saludar", dur: 1000, pose: (tl, d) => { const p = fase(tl, d); return {brazo_del: {rotacion: -150}, antebrazo_del: {rotacion: -20 + 25 * S(2 * p)}, cabeza: {rotacion: -3}}; }},
    {nombre: "Mirar arriba", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {cabeza: {rotacion: -22 + 2 * S(p)}, cuerpo: {y: -0.5 * S(p)}}; }},
    // arrodillarse (una vez): baja sobre la rodilla de atras, el torso un poco hacia adelante
    {nombre: "Arrodillarse", dur: 1200, pose: (tl) => { const a = lim(tl / 700), e = 1 - (1 - a) ** 2;
        return {cuerpo: {y: 44 * e, rotacion: 10 * e}, muslo_tras: {rotacion: 20 * e}, espinilla_tras: {rotacion: 90 * e}, muslo_del: {rotacion: -80 * e}, espinilla_del: {rotacion: 85 * e},
            brazo_del: {rotacion: -40 * e}, antebrazo_del: {rotacion: -30 * e}, cabeza: {rotacion: 14 * e}}; }},
];

// ------------------------------------------------------------------ sombra de papel (silueta translucida, va detras corrida)
export function sombra(asset, color = "rgba(20,22,30,0.35)") {
    const a = JSON.parse(JSON.stringify(asset));
    a.nombre = `${asset.nombre} (sombra)`;
    const rec = (ps) => ps.forEach((p) => { if (p.color && p.color !== T0) p.color = color; if (p.borde && p.borde !== T0) p.borde = color; delete p.degradado; delete p.mezcla; if (p.partes) rec(p.partes); });
    rec(a.partes);
    return a;
}

// ------------------------------------------------------------------ digitos de 7 segmentos y letras de palo
const SEG = {0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg"};
export function digitos(n, texto, x, y, alto, color) {
    const w = alto * 0.5, g = alto * 0.12, partes = [];
    [...texto].forEach((ch, i) => {
        const ox = x + i * (w + g * 2.2) - (ch === "1" ? w * 0.45 : 0);
        const s = {a: [[ox, y - alto], [ox + w, y - alto]], b: [[ox + w, y - alto], [ox + w, y - alto / 2]], c: [[ox + w, y - alto / 2], [ox + w, y]],
            d: [[ox, y], [ox + w, y]], e: [[ox, y - alto / 2], [ox, y]], f: [[ox, y - alto], [ox, y - alto / 2]], g: [[ox, y - alto / 2], [ox + w, y - alto / 2]]};
        for (const k of SEG[ch] || "") partes.push(trazo(`${n}_${i}${k}`, s[k], g, color));
    });
    return {nombre: n, partes};
}
const LETRAS = {P: [[[0, 0], [0, -1], [0.6, -1], [0.7, -0.9], [0.7, -0.6], [0.6, -0.5], [0, -0.5]]], O: [[[0.1, 0], [0, -0.1], [0, -0.9], [0.1, -1], [0.6, -1], [0.7, -0.9], [0.7, -0.1], [0.6, 0], [0.1, 0]]],
    L: [[[0, -1], [0, 0], [0.62, 0]]], I: [[[0.12, -1], [0.12, 0]]], C: [[[0.7, -0.9], [0.6, -1], [0.1, -1], [0, -0.9], [0, -0.1], [0.1, 0], [0.6, 0], [0.7, -0.1]]],
    E: [[[0.7, -1], [0, -1], [0, 0], [0.7, 0]], [[0, -0.5], [0.55, -0.5]]], J: [[[0.7, -1], [0.7, -0.15], [0.55, 0], [0.15, 0], [0, -0.15]]],
    A: [[[0, 0], [0.35, -1], [0.7, 0]], [[0.15, -0.4], [0.55, -0.4]]], T: [[[0, -1], [0.7, -1]], [[0.35, -1], [0.35, 0]]],
    H: [[[0, -1], [0, 0]], [[0.7, -1], [0.7, 0]], [[0, -0.5], [0.7, -0.5]]], N: [[[0, 0], [0, -1], [0.7, 0], [0.7, -1]]], X: [[[0, -1], [0.7, 0]], [[0.7, -1], [0, 0]]],
    M: [[[0, 0], [0, -1], [0.4, -0.45], [0.8, -1], [0.8, 0]]]};
export function letras(n, texto, x, y, alto, color, grueso = alto * 0.16) {
    const partes = []; let ox = x;
    [...texto].forEach((ch, i) => { (LETRAS[ch] || []).forEach((l, j) => partes.push(trazo(`${n}_${i}${j}`, l.map(([u, v]) => [ox + u * alto, y + v * alto]), grueso, color)));
        ox += ({I: 0.42, L: 0.82, M: 1.05, " ": 0.5}[ch] || 0.95) * alto; });
    return {nombre: n, partes};
}

// ================================================================== piezas para ESCENAS (vertical 9:16; suelo en y = 1000)
export const SUELO = 1000, LUGAR = 4000;
export const VERT = {tamano: [720, 1280], centro: [360, 640]};
export const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
export const fondoEn = (nombre, x, y = SUELO) => ({instancia: nombre, nombre: `fondo_${x}`, en: [x, y], plano: -10});
// persona + su sombra de papel (detras, corrida); las claves x y opacidad se copian a la sombra
export function fig(persona, nombre, x, acciones, extra = {}, {desplaza = [8, 5], y = SUELO, escala = 1.35} = {}) {
    const k = extra.claves || {};
    const ks = {...(k.x ? {x: k.x.map(([t, v, i]) => [t, v + desplaza[0], i])} : {}), ...(k.y ? {y: k.y.map(([t, v, i]) => [t, v + desplaza[1], i])} : {}), ...(k.opacidad ? {opacidad: k.opacidad} : {})};
    return [
        {instancia: `${persona} (sombra)`, nombre: `${nombre}_sombra`, en: [x + desplaza[0], y + desplaza[1]], escala: extra.escala || escala, acciones,
            plano: (extra.plano || 0) - 1, ...(extra.espejo ? {espejo: true} : {}), ...(Object.keys(ks).length ? {claves: ks} : {})},
        {instancia: persona, nombre, en: [x, y], escala, acciones, ...extra}];
}
// camara por PLANOS: cada plano va de "de" a "a" ([x, y, zoom]) entre su t y el del siguiente; entre planos, corte seco
export function camaraPlanos(planos, fin, extra = {}) {
    const K = {x: [], y: [], zoom: []};
    planos.forEach((p, i) => {
        const t1 = i + 1 < planos.length ? planos[i + 1].t - 1 : fin, a = p.a || p.de;
        ["x", "y", "zoom"].forEach((c, j) => { K[c].push([p.t, p.de[j], "suave"]); K[c].push([t1, a[j], i + 1 < planos.length ? "mantener" : "suave"]); });
    });
    return {...VERT, claves: K, ...extra};
}
export const narrador = (texto, desde, hasta, velocidad = 26) => ({texto, desde, hasta, estilo: "narrador", posicion: "abajo", velocidad});
export const titulo = (texto, desde, hasta, extra = {}) => ({texto, desde, hasta, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 40, color: "#f4f2ec",
    fuente: "serif", velocidad: 0, entrada: 500, ...extra});
export const vineta = (x0, y0 = 760, fuerza = 0.6) => ({nombre: `vineta_${x0}`, en: [x0, y0], plano: 8, rect: [-900, -1100, 900, 1100], borde: T0,
    degradado: {tipo: "radial", centro: [0, 0], radio: 900, colores: [[0, "rgba(0,0,0,0)"], [0.55, "rgba(0,0,0,0.06)"], [1, `rgba(0,0,0,${fuerza})`]]}});
export const plano = (nombre, x0, color, claves) => ({nombre, en: [x0, 760], plano: 9, rect: [-900, -1100, 900, 1100], color, borde: T0, claves: {opacidad: claves}});
// contador que cambia de valor (un texto por paso): de v0 a v1 entre desde y hasta; fmt(v) -> texto
export function contador(v0, v1, desde, hasta, base, {paso = 120, fmt = (v) => `${Math.round(v).toLocaleString("es-CL")} m`, curva = (u) => u} = {}) {
    const r = [], n = Math.max(1, Math.round((hasta - desde) / paso));
    for (let i = 0; i < n; i++) {
        const u = curva(i / (n - 1 || 1)), t0 = Math.round(desde + i * (hasta - desde) / n), t1 = Math.round(desde + (i + 1) * (hasta - desde) / n) - 1;
        r.push({...base, texto: fmt(v0 + (v1 - v0) * u), desde: t0, hasta: i === n - 1 ? hasta : t1, velocidad: 0, entrada: 0, salida: 0});   // de golpe: cada valor dura muy poco
    }
    return r;
}

// ------------------------------------------------------------------ ALCANZAR: los angulos del brazo de una persona (persona())
// para que la mano llegue a [x, y] (coordenadas del asset, sin la rotacion del cuerpo). Devuelve {brazo, antebrazo} en grados
// (antebrazo relativo al brazo). codo: 1 o -1 elige hacia donde dobla. Si el punto queda lejos, estira el brazo hacia el.
export function alcanzar([x, y], codo = 1) {
    const H = [0, -176], A = 35, B = 36;                 // hombro, largo del brazo (hasta el codo) y del antebrazo (hasta la mano)
    const dx = x - H[0], dy = y - H[1], d = Math.min(A + B - 0.01, Math.max(Math.abs(A - B) + 0.01, Math.hypot(dx, dy)));
    // el brazo cuelga hacia +y; rotar t grados (sentido horario en pantalla) lo lleva a (-sin t, cos t)
    const ang = (vx, vy) => Math.atan2(-vx, vy) * 180 / PI;
    const base = ang(dx, dy), interior = Math.acos((A * A + d * d - B * B) / (2 * A * d)) * 180 / PI;
    const brazo = base + codo * interior, codoX = -A * S(brazo * PI / 180), codoY = A * C(brazo * PI / 180);
    const total = ang(dx * d / Math.hypot(dx, dy) - codoX, dy * d / Math.hypot(dx, dy) - codoY);
    const n = (a) => ((a % 360) + 540) % 360 - 180;
    return {brazo: r2(n(brazo)), antebrazo: r2(n(total - brazo))};
}

// ================================================================== CINTA DE VIDEO (VHS): rebobinado y pausa, encima de todo
// visible entre desde y hasta (sin claves repetidas si empieza en 0)
const ventana = (desde, hasta) => desde > 0 ? [[0, 0, "mantener"], [desde, 1, "mantener"], [hasta, 0, "mantener"]] : [[0, 1, "mantener"], [hasta, 0, "mantener"]];
// rayasVHS: un velo azulado y n rayas claras que barren de arriba abajo entre desde y hasta (centro cx, cy; cubre ancho x alto del mundo)
export function rayasVHS(cx, cy, desde, hasta, {ancho = 1400, alto = 2200, n = 4, periodo = 380, velo = "rgba(70,90,150,0.3)"} = {}) {
    const on = ventana(desde, hasta);
    const y0 = cy - alto / 2, y1 = cy + alto / 2;
    return [{nombre: `vhs_velo_${desde}`, en: [cx, cy], plano: 9, rect: [-ancho / 2, -alto / 2, ancho / 2, alto / 2], color: velo, borde: T0, claves: {opacidad: on}},
        ...Array.from({length: n}, (_, k) => {
            const h = 10 + (k % 3) * 18, y = k || desde > 0 ? [[0, y0 - 100, "mantener"]] : [];
            for (let t = desde + k * periodo / n; t < hasta; t += periodo) y.push([Math.round(t), y0], [Math.round(t + periodo) - 1, y1, "mantener"]);
            return {nombre: `vhs_raya${k}_${desde}`, en: [cx, y0], plano: 9, rect: [-ancho / 2, -h / 2, ancho / 2, h / 2], color: "rgba(255,255,255,0.5)", borde: T0, claves: {y, opacidad: on}};
        })];
}
// iconoVHS: "pausa" (dos barras) o "rebobinar" (dos triangulos hacia la izquierda), centrado en x, y con alto a, visible entre desde y hasta
export function iconoVHS(tipo, x, y, a, desde, hasta, color = "#f4f4f0") {
    const h = a / 2, partes = tipo === "pausa"
        ? [rect("vhs_barra1", -h * 0.8, -h, -h * 0.25, h, color), rect("vhs_barra2", h * 0.25, -h, h * 0.8, h, color)]
        : [0, 1].map((k) => { const d = k ? -h : 0; return {nombre: `vhs_tri${k}`, color, borde: T0, poligono: [[d + h, -h], [d + h, h], [d, 0]].map(([px, py]) => [r2(px), r2(py)])}; });
    return {nombre: `vhs_${tipo}_${desde}`, en: [x, y], plano: 9, partes, claves: {opacidad: ventana(desde, hasta)}};
}

// temblor de camara (un golpe, una explosion): agrega claves de x, y alrededor del recorrido de la camara entre t y t + dur,
// con fuerza px del mundo que se apaga. Modifica y devuelve la camara (la de camaraPlanos).
export function temblor(camara, t, dur = 500, fuerza = 14, paso = 40) {
    const valor = (ks, tt) => { const i = ks.findIndex((k) => k[0] > tt); if (i <= 0) return (i === 0 ? ks[0] : ks[ks.length - 1])[1];
        const [a, b] = [ks[i - 1], ks[i]]; return a[2] === "mantener" ? a[1] : a[1] + (b[1] - a[1]) * (tt - a[0]) / (b[0] - a[0]); };
    for (const [c, f] of [["x", 1], ["y", 0.7]]) {
        const ks = camara.claves[c], nuevas = [];
        for (let tt = t; tt <= t + dur; tt += paso) { const u = (tt - t) / dur, d = tt === t || tt + paso > t + dur ? 0 : fuerza * f * (1 - u) * (((tt - t) / paso) % 2 ? 1 : -1) * (c === "y" ? 0.8 : 1);
            nuevas.push([tt, r2(valor(ks, tt) + d), "lineal"]); }
        camara.claves[c] = [...ks.filter((k) => k[0] < t || k[0] > t + dur), ...nuevas].sort((a, b) => a[0] - b[0]);
    }
    return camara;
}
