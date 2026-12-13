// "Sam, el gato insumergible" (TikTok, leyenda de 1941): documento/planeacion_sam.md y guion_sam.md.
// Fase 2: mundo y personajes en estilo cartoon. Todo mira a la derecha, pies (o linea de flotacion) en y = 0.
//   node herramientas/ejemplos/sam/generar.mjs   -> asset_NN.json + galeria_*.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const r2 = (v) => typeof v === "number" ? Math.round(v * 100) / 100 : v;
const S = Math.sin, C = Math.cos, PI = Math.PI;
const max0 = (v) => Math.max(0, v);
const lim = (v) => Math.max(0, Math.min(1, v));
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
const radial = (centro, radio, colores) => ({tipo: "radial", centro, radio, colores});
const mover = (pts, dx, dy) => pts.map(([x, y]) => [r2(x + dx), r2(y + dy)]);
const fase = (tl, dur) => 2 * PI * tl / dur;
const T0 = "rgba(0,0,0,0)";

// ------------------------------------------------------------------ acciones (ventanas de la linea de tiempo del asset)
const PASO = 50;
const ev = (nombre, padre, ti, tf) => ({nombre, nodo_padre: padre, visible: true, bucle: false, tiempo_bucle: 0,
    tiempo_inicio: ti, tiempo_final: tf, x: 0, y: 0, reposicionar: true, tiempo_relativo: 0, objetos: [], macros: [], script: null});
// acciones: [{nombre, dur, pose(tl, dur) -> {parte: {prop: v}}}]; neutro: todas las pistas animadas en reposo (v puede ser una forma: "")
function armarAcciones(acciones, neutro) {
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
        // sin las claves del medio que repiten el valor de sus vecinas (mismo resultado, muchas menos claves)
        for (const [parte, props] of Object.entries(L)) for (const [prop, l] of Object.entries(props))
            ((K[parte] ||= {})[prop] ||= []).push(...l.filter((k, i) => i === 0 || i === l.length - 1 || k[1] !== l[i - 1][1] || k[1] !== l[i + 1][1]));
        ventanas.push({nombre: a.nombre, t0, t1: t0 + a.dur});
        t = t0 + a.dur + 200;
    }
    const eventos = [ev("EventoGeneral", "Nodo_Default", 0, t), ...ventanas.map((v) => ev(v.nombre, "EventoGeneral", v.t0, v.t1))];
    return {K, eventos, total: t};
}
function ponerClaves(partes, K) {
    for (const p of partes) {
        if (K[p.nombre]) p.claves = {...(p.claves || {}), ...K[p.nombre]};
        if (p.partes) ponerClaves(p.partes, K);
    }
}
function conAcciones(nombre, partes, acciones, neutro, extra = {}) {
    const {K, eventos, total} = armarAcciones(acciones, neutro);
    ponerClaves(partes, K);
    return {tipo: "asset", nombre, duracion: total, eventos, partes, ...extra};
}

// ================================================================== SAM (gato cartoon blanco y negro, mira a la derecha)
const G = {negro: "#1f1f26", lejos: "#15151b", blanco: "#f4f1ea", blancoLejos: "#d6d2ca", rosa: "#e79aa6", ojo: "#d4e04e", pupila: "#101012",
    borde: "#0a0a0e", bigote: "#d9d9d9"};
// bigote: trazo curvo que se afina; desde (x0, y0) con angulo a (grados, + = abajo), largo L y caida (curva)
// Lleva una sombra gris fina debajo (corrida hacia abajo) para que se lea sobre el hocico blanco; sin borde (el borde por defecto lo engordaba).
function bigote(n, x0, y0, a, L, caida = 4, grueso = 0.5, color = "rgba(246,246,246,0.98)") {
    const r = a * PI / 180, dx = C(r), dy = S(r), nx = -dy, ny = dx, k = 7;
    const trazo = (w0, oy) => {
        const ida = [], vuelta = [];
        for (let i = 0; i <= k; i++) {
            const u = i / k, x = x0 + dx * L * u, y = y0 + oy + dy * L * u + caida * u * u, w = w0 * (1 - 0.75 * u);
            ida.push([r2(x + nx * w), r2(y + ny * w)]); vuelta.push([r2(x - nx * w), r2(y - ny * w)]);
        }
        return [...ida, ...vuelta.reverse()];
    };
    return {nombre: n, partes: [
        {nombre: `${n}_sombra`, color: "rgba(70,72,84,0.6)", borde: T0, poligono: trazo(grueso + 0.35, 0.55)},
        {nombre: `${n}_pelo`, color, borde: T0, poligono: trazo(grueso, 0)}]};
}
// cabeza de Sam (la misma en las tres posturas): centro del craneo en [12, -80] + (dx, dy). pref: "s" sentado, "p" de pie
function cabezaGato(pref, dx, dy) {
    const m = (pts) => mover(pts, dx, dy), e = (x, y) => [r2(x + dx), r2(y + dy)];
    // parpado: forma base = medio cerrado (cara de fastidio); "cerrado" y "abierto" para parpadear y mirar
    const parpado = (n, x0, x1, top, base, abajo) => ({nombre: `${pref}_parpado_${n}`, color: G.negro,
        poligono: m([[x0, top], [x1, top], [x1, base], [x0, base + 1]]),
        formas: {cerrado: {poligono: m([[x0, top], [x1, top], [x1, abajo], [x0, abajo]])}, abierto: {poligono: m([[x0, top], [x1, top], [x1, top + 0.6], [x0, top + 0.6]])},
            harto: {poligono: m([[x0, top], [x1, top], [x1, base + 2.4], [x0, base + 3]])}}});
    // tres cuartos mirando a la derecha: lo cercano (oreja grande, ojo grande, bigotes largos) queda a la izquierda;
    // lo lejano (oreja que asoma detras, ojo mas angosto, bigotes cortos) a la derecha, junto a la nariz
    return [
        {nombre: `${pref}_oreja_l`, pivote: e(28, -96), color: G.lejos, borde: G.borde, poligono: m([[17, -97], [30, -116], [37, -90]]),
            partes: [{nombre: `${pref}_oreja_l_dentro`, color: "#b87d88", poligono: m([[22, -97], [29.5, -110], [33.5, -94]])}]},
        {nombre: `${pref}_craneo`, en: e(13, -80), elipse: [26, 22], color: G.negro, borde: G.borde},
        {nombre: `${pref}_oreja_c`, pivote: e(0, -95), color: G.negro, borde: G.borde, poligono: m([[-13, -88], [-9, -118], [12, -99]]),
            partes: [{nombre: `${pref}_oreja_c_dentro`, color: G.rosa, poligono: m([[-8.5, -93], [-6.5, -111], [6.5, -99]])}]},
        {nombre: `${pref}_cachete`, color: G.negro, borde: G.borde, poligono: m([[-6, -76], [-12, -66], [-2, -68], [-8, -60], [4, -62]])},
        {nombre: `${pref}_hocico`, color: G.blanco, poligono: m([[14, -78], [24, -83], [34, -80], [38, -70], [30, -61], [18, -62], [12, -68]])},
        {nombre: `${pref}_ojo_c`, en: e(17, -86), elipse: [4.6, 5.4], color: G.ojo, partes: [
            {nombre: `${pref}_pupila_c`, en: [0.9, 0], elipse: [1.4, 4.4], color: G.pupila},
            {nombre: `${pref}_brillo`, en: [2, -2.4], circulo: {r: 1, lados: 8}, color: "#ffffff"}]},
        parpado("c", 12, 22, -92, -86.2, -80.2),
        {nombre: `${pref}_ojo_l`, en: e(29, -86.5), elipse: [3.8, 4.8], color: G.ojo, partes: [
            {nombre: `${pref}_pupila_l`, en: [0.8, 0], elipse: [1.2, 3.9], color: G.pupila},
            {nombre: `${pref}_brillo_l`, en: [1.6, -2], circulo: {r: 0.8, lados: 8}, color: "#ffffff"}]},
        parpado("l", 24.8, 33.2, -91.6, -86.5, -81.2),
        // nariz de gato entre los ojos (x 25,5) y debajo de ellos; sin boca dibujada
        ...(() => { const nx = -9.5, mv = (pts) => m(pts.map(([x, y]) => [x + nx, y]));
            return [
                {nombre: `${pref}_nariz`, color: "#d98393", borde: T0, poligono: mv([[32.6, -77.6], [34.6, -78.5], [37, -78.4], [38.4, -77.6], [38, -76.4], [36.2, -74.6], [35.2, -74.6], [33.2, -76.3]]),
                    partes: [{nombre: `${pref}_nariz_brillo`, en: e(34.6 + nx, -77.3), elipse: [0.7, 0.4], color: "rgba(255,255,255,0.55)"}]}]; })(),
        // almohadillas (puntitos chicos) a cada lado de la boca y bigotes de los dos lados
        ...[[18.8, -72.2], [20.2, -70.8], [18.6, -69.6], [28.2, -72.2], [29.6, -70.8], [28.4, -69.6]].map(([x, y], i) => ({nombre: `${pref}_poro${i}`, en: e(x, y), circulo: {r: 0.32, lados: 6}, color: "#9a9aa0"})),
        {nombre: `${pref}_bigotes_i`, pivote: e(18, -71), partes: [
            ...[[194, 20, 2], [182, 22, 3], [170, 19, 3.5]].map(([a, L, c], i) => bigote(`${pref}_bigote_i${i}`, ...e(18 - i * 0.4, -72.2 + i * 1.3), a, L, c))]},
        {nombre: `${pref}_bigotes`, pivote: e(30, -71), partes: [
            ...[[-12, 16, 1.5], [0, 17, 2], [12, 15, 2.5]].map(([a, L, c], i) => bigote(`${pref}_bigote${i}`, ...e(30 + i * 0.4, -72.2 + i * 1.3), a, L, c, 0.42))]},
    ];
}
// gotas (Mojado): tres gotas que caen
const gotas = (pref, xs, y0) => ({nombre: `${pref}_gotas`, partes: xs.map((x, i) => ({nombre: `${pref}_gota${i}`, en: [x, y0 + i * 18], elipse: [1.7, 2.6], color: "#a6d4f5", borde: "#5e9ccc"}))});
// pelo mojado: mechones que cuelgan (zigzag hacia abajo) desde una linea; k puntas
function mechones(n, x0, x1, y0, y1, largo, k, color) {
    const pts = [[x0, y0]];
    for (let i = 0; i < k; i++) {
        const u0 = (i + 0.5) / k, u1 = (i + 1) / k, l = largo * (0.7 + 0.3 * S(i * 2.1 + 1));
        pts.push([x0 + (x1 - x0) * u0 - 1.2, y0 + (y1 - y0) * u0 + l], [x0 + (x1 - x0) * u1, y0 + (y1 - y0) * u1 + 1.2]);
    }
    pts.push([x1, y1]);
    return {nombre: n, color, borde: color === G.blanco ? T0 : "#44444e", poligono: pts.map(([x, y]) => [r2(x), r2(y)])};
}
const brillo = (n, pts) => ({nombre: n, color: "rgba(160,195,235,0.32)", borde: T0, poligono: pts});
// el rocio de la sacudida: gotas en anillo alrededor del cuerpo
const rocio = (pref) => ({nombre: pref + "_rocio", pivote: [0, -50], partes: Array.from({length: 14}, (_, i) => {
    const a = i / 14 * 2 * PI, rr = 44 + (i % 3) * 8;
    return {nombre: pref + "_rocio" + i, en: [r2(rr * C(a)), r2(-50 + rr * 0.9 * S(a))], elipse: [1.8, 2.6], rotacion: r2(a * 180 / PI + 90), color: "#a6d4f5", borde: "#5e9ccc"};
})});
function samPartes() {
    const sentado = {nombre: "sentado", pivote: [0, -10], partes: [
        {nombre: "s_charco", en: [0, 0], elipse: [40, 4.5], color: "rgba(120,175,225,0.5)", borde: T0},
        // cola: la forma "mojada" es flaca y cae al suelo
        {nombre: "s_cola", pivote: [-20, -8], color: G.negro, borde: G.borde,
            poligono: [[-18, -12], [-34, -16], [-48, -28], [-54, -46], [-50, -62], [-43, -60], [-44, -46], [-38, -31], [-24, -21], [-16, -18]],
            formas: {mojada: {poligono: [[-18, -11], [-28, -12], [-38, -11.5], [-46, -8], [-51, -2.5], [-48, -1], [-44, -4.5], [-36, -7.5], [-26, -8.5], [-17, -8]]}}},
        // el cuerpo se afina cuando esta mojado (escala_x)
        {nombre: "s_torso", pivote: [-2, 0], partes: [
            {nombre: "s_anca", en: [-10, -16], elipse: [18, 15], color: G.negro, borde: G.borde},
            {nombre: "s_cuerpo", color: G.negro, borde: G.borde, poligono: [[-26, 0], [-28, -22], [-20, -44], [-6, -58], [10, -60], [20, -50], [22, -30], [18, 0]]},
            {nombre: "s_pecho", color: G.blanco, poligono: [[8, -57], [18, -48], [20, -30], [16, -12], [10, -4], [6, -20], [4, -42]]},
            {nombre: "s_mojado", partes: [
                mechones("s_mech_lomo", -27, -22, -24, -42, 5, 4, G.negro),
                mechones("s_mech_pecho", 8, 19, -24, -24, 6, 3, G.blanco),
                brillo("s_brillo_lomo", [[-22, -40], [-12, -54], [-4, -57], [-10, -52], [-18, -40]])]}]},
        {nombre: "s_pata_l", color: G.lejos, poligono: [[3, -30], [10, -30], [10, -2], [3, -2]], partes: [{nombre: "s_pie_l", en: [7, -2], elipse: [6, 3], color: G.blancoLejos}]},
        {nombre: "s_pata_c", color: G.negro, borde: G.borde, poligono: [[11, -32], [19, -32], [19, -2], [11, -2]], partes: [{nombre: "s_pie_c", en: [16, -2.4], elipse: [6.4, 3.4], color: G.blanco}]},
        {nombre: "s_pie_tras", en: [-6, -3], elipse: [9, 3.6], color: G.blanco},
        {nombre: "s_cabeza", pivote: [10, -58], partes: [...cabezaGato("s", 0, 0),
            // mojado: flequillo pegado que cae sobre la frente, barba blanca que gotea, cachete pegado y brillo
            {nombre: "s_cab_mojado", partes: [
                {nombre: "s_flequillo", color: "#26262e", borde: "#4a4a56", poligono: [[-4, -96], [6, -100], [18, -100], [30, -96], [33, -92], [29, -93.5], [26, -89.5], [22, -93], [17, -88.5], [13, -93], [8, -90], [4, -94], [-2, -92]]},
                mechones("s_mech_barba", 15, 33, -63, -62, 6, 4, G.blanco),
                mechones("s_mech_cachete", -12, -2, -66, -62, 5, 3, G.negro),
                brillo("s_brillo_cab", [[-4, -88], [2, -96], [10, -99], [4, -95], [0, -88]])]}]},
        gotas("s", [24, 18, -40], -58),
        rocio("s"),
    ]};
    // de pie (caminar, comer): cuerpo horizontal, cabeza adelante
    const pata = (id, x, lejos) => ({nombre: `p_pata_${id}`, pivote: [x, -32], color: lejos ? G.lejos : G.negro, borde: lejos ? undefined : G.borde,
        poligono: [[x - 4.5, -36], [x + 4.5, -36], [x + 4, -3], [x - 4, -3]], partes: [{nombre: `p_pie_${id}`, en: [x + 1.5, -2.6], elipse: [6, 3], color: lejos ? G.blancoLejos : G.blanco}]});
    const dePie = {nombre: "de_pie", pivote: [0, -30], partes: [
        {nombre: "p_cola", pivote: [-34, -46], color: G.negro, borde: G.borde,
            poligono: [[-32, -44], [-44, -56], [-50, -76], [-46, -96], [-39, -97], [-40, -80], [-35, -62], [-27, -50]]},
        pata("tl", -22, true), pata("dl", 18, true),
        {nombre: "p_torso", color: G.negro, borde: G.borde, poligono: [[-36, -48], [-20, -57], [10, -57], [28, -51], [34, -38], [28, -26], [-24, -24], [-38, -32]],
            partes: [{nombre: "p_panza", color: G.blanco, poligono: [[-16, -26], [20, -26], [28, -34], [24, -40], [8, -30], [-10, -30]]}]},
        pata("tc", -28, false), pata("dc", 24, false),
        {nombre: "p_cabeza", pivote: [26, -50], partes: cabezaGato("p", 30, 14)},
    ]};
    // dormido: ovillo con la cola por delante; abre un ojo al final
    const dormido = {nombre: "dormido", partes: [
        {nombre: "d_cuerpo", pivote: [0, 0], partes: [
            {nombre: "d_lomo", en: [0, -18], elipse: [40, 18], color: G.negro, borde: G.borde},
            {nombre: "d_panza", color: G.blanco, poligono: [[14, -6], [30, -12], [34, -4], [18, -1]]}]},
        {nombre: "d_oreja_l", color: G.lejos, poligono: [[30, -36], [37, -50], [42, -34]]},
        {nombre: "d_cabeza", pivote: [26, -20], partes: [
            {nombre: "d_craneo", en: [32, -24], elipse: [18, 15], color: G.negro, borde: G.borde},
            {nombre: "d_oreja_c", color: G.negro, borde: G.borde, poligono: [[20, -32], [22, -48], [32, -37]], partes: [{nombre: "d_oreja_dentro", color: G.rosa, poligono: [[23, -35], [24, -44], [29, -37]]}]},
            {nombre: "d_hocico", color: G.blanco, poligono: [[34, -24], [44, -24], [49, -16], [42, -11], [34, -13]]},
            {nombre: "d_nariz", color: "#d98393", borde: T0, poligono: [[45.6, -21.4], [48, -22], [50, -21.2], [49.6, -20], [48.2, -18.6], [47.4, -18.6], [46, -20]]},
            {nombre: "d_ojo_cerrado", color: "#55555c", poligono: [[33, -28], [41, -28.6], [40.6, -27], [33.4, -26.6]]},
            {nombre: "d_ojo", en: [37, -28], elipse: [3.4, 3.2], color: G.ojo, partes: [{nombre: "d_pupila", en: [0.6, 0], elipse: [1, 2.8], color: G.pupila}]},
            ...[[-10, 11, 2], [4, 12, 2.5]].map(([a, L, c], i) => bigote(`d_bigote${i}`, 46, -16.5 + i * 1.4, a, L, c, 0.42)),
            ...[[190, 14, 2], [178, 14, 2.5]].map(([a, L, c], i) => bigote(`d_bigote_i${i}`, 37, -17 + i * 1.4, a, L, c))]},
        {nombre: "d_cola", color: G.negro, borde: G.borde, poligono: [[-38, -12], [-20, -3], [10, -1], [36, -6], [42, -13], [32, -10], [8, -6], [-20, -7]]},
    ]};
    return [{nombre: "sam", partes: [sentado, dePie, dormido]}];
}
const NEUTRO_SAM = {
    sentado: {opacidad: 1, rotacion: 0, y: 0}, de_pie: {opacidad: 0, y: 0}, dormido: {opacidad: 0},
    s_cola: {rotacion: 0, forma: ""}, s_cabeza: {rotacion: 0}, s_oreja_c: {rotacion: 0}, s_oreja_l: {rotacion: 0},
    s_parpado_c: {forma: ""}, s_parpado_l: {forma: ""}, s_mojado: {opacidad: 0}, s_cab_mojado: {opacidad: 0}, s_gotas: {opacidad: 0, y: 0},
    s_charco: {opacidad: 0}, s_torso: {escala_x: 1}, s_bigotes: {rotacion: 0}, s_bigotes_i: {rotacion: 0}, s_rocio: {opacidad: 0, escala_x: 0.4, escala_y: 0.4},
    p_cola: {rotacion: 0}, p_cabeza: {rotacion: 0}, p_parpado_c: {forma: ""}, p_parpado_l: {forma: ""},
    p_pata_dc: {rotacion: 0}, p_pata_dl: {rotacion: 0}, p_pata_tc: {rotacion: 0}, p_pata_tl: {rotacion: 0},
    d_cuerpo: {escala_y: 1}, d_cabeza: {rotacion: 0}, d_ojo: {opacidad: 0}, d_ojo_cerrado: {opacidad: 1},
};
const SENTADO = {sentado: {opacidad: 1}, de_pie: {opacidad: 0}, dormido: {opacidad: 0}};
const DE_PIE = {sentado: {opacidad: 0}, de_pie: {opacidad: 1}, dormido: {opacidad: 0}};
const DORMIDO = {sentado: {opacidad: 0}, de_pie: {opacidad: 0}, dormido: {opacidad: 1}};
const unir = (...l) => { const r = {}; for (const o of l) for (const [k, v] of Object.entries(o)) r[k] = {...(r[k] || {}), ...v}; return r; };
const parpadeo = (tl, a, b) => (tl >= a && tl <= b ? "cerrado" : "");
const ACCIONES_SAM = [
    {nombre: "Sentado", dur: 2400, pose: (tl, d) => { const p = fase(tl, d);
        return unir(SENTADO, {s_cola: {rotacion: 7 * S(p)}, s_cabeza: {rotacion: 1.2 * S(p)}, sentado: {y: -0.5 * S(2 * p)}}); }},
    {nombre: "Parpadear", dur: 1400, pose: (tl, d) => { const p = fase(tl, d), f = parpadeo(tl, 600, 700);
        return unir(SENTADO, {s_cola: {rotacion: 7 * S(p)}, s_parpado_c: {forma: f}, s_parpado_l: {forma: f}}); }},
    // empapado: pelo pegado (cuerpo mas flaco, flequillo, barba que gotea), orejas de avion, bigotes caidos, cara de harto, gotas y charco
    {nombre: "Mojado", dur: 1600, pose: (tl, d) => { const p = fase(tl, d), g = (tl % 800) / 800;
        return unir(SENTADO, {s_mojado: {opacidad: 1}, s_cab_mojado: {opacidad: 1}, s_charco: {opacidad: 1}, s_torso: {escala_x: 0.86},
            s_oreja_c: {rotacion: -42}, s_oreja_l: {rotacion: 30}, s_bigotes: {rotacion: 16}, s_bigotes_i: {rotacion: -16}, s_parpado_c: {forma: "harto"}, s_parpado_l: {forma: "harto"},
            s_gotas: {opacidad: g < 0.85 ? 1 : 0, y: 34 * g}, sentado: {rotacion: 0.8 * S(10 * p)}, s_cola: {forma: "mojada", rotacion: 0}, s_cabeza: {rotacion: 4}}); }},
    // se sacude (una vez): el agua sale en un anillo de gotas y el pelo vuelve a su lugar
    {nombre: "Sacudirse", dur: 1000, pose: (tl, d) => { const p = fase(tl, d), u = tl / d, q = lim(1 - u * 1.4), r = lim((u - 0.15) / 0.6);
        return unir(SENTADO, {sentado: {rotacion: 13 * S(3 * p) * q}, s_cabeza: {rotacion: -14 * S(3 * p + 0.6) * q},
            s_mojado: {opacidad: q}, s_cab_mojado: {opacidad: q}, s_charco: {opacidad: 1}, s_torso: {escala_x: 0.86 + 0.14 * (1 - q)},
            s_oreja_c: {rotacion: -42 * q}, s_oreja_l: {rotacion: 30 * q}, s_bigotes: {rotacion: 16 * q + 6 * S(3 * p) * q}, s_bigotes_i: {rotacion: -16 * q - 6 * S(3 * p) * q},
            s_parpado_c: {forma: u < 0.8 ? "cerrado" : "harto"}, s_parpado_l: {forma: u < 0.8 ? "cerrado" : "harto"},
            s_rocio: {opacidad: r > 0 && r < 1 ? 1 - r * r : 0, escala_x: 0.5 + 1.4 * r, escala_y: 0.5 + 1.4 * r},
            s_cola: {forma: u < 0.5 ? "mojada" : "", rotacion: 20 * S(3 * p) * q}}); }},
    // levanta la vista y abre los ojos (una vez: queda mirando)
    {nombre: "Mirar", dur: 1200, pose: (tl) => {
        return unir(SENTADO, {s_cabeza: {rotacion: -6 * lim(tl / 300)}, s_parpado_c: {forma: tl > 200 ? "abierto" : ""}, s_parpado_l: {forma: tl > 200 ? "abierto" : ""}}); }},
    {nombre: "Caminar", dur: 800, pose: (tl, d) => { const p = fase(tl, d);
        return unir(DE_PIE, {p_pata_dc: {rotacion: -22 * S(p)}, p_pata_tl: {rotacion: -20 * S(p)}, p_pata_dl: {rotacion: 22 * S(p)}, p_pata_tc: {rotacion: 20 * S(p)},
            de_pie: {y: -1.4 * Math.abs(S(2 * p))}, p_cola: {rotacion: 6 * S(p)}, p_cabeza: {rotacion: 2 * S(2 * p)}}); }},
    {nombre: "Comer", dur: 1000, pose: (tl, d) => { const p = fase(tl, d);
        return unir(DE_PIE, {p_cabeza: {rotacion: 30 + 5 * S(2 * p)}, p_cola: {rotacion: 8 * S(p)}, p_pata_dc: {rotacion: -8}, p_pata_dl: {rotacion: -8}}); }},
    {nombre: "Dormir", dur: 2400, pose: (tl, d) => { const p = fase(tl, d);
        return unir(DORMIDO, {d_cuerpo: {escala_y: 1 + 0.035 * (1 + S(p)) / 2}, d_cabeza: {rotacion: 1.5 * S(p)}}); }},
    // dormido, abre un ojo (una vez)
    {nombre: "Abrir ojo", dur: 1400, pose: (tl, d) => { const p = fase(tl, d), a = lim((tl - 500) / 150);
        return unir(DORMIDO, {d_cuerpo: {escala_y: 1 + 0.02 * (1 + S(p)) / 2}, d_ojo: {opacidad: a}, d_ojo_cerrado: {opacidad: 1 - a}, d_cabeza: {rotacion: -4 * a}}); }},
    // dormido con un ojo abierto, lo cierra (una vez) y vuelve a dormir
    {nombre: "Cerrar ojo", dur: 1400, pose: (tl, d) => { const p = fase(tl, d), a = 1 - lim((tl - 250) / 180);
        return unir(DORMIDO, {d_cuerpo: {escala_y: 1 + 0.02 * (1 + S(p)) / 2}, d_ojo: {opacidad: a}, d_ojo_cerrado: {opacidad: 1 - a}, d_cabeza: {rotacion: -4 * a}}); }},
];
const asset_sam = () => conAcciones("Sam", samPartes(), ACCIONES_SAM, NEUTRO_SAM, {
    enganches: {cabeza: {parte: "s_cabeza", en: [14, -100]}, cabeza_pie: {parte: "p_cabeza", en: [44, -86]}}});
// gorra de marinero para Sam (se cuelga del enganche "cabeza" o "cabeza_pie")
// gorrito tipico de marinero: chico y blanco, con la copa redonda asomando y el ala doblada hacia arriba en forma de bote,
// con dos franjas celestes que siguen la curva del ala; ladeado y con contorno gris (se separa de la cabeza negra)
// ala-bote: borde de arriba casi recto con las puntas levantadas (arriba) y fondo curvo (abajo); las franjas van entre los dos
const ALA_W = 15;
const alaArriba = (x) => { const u = Math.abs(x) / ALA_W; return -9 - 4.5 * u ** 2; };
const alaAbajo = (x) => alaArriba(x) + 9 - 2.5 * (Math.abs(x) / ALA_W) ** 2;
const entreAla = (x, f) => alaArriba(x) + f * (alaAbajo(x) - alaArriba(x));
const xsAla = (k, w) => Array.from({length: k + 1}, (_, i) => r2(-w + 2 * w * i / k));
const franjaBote = (n, f0, f1) => ({nombre: n, color: "#7cc6ee", borde: T0,
    poligono: [...xsAla(12, ALA_W * 0.94).map((x) => [x, r2(entreAla(x, f0))]), ...xsAla(12, ALA_W * 0.94).reverse().map((x) => [x, r2(entreAla(x, f1))])]});
const asset_gorra = () => ({tipo: "asset", nombre: "Gorra de Sam", partes: [{nombre: "gorra", pivote: [0, 0], rotacion: -12, escala: 0.9, partes: [
    {nombre: "gorra_copa", color: "#fbfbf8", borde: "#aab0ba", poligono: [[-9, -8], [-9.5, -13], [-7, -17], [-3, -19], [0, -19.5], [3, -19], [7, -17], [9.5, -13], [9, -8]],
        degradado: lineal([-10, 0], [10, 0], [[0, "#e2e5ea"], [0.45, "#ffffff"], [1, "#e8eaee"]])},
    {nombre: "gorra_ala", color: "#ffffff", borde: "#aab0ba",
        poligono: [...xsAla(14, ALA_W).map((x) => [x, r2(alaArriba(x))]), ...xsAla(14, ALA_W).reverse().map((x) => [x, r2(alaAbajo(x))])]},
    franjaBote("gorra_franja1", 0.2, 0.36),
    franjaBote("gorra_franja2", 0.6, 0.76)]}]});

// ================================================================== MARINEROS (rig de Bobbie, con cabeza grande de cartoon)
const PIEL = "#eab48c", PIEL_OSC = "#d59a72", BORDE_PIEL = "#a9714f";
function persona(r) {
    const pierna = (id, lejos) => ({nombre: `muslo_${id}`, pivote: [0, -106], color: lejos ? r.piernasLejos : r.piernas, borde: r.bordeRopa,
        poligono: [[-9, -112], [9, -112], [7, -58], [-7, -58]], partes: [
            {nombre: `espinilla_${id}`, pivote: [0, -58], color: lejos ? r.piernasLejos : r.piernas, borde: r.bordeRopa, poligono: [[-7, -60], [7, -60], [9, -6], [-8, -6]],
                partes: [{nombre: `zapato_${id}`, color: r.zapatos, poligono: [[-8, -8], [7, -8], [17, -3], [17, 0], [-8, 0]]}]}]});
    const brazo = (id, lejos) => ({nombre: `brazo_${id}`, pivote: [0, -176], color: lejos ? r.mangaLejos : r.manga, borde: r.bordeRopa,
        poligono: [[-7, -182], [7, -182], [6, -140], [-6, -140]], partes: [
            {nombre: `antebrazo_${id}`, pivote: [0, -141], color: lejos ? r.mangaLejos : r.manga, borde: r.bordeRopa, poligono: [[-6, -142], [6, -142], [5, -108], [-5, -108]],
                partes: [{nombre: `mano_${id}`, en: [0, -103], circulo: {r: 6.5, lados: 12}, color: lejos ? PIEL_OSC : PIEL, borde: BORDE_PIEL}]}]});
    const cabeza = {nombre: "cabeza", pivote: [2, -190], escala: 1.3, partes: [
        {nombre: "cuello", color: PIEL_OSC, poligono: [[-4, -194], [6, -194], [6, -184], [-4, -184]]},
        {nombre: "craneo", en: [6, -210], circulo: {r: 19, lados: 24}, color: PIEL, borde: BORDE_PIEL},
        {nombre: "nariz", color: PIEL, borde: BORDE_PIEL, poligono: [[23, -216], [31, -205], [23, -202]]},
        {nombre: "mejilla", en: [15, -202], circulo: {r: 4, lados: 10}, color: "rgba(230,120,110,0.4)"},
        {nombre: "ojo", en: [17, -213], elipse: [2.6, 3.2], color: "#2b1d16", partes: [{nombre: "ojo_brillo", en: [0.8, -1], circulo: {r: 0.9, lados: 6}, color: "#ffffff"}]},
        {nombre: "ceja", color: r.pelo, poligono: [[12, -220], [21, -221], [21, -218.6], [12, -218]]},
        {nombre: "boca", color: "#7a3328", pivote: [20, -198], poligono: [[16.5, -199.5], [23.5, -199.5], [22.5, -196.5], [17, -196.5]]},
        {nombre: "oreja", en: [1, -209], elipse: [3.5, 5], color: PIEL_OSC, borde: BORDE_PIEL},
        ...(r.barba ? [{nombre: "barba", color: r.pelo, borde: r.bordePelo, poligono: [[-6, -204], [4, -196], [14, -196], [24, -200], [22, -190], [12, -184], [0, -186], [-8, -194]]}] : []),
        {nombre: "pelo", color: r.pelo, borde: r.bordePelo, poligono: r.peinado},
        ...(r.bigote ? [{nombre: "bigote", color: r.pelo, poligono: [[15, -203], [27, -203], [26, -199.6], [16, -199.4]]}] : []),
        ...r.sombrero,
    ]};
    const torso = {nombre: "torso", color: r.torso, borde: r.bordeRopa, poligono: [[-13, -186], [10, -186], [15, -176], [13, -112], [-13, -112], [-15, -150]],
        partes: [
            // cuello marinero cuadrado (atras) con dos rayas, y el panuelo adelante
            {nombre: "cuello_marinero", color: r.cuello, poligono: [[-15, -186], [4, -186], [2, -168], [-16, -164]], partes: [
                {nombre: "cuello_raya1", color: r.torso, poligono: [[-14, -170], [1, -173], [1, -171.6], [-14, -168.6]]},
                {nombre: "cuello_raya2", color: r.torso, poligono: [[-14, -175], [1.6, -178], [1.6, -176.6], [-14, -173.6]]}]},
            {nombre: "panuelo", color: "#141a2c", poligono: [[6, -184], [12, -184], [10, -164], [6, -162]]},
            {nombre: "cinturon", color: "#141a2c", poligono: [[-13, -118], [13, -118], [13, -112], [-13, -112]]}]};
    return [{nombre: "cuerpo", pivote: [0, -106], partes: [brazo("tras", true), pierna("tras", true), torso, pierna("del", false), cabeza, brazo("del", false)]}];
}
const NEUTRO_PERSONA = Object.fromEntries([["cuerpo", {y: 0, rotacion: 0}], ["cabeza", {rotacion: 0}],
    ...["del", "tras"].flatMap((id) => [[`muslo_${id}`, {rotacion: 0}], [`espinilla_${id}`, {rotacion: 0}], [`brazo_${id}`, {rotacion: 0}], [`antebrazo_${id}`, {rotacion: -6}]])]);
const piernasPersona = (p, a = 22, b = 28) => ({muslo_del: {rotacion: -a * S(p)}, espinilla_del: {rotacion: b * max0(S(p))}, muslo_tras: {rotacion: a * S(p)}, espinilla_tras: {rotacion: b * max0(-S(p))}});
const SENTADO_P = {cuerpo: {y: 52}, muslo_del: {rotacion: -90}, espinilla_del: {rotacion: 90}, muslo_tras: {rotacion: -86}, espinilla_tras: {rotacion: 86}};
const ACCIONES_PERSONA = [
    {nombre: "Quieto", dur: 2000, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {y: -0.8 * S(p)}, cabeza: {rotacion: 1.5 * S(p)}, brazo_del: {rotacion: 2 * S(p)}, brazo_tras: {rotacion: -2 * S(p)}}; }},
    {nombre: "Caminar", dur: 900, pose: (tl, d) => { const p = fase(tl, d);
        return {...piernasPersona(p), brazo_del: {rotacion: 18 * S(p)}, brazo_tras: {rotacion: -18 * S(p)}, antebrazo_del: {rotacion: -12}, antebrazo_tras: {rotacion: -12},
            cuerpo: {y: -2.5 * Math.abs(C(p))}, cabeza: {rotacion: 1.5 * S(2 * p)}}; }},
    // sacar algo del agua tirando de una soga (una vez): los brazos bajan adelante y suben de a tirones
    {nombre: "Sacar", dur: 2400, pose: (tl, d) => { const u = tl / d, tir = Math.floor(u * 4), f = (u * 4) % 1, a = -40 - 22 * (tir + Math.min(1, f * 2.5));
        return {brazo_del: {rotacion: a}, brazo_tras: {rotacion: a + 10}, antebrazo_del: {rotacion: -40}, antebrazo_tras: {rotacion: -40},
            cuerpo: {rotacion: 10 - 14 * u, y: 3 - 3 * u}, cabeza: {rotacion: 16 - 16 * u}, muslo_del: {rotacion: -10}, espinilla_del: {rotacion: 12}}; }},
    // senalar adelante (una vez)
    {nombre: "Señalar", dur: 900, pose: (tl) => { const a = lim(tl / 250);
        return {brazo_del: {rotacion: -88 * a}, antebrazo_del: {rotacion: -6 + 2 * a}, cabeza: {rotacion: -4 * a}, brazo_tras: {rotacion: 4}}; }},
    // sorpresa (una vez): brazos arriba
    {nombre: "Sorpresa", dur: 900, pose: (tl) => { const a = lim(tl / 200);
        return {brazo_del: {rotacion: -150 * a}, antebrazo_del: {rotacion: -20 * a}, brazo_tras: {rotacion: -140 * a}, antebrazo_tras: {rotacion: -20 * a}, cabeza: {rotacion: -10 * a}, cuerpo: {y: -4 * a}}; }},
    // suspiro resignado (una vez): hombros y cabeza caen
    {nombre: "Suspirar", dur: 1600, pose: (tl, d) => { const a = S(PI * lim(tl / d)) ** 0.6;
        return {cabeza: {rotacion: 14 * a}, cuerpo: {y: 3 * a, rotacion: 4 * a}, brazo_del: {rotacion: 6 * a}, brazo_tras: {rotacion: 6 * a}, antebrazo_del: {rotacion: -2}, antebrazo_tras: {rotacion: -2}}; }},
    {nombre: "Sentado", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
        return {...SENTADO_P, cuerpo: {y: 52 - 0.6 * S(p)}, brazo_del: {rotacion: -50}, antebrazo_del: {rotacion: -30}, brazo_tras: {rotacion: -44}, antebrazo_tras: {rotacion: -30}, cabeza: {rotacion: 1.5 * S(p)}}; }},
    // remando sentado en el bote
    {nombre: "Remar", dur: 1400, pose: (tl, d) => { const p = fase(tl, d);
        return {...SENTADO_P, cuerpo: {y: 52, rotacion: -8 * S(p)}, brazo_del: {rotacion: -60 - 28 * S(p)}, antebrazo_del: {rotacion: -20 + 14 * S(p)},
            brazo_tras: {rotacion: -60 - 28 * S(p)}, antebrazo_tras: {rotacion: -20 + 14 * S(p)}, cabeza: {rotacion: 3 * S(p)}}; }},
];
const GORRA_BLANCA = [{nombre: "gorra_copa", color: "#f4f4f0", borde: "#9a9a9a", poligono: [[-16, -224], [-12, -235], [8, -238], [24, -233], [27, -224]]},
    {nombre: "gorra_cinta", color: "#1a2238", poligono: [[-16, -227], [27, -227], [27, -222], [-16, -222]]}];
const GORRO_LANA = [{nombre: "gorro", color: "#5f646c", borde: "#3a3e44", poligono: [[-16, -216], [-14, -232], [-2, -240], [14, -239], [24, -230], [25, -219]], partes: [
    {nombre: "gorro_borde", color: "#4c5058", poligono: [[-17, -222], [25, -222], [25, -216], [-17, -216]]}]}];
const ROPA = {
    "Marinero": {piernas: "#22304f", piernasLejos: "#1a2540", zapatos: "#111114", torso: "#25345a", manga: "#25345a", mangaLejos: "#1c2848", bordeRopa: "#0f1626",
        cuello: "#f2f2ee", pelo: "#8a5a32", bordePelo: "#5a3a1e", peinado: [[-12, -222], [6, -230], [22, -224], [20, -218], [4, -222], [-10, -216], [-13, -206]], sombrero: GORRA_BLANCA},
    "Marinero viejo": {piernas: "#2a3350", piernasLejos: "#212943", zapatos: "#111114", torso: "#2c3858", manga: "#2c3858", mangaLejos: "#232d4a", bordeRopa: "#121a2c",
        cuello: "#e8e8e2", pelo: "#a09a92", bordePelo: "#6a645e", barba: true, bigote: true,
        peinado: [[-12, -220], [6, -228], [22, -222], [20, -216], [4, -220], [-10, -214], [-13, -204]], sombrero: GORRO_LANA},
};
const asset_marinero = (nombre) => conAcciones(nombre, persona(ROPA[nombre]), ACCIONES_PERSONA, NEUTRO_PERSONA, {
    enganches: {mano: {parte: "antebrazo_del", en: [0, -100]}, mano_tras: {parte: "antebrazo_tras", en: [0, -100]}}});

// ================================================================== BARCOS (miran a la derecha; linea de flotacion en y = 0)
const ojosDeBuey = (n, x0, x1, y, paso, r = 3.4, color = "#2a2e34") => Array.from({length: Math.floor((x1 - x0) / paso) + 1}, (_, k) =>
    ({nombre: `${n}_ojo${k}`, en: [x0 + k * paso, y], circulo: {r, lados: 10}, color}));
// torreta con dos canones; dir 1 = apunta a la proa (derecha), -1 = a la popa
function torreta(n, x, y, dir, c, escala = 1) {
    const w = 36 * escala, h = 30 * escala, L = 96 * escala, cy = y - 18 * escala;
    const base = dir > 0 ? [[x - w, y], [x + w, y], [x + w * 0.8, y - h], [x - w * 0.75, y - h]] : [[x - w, y], [x + w, y], [x + w * 0.75, y - h], [x - w * 0.8, y - h]];
    const x0 = x + dir * w * 0.7;
    const canon = (k, dy) => ({nombre: `${n}_canon${k}`, color: c.canon, borde: c.borde, poligono: [[x0, cy + dy - 3 * escala], [x0 + dir * L, cy + dy - 2.4 * escala], [x0 + dir * L, cy + dy + 2.4 * escala], [x0, cy + dy + 3 * escala]]});
    return {nombre: n, partes: [
        {nombre: `${n}_canones`, pivote: [x0, cy], partes: [canon(1, -5 * escala), canon(2, 4 * escala)]},
        {nombre: `${n}_base`, color: c.sup, borde: c.borde, poligono: base.map(([a, b]) => [r2(a), r2(b)])},
        {nombre: `${n}_ranura`, color: c.osc, poligono: [[x - w * 0.6, y - h * 0.45], [x + w * 0.6, y - h * 0.45], [x + w * 0.6, y - h * 0.35], [x - w * 0.6, y - h * 0.35]]}]};
}
// llama que tiembla (dos formas)
const llama = (n, x, y, e = 1) => {
    const f = (k) => [[x - 14 * e, y], [x - 10 * e, y - (26 + k) * e], [x - 3 * e, y - (14 - k) * e], [x + 2 * e, y - (40 - k * 2) * e], [x + 7 * e, y - (18 + k) * e], [x + 12 * e, y - (30 - k) * e], [x + 15 * e, y]].map(([a, b]) => [r2(a), r2(b)]);
    return {nombre: n, color: "#ff9a2a", poligono: f(0), formas: {b: {poligono: f(8)}}, partes: [
        {nombre: `${n}_centro`, color: "#ffe066", poligono: [[x - 6 * e, y], [x - 2 * e, y - 16 * e], [x + 2 * e, y - 8 * e], [x + 6 * e, y - 20 * e], [x + 8 * e, y]].map(([a, b]) => [r2(a), r2(b)])}]};
};
const CB = {casco: "#6b737c", osc: "#4e555d", sup: "#8a929a", canon: "#5a6168", vivo: "#8e3a32", borde: "#2c3036", claro: "#a2aab2"};
function asset_bismarck() {
    const c = CB;
    const partes = [{nombre: "barco", partes: [
        {nombre: "obra_viva", color: c.vivo, borde: c.borde, poligono: [[-470, 0], [452, 0], [425, 42], [-445, 42]]},
        {nombre: "casco", color: c.casco, borde: c.borde, poligono: [[-486, -78], [360, -78], [508, -122], [452, 0], [-470, 0]],
            degradado: lineal([0, -122], [0, 0], [[0, "#7d858e"], [1, "#565d66"]])},
        {nombre: "regala", color: c.claro, poligono: [[-486, -78], [360, -78], [508, -122], [505, -115], [360, -72], [-484, -72]]},
        ...ojosDeBuey("bis", -420, 380, -44, 38),
        {nombre: "sup1", color: c.sup, borde: c.borde, poligono: [[-170, -78], [170, -78], [160, -140], [-160, -140]]},
        ...ojosDeBuey("bis_sup", -140, 140, -108, 28, 3, "#3a3f46"),
        {nombre: "sup2", color: c.sup, borde: c.borde, poligono: [[-110, -140], [110, -140], [100, -190], [-100, -190]]},
        {nombre: "mastil_popa", color: c.osc, poligono: [[-131, -140], [-125, -140], [-127, -300], [-129, -300]]},
        {nombre: "chimenea", color: c.sup, borde: c.borde, poligono: [[-40, -190], [30, -190], [22, -282], [-34, -282]],
            partes: [{nombre: "chimenea_tapa", color: "#2e3238", poligono: [[-38, -282], [26, -282], [24, -294], [-36, -294]]}]},
        {nombre: "puente", color: c.sup, borde: c.borde, poligono: [[70, -190], [134, -190], [126, -282], [80, -282]],
            partes: [{nombre: "puente_ventanas", color: "#2a2e34", poligono: [[82, -266], [126, -266], [126, -258], [82, -258]]}]},
        {nombre: "telemetro", en: [104, -292], elipse: [28, 10], color: c.sup, borde: c.borde},
        {nombre: "mastil", color: c.osc, poligono: [[98, -300], [104, -300], [102, -430], [100, -430]], partes: [
            {nombre: "mastil_cruz", color: c.osc, poligono: [[78, -390], [124, -390], [124, -386], [78, -386]]}]},
        {nombre: "barbeta_b", color: c.casco, borde: c.borde, poligono: [[200, -78], [262, -78], [262, -104], [200, -104]]},
        {nombre: "barbeta_c", color: c.casco, borde: c.borde, poligono: [[-262, -78], [-200, -78], [-200, -104], [-262, -104]]},
        torreta("anton", 330, -80, 1, c), torreta("bruno", 232, -104, 1, c), torreta("caesar", -232, -104, -1, c), torreta("dora", -326, -78, -1, c),
        {nombre: "fogonazo", partes: [{nombre: "fogonazo1", en: [440, -100], circulo: {r: 26, lados: 16}, color: "#ffe9a0"}, {nombre: "fogonazo2", en: [350, -124], circulo: {r: 22, lados: 16}, color: "#ffd060"}]},
        {nombre: "fuego", partes: [llama("llama1", -60, -190, 1.6), llama("llama2", 150, -80, 1.2), llama("llama3", -300, -104, 1.4), llama("llama4", 40, -140, 1)]},
    ]}];
    const llamas = ["llama1", "llama2", "llama3", "llama4"];
    const neutro = {anton_canones: {rotacion: 0}, bruno_canones: {rotacion: 0}, fogonazo: {opacidad: 0}, fuego: {opacidad: 0},
        ...Object.fromEntries(llamas.map((l) => [l, {forma: ""}]))};
    const ACC = [
        {nombre: "Quieto", dur: 1000, pose: () => ({})},
        // disparar (una vez): los canones de proa suben, fogonazo y retroceso
        {nombre: "Disparar", dur: 1400, pose: (tl) => { const a = lim(tl / 400), f = tl > 500 && tl < 700 ? 1 : 0;
            return {anton_canones: {rotacion: -9 * a + (f ? 2 : 0)}, bruno_canones: {rotacion: -11 * a + (f ? 2 : 0)}, fogonazo: {opacidad: f}}; }},
        {nombre: "Arder", dur: 400, pose: (tl) => ({fuego: {opacidad: 1}, ...Object.fromEntries(llamas.map((l, i) => [l, {forma: ((tl / 200 + i) | 0) % 2 ? "b" : ""}]))})},
    ];
    return conAcciones("Bismarck", partes, ACC, neutro, {enganches: {canon: {parte: "anton_canon1", en: [400, -104]}}});
}
// destructor ingles: casco en dos mitades (se parte en x = -40)
const CC = {casco: "#8d97a1", osc: "#6a737c", sup: "#a7b0b8", canon: "#6a737c", vivo: "#7a3a34", borde: "#3a4048", claro: "#c2c9cf"};
// baranda de cubierta: candeleros cada "paso" y dos pasamanos (arriba y al medio) que siguen la linea de la cubierta
// (pts: polilinea de la cubierta, de izquierda a derecha); va delante de lo que esta sobre la cubierta
function baranda(n, pts, color, borde, alto = 34, paso = 24) {
    const largo = pts.slice(1).reduce((L, p, i) => L + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
    const punto = (d) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d <= l || i === pts.length - 2) { const u = Math.min(1, d / l); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; } d -= l; } };
    const riel = (k, h, g) => ({nombre: `${n}_riel${k}`, color, borde: T0, poligono: [...pts.map(([x, y]) => [r2(x), r2(y - h)]), ...pts.slice().reverse().map(([x, y]) => [r2(x), r2(y - h + g)])]});
    const postes = Array.from({length: Math.floor(largo / paso) + 1}, (_, k) => { const [x, y] = punto(k * paso);
        return {nombre: `${n}_poste${k}`, color, borde: T0, poligono: [[r2(x - 1), r2(y)], [r2(x + 1), r2(y)], [r2(x + 1), r2(y - alto)], [r2(x - 1), r2(y - alto)]]}; });
    return {nombre: n, partes: [...postes, riel(0, alto, 2.6), riel(1, alto * 0.5, 1.8)]};
}
const salvavidas = (n, x, y, r = 9) => ({nombre: n, en: [x, y], circulo: {r, lados: 20}, color: "#f2f2ee", borde: "#7a2a22", partes: [
    {nombre: `${n}_hueco`, circulo: {r: r * 0.48, lados: 14}, color: "#5a6168", borde: T0},
    ...[45, 135, 225, 315].map((a, k) => ({nombre: `${n}_rojo${k}`, rotacion: a, color: "#c0392b", borde: T0, poligono: [[-r * 0.22, -r], [r * 0.22, -r], [r * 0.18, -r * 0.52], [-r * 0.18, -r * 0.52]].map(([x, y]) => [r2(x), r2(y)])}))]});
const ventilador = (n, x, y, c) => ({nombre: n, partes: [
    {nombre: `${n}_tubo`, color: c.sup, borde: c.borde, poligono: [[x - 3, y], [x + 3, y], [x + 3, y - 18], [x - 3, y - 18]]},
    {nombre: `${n}_boca`, en: [x + 3, y - 22], elipse: [7, 6], color: c.sup, borde: c.borde, partes: [{nombre: `${n}_negro`, en: [2, 0], elipse: [4, 4], color: "#2a2e34", borde: T0}]}]});
function asset_cossack() {
    const c = CC, X = -40;
    const popa = {nombre: "popa", pivote: [X, 0], partes: [
        {nombre: "popa_viva", color: c.vivo, borde: c.borde, poligono: [[-352, 0], [X, 0], [X, 30], [-330, 30]]},
        {nombre: "popa_casco", color: c.casco, borde: c.borde, poligono: [[-362, -52], [X, -52], [X, 0], [-352, 0]], degradado: lineal([0, -52], [0, 0], [[0, "#9aa3ac"], [1, "#78828c"]])},
        {nombre: "popa_regala", color: c.claro, poligono: [[-362, -52], [X, -52], [X, -47], [-360, -47]]},
        ...ojosDeBuey("pop", -330, -60, -28, 30, 3),
        {nombre: "caseta_popa", color: c.sup, borde: c.borde, poligono: [[-246, -52], [-150, -52], [-150, -84], [-246, -84]]},
        {nombre: "chimenea2", color: c.sup, borde: c.borde, poligono: [[-132, -52], [-84, -52], [-92, -152], [-126, -152]], partes: [
            {nombre: "chimenea2_tapa", color: "#30353b", poligono: [[-127, -152], [-91, -152], [-92, -160], [-126, -160]]},
            {nombre: "chimenea2_franja", color: "#30353b", poligono: [[-129, -120], [-88, -120], [-88, -114], [-129, -114]]}]},
        torreta("y", -300, -52, -1, c, 0.6), torreta("x", -206, -84, -1, c, 0.6),
        // bote salvavidas en sus pescantes, sobre la caseta
        {nombre: "bote_salv", partes: [
            ...[-234, -158].map((x, k) => ({nombre: `pescante${k}`, color: c.osc, borde: T0, poligono: [[x - 1.5, -84], [x + 1.5, -84], [x + 1.5, -118], [x + 10 * (k ? -1 : 1), -122], [x + 10 * (k ? -1 : 1), -119], [x - 1.5, -115]]})),
            {nombre: "bote_salv_casco", color: "#f2f0ea", borde: "#6a6a6a", poligono: [[-240, -104], [-152, -104], [-160, -92], [-232, -92]]},
            {nombre: "bote_salv_franja", color: "#2e5a8a", borde: T0, poligono: [[-239, -101], [-153, -101], [-154, -98], [-238, -98]]}]},
        baranda("baranda_popa", [[-360, -52], [X - 3, -52]], c.claro, c.borde),
        salvavidas("salv_popa", -300, -66), salvavidas("salv_popa2", -110, -66),
    ]};
    const proa = {nombre: "proa", pivote: [X, 0], partes: [
        {nombre: "proa_viva", color: c.vivo, borde: c.borde, poligono: [[X, 0], [332, 0], [300, 30], [X, 30]]},
        {nombre: "proa_casco", color: c.casco, borde: c.borde, poligono: [[X, -52], [262, -52], [372, -84], [332, 0], [X, 0]], degradado: lineal([0, -84], [0, 0], [[0, "#9aa3ac"], [1, "#78828c"]])},
        {nombre: "proa_regala", color: c.claro, poligono: [[X, -52], [262, -52], [372, -84], [369, -78], [262, -47], [X, -47]]},
        ...ojosDeBuey("pro", -20, 240, -28, 30, 3),
        {nombre: "chimenea1", color: c.sup, borde: c.borde, poligono: [[-30, -52], [22, -52], [14, -164], [-22, -164]], partes: [
            {nombre: "chimenea1_tapa", color: "#30353b", poligono: [[-23, -164], [15, -164], [14, -172], [-22, -172]]},
            {nombre: "chimenea1_franja", color: "#30353b", poligono: [[-27, -132], [18, -132], [18, -126], [-27, -126]]}]},
        {nombre: "puente", color: c.sup, borde: c.borde, poligono: [[60, -52], [172, -52], [164, -150], [84, -150]], partes: [
            {nombre: "puente_ventanas", color: "#2a2e34", poligono: [[96, -136], [160, -136], [160, -128], [96, -128]]},
            {nombre: "puente_baranda", color: c.claro, poligono: [[84, -150], [164, -150], [164, -146], [84, -146]]}]},
        {nombre: "mastil", color: c.osc, poligono: [[119, -150], [125, -150], [123, -300], [121, -300]], partes: [
            {nombre: "mastil_cruz", color: c.osc, poligono: [[104, -262], [140, -262], [140, -258], [104, -258]]}]},
        torreta("b", 214, -72, 1, c, 0.6), torreta("a", 286, -60, 1, c, 0.6),
        {nombre: "barbeta_b", color: c.casco, borde: c.borde, poligono: [[192, -52], [236, -52], [236, -72], [192, -72]]},
        ventilador("ventilador1", 34, -52, c), ventilador("ventilador2", -2, -52, c),
        baranda("baranda_proa", [[X + 3, -52], [262, -52], [362, -81]], c.claro, c.borde),
        salvavidas("salv_proa", 186, -66),
    ]};
    const impacto = {nombre: "impacto", pivote: [X, -10], partes: [
        {nombre: "impacto_fuego", en: [X, -10], circulo: {r: 46, lados: 20}, color: "#ffb040"},
        {nombre: "impacto_centro", en: [X, -10], circulo: {r: 24, lados: 16}, color: "#fff0b0"}]};
    const partes = [{nombre: "barco", partes: [popa, proa, impacto]}];
    const ACC = [
        {nombre: "Quieto", dur: 1000, pose: () => ({})},
        // el torpedo lo parte (una vez): fogonazo en el medio y las dos mitades se doblan en V
        {nombre: "Partirse", dur: 2600, pose: (tl) => { const u = lim((tl - 200) / 2200), e = 1 - (1 - u) ** 2, f = lim(1 - Math.abs(tl - 300) / 300);
            return {proa: {rotacion: -15 * e, y: 26 * e}, popa: {rotacion: 13 * e, y: 26 * e}, impacto: {opacidad: f, escala_x: 0.6 + f, escala_y: 0.6 + f}}; }},
    ];
    return conAcciones("Cossack", partes, ACC, {proa: {rotacion: 0, y: 0}, popa: {rotacion: 0, y: 0}, impacto: {opacidad: 0, escala_x: 1, escala_y: 1}},
        {enganches: {cubierta: {parte: "proa", en: [30, -52]}}});
}
// portaaviones: cubierta de vuelo larga, isla a estribor, biplanos
const CA = {casco: "#7f8992", hangar: "#5f6870", cubierta: "#55595d", isla: "#9aa3ab", vivo: "#7e3a33", borde: "#30363c"};
function biplano(n, x, y) {
    const c = "#b9b089", o = "#8a8262";
    return {nombre: n, partes: [
        {nombre: `${n}_ala_baja`, color: o, poligono: [[x - 6, y - 14], [x + 30, y - 14], [x + 30, y - 10], [x - 6, y - 10]]},
        {nombre: `${n}_fuselaje`, color: c, borde: "#5a553e", poligono: [[x - 44, y - 22], [x - 30, y - 18], [x + 30, y - 16], [x + 42, y - 22], [x + 30, y - 30], [x - 28, y - 26], [x - 44, y - 34]]},
        {nombre: `${n}_cola`, color: c, borde: "#5a553e", poligono: [[x - 46, y - 24], [x - 50, y - 44], [x - 38, y - 30]]},
        {nombre: `${n}_cabina`, color: "#3a3a30", poligono: [[x - 6, y - 30], [x + 8, y - 30], [x + 6, y - 34], [x - 4, y - 34]]},
        ...[x - 2, x + 22].map((sx, k) => ({nombre: `${n}_puntal${k}`, color: o, poligono: [[sx, y - 46], [sx + 2, y - 46], [sx + 2, y - 14], [sx, y - 14]]})),
        {nombre: `${n}_ala_alta`, color: c, borde: "#5a553e", poligono: [[x - 10, y - 50], [x + 34, y - 50], [x + 34, y - 45], [x - 10, y - 45]]},
        {nombre: `${n}_helice`, color: "#3a3428", poligono: [[x + 42, y - 36], [x + 45, y - 36], [x + 45, y - 8], [x + 42, y - 8]]},
        {nombre: `${n}_rueda`, en: [x + 12, y - 6], circulo: {r: 6, lados: 12}, color: "#1e1e1e"}]};
}
function asset_ark_royal() {
    const c = CA;
    const partes = [{nombre: "barco", partes: [
        {nombre: "obra_viva", color: c.vivo, borde: c.borde, poligono: [[-462, 0], [440, 0], [412, 40], [-432, 40]]},
        {nombre: "casco", color: c.casco, borde: c.borde, poligono: [[-470, -110], [446, -110], [478, -140], [440, 0], [-462, 0]],
            degradado: lineal([0, -140], [0, 0], [[0, "#8f99a2"], [1, "#6b757e"]])},
        ...ojosDeBuey("ark", -420, 400, -40, 36),
        {nombre: "hangar", color: c.hangar, borde: c.borde, poligono: [[-482, -110], [450, -110], [470, -150], [-494, -150]], partes:
            Array.from({length: 9}, (_, k) => ({nombre: `hangar_abertura${k}`, color: "#2e3338", poligono: [[-420 + k * 100, -122], [-370 + k * 100, -122], [-370 + k * 100, -140], [-420 + k * 100, -140]]}))},
        {nombre: "cubierta", color: c.cubierta, borde: c.borde, poligono: [[-512, -150], [496, -150], [506, -164], [-506, -164]], partes: [
            {nombre: "cubierta_linea", color: "#e8e4d4", poligono: [[-480, -158], [470, -158], [470, -156], [-480, -156]]}]},
        biplano("avion1", -380, -164), biplano("avion2", -250, -164), biplano("avion3", -120, -164),
        {nombre: "isla", color: c.isla, borde: c.borde, poligono: [[80, -164], [212, -164], [202, -262], [96, -262]], partes: [
            {nombre: "isla_ventanas", color: "#2a2e34", poligono: [[104, -230], [196, -230], [196, -222], [104, -222]]}]},
        {nombre: "isla_puente", color: c.isla, borde: c.borde, poligono: [[100, -262], [198, -262], [192, -292], [110, -292]],
            partes: [{nombre: "isla_puente_ventanas", color: "#2a2e34", poligono: [[114, -284], [188, -284], [188, -278], [114, -278]]}]},
        {nombre: "isla_chimenea", color: c.isla, borde: c.borde, poligono: [[128, -292], [182, -292], [178, -346], [132, -346]],
            partes: [{nombre: "isla_chimenea_tapa", color: "#30353b", poligono: [[131, -346], [179, -346], [178, -354], [132, -354]]}]},
        {nombre: "mastil", color: "#5f6870", poligono: [[150, -354], [156, -354], [154, -470], [152, -470]], partes: [
            {nombre: "mastil_cruz", color: "#5f6870", poligono: [[134, -430], [174, -430], [174, -426], [134, -426]]}]},
    ]}];
    return {tipo: "asset", nombre: "Ark Royal", partes, enganches: {cubierta: {parte: "cubierta", en: [-300, -164]}}};
}

// ================================================================== objetos chicos
function asset_tabla() {
    const partes = [{nombre: "tabla", pivote: [0, -4], partes: [
        {nombre: "tabla_madera", color: "#8a5a32", borde: "#4e321a", poligono: [[-64, -10], [60, -12], [66, -4], [62, 2], [-60, 3], [-66, -3]]},
        ...[[-40, -6, 50], [6, -8, 42], [-20, -2, 60]].map(([x, y, w], k) => ({nombre: `tabla_veta${k}`, color: "rgba(60,36,16,0.45)", poligono: [[x, y], [x + w, y - 1], [x + w, y], [x, y + 1]]})),
        {nombre: "tabla_clavo", en: [48, -6], circulo: {r: 1.6, lados: 8}, color: "#3a3a3a"}]}];
    return conAcciones("Tabla", partes, [
        {nombre: "Flotar", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {tabla: {rotacion: 4 * S(p), y: 3 * S(2 * p + 0.6)}}; }},
    ], {tabla: {rotacion: 0, y: 0}}, {enganches: {encima: {parte: "tabla", en: [0, -11]}}});
}
function asset_bote() {
    const remo = (n, lejos) => ({nombre: n, pivote: [6, -40], color: lejos ? "#6e4a2a" : "#8a5e36", borde: "#4e321a", poligono: [[2, -44], [8, -44], [-46, 26], [-56, 40], [-62, 36], [-54, 22]]});
    const partes = [{nombre: "bote", pivote: [0, 0], partes: [
        remo("remo_lejos", true),
        {nombre: "bote_casco", color: "#e9e2cf", borde: "#6a5a44", poligono: [[-96, -44], [94, -44], [118, -62], [100, -20], [70, 8], [-70, 8], [-94, -14]],
            degradado: lineal([0, -62], [0, 8], [[0, "#f2ecdc"], [1, "#c9bfa6"]])},
        {nombre: "bote_franja", color: "#2e5a8a", poligono: [[-96, -40], [100, -40], [114, -56], [110, -50], [98, -34], [-95, -34]]},
        {nombre: "bote_borda", color: "#8a5e36", poligono: [[-98, -48], [94, -48], [120, -66], [118, -60], [94, -42], [-97, -42]]},
        remo("remo_cerca", false),
    ]}];
    return conAcciones("Bote", partes, [
        {nombre: "Quieto", dur: 2000, pose: (tl, d) => { const p = fase(tl, d); return {bote: {rotacion: 2 * S(p), y: 2 * S(2 * p)}}; }},
        {nombre: "Remar", dur: 1400, pose: (tl, d) => { const p = fase(tl, d); return {remo_cerca: {rotacion: 26 * S(p)}, remo_lejos: {rotacion: 26 * S(p)}, bote: {rotacion: 1.5 * S(p), y: 2 * S(2 * p)}}; }},
    ], {bote: {rotacion: 0, y: 0}, remo_cerca: {rotacion: 0}, remo_lejos: {rotacion: 0}},
        {enganches: {asiento: {parte: "bote", en: [-30, -44]}, proa: {parte: "bote", en: [70, -46]}}});
}
// balde con soga (la soga sube 420)
// balde con soga (la soga sube 420; en la escena se acorta con claves_partes escala_y). Orden de dibujo: soga, asa, boca
// oscura, "hueco" (donde se engancha lo que va adentro) y recien despues el cuerpo y el aro, que lo tapan: asi lo de
// adentro asoma por arriba y no se ve por delante del balde (lo enganchado se dibuja junto con su parte)
const asset_balde = () => ({tipo: "asset", nombre: "Balde", partes: [{nombre: "balde", partes: [
    {nombre: "balde_soga", color: "#c9a86a", poligono: [[-1.5, -420], [1.5, -420], [1.5, -52], [-1.5, -52]]},
    {nombre: "balde_asa", color: "rgba(0,0,0,0)", borde: "#4a4a4a", poligono: [[-24, -36], [-16, -50], [0, -54], [16, -50], [24, -36], [20, -36], [14, -46], [0, -50], [-14, -46], [-20, -36]]},
    {nombre: "balde_boca", en: [0, -36], elipse: [25, 4.5], color: "#2e3338", borde: T0},
    {nombre: "balde_hueco", en: [0, -14], rect: [-1, -1, 1, 1], color: T0, borde: T0},
    {nombre: "balde_cuerpo", color: "#8e979e", borde: "#4a5056", poligono: [[-26, -36], [26, -36], [20, 0], [-20, 0]], degradado: lineal([-26, 0], [26, 0], [[0, "#6f777e"], [0.4, "#b4bcc2"], [1, "#6a7278"]])},
    {nombre: "balde_aro", color: "#5a6066", poligono: [[-27, -38], [27, -38], [26, -33], [-26, -33]]}]}],
    enganches: {dentro: {parte: "balde_hueco"}}});
function asset_torpedo() {
    const partes = [{nombre: "torpedo", partes: [
        {nombre: "torpedo_burbujas", partes: Array.from({length: 7}, (_, k) => ({nombre: `burbuja${k}`, en: [-70 - k * 26, (k % 2 ? -6 : 5)], circulo: {r: 4 + (k % 3) * 1.5, lados: 10}, color: "rgba(230,245,255,0.7)"}))},
        {nombre: "torpedo_cuerpo", color: "#7d868e", borde: "#3a4046", poligono: [[-56, -7], [40, -7], [52, -4], [56, 0], [52, 4], [40, 7], [-56, 7]],
            degradado: lineal([0, -7], [0, 7], [[0, "#a9b2b9"], [1, "#5f676e"]])},
        {nombre: "torpedo_aleta", color: "#5f676e", poligono: [[-56, -7], [-64, -14], [-62, 0], [-64, 14], [-56, 7]]},
        {nombre: "helice", en: [-66, 0], pivote: [0, 0], partes: [{nombre: "helice_pala", color: "#b8902e", poligono: [[-2, -10], [2, -10], [2, 10], [-2, 10]]}]}]}];
    return conAcciones("Torpedo", partes, [
        {nombre: "Andar", dur: 300, pose: (tl, d) => ({helice: {escala_y: C(fase(tl, d))}, torpedo_burbujas: {x: -10 * tl / d}})},
    ], {helice: {escala_y: 1}, torpedo_burbujas: {x: 0}});
}
const asset_pescado = () => ({tipo: "asset", nombre: "Pescado", partes: [{nombre: "pescado", partes: [
    {nombre: "plato", en: [0, -4], elipse: [30, 6], color: "#f2efe6", borde: "#a8a294"},
    {nombre: "pez_cuerpo", color: "#9fb4c2", borde: "#5a6e7c", poligono: [[-18, -8], [-4, -15], [12, -14], [22, -9], [12, -5], [-4, -4]]},
    {nombre: "pez_cola", color: "#8aa0ae", borde: "#5a6e7c", poligono: [[-18, -8], [-28, -15], [-26, -9], [-28, -2]]},
    {nombre: "pez_ojo", en: [15, -11], circulo: {r: 1.4, lados: 8}, color: "#1a1a1a"}]}]});
// cartel de madera (el texto va en la escena): 220 x 60, colgado de dos sogas
const asset_cartel = () => ({tipo: "asset", nombre: "Cartel", partes: [{nombre: "cartel", partes: [
    {nombre: "cartel_soga1", color: "#c9a86a", poligono: [[-90, -60], [-88, -60], [-60, -104], [-62, -104]]},
    {nombre: "cartel_soga2", color: "#c9a86a", poligono: [[90, -60], [88, -60], [60, -104], [62, -104]]},
    {nombre: "cartel_tabla", color: "#b07a42", borde: "#5e3a1a", poligono: [[-110, -60], [110, -60], [110, 0], [-110, 0]], degradado: lineal([0, -60], [0, 0], [[0, "#c28a50"], [1, "#9a6838"]])},
    ...[-20, -40].map((y, k) => ({nombre: `cartel_veta${k}`, color: "rgba(80,48,20,0.3)", poligono: [[-104, y], [104, y - 2], [104, y], [-104, y + 2]]}))]}]});

// ================================================================== OLAS (capa del frente: tapa el casco bajo el agua) y FONDOS
// Bucle sin costura (la forma es la de la primera version: ondas largas de ~816 y ~326, puntos cada 80):
// - la cresta es periodica con periodo OLA_L = 1632 (816 entra 2 veces y 326,4 entra 5);
// - cada capa se DESLIZA un periodo entero hacia la izquierda y se repite, asi que el ultimo cuadro es igual al primero
//   (antes se interpolaba entre 4 formas, y "latia");
// - el asset DURA un multiplo de los dos periodos (OLA_DUR): un asset sin eventos se reinicia con su duracion (1000 ms
//   por defecto), y si el bucle de una parte no cierra con ella, salta. Esa era la causa del parpadeo en el editor.
// La capa cubre de -1300 a 1300 + OLA_L: corrida hasta un periodo, tapa siempre -1300..1300 (una sola instancia alcanza
// para cualquier paneo; dos instancias superpuestas se notan, porque el agua es algo transparente). El agua baja hasta y = 700.
const OLA_L = 1632, OLA_FRENTE = 4800, OLA_ATRAS = 9600, OLA_DUR = 9600;
const cresta = (fz, amp = 9, y0 = 0, grueso = 0) => {
    const pts = [];
    for (let x = -1300; x <= 1300 + OLA_L + 80; x += 80) pts.push([x, r2(y0 + amp * S(2 * PI * x / 816 + fz) + amp * 0.45 * S(2 * PI * x / 326.4 - fz * 2) + grueso)]);
    return pts;
};
const cuerpoOla = (fz, amp, y0) => { const c = cresta(fz, amp, y0); return [...c, [c[c.length - 1][0], 700], [c[0][0], 700]]; };
const espuma = (fz, amp, y0) => [...cresta(fz, amp, y0), ...cresta(fz, amp, y0, 7).reverse()];
function asset_olas(nombre, colores) {
    const capa = (n, amp, y0, color, degr, desf, periodo) => ({nombre: `${n}_mov`, claves: {x: [[0, 0, "lineal"], [periodo, -OLA_L, "lineal"]]}, bucle: "repetir", partes: [
        {nombre: n, color, borde: T0, poligono: cuerpoOla(desf, amp, y0), degradado: degr},
        {nombre: `${n}_espuma`, color: colores.espuma, borde: T0, poligono: espuma(desf, amp, y0)}]});
    return {tipo: "asset", nombre, duracion: OLA_DUR, partes: [{nombre: "olas", partes: [
        capa("ola_atras", 7, -6, colores.atras, lineal([0, -10], [0, 300], [[0, colores.atras], [1, colores.fondo]]), 1.3, OLA_ATRAS),
        capa("ola_frente", 10, 10, colores.frente, lineal([0, 0], [0, 400], [[0, colores.frente], [1, colores.fondo]]), 0, OLA_FRENTE),
    ]}]};
}
const OLAS = {
    "Olas gris": {atras: "rgba(84,100,112,0.9)", frente: "rgba(70,86,98,0.94)", fondo: "rgba(30,40,50,0.98)", espuma: "rgba(220,230,235,0.55)"},
    "Olas día": {atras: "rgba(46,118,168,0.9)", frente: "rgba(34,100,150,0.94)", fondo: "rgba(14,50,90,0.98)", espuma: "rgba(240,250,255,0.6)"},
    "Olas noche": {atras: "rgba(30,48,80,0.92)", frente: "rgba(22,38,66,0.95)", fondo: "rgba(8,16,32,0.98)", espuma: "rgba(170,190,220,0.4)"},
};
const X0 = -460, X1 = 460;
const cielo = (n, c) => ({nombre: `${n}_cielo`, rect: [X0, -1150, X1, 0], borde: T0, degradado: lineal([0, -1150], [0, 0], c)});
const mar = (n, c) => ({nombre: `${n}_mar`, rect: [X0, 0, X1, 700], borde: T0, degradado: lineal([0, 0], [0, 700], c)});
const nube = (n, x, y, w, color) => ({nombre: n, color, borde: T0, poligono: [[x, y], [x + w * 0.12, y - w * 0.12], [x + w * 0.3, y - w * 0.2], [x + w * 0.5, y - w * 0.26], [x + w * 0.7, y - w * 0.18], [x + w * 0.86, y - w * 0.12], [x + w, y], [x + w * 0.8, y + w * 0.05], [x + w * 0.2, y + w * 0.05]].map(([a, b]) => [r2(a), r2(b)])});
const destellos = (n, k, y0, y1, color) => Array.from({length: k}, (_, i) => {
    const x = X0 + ((i * 137) % 900), y = y0 + ((i * 89) % (y1 - y0)), w = 14 + (i % 4) * 8;
    return {nombre: `${n}_d${i}`, color, borde: T0, poligono: [[x, y], [x + w, y - 1], [x + w, y + 1], [x, y + 2]]};
});
const estrellas = (n, k) => Array.from({length: k}, (_, i) => ({nombre: `${n}_e${i}`, en: [Math.round(X0 + ((i * 97) % 920)), Math.round(-1120 + ((i * 263) % 760))],
    circulo: {r: i % 4 === 0 ? 2.4 : 1.4, lados: 6}, color: i % 3 ? "#fff8e0" : "#cfe3ff"}));
// barco lejano (silueta)
const silueta = (n, x, y, e, color) => ({nombre: n, color, borde: T0, poligono: [[x - 60 * e, y], [x + 64 * e, y], [x + 70 * e, y - 10 * e], [x + 20 * e, y - 10 * e], [x + 14 * e, y - 26 * e], [x - 2 * e, y - 26 * e],
    [x - 6 * e, y - 40 * e], [x - 12 * e, y - 40 * e], [x - 14 * e, y - 18 * e], [x - 40 * e, y - 18 * e], [x - 44 * e, y - 10 * e], [x - 66 * e, y - 10 * e]].map(([a, b]) => [r2(a), r2(b)])});
function fondo(nombre, partes) { return {tipo: "asset", nombre, partes: [{nombre: nombre.toLowerCase().normalize("NFD").replace(/[^a-z]+/g, "_"), partes}]}; }
const FONDOS = [
    // Atlantico Norte, mayo de 1941: cielo de tormenta
    fondo("Fondo mar gris", [
        cielo("gri", [[0, "#3e4652"], [0.6, "#7a8590"], [1, "#a9b2b8"]]),
        nube("gri_n1", -470, -900, 420, "rgba(52,60,70,0.9)"), nube("gri_n2", 40, -1000, 460, "rgba(60,68,78,0.85)"),
        nube("gri_n3", -200, -700, 380, "rgba(84,94,104,0.8)"), nube("gri_n4", 160, -560, 320, "rgba(100,110,120,0.7)"),
        silueta("gri_lejos1", -300, 0, 0.9, "rgba(70,78,88,0.8)"), silueta("gri_lejos2", 330, 0, 0.6, "rgba(80,88,98,0.7)"),
        mar("gri", [[0, "#5d6c78"], [0.3, "#4a5a66"], [1, "#24303a"]]),
        ...destellos("gri", 18, 20, 600, "rgba(210,220,228,0.35)"),
    ]),
    // Mediterraneo cerca de Gibraltar, noviembre de 1941: cielo claro y el Penon en el horizonte
    fondo("Fondo mar día", [
        cielo("dia", [[0, "#4b8fd0"], [0.7, "#a6d0ee"], [1, "#e2f0f8"]]),
        nube("dia_n1", -420, -880, 300, "rgba(255,255,255,0.92)"), nube("dia_n2", 120, -1000, 340, "rgba(255,255,255,0.88)"), nube("dia_n3", -60, -640, 240, "rgba(255,255,255,0.8)"),
        {nombre: "dia_penon", color: "#9a9f9a", borde: T0, poligono: [[-460, 0], [-440, -40], [-400, -60], [-360, -150], [-330, -170], [-300, -120], [-260, -90], [-220, -40], [-200, 0]],
            degradado: lineal([0, -170], [0, 0], [[0, "#b2b6ae"], [1, "#8a908a"]])},
        silueta("dia_lejos", 300, 0, 0.5, "rgba(110,124,136,0.7)"),
        mar("dia", [[0, "#3f8cc4"], [0.3, "#2e76ad"], [1, "#123c66"]]),
        ...destellos("dia", 22, 20, 600, "rgba(255,255,255,0.45)"),
    ]),
    // noche de octubre de 1941: luna y su reflejo
    fondo("Fondo mar noche", [
        cielo("noc", [[0, "#070d22"], [0.7, "#1a2a52"], [1, "#2e3e66"]]),
        ...estrellas("noc", 46),
        {nombre: "noc_luna", en: [220, -860], circulo: {r: 44, lados: 28}, color: "#f4ecd0", partes: [{nombre: "noc_halo", circulo: {r: 96, lados: 28}, color: "rgba(244,236,208,0.12)"}]},
        nube("noc_n1", -420, -760, 360, "rgba(30,40,70,0.85)"),
        mar("noc", [[0, "#1e2e52"], [0.3, "#16233f"], [1, "#070d1c"]]),
        // (antes, un reflejo de la luna en franjas largas: con la luna fuera de cuadro parecian vigas flotando; ahora destellos chicos)
        ...destellos("noc", 16, 30, 600, "rgba(190,205,235,0.3)"),
    ]),
    // cubierta del destructor: baranda al fondo, mar y cielo detras; el suelo (cubierta) en y = 0
    fondo("Fondo cubierta", [
        cielo("cub", [[0, "#6fa6d6"], [0.75, "#bcdcee"], [1, "#e6f2f6"]]),
        nube("cub_n1", -380, -900, 300, "rgba(255,255,255,0.85)"), nube("cub_n2", 140, -760, 260, "rgba(255,255,255,0.8)"),
        {nombre: "cub_mar", rect: [X0, -340, X1, 0], borde: T0, degradado: lineal([0, -340], [0, 0], [[0, "#4a8ab8"], [1, "#2a5f8c"]])},
        ...destellos("cub", 12, -320, -100, "rgba(255,255,255,0.4)"),
        {nombre: "cub_borda", color: "#8d97a1", borde: "#3a4048", poligono: [[X0, -40], [X1, -40], [X1, 0], [X0, 0]]},
        {nombre: "cub_baranda", color: "#c2c9cf", borde: "#3a4048", poligono: [[X0, -150], [X1, -150], [X1, -142], [X0, -142]]},
        {nombre: "cub_baranda2", color: "#c2c9cf", poligono: [[X0, -96], [X1, -96], [X1, -91], [X0, -91]]},
        ...Array.from({length: 8}, (_, k) => ({nombre: `cub_poste${k}`, color: "#aab2b9", borde: "#3a4048", poligono: [[X0 + 40 + k * 124, -150], [X0 + 46 + k * 124, -150], [X0 + 46 + k * 124, -40], [X0 + 40 + k * 124, -40]]})),
        {nombre: "cub_salvavidas", en: [-200, -120], circulo: {r: 30, lados: 24}, color: "#f2f2ee", borde: "#7a2a22", partes: [
            {nombre: "cub_salv_hueco", circulo: {r: 15, lados: 20}, color: "#3a4048"},
            ...[0, 90, 180, 270].map((a, k) => ({nombre: `cub_salv_rojo${k}`, rotacion: a + 45, color: "#c0392b", poligono: [[-6, -30], [6, -30], [5, -16], [-5, -16]]}))]},
        {nombre: "cub_suelo", rect: [X0, 0, X1, 520], borde: T0, degradado: lineal([0, 0], [0, 520], [[0, "#9aa2a8"], [1, "#6a7278"]])},
        ...Array.from({length: 9}, (_, k) => ({nombre: `cub_junta${k}`, color: "rgba(60,66,72,0.35)", borde: T0, poligono: [[X0, 30 + k * 54], [X1, 30 + k * 54], [X1, 32 + k * 54], [X0, 32 + k * 54]]})),
        {nombre: "cub_bita", partes: [{nombre: "cub_bita1", color: "#4a5056", borde: "#22262a", poligono: [[250, 0], [272, 0], [272, -44], [250, -44]]},
            {nombre: "cub_bita2", color: "#4a5056", borde: "#22262a", poligono: [[300, 0], [322, 0], [322, -44], [300, -44]]},
            {nombre: "cub_bita_base", color: "#3a4046", poligono: [[240, 0], [332, 0], [332, -10], [240, -10]]}]},
        {nombre: "cub_rollo", en: [380, -10], elipse: [44, 14], color: "#c9a86a", borde: "#8a6a3a", partes: [
            {nombre: "cub_rollo2", elipse: [30, 9], color: "#b8965a", borde: "#8a6a3a"}, {nombre: "cub_rollo3", elipse: [14, 4], color: "#6a5030"}]},
    ]),
    // hogar para marineros en Belfast: ventana con el puerto, alfeizar al sol (y = 0)
    fondo("Fondo Belfast", [
        {nombre: "bel_pared", rect: [X0, -1150, X1, 520], borde: T0, degradado: lineal([0, -1150], [0, 520], [[0, "#d8c49a"], [1, "#a88a5e"]])},
        ...Array.from({length: 10}, (_, k) => ({nombre: `bel_raya${k}`, color: "rgba(150,110,60,0.18)", borde: T0, poligono: [[X0 + k * 96, -1150], [X0 + k * 96 + 30, -1150], [X0 + k * 96 + 30, 520], [X0 + k * 96, 520]]})),
        {nombre: "bel_vista", rect: [-300, -760, 300, 0], borde: T0, degradado: lineal([0, -760], [0, 0], [[0, "#8cbbe0"], [0.7, "#f2d6a8"], [1, "#f6c690"]])},
        nube("bel_n1", -260, -640, 200, "rgba(255,255,255,0.85)"),
        {nombre: "bel_ciudad", color: "#7a6a62", borde: T0, poligono: [[-300, 0], [-300, -150], [-250, -150], [-250, -190], [-200, -190], [-200, -140], [-140, -140], [-140, -210], [-110, -230], [-80, -210], [-80, -150], [-20, -150], [-20, -180], [40, -180], [40, -130], [300, -130], [300, 0]]},
        ...[[-180, -190], [-120, -230], [10, -180]].map(([x, y], k) => ({nombre: `bel_chimenea${k}`, color: "#6a5a52", borde: T0, poligono: [[x, y], [x + 10, y], [x + 10, y - 30], [x, y - 30]]})),
        // gruas del puerto
        ...[[90, 1], [210, 0.8]].map(([x, e], k) => ({nombre: `bel_grua${k}`, color: "#5a5a60", borde: T0, poligono: [[x - 6 * e, -130], [x + 6 * e, -130], [x + 4 * e, -400 * e], [x + 120 * e, -400 * e], [x + 120 * e, -392 * e], [x + 4 * e, -392 * e], [x - 40 * e, -392 * e], [x - 40 * e, -400 * e], [x - 4 * e, -400 * e]].map(([a, b]) => [r2(a), r2(b)])})),
        silueta("bel_barco", 160, -130, 1.2, "#4e5058"),
        {nombre: "bel_luz", color: "rgba(255,230,170,0.22)", borde: T0, mezcla: "pantalla", poligono: [[-300, -760], [60, -760], [420, 0], [-120, 0]]},
        {nombre: "bel_marco", partes: [
            {nombre: "bel_marco_izq", color: "#f2ece0", borde: "#a89880", poligono: [[-320, -780], [-300, -780], [-300, 0], [-320, 0]]},
            {nombre: "bel_marco_der", color: "#f2ece0", borde: "#a89880", poligono: [[300, -780], [320, -780], [320, 0], [300, 0]]},
            {nombre: "bel_marco_alto", color: "#f2ece0", borde: "#a89880", poligono: [[-320, -780], [320, -780], [320, -760], [-320, -760]]},
            {nombre: "bel_marco_medio", color: "#f2ece0", borde: "#a89880", poligono: [[-320, -400], [320, -400], [320, -388], [-320, -388]]},
            {nombre: "bel_marco_vertical", color: "#f2ece0", borde: "#a89880", poligono: [[-6, -760], [6, -760], [6, 0], [-6, 0]]}]},
        {nombre: "bel_cortina_izq", color: "#8c2f39", borde: "#5e1c24", poligono: [[-420, -820], [-290, -820], [-300, -500], [-330, -200], [-360, 30], [-430, 30]],
            degradado: lineal([-420, 0], [-290, 0], [[0, "#6e222a"], [0.5, "#a23a44"], [1, "#7a2830"]])},
        {nombre: "bel_cortina_der", color: "#8c2f39", borde: "#5e1c24", poligono: [[290, -820], [420, -820], [430, 30], [360, 30], [330, -200], [300, -500]],
            degradado: lineal([290, 0], [420, 0], [[0, "#7a2830"], [0.5, "#a23a44"], [1, "#6e222a"]])},
        {nombre: "bel_barra", color: "#6a4a2a", poligono: [[-440, -830], [440, -830], [440, -820], [-440, -820]]},
        {nombre: "bel_alfeizar", color: "#efe8da", borde: "#a89880", poligono: [[-350, 0], [350, 0], [362, 24], [-362, 24]]},
        {nombre: "bel_maceta", partes: [{nombre: "bel_maceta_tiesto", color: "#b8643a", borde: "#7a3e22", poligono: [[220, 0], [262, 0], [268, -40], [214, -40]]},
            ...[[-30, 0.9], [0, 1], [30, 0.8]].map(([a, e], k) => ({nombre: `bel_hoja${k}`, rotacion: a, pivote: [241, -40], color: "#4f8a4a", borde: "#2e5a2a", poligono: [[241, -40], [232, -70 * e], [241, -96 * e], [250, -70 * e]].map(([x, y]) => [r2(x), r2(y)])}))]},
        {nombre: "bel_cuadro", partes: [{nombre: "bel_cuadro_marco", color: "#6a4a2a", poligono: [[-450, -700], [-340, -700], [-340, -610], [-450, -610]]},
            {nombre: "bel_cuadro_tela", color: "#c9b48a", poligono: [[-442, -692], [-348, -692], [-348, -618], [-442, -618]]},
            silueta("bel_cuadro_barco", -395, -632, 0.5, "#4e5058")]},
    ]),
];

// ------------------------------------------------------------------ escritura de assets
const ASSETS = [asset_sam(), asset_gorra(), asset_marinero("Marinero"), asset_marinero("Marinero viejo"),
    asset_bismarck(), asset_cossack(), asset_ark_royal(), asset_tabla(), asset_bote(), asset_balde(), asset_torpedo(), asset_pescado(), asset_cartel(),
    ...Object.entries(OLAS).map(([n, c]) => asset_olas(n, c)), ...FONDOS];
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ------------------------------------------------------------------ galerias (para revisar la fase 2), cuadro vertical 720 x 1280
const VERT = {tamano: [720, 1280], centro: [360, 640]};
const etiqueta = (texto, desde, hasta) => ({texto, desde, hasta, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 34, color: "#ffffff", fuente: "sans", velocidad: 0, resplandor: 6});
const accionesSam = ["Sentado", "Parpadear", "Mojado", "Sacudirse", "Mirar", "Caminar", "Comer", "Dormir", "Abrir ojo"];
const accionesMar = ["Quieto", "Caminar", "Sacar", "Señalar", "Sorpresa", "Suspirar", "Sentado", "Remar"];
const TS = 2600;
guardar("galeria_personajes.json", {
    tipo: "escena", nombre: "0. Galería de personajes", duracion: TS * accionesSam.length, precision: "decimal", camara: VERT,
    objetos: [
        {instancia: "Fondo cubierta", nombre: "fondo", en: [360, 1000], plano: -10},
        {instancia: "Marinero", nombre: "marinero", en: [140, 1000], escala: 1.5, acciones: accionesMar.map((a, i) => [i * 2900, a, !["Sacar", "Señalar", "Sorpresa", "Suspirar"].includes(a)])},
        {instancia: "Marinero viejo", nombre: "viejo", en: [590, 1000], escala: 1.5, espejo: true, acciones: accionesMar.map((a, i) => [i * 2900 + 400, a, !["Sacar", "Señalar", "Sorpresa", "Suspirar"].includes(a)])},
        {instancia: "Sam", nombre: "sam", en: [360, 1120], escala: 3.2, acciones: accionesSam.map((a, i) => [i * TS, a, !["Sacudirse", "Mirar", "Abrir ojo"].includes(a)])},
        {instancia: "Pescado", nombre: "pescado", en: [520, 1130], escala: 2},
    ],
    dialogos: accionesSam.map((a, i) => etiqueta(`Sam: ${a}`, i * TS + 100, i * TS + TS - 100)),
});
const TB = 3000;
const barcos = [["Bismarck", "Disparar", 0.62], ["Bismarck", "Arder", 0.62], ["Cossack", "Partirse", 0.85], ["Ark Royal", null, 0.62]];
guardar("galeria_barcos.json", {
    tipo: "escena", nombre: "0. Galería de barcos", duracion: TB * (barcos.length + 1), precision: "decimal",
    camara: {...VERT, claves: {x: [[0, 360, "mantener"], ...barcos.map((_, i) => [TB * (i + 1), 360 + (i + 1) * 1200, "mantener"])]}},
    objetos: [
        ...barcos.map(([n, acc, e], i) => [
            {instancia: "Fondo mar gris", nombre: `fondo_${i}`, en: [360 + i * 1200, 760], plano: -10},
            {instancia: n, nombre: `barco_${i}`, en: [360 + i * 1200, 780], escala: e, ...(acc ? {acciones: [[0, "Quieto"], [TB * i + 600, acc, acc === "Arder"]]} : {})},
            {instancia: "Olas gris", nombre: `olas_${i}`, en: [360 + i * 1200, 790], plano: 5}]).flat(),
        // ultima pantalla: tabla con Sam, bote, balde y torpedo
        {instancia: "Fondo mar día", nombre: "fondo_x", en: [360 + 4 * 1200, 760], plano: -10},
        {instancia: "Bote", nombre: "bote", en: [200 + 4 * 1200, 820], escala: 1.3, evento: "Remar"},
        {instancia: "Marinero viejo", nombre: "remero", padre: "bote", enganche: "asiento", evento: "Remar"},
        {instancia: "Tabla", nombre: "tabla", en: [540 + 4 * 1200, 830], escala: 1.3, evento: "Flotar"},
        {instancia: "Sam", nombre: "sam_tabla", padre: "tabla", enganche: "encima", evento: "Mojado"},
        {instancia: "Balde", nombre: "balde", en: [600 + 4 * 1200, 560], escala: 1.2},
        {instancia: "Torpedo", nombre: "torpedo", en: [160 + 4 * 1200, 1040], escala: 1.6, evento: "Andar", claves: {x: [[TB * 4, 100 + 4 * 1200], [TB * 5, 600 + 4 * 1200]]}},
        {instancia: "Olas día", nombre: "olas_x", en: [360 + 4 * 1200, 840], plano: 5},
        {instancia: "Cartel", nombre: "cartel", en: [360 + 4 * 1200, 380], escala: 1.2},
    ],
    dialogos: [...barcos.map(([n, acc], i) => etiqueta(`${n}${acc ? `: ${acc}` : ""}`, TB * i + 100, TB * (i + 1) - 100)),
        etiqueta("Bote, tabla, balde, torpedo y cartel", TB * 4 + 100, TB * 5 - 100)],
});
const nombresFondos = FONDOS.map((f) => f.nombre);
const TF = 2200;
guardar("galeria_fondos.json", {
    tipo: "escena", nombre: "0. Galería de fondos", duracion: TF * nombresFondos.length, precision: "decimal",
    camara: {...VERT, claves: {x: [[0, 360, "mantener"], ...nombresFondos.slice(1).map((_, i) => [TF * (i + 1), 360 + (i + 1) * 1000, "mantener"])]}},
    objetos: [
        ...nombresFondos.map((n, i) => ({instancia: n, nombre: `fondo_${i}`, en: [360 + i * 1000, 760], plano: -10})),
        {instancia: "Olas gris", nombre: "olas0", en: [360, 900], plano: 5},
        {instancia: "Olas día", nombre: "olas1", en: [1360, 900], plano: 5},
        {instancia: "Olas noche", nombre: "olas2", en: [2360, 900], plano: 5},
        {instancia: "Sam", nombre: "sam_bel", en: [4360, 760], escala: 2.4, evento: "Dormir"},
    ],
    dialogos: nombresFondos.map((n, i) => etiqueta(n, TF * i + 100, TF * (i + 1) - 100)),
});
console.log(`escrito en ${DIR}: ${ASSETS.length} assets y 3 galerías`);
