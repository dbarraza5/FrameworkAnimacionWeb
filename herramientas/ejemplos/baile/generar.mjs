// "La epidemia de baile" (TikTok, Estrasburgo 1518): documento/planeacion_baile.md y guion_baile.md.
// Fase 2: estilo de GRABADO medieval: pergamino, tinta con tramas, paleta apagada; el rojo solo para los zapatos.
// Todo mira a la derecha, pies en y = 0.
//   node herramientas/ejemplos/baile/generar.mjs   -> asset_NN.json + galeria_*.json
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
const fase = (tl, dur) => 2 * PI * tl / dur;
const T0 = "rgba(0,0,0,0)";
const pts2 = (l) => l.map(([x, y]) => [r2(x), r2(y)]);

// ------------------------------------------------------------------ paleta de grabado
const P = {
    papel: "#ecdfc2", papelOsc: "#d9c7a0", papelSombra: "#c4ad84",
    tinta: "#2a2018", tintaSuave: "rgba(42,32,24,0.55)", trama: "rgba(42,32,24,0.32)",
    sepia: "#8a6a48", sepiaClaro: "#b8996c", sepiaOsc: "#5e4630",
    gris: "#7c7a72", grisClaro: "#a8a496", grisOsc: "#55534c",
    verde: "#7a7e5c", verdeOsc: "#55583e", azul: "#5f6b78", azulOsc: "#3e4650",
    ocre: "#b8893e", rojizo: "#8a4a36", piel: "#e6c7a0", pielOsc: "#cfa87e",
    rojo: "#c0182a", rojoOsc: "#7e0e1a",
    noche: "#2b2f3a", nocheClaro: "#4a4f5c",
};

// ------------------------------------------------------------------ tramado (lineas de tinta paralelas recortadas a un poligono convexo)
// recorta la recta p + t*d contra un poligono convexo (Cyrus-Beck); devuelve [t0, t1] o null
function recortar(p, d, poli) {
    let t0 = -1e9, t1 = 1e9;
    for (let i = 0; i < poli.length; i++) {
        const a = poli[i], b = poli[(i + 1) % poli.length];
        const nx = -(b[1] - a[1]), ny = b[0] - a[0];                       // normal (sirve con cualquier orientacion: se prueba el centro)
        const cx = poli.reduce((s, q) => s + q[0], 0) / poli.length, cy = poli.reduce((s, q) => s + q[1], 0) / poli.length;
        const lado = Math.sign(nx * (cx - a[0]) + ny * (cy - a[1])) || 1;
        const num = lado * (nx * (p[0] - a[0]) + ny * (p[1] - a[1])), den = lado * (nx * d[0] + ny * d[1]);
        if (Math.abs(den) < 1e-9) { if (num < 0) return null; continue; }
        const t = -num / den;
        if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
        if (t0 > t1) return null;
    }
    return [t0, t1];
}
// tramas dentro de "poli" (convexo), con angulo (grados), separacion y grosor
function tramado(n, poli, {angulo = 35, sep = 7, grueso = 0.9, color = P.trama, max = 60} = {}) {
    const a = angulo * PI / 180, d = [C(a), S(a)], nrm = [-d[1], d[0]];
    const proy = poli.map((q) => q[0] * nrm[0] + q[1] * nrm[1]);
    const lo = Math.min(...proy), hi = Math.max(...proy), partes = [];
    for (let s = lo + sep / 2, k = 0; s < hi && k < max; s += sep, k++) {
        const p = [nrm[0] * s, nrm[1] * s], r = recortar(p, d, poli);
        if (!r || r[1] - r[0] < 2) continue;
        const A = [p[0] + d[0] * r[0], p[1] + d[1] * r[0]], B = [p[0] + d[0] * r[1], p[1] + d[1] * r[1]];
        const g = grueso / 2;
        partes.push({nombre: `${n}_${k}`, color, borde: T0, poligono: pts2([[A[0] + nrm[0] * g, A[1] + nrm[1] * g], [B[0] + nrm[0] * g, B[1] + nrm[1] * g], [B[0] - nrm[0] * g, B[1] - nrm[1] * g], [A[0] - nrm[0] * g, A[1] - nrm[1] * g]])});
    }
    return {nombre: n, partes};
}
// trazo de tinta (polilinea con grosor)
const trazo = (n, pts, g = 1.2, color = P.tinta) => {
    const ida = [], vuelta = [];
    for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * g / 2, ny = dx / l * g / 2;
        ida.push([pts[i][0] + nx, pts[i][1] + ny]); vuelta.push([pts[i][0] - nx, pts[i][1] - ny]);
    }
    return {nombre: n, color, borde: T0, poligono: pts2([...ida, ...vuelta.reverse()])};
};

// ------------------------------------------------------------------ acciones (las de Sam: claves cada 50 ms, sin las del medio que repiten valor)
const PASO = 50;
const ev = (nombre, padre, ti, tf) => ({nombre, nodo_padre: padre, visible: true, bucle: false, tiempo_bucle: 0,
    tiempo_inicio: ti, tiempo_final: tf, x: 0, y: 0, reposicionar: true, tiempo_relativo: 0, objetos: [], macros: [], script: null});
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

// ================================================================== PERSONAS DE 1518 (grabado: contorno de tinta y tramas en la sombra)
// cadera en y -106; mira a la derecha. r: {ropa, falda?: "larga"|"toga", tocado?, bonete?, capucha?, barba?, delantal?, prop?}
function persona(r) {
    const B = P.tinta;
    const pierna = (id, lejos) => ({nombre: `muslo_${id}`, pivote: [0, -106], color: lejos ? r.calzasLejos : r.calzas, borde: B,
        poligono: [[-8, -112], [8, -112], [6, -58], [-6, -58]], partes: [
            {nombre: `espinilla_${id}`, pivote: [0, -58], color: lejos ? r.calzasLejos : r.calzas, borde: B, poligono: [[-6, -60], [6, -60], [5, -6], [-5, -6]],
                partes: [{nombre: `zapato_${id}`, color: r.zapatos || P.sepiaOsc, borde: B, poligono: [[-7, -8], [6, -8], [17, -2], [17, 0], [-7, 0]]}]}]});
    const brazo = (id, lejos) => ({nombre: `brazo_${id}`, pivote: [0, -176], color: lejos ? r.mangaLejos : r.manga, borde: B,
        poligono: [[-7, -182], [7, -182], [6, -140], [-6, -140]], partes: [
            {nombre: `antebrazo_${id}`, pivote: [0, -141], color: lejos ? r.mangaLejos : r.manga, borde: B, poligono: [[-6, -142], [6, -142], [5, -110], [-5, -110]],
                partes: [{nombre: `mano_${id}`, en: [0, -105], circulo: {r: 5.5, lados: 10}, color: lejos ? P.pielOsc : P.piel, borde: B},
                    ...(id === "del" && r.prop ? r.prop() : [])]}]});
    // cara de grabado: ojo de punto con parpado, ceja, nariz larga, boca de linea; "inexpresiva" = sin sonrisa
    const cabeza = {nombre: "cabeza", pivote: [2, -190], partes: [
        {nombre: "cuello", color: P.pielOsc, borde: B, poligono: [[-4, -194], [6, -194], [6, -184], [-4, -184]]},
        ...(r.capucha ? [{nombre: "capucha_atras", color: r.capucha, borde: B, poligono: [[-20, -196], [-16, -226], [2, -234], [16, -226], [18, -208], [10, -186], [-14, -180]]}] : []),
        {nombre: "craneo", en: [6, -210], elipse: [16, 19], color: P.piel, borde: B},
        {nombre: "nariz", color: P.piel, borde: B, poligono: [[20, -216], [27, -204], [20, -202]]},
        {nombre: "ojo", en: [15, -213], elipse: [2.2, 1.6], color: B},
        {nombre: "parpado", color: P.pielOsc, borde: T0, poligono: [[12, -216], [18.5, -216], [18.5, -213.6], [12, -213.8]]},
        {nombre: "ceja", color: B, borde: T0, poligono: [[11, -219], [19, -219.6], [19, -218.2], [11, -217.8]]},
        {nombre: "boca", color: P.rojizo, borde: T0, pivote: [18, -198], poligono: [[14, -199], [21, -199.4], [21, -198.2], [14, -197.8]]},
        trazo("mejilla_trama", [[8, -206], [12, -200]], 0.7, P.tintaSuave),
        ...(r.barba ? [{nombre: "barba", color: r.pelo, borde: B, poligono: [[-6, -204], [4, -194], [14, -194], [22, -198], [20, -184], [10, -176], [-2, -180], [-8, -194]]}] : []),
        ...(r.pelo && !r.tocado && !r.capucha ? [{nombre: "pelo", color: r.pelo, borde: B, poligono: [[-10, -214], [-4, -228], [8, -230], [20, -224], [18, -219], [6, -224], [-6, -216], [-10, -198]]}] : []),
        ...(r.tocado ? [{nombre: "tocado", color: r.tocado, borde: B, poligono: [[-12, -200], [-12, -222], [-2, -232], [12, -232], [22, -224], [20, -219], [8, -224], [-4, -218], [-6, -190], [-14, -186]]},
            trazo("tocado_pliegue", [[-6, -222], [-8, -196]], 0.8, P.tintaSuave)] : []),
        ...(r.bonete ? [{nombre: "bonete", color: r.bonete, borde: B, poligono: [[-14, -222], [-12, -232], [4, -238], [20, -232], [24, -224]]},
            {nombre: "bonete_ala", color: r.bonete, borde: B, poligono: [[-16, -224], [26, -224], [26, -220], [-16, -220]]}] : []),
        ...(r.capucha ? [{nombre: "capucha", color: r.capucha, borde: B, poligono: [[-12, -200], [-10, -224], [2, -232], [16, -228], [22, -220], [16, -218], [6, -224], [-4, -220], [-6, -192]]}] : []),
        ...(r.birrete ? [{nombre: "birrete", color: P.tinta, borde: B, poligono: [[-12, -224], [-10, -238], [6, -242], [20, -236], [22, -224]]}] : []),
    ]};
    const torso = {nombre: "torso", color: r.ropa, borde: B, poligono: [[-13, -186], [10, -186], [14, -176], [13, -112], [-13, -112], [-15, -150]],
        partes: [tramado("torso_trama", [[-13, -184], [-2, -184], [-2, -114], [-13, -114]], {angulo: 70, sep: 5}),
            ...(r.cinto ? [{nombre: "cinto", color: r.cinto, borde: B, poligono: [[-13, -118], [13, -118], [13, -113], [-13, -113]]}] : [])]};
    // falda larga (mujeres) o toga (medicos): cubre las piernas; se mece con el baile (pivote en la cintura)
    const largo = r.falda === "toga" ? -2 : -10;
    const falda = r.falda ? [{nombre: "falda", pivote: [0, -114], color: r.ropa, borde: B, poligono: [[-14, -116], [13, -116], [24, largo], [16, largo + 3], [4, largo], [-8, largo + 3], [-22, largo]],
        partes: [tramado("falda_trama", [[-14, -114], [-2, -114], [-6, largo], [-21, largo]], {angulo: 80, sep: 5}),
            ...[[-4, 0.7], [8, 0.6]].map(([x, g], k) => trazo(`falda_pliegue${k}`, [[x * 0.4, -112], [x, largo + 2]], g, P.tintaSuave)),
            ...(r.delantal ? [{nombre: "delantal", color: r.delantal, borde: B, poligono: [[2, -114], [13, -114], [20, -40], [8, -36]]}] : [])]}] : [];
    return [{nombre: "cuerpo", pivote: [0, -106], partes: [brazo("tras", true), pierna("tras", true), torso, pierna("del", false), ...falda, cabeza, brazo("del", false)]}];
}
const NEUTRO = Object.fromEntries([["cuerpo", {y: 0, rotacion: 0}], ["cabeza", {rotacion: 0}], ["falda", {rotacion: 0}],
    ...["del", "tras"].flatMap((id) => [[`muslo_${id}`, {rotacion: 0}], [`espinilla_${id}`, {rotacion: 0}], [`brazo_${id}`, {rotacion: 0}], [`antebrazo_${id}`, {rotacion: -6}]])]);
// golpe de marioneta: va rapido y se queda (|seno|^0,35 con su signo): movimiento rigido, sin gracia
const tic = (p) => Math.sign(S(p)) * Math.abs(S(p)) ** 0.35;
const piernas = (p, a = 22, b = 28) => ({muslo_del: {rotacion: -a * S(p)}, espinilla_del: {rotacion: b * max0(S(p))}, muslo_tras: {rotacion: a * S(p)}, espinilla_tras: {rotacion: b * max0(-S(p))}});
// baile de la epidemia: brazos que suben y bajan a golpes, rodillas que se levantan, cabeza ladeada sin expresion
const baile = (p, k = 1) => ({
    brazo_del: {rotacion: -95 - 55 * k * tic(p)}, antebrazo_del: {rotacion: -35 + 25 * tic(p + 1)},
    brazo_tras: {rotacion: -95 + 55 * k * tic(p)}, antebrazo_tras: {rotacion: -35 - 25 * tic(p + 1)},
    muslo_del: {rotacion: -45 * k * max0(tic(p))}, espinilla_del: {rotacion: 70 * k * max0(tic(p))},
    muslo_tras: {rotacion: -45 * k * max0(-tic(p))}, espinilla_tras: {rotacion: 70 * k * max0(-tic(p))},
    cuerpo: {y: -7 * k * Math.abs(tic(p)), rotacion: 5 * k * tic(p)}, cabeza: {rotacion: 12 * tic(p + 0.6)}, falda: {rotacion: -8 * k * tic(p)}});
const ACCIONES = [
    {nombre: "Quieto", dur: 2000, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {y: -0.6 * S(p)}, cabeza: {rotacion: 1.2 * S(p)}, brazo_del: {rotacion: 2 * S(p)}, brazo_tras: {rotacion: -2 * S(p)}}; }},
    {nombre: "Caminar", dur: 1000, pose: (tl, d) => { const p = fase(tl, d);
        return {...piernas(p), brazo_del: {rotacion: 16 * S(p)}, brazo_tras: {rotacion: -16 * S(p)}, cuerpo: {y: -2 * Math.abs(C(p))}, falda: {rotacion: 3 * S(p)}}; }},
    {nombre: "Bailar", dur: 1200, pose: (tl, d) => baile(fase(tl, d))},
    {nombre: "Bailar frenético", dur: 700, pose: (tl, d) => baile(fase(tl, d), 1.35)},
    // tres bailes mas, para que la multitud no se mueva igual
    // giro: los brazos dan vueltas como un molino (desfasados), el torso se mece, pisotones alternados
    {nombre: "Bailar giro", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -90 + 80 * S(p)}, antebrazo_del: {rotacion: -30 + 30 * C(p)}, brazo_tras: {rotacion: -90 + 80 * S(p + PI)}, antebrazo_tras: {rotacion: -30 + 30 * C(p + PI)},
            muslo_del: {rotacion: -30 * max0(tic(2 * p))}, espinilla_del: {rotacion: 45 * max0(tic(2 * p))}, muslo_tras: {rotacion: -30 * max0(-tic(2 * p))}, espinilla_tras: {rotacion: 45 * max0(-tic(2 * p))},
            cuerpo: {rotacion: 9 * S(p), y: -3 * Math.abs(S(2 * p))}, cabeza: {rotacion: -14 * S(p + 0.8)}, falda: {rotacion: -12 * S(p)}}; }},
    // saltos: brincos con los brazos tiesos a los lados; la cabeza da sacudidas
    {nombre: "Bailar saltos", dur: 900, pose: (tl, d) => { const p = fase(tl, d), sube = max0(S(p)) ** 0.6;
        return {cuerpo: {y: -22 * sube}, brazo_del: {rotacion: -35 - 20 * sube}, antebrazo_del: {rotacion: 10}, brazo_tras: {rotacion: 25 + 20 * sube}, antebrazo_tras: {rotacion: 10},
            muslo_del: {rotacion: -25 * sube}, espinilla_del: {rotacion: 40 * sube}, muslo_tras: {rotacion: 15 * sube}, espinilla_tras: {rotacion: 50 * sube},
            cabeza: {rotacion: 18 * tic(3 * p)}, falda: {rotacion: 10 * sube}}; }},
    // balanceo: lento y flojo, los brazos colgando, las rodillas que se doblan, la cabeza caida que va y viene
    {nombre: "Bailar balanceo", dur: 2200, pose: (tl, d) => { const p = fase(tl, d);
        return {cuerpo: {rotacion: 12 * S(p), y: 6 + 4 * Math.abs(S(p))}, brazo_del: {rotacion: 25 * S(p + 0.5)}, antebrazo_del: {rotacion: -10 + 15 * S(p)}, brazo_tras: {rotacion: 25 * S(p + 0.9)}, antebrazo_tras: {rotacion: -10},
            muslo_del: {rotacion: -14 + 10 * S(p)}, espinilla_del: {rotacion: 22}, muslo_tras: {rotacion: -14 - 10 * S(p)}, espinilla_tras: {rotacion: 22},
            cabeza: {rotacion: 22 + 14 * S(p + 1.2)}, falda: {rotacion: -10 * S(p)}}; }},
    // agotada: el mismo baile, mas chico y lento, con la cabeza caida
    {nombre: "Agotada", dur: 1800, pose: (tl, d) => { const b = baile(fase(tl, d), 0.45); b.cabeza = {rotacion: 24 + 5 * tic(fase(tl, d))}; b.cuerpo.y += 4; return b; }},
    // cae de espaldas (una vez) y queda en el suelo
    // cae como un TRAPO (no como un maniqui): primero se le doblan las rodillas, despues se desploma flojo (brazos y cabeza
    // sueltos, que se quedan atras) y al final rebota un poco y queda tirado, desarmado. Una vez (queda en la ultima pose).
    {nombre: "Caer", dur: 1600, pose: (tl) => {
        const t = tl / 1000;
        const dobla = lim(t / 0.3), d2 = dobla * dobla;                             // 0..0,3 s: las rodillas ceden
        const cae = lim((t - 0.22) / 0.42), g = cae * cae;                          // 0,22..0,64 s: se desploma (con gravedad)
        const rebote = t > 0.64 ? Math.exp(-(t - 0.64) * 7) * S((t - 0.64) * 18) : 0;   // rebote amortiguado al tocar el suelo
        const flojo = t > 0.64 ? Math.exp(-(t - 0.64) * 5) * S((t - 0.64) * 13 + 1) : 0; // los miembros siguen moviendose un poco
        return {
            cuerpo: {y: 34 * d2 + 64 * g - 6 * rebote, rotacion: -84 * g + 5 * rebote},
            muslo_del: {rotacion: -55 * d2 + 30 * g + 6 * flojo}, espinilla_del: {rotacion: 95 * d2 - 35 * g + 8 * flojo},
            muslo_tras: {rotacion: -40 * d2 + 10 * g - 5 * flojo}, espinilla_tras: {rotacion: 80 * d2 - 5 * g},
            // los brazos caen y se quedan atras al desplomarse (trapo), y quedan abiertos en el suelo
            brazo_del: {rotacion: 15 * d2 - 75 * g + 20 * flojo}, antebrazo_del: {rotacion: -6 - 25 * g + 25 * flojo},
            brazo_tras: {rotacion: 10 * d2 - 45 * g - 15 * flojo}, antebrazo_tras: {rotacion: -6 + 20 * g - 20 * flojo},
            cabeza: {rotacion: 28 * d2 - 60 * g + 18 * rebote}, falda: {rotacion: -20 * g + 10 * flojo}};
    }},
    // cae hacia ADELANTE, de bruces (una vez): ceden las rodillas, el torso se va hacia adelante, los brazos caen por delante
    {nombre: "Caer adelante", dur: 1600, pose: (tl) => {
        const t = tl / 1000;
        const dobla = lim(t / 0.28), d2 = dobla * dobla;
        const cae = lim((t - 0.2) / 0.45), g = cae * cae;
        const rebote = t > 0.65 ? Math.exp(-(t - 0.65) * 7) * S((t - 0.65) * 18) : 0;
        const flojo = t > 0.65 ? Math.exp(-(t - 0.65) * 5) * S((t - 0.65) * 13 + 1) : 0;
        return {
            cuerpo: {y: 30 * d2 + 66 * g - 5 * rebote, rotacion: 86 * g - 4 * rebote},
            muslo_del: {rotacion: -50 * d2 + 55 * g + 5 * flojo}, espinilla_del: {rotacion: 90 * d2 - 60 * g + 6 * flojo},
            muslo_tras: {rotacion: -35 * d2 + 40 * g}, espinilla_tras: {rotacion: 75 * d2 - 30 * g - 6 * flojo},
            brazo_del: {rotacion: 10 * d2 - 70 * g + 18 * flojo}, antebrazo_del: {rotacion: -6 - 20 * g + 20 * flojo},
            brazo_tras: {rotacion: 5 * d2 - 100 * g - 12 * flojo}, antebrazo_tras: {rotacion: -6 - 10 * g},
            cabeza: {rotacion: 30 * d2 + 20 * g - 15 * rebote}, falda: {rotacion: 15 * g - 8 * flojo}};
    }},
    // cae como un TITERE al que le cortan los hilos (una vez): se desploma de golpe sobre una rodilla, la otra pierna doblada,
    // el torso volcado hacia adelante y la cabeza y los brazos colgando
    {nombre: "Caer títere", dur: 1400, pose: (tl) => {
        const t = tl / 1000;
        const cae = lim(t / 0.22), g = cae * cae;                                   // casi en seco: le cortaron los hilos
        const vuelca = lim((t - 0.18) / 0.35), v = 1 - (1 - vuelca) ** 2;            // el torso se vuelca hacia adelante
        const rebote = t > 0.22 ? Math.exp(-(t - 0.22) * 8) * S((t - 0.22) * 22) : 0;
        const cuelga = t > 0.4 ? Math.exp(-(t - 0.4) * 4) * S((t - 0.4) * 10) : 0;  // brazos y cabeza se mecen colgando
        return {
            cuerpo: {y: 58 * g - 5 * rebote, rotacion: 52 * v},
            muslo_del: {rotacion: -95 * g}, espinilla_del: {rotacion: 150 * g},       // rodilla en el suelo, la tibia atras
            muslo_tras: {rotacion: 25 * g - 52 * v}, espinilla_tras: {rotacion: 95 * g},
            brazo_del: {rotacion: -52 * v + 14 * cuelga}, antebrazo_del: {rotacion: -2 + 8 * cuelga},
            brazo_tras: {rotacion: -46 * v - 12 * cuelga}, antebrazo_tras: {rotacion: -2},
            cabeza: {rotacion: 62 * v + 10 * cuelga}, falda: {rotacion: -22 * g - 30 * v}};
    }},
    // mirar espantado: mano a la boca
    {nombre: "Espanto", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -62}, antebrazo_del: {rotacion: -146}, cabeza: {rotacion: -6 + 2 * S(p)}, cuerpo: {y: -0.6 * S(p)}}; }},
    {nombre: "Señalar", dur: 1000, pose: (tl) => { const a = lim(tl / 250); return {brazo_del: {rotacion: -88 * a}, antebrazo_del: {rotacion: -4}, cabeza: {rotacion: -4 * a}}; }},
    // discutir (medicos): un brazo que sube y baja explicando, la cabeza asiente
    {nombre: "Discutir", dur: 1400, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -70 - 25 * S(p)}, antebrazo_del: {rotacion: -60 - 20 * S(2 * p)}, cabeza: {rotacion: 5 * S(2 * p)}, cuerpo: {y: -0.8 * S(p)}}; }},
    // tocar el tambor (el tambor va en la cadera; la mano golpea)
    {nombre: "Tambor", dur: 500, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -30 - 10 * tic(p)}, antebrazo_del: {rotacion: -70 + 28 * max0(tic(p))}, brazo_tras: {rotacion: -20}, antebrazo_tras: {rotacion: -60}, cuerpo: {y: -1.5 * Math.abs(S(p))}, cabeza: {rotacion: 3 * S(p)}}; }},
    // tocar la flauta: las dos manos a la boca, la cabeza se mece
    {nombre: "Flauta", dur: 1200, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -78}, antebrazo_del: {rotacion: -62}, brazo_tras: {rotacion: -70}, antebrazo_tras: {rotacion: -78}, cabeza: {rotacion: -4 + 4 * S(p)}, cuerpo: {y: -1 * S(2 * p)}}; }},
    {nombre: "Martillar", dur: 600, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -60 - 50 * max0(S(p))}, antebrazo_del: {rotacion: -40 - 40 * max0(S(p))}, cabeza: {rotacion: 8}, cuerpo: {rotacion: 6, y: 2}}; }},
    // sentado en la carreta
    {nombre: "Sentado", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
        return {cuerpo: {y: 52 - 0.6 * S(p)}, muslo_del: {rotacion: -90}, espinilla_del: {rotacion: 90}, muslo_tras: {rotacion: -86}, espinilla_tras: {rotacion: 86},
            brazo_del: {rotacion: -20}, brazo_tras: {rotacion: -16}, cabeza: {rotacion: 18 + 2 * S(p)}, falda: {rotacion: -60}}; }},
];
// accesorios en la mano (van dentro del antebrazo, siguen el gesto)
const TAMBOR_PALILLO = () => [{nombre: "palillo", color: P.sepiaOsc, borde: P.tinta, poligono: [[-1.5, -104], [1.5, -104], [12, -80], [9, -78]]}];
const MARTILLO = () => [{nombre: "martillo", partes: [{nombre: "martillo_mango", color: P.sepia, borde: P.tinta, poligono: [[-1.5, -100], [1.5, -100], [3, -70], [0, -70]]},
    {nombre: "martillo_cabeza", color: P.grisOsc, borde: P.tinta, poligono: [[-6, -76], [9, -76], [9, -68], [-6, -68]]}]}];
const LIBRO = () => [{nombre: "libro", color: P.rojizo, borde: P.tinta, poligono: [[-8, -112], [10, -112], [10, -96], [-8, -96]], partes: [
    {nombre: "libro_hojas", color: P.papel, borde: T0, poligono: [[-6, -110], [9, -110], [9, -108], [-6, -108]]}]}];
const FLAUTA = () => [{nombre: "flauta", color: P.sepiaClaro, borde: P.tinta, poligono: [[-2, -106], [2, -108], [30, -150], [27, -152]]}];
const ROPA = {
    "Frau Troffea": {ropa: "#8f8572", manga: "#8f8572", mangaLejos: "#776e5d", calzas: "#6f6555", calzasLejos: "#5e5547", falda: "larga", tocado: "#e8dfcc", delantal: "#cdbf9f"},
    "Vecina": {ropa: "#7a6b8a", manga: "#7a6b8a", mangaLejos: "#645775", calzas: "#5e5547", calzasLejos: "#4f473c", falda: "larga", tocado: "#e0d6c0"},
    "Vecino": {ropa: P.verde, manga: P.verde, mangaLejos: P.verdeOsc, calzas: "#8a5a3a", calzasLejos: "#6e472e", bonete: P.sepiaOsc, pelo: P.sepiaOsc, cinto: P.sepiaOsc},
    "Vecino viejo": {ropa: P.azul, manga: P.azul, mangaLejos: P.azulOsc, calzas: P.grisOsc, calzasLejos: "#45443e", capucha: P.sepia, barba: true, pelo: P.grisClaro, cinto: P.tinta},
    // mas gente del pueblo (para la multitud)
    "Vecina joven": {ropa: "#8a6a5a", manga: "#8a6a5a", mangaLejos: "#735647", calzas: "#5e5547", calzasLejos: "#4f473c", falda: "larga", pelo: "#6a4a2a"},
    "Mozo": {ropa: "#9a8a5a", manga: "#9a8a5a", mangaLejos: "#7e7048", calzas: P.azulOsc, calzasLejos: "#30363e", pelo: P.sepiaOsc, cinto: P.tinta},
    "Anciana": {ropa: "#5a5a62", manga: "#5a5a62", mangaLejos: "#48484f", calzas: "#3e3a36", calzasLejos: "#33302c", falda: "larga", tocado: "#d6d0c0", delantal: "#8a8270"},
    "Médico": {ropa: P.tinta, manga: "#3a2e24", mangaLejos: "#2a2018", calzas: P.tinta, calzasLejos: P.tinta, falda: "toga", birrete: true, barba: true, pelo: P.grisOsc, prop: LIBRO},
    "Médico joven": {ropa: "#5a2a26", manga: "#5a2a26", mangaLejos: "#46201c", calzas: P.tinta, calzasLejos: P.tinta, falda: "toga", birrete: true, pelo: P.sepiaOsc},
    "Tamborilero": {ropa: P.ocre, manga: P.ocre, mangaLejos: "#9a7232", calzas: "#7a3e34", calzasLejos: "#62322a", bonete: P.verdeOsc, pelo: P.sepiaOsc, cinto: P.tinta, prop: TAMBOR_PALILLO, tambor: true},
    "Flautista": {ropa: "#6a7a70", manga: "#6a7a70", mangaLejos: "#55635a", calzas: P.ocre, calzasLejos: "#9a7232", bonete: P.rojizo, pelo: P.sepia, cinto: P.tinta, prop: FLAUTA},
    "Carpintero": {ropa: P.sepiaClaro, manga: P.sepiaClaro, mangaLejos: P.sepia, calzas: P.grisOsc, calzasLejos: "#45443e", capucha: P.verdeOsc, pelo: P.sepiaOsc, cinto: P.tinta, prop: MARTILLO},
};
function asset_persona(nombre) {
    const r = ROPA[nombre], partes = persona(r);
    if (r.tambor) {   // tambor colgado en la cadera (dentro del cuerpo, delante)
        partes[0].partes.push({nombre: "tambor", partes: [
            {nombre: "tambor_cuerpo", color: P.rojizo, borde: P.tinta, poligono: [[4, -132], [30, -132], [30, -102], [4, -102]], partes: [
                ...[0, 1, 2, 3].map((k) => trazo(`tambor_cuerda${k}`, [[4 + k * 7, -132], [11 + k * 7, -102]], 0.9, P.papel))]},
            {nombre: "tambor_parche", en: [17, -132], elipse: [13, 3], color: P.papel, borde: P.tinta}]});
    }
    return conAcciones(nombre, partes, ACCIONES, NEUTRO, {enganches: {mano: {parte: "antebrazo_del", en: [0, -104]}, mano_tras: {parte: "antebrazo_tras", en: [0, -104]}}});
}

// ================================================================== OBJETOS
// zapatos rojos (el unico rojo fuerte del video)
const asset_zapatos = () => ({tipo: "asset", nombre: "Zapatos rojos", partes: [{nombre: "zapatos", partes: [
    ...[[-14, 0, 0.92], [12, 3, 1]].map(([x, y, e], k) => ({nombre: `zapato${k}`, partes: [
        {nombre: `zapato${k}_cuerpo`, color: P.rojo, borde: P.rojoOsc, poligono: pts2([[x - 16 * e, y], [x - 16 * e, y - 9 * e], [x - 8 * e, y - 13 * e], [x + 4 * e, y - 10 * e], [x + 18 * e, y - 5 * e], [x + 20 * e, y]])},
        {nombre: `zapato${k}_boca`, color: P.rojoOsc, borde: T0, poligono: pts2([[x - 13 * e, y - 9 * e], [x - 3 * e, y - 11 * e], [x - 4 * e, y - 8 * e], [x - 12 * e, y - 7 * e]])},
        {nombre: `zapato${k}_brillo`, color: "rgba(255,220,220,0.5)", borde: T0, poligono: pts2([[x + 4 * e, y - 8 * e], [x + 14 * e, y - 5 * e], [x + 13 * e, y - 4 * e], [x + 4 * e, y - 6.5 * e]])}]}))]}]});
// un solo zapato (para el final)
const asset_zapato = () => ({tipo: "asset", nombre: "Zapato rojo", partes: [{nombre: "zapato", partes: [
    {nombre: "zapato_cuerpo", color: P.rojo, borde: P.rojoOsc, poligono: [[-16, 0], [-16, -9], [-8, -13], [4, -10], [18, -5], [20, 0]]},
    {nombre: "zapato_boca", color: P.rojoOsc, borde: T0, poligono: [[-13, -9], [-3, -11], [-4, -8], [-12, -7]]},
    {nombre: "zapato_brillo", color: "rgba(255,220,220,0.5)", borde: T0, poligono: [[4, -8], [14, -5], [13, -4], [4, -6.5]]}]}]});
// vela con llama que tiembla (formas en bucle; el compilador le da al asset la duracion del bucle)
const asset_vela = () => ({tipo: "asset", nombre: "Vela", partes: [{nombre: "vela", partes: [
    {nombre: "vela_halo", en: [0, -46], circulo: {r: 46, lados: 24}, mezcla: "suma", borde: T0,
        degradado: radial([0, 0], 46, [[0, "rgba(255,200,110,0.45)"], [1, "rgba(255,170,60,0)"]]), claves: {opacidad: [[0, 0.85, "suave"], [700, 1, "suave"], [1400, 0.85]]}, bucle: "repetir"},
    {nombre: "vela_cera", color: "#e9e0c8", borde: P.tinta, poligono: [[-4, 0], [4, 0], [4, -32], [-4, -32]]},
    {nombre: "vela_llama", color: "#ffcf5a", borde: T0, poligono: [[-3, -33], [-1.5, -41], [0, -46], [1.5, -41], [3, -33]],
        formas: {b: {poligono: [[-3, -33], [-2.4, -40], [0.8, -47], [2, -40], [3, -33]]}}, claves: {forma: [[0, ""], [350, "b"], [700, ""]]}, bucle: "repetir"}]}]});
// escenario de madera (frente al mercado): tablas, patas, escalera
function asset_escenario() {
    const W = 220, H = 70;
    return {tipo: "asset", nombre: "Escenario", partes: [{nombre: "escenario", partes: [
        ...[-W + 10, -W / 3, W / 3, W - 10].map((x, k) => ({nombre: `pata${k}`, color: P.sepiaOsc, borde: P.tinta, poligono: [[x - 6, 0], [x + 6, 0], [x + 6, -H], [x - 6, -H]]})),
        {nombre: "cruz1", partes: [trazo("cruz1a", [[-W + 10, -6], [-W / 3, -H + 6]], 3, P.sepiaOsc), trazo("cruz1b", [[W / 3, -6], [W - 10, -H + 6]], 3, P.sepiaOsc)]},
        {nombre: "tablado", color: P.sepia, borde: P.tinta, poligono: [[-W - 8, -H], [W + 8, -H], [W + 8, -H - 14], [-W - 8, -H - 14]], partes: [
            ...Array.from({length: 9}, (_, k) => trazo(`tabla${k}`, [[-W + k * 55 - 6, -H], [-W + k * 55 - 6, -H - 14]], 1, P.tintaSuave)),
            tramado("tablado_trama", [[-W - 8, -H], [W + 8, -H], [W + 8, -H - 6], [-W - 8, -H - 6]], {angulo: 0, sep: 3})]},
        {nombre: "escalera", partes: [
            ...[0, 1, 2, 3].map((k) => ({nombre: `escalon${k}`, color: P.sepiaClaro, borde: P.tinta, poligono: [[W + 8 + k * 14, -H + k * 17.5], [W + 30 + k * 14, -H + k * 17.5], [W + 30 + k * 14, -H + k * 17.5 + 5], [W + 8 + k * 14, -H + k * 17.5 + 5]]})),
            trazo("larguero", [[W + 6, -H - 2], [W + 66, 0]], 3, P.sepiaOsc)]},
        // banderolas
        ...[-W + 10, W - 10].map((x, k) => ({nombre: `mastil${k}`, partes: [trazo(`mastil${k}_palo`, [[x, -H - 14], [x, -H - 120]], 3, P.sepiaOsc),
            {nombre: `banderola${k}`, color: k ? P.ocre : P.verde, borde: P.tinta, poligono: [[x, -H - 118], [x + 40 * (k ? -1 : 1), -H - 108], [x, -H - 98]],
                pivote: [x, -H - 108], claves: {rotacion: [[0, -4, "suave"], [900, 4, "suave"], [1800, -4]]}, bucle: "repetir"}]})),
    ]}], enganches: {tablado: {parte: "tablado", en: [0, -H - 14]}}};
}
// carreta con caballo (grabado): el caballo camina, las ruedas giran; enganche "carga" para los que van sentados
function asset_carreta() {
    const rueda = (id, x) => ({nombre: `rueda_${id}`, en: [x, -30], pivote: [0, 0], partes: [
        {nombre: `aro_${id}`, circulo: {r: 30, lados: 24}, color: T0, borde: P.tinta},
        {nombre: `llanta_${id}`, circulo: {r: 28, lados: 24}, color: T0, borde: P.sepiaOsc},
        ...Array.from({length: 8}, (_, k) => ({nombre: `rayo_${id}${k}`, rotacion: k * 22.5, color: P.sepiaOsc, borde: T0, poligono: [[-1.4, -28], [1.4, -28], [1.4, 28], [-1.4, 28]]})),
        {nombre: `cubo_${id}`, circulo: {r: 5, lados: 10}, color: P.sepiaOsc, borde: P.tinta}]});
    const pata = (id, x, lejos) => ({nombre: `pata_${id}`, pivote: [x, -72], color: lejos ? P.sepiaOsc : P.sepia, borde: P.tinta,
        poligono: [[x - 5, -74], [x + 5, -74], [x + 3, -4], [x - 3, -4]], partes: [{nombre: `casco_${id}`, color: P.tinta, borde: T0, poligono: [[x - 4, -6], [x + 5, -6], [x + 6, 0], [x - 5, 0]]}]});
    const caballo = {nombre: "caballo", partes: [
        pata("tl", 110, true), pata("dl", 190, true),
        {nombre: "caballo_cuerpo", color: P.sepia, borde: P.tinta, poligono: [[96, -118], [130, -128], [180, -126], [206, -116], [208, -84], [180, -72], [110, -72], [92, -86]], partes: [
            tramado("caballo_trama", [[100, -100], [200, -100], [200, -76], [100, -76]], {angulo: 30, sep: 5})]},
        {nombre: "caballo_cola", pivote: [94, -112], color: P.sepiaOsc, borde: P.tinta, poligono: [[96, -114], [80, -100], [74, -70], [82, -72], [92, -96]],
            claves: {rotacion: [[0, -4, "suave"], [800, 6, "suave"], [1600, -4]]}, bucle: "repetir"},
        pata("tc", 118, false), pata("dc", 198, false),
        {nombre: "caballo_cabeza", pivote: [204, -120], color: P.sepia, borde: P.tinta, poligono: [[196, -122], [212, -158], [226, -164], [250, -136], [246, -126], [228, -134], [214, -112]], partes: [
            {nombre: "caballo_crin", color: P.sepiaOsc, borde: P.tinta, poligono: [[196, -122], [210, -160], [214, -156], [204, -120]]},
            {nombre: "caballo_ojo", en: [228, -150], circulo: {r: 1.8, lados: 8}, color: P.tinta},
            {nombre: "caballo_oreja", color: P.sepia, borde: P.tinta, poligono: [[218, -162], [220, -176], [226, -163]]}]},
        trazo("varas", [[60, -84], [206, -98]], 3, P.sepiaOsc)]};
    const partes = [{nombre: "carreta", partes: [
        rueda("tras", -70),
        {nombre: "caja", color: P.sepiaClaro, borde: P.tinta, poligono: [[-130, -40], [60, -40], [66, -84], [-136, -84]], partes: [
            ...[0, 1, 2].map((k) => trazo(`tablon${k}`, [[-134, -54 - k * 10], [64, -54 - k * 10]], 1, P.tintaSuave)),
            tramado("caja_trama", [[-130, -40], [60, -40], [62, -52], [-132, -52]], {angulo: 60, sep: 5})]},
        rueda("del", 20),
        caballo]}];
    const ACC = [
        {nombre: "Quieto", dur: 1600, pose: (tl, d) => ({caballo_cabeza: {rotacion: 3 * S(fase(tl, d))}})},
        {nombre: "Andar", dur: 1200, pose: (tl, d) => { const p = fase(tl, d);
            return {rueda_tras: {rotacion: 360 * tl / d}, rueda_del: {rotacion: 360 * tl / d}, caja: {y: -1 * Math.abs(S(2 * p))},
                pata_dc: {rotacion: -22 * S(p)}, pata_tl: {rotacion: -22 * S(p)}, pata_dl: {rotacion: 22 * S(p)}, pata_tc: {rotacion: 22 * S(p)}, caballo_cabeza: {rotacion: 4 * S(2 * p)}}; }},
    ];
    return conAcciones("Carreta", partes, ACC, {rueda_tras: {rotacion: 0}, rueda_del: {rotacion: 0}, caja: {y: 0}, caballo_cabeza: {rotacion: 0},
        pata_dc: {rotacion: 0}, pata_dl: {rotacion: 0}, pata_tc: {rotacion: 0}, pata_tl: {rotacion: 0}}, {enganches: {carga: {parte: "caja", en: [-40, -60]}}});
}
// figura de madera de San Vito (en la gruta)
const asset_santo = () => ({tipo: "asset", nombre: "Figura de San Vito", partes: [{nombre: "santo", partes: [
    {nombre: "peana", color: P.sepiaOsc, borde: P.tinta, poligono: [[-22, 0], [22, 0], [18, -14], [-18, -14]]},
    {nombre: "santo_manto", color: "#7a5a3a", borde: P.tinta, poligono: [[-16, -14], [16, -14], [12, -80], [0, -88], [-12, -80]], partes: [
        tramado("santo_trama", [[-16, -14], [0, -14], [0, -84], [-12, -80]], {angulo: 75, sep: 4})]},
    {nombre: "santo_cara", en: [0, -98], elipse: [9, 11], color: "#c9a878", borde: P.tinta},
    {nombre: "santo_aureola", en: [0, -100], circulo: {r: 16, lados: 20}, color: T0, borde: P.ocre},
    {nombre: "santo_palma", color: P.verdeOsc, borde: P.tinta, poligono: [[10, -40], [14, -40], [24, -92], [20, -92]]}]}]});

// ================================================================== FONDOS (vertical; suelo en y = 0, x de -460 a 460)
const X0 = -460, X1 = 460;
const cielo = (n, c) => ({nombre: `${n}_cielo`, rect: [X0, -1150, X1, 0], borde: T0, degradado: lineal([0, -1150], [0, 0], c)});
// casa de entramado (fachada con hastial), x = centro, w ancho, h alto de la pared
function casa(n, x, w, h, {pared = P.papelOsc, viga = P.sepiaOsc, techo = P.rojizo, luz = false, oscuro = false} = {}) {
    const x0 = x - w / 2, x1 = x + w / 2, partes = [
        {nombre: `${n}_pared`, color: pared, borde: P.tinta, poligono: [[x0, 0], [x0, -h], [x1, -h], [x1, 0]]},
        tramado(`${n}_trama`, [[x0, 0], [x0, -h], [x1, -h], [x1, 0]], {angulo: 75, sep: oscuro ? 5 : 9, color: oscuro ? "rgba(20,16,12,0.45)" : P.trama, max: 40}),
        // vigas: horizontales, verticales y cruces de San Andres
        ...[0.33, 0.66].map((u, k) => trazo(`${n}_vh${k}`, [[x0, -h * u], [x1, -h * u]], 4, viga)),
        ...[0, 0.5, 1].map((u, k) => trazo(`${n}_vv${k}`, [[x0 + w * u, 0], [x0 + w * u, -h]], 4, viga)),
        trazo(`${n}_cruz1`, [[x0, -h * 0.66], [x0 + w / 2, -h]], 3, viga), trazo(`${n}_cruz2`, [[x0 + w / 2, -h * 0.66], [x1, -h]], 3, viga),
        // ventanas
        ...[0.25, 0.75].map((u, k) => ({nombre: `${n}_ventana${k}`, color: luz && k === 0 ? "#e8b45a" : (oscuro ? "#141218" : "#3a3028"), borde: P.tinta,
            poligono: [[x0 + w * u - 12, -h * 0.5], [x0 + w * u + 12, -h * 0.5], [x0 + w * u + 12, -h * 0.5 + 28], [x0 + w * u - 12, -h * 0.5 + 28]]})),
        {nombre: `${n}_puerta`, color: oscuro ? "#141218" : "#4a3828", borde: P.tinta, poligono: [[x - 14, 0], [x - 14, -48], [x, -56], [x + 14, -48], [x + 14, 0]]},
        // hastial (techo a dos aguas, empinado)
        {nombre: `${n}_techo`, color: techo, borde: P.tinta, poligono: [[x0 - 8, -h], [x, -h - w * 0.9], [x1 + 8, -h]]},
        tramado(`${n}_techo_trama`, [[x0 - 8, -h], [x, -h - w * 0.9], [x1 + 8, -h]], {angulo: -20, sep: 6, color: oscuro ? "rgba(10,8,6,0.5)" : "rgba(42,32,24,0.4)", max: 30}),
    ];
    return {nombre: n, partes};
}
const adoquines = (n, color = P.papelSombra, oscuro = false) => ({nombre: n, partes: [
    {nombre: `${n}_suelo`, rect: [X0, 0, X1, 520], borde: T0, degradado: lineal([0, 0], [0, 520], oscuro ? [[0, "#3a3a42"], [1, "#1c1c22"]] : [[0, color], [1, P.sepiaClaro]])},
    ...Array.from({length: 7}, (_, k) => trazo(`${n}_fila${k}`, [[X0, 14 + k * k * 9], [X1, 14 + k * k * 9]], 1, oscuro ? "rgba(10,10,14,0.6)" : P.tintaSuave)),
    ...Array.from({length: 22}, (_, k) => { const fila = k % 6, y0 = 14 + fila * fila * 9, y1 = 14 + (fila + 1) * (fila + 1) * 9, x = X0 + ((k * 137) % 900);
        return trazo(`${n}_junta${k}`, [[x, y0], [x + (x / 10), y1]], 0.9, oscuro ? "rgba(10,10,14,0.5)" : P.tintaSuave); })]});
const lineasCielo = (n, y0, y1, color, sep = 14) => tramado(n, [[X0, y0], [X1, y0], [X1, y1], [X0, y1]], {angulo: 0, sep, grueso: 0.8, color, max: 70});
function fondo(nombre, partes) { return {tipo: "asset", nombre, partes: [{nombre: nombre.toLowerCase().normalize("NFD").replace(/[^a-z]+/g, "_"), partes}]}; }
// catedral de Estrasburgo (una sola torre con aguja), lejos
const catedral = (x, y, e) => ({nombre: "catedral", partes: [
    {nombre: "catedral_nave", color: "#b9a183", borde: P.tinta, poligono: pts2([[x - 150 * e, y], [x - 150 * e, y - 170 * e], [x + 40 * e, y - 170 * e], [x + 40 * e, y]])},
    {nombre: "catedral_rosetón", en: [x - 55 * e, y - 120 * e], circulo: {r: 26 * e, lados: 18}, color: "#8a6a48", borde: P.tinta},
    {nombre: "catedral_torre", color: "#b49a7a", borde: P.tinta, poligono: pts2([[x + 40 * e, y], [x + 40 * e, y - 330 * e], [x + 110 * e, y - 330 * e], [x + 110 * e, y]])},
    {nombre: "catedral_aguja", color: "#a88e6e", borde: P.tinta, poligono: pts2([[x + 40 * e, y - 330 * e], [x + 75 * e, y - 560 * e], [x + 110 * e, y - 330 * e]])},
    tramado("catedral_trama", pts2([[x + 40 * e, y], [x + 40 * e, y - 330 * e], [x + 75 * e, y - 560 * e], [x + 110 * e, y - 330 * e], [x + 110 * e, y]]), {angulo: 80, sep: 6, max: 40}),
    ...[0, 1, 2].map((k) => ({nombre: `catedral_arco${k}`, color: "#6a5238", borde: P.tinta, poligono: pts2([[x + (-130 + k * 60) * e, y], [x + (-130 + k * 60) * e, y - 60 * e], [x + (-110 + k * 60) * e, y - 78 * e], [x + (-90 + k * 60) * e, y - 60 * e], [x + (-90 + k * 60) * e, y]])}))]});
// colinas y arboles de grabado (copa redonda con tramas)
const arbol = (n, x, y, e = 1) => ({nombre: n, partes: [trazo(`${n}_tronco`, [[x, y], [x, y - 40 * e]], 4 * e, P.sepiaOsc),
    {nombre: `${n}_copa`, en: [x, y - 62 * e], elipse: [26 * e, 30 * e], color: P.verde, borde: P.tinta},
    tramado(`${n}_trama`, pts2([[x - 22 * e, y - 50 * e], [x, y - 40 * e], [x + 22 * e, y - 50 * e], [x + 10 * e, y - 30 * e], [x - 10 * e, y - 30 * e]]), {angulo: 60, sep: 4, max: 10})]});
const FONDOS = [
    // calle de Estrasburgo de noche (gancho y cierre): casas de entramado a los dos lados, luna
    fondo("Fondo calle de noche", [
        cielo("cno", [[0, "#1c2028"], [0.7, "#353a46"], [1, "#454a56"]]),
        lineasCielo("cno_lineas", -1150, -380, "rgba(10,12,16,0.35)", 16),
        {nombre: "cno_luna", en: [120, -820], circulo: {r: 34, lados: 24}, color: "#e9dfc4", borde: P.tinta, partes: [
            {nombre: "cno_luna_halo", circulo: {r: 70, lados: 24}, color: "rgba(233,223,196,0.12)", borde: T0}]},
        casa("cno_casa_l1", -360, 170, 300, {oscuro: true, pared: "#5a5650", techo: "#3e2e28"}), casa("cno_casa_l2", -190, 150, 360, {oscuro: true, pared: "#625e56", techo: "#46342c", luz: true}),
        casa("cno_casa_r1", 360, 170, 330, {oscuro: true, pared: "#5a5650", techo: "#3e2e28"}), casa("cno_casa_r2", 190, 150, 280, {oscuro: true, pared: "#625e56", techo: "#46342c"}),
        adoquines("cno_adoquines", P.papelSombra, true),
    ]),
    // plaza de Estrasburgo de dia, con la catedral al fondo
    fondo("Fondo plaza", [
        cielo("pla", [[0, "#d9caa8"], [0.7, "#ecdfc2"], [1, "#f3e8cf"]]),
        lineasCielo("pla_lineas", -1150, -700, "rgba(120,96,60,0.18)", 18),
        catedral(-40, -150, 1.05),
        // la plaza lejana: un suelo simple bajo la catedral (sin el, la iglesia parecia flotar)
        {nombre: "pla_suelo_lejos", color: "#c9b48e", borde: P.tinta, poligono: [[X0, -150], [X1, -150], [X1, 0], [X0, 0]]},
        trazo("pla_borde_lejos", [[X0, -150], [X1, -150]], 1.5, P.tintaSuave),
        casa("pla_casa1", -380, 160, 260), casa("pla_casa2", -230, 140, 220, {techo: "#7a5a3a"}),
        casa("pla_casa3", 240, 150, 240, {techo: "#7a5a3a"}), casa("pla_casa4", 390, 150, 290),
        adoquines("pla_adoquines"),
    ]),
    // camino a las montanas (las carretas hacia la gruta de San Vito, en los Vosgos)
    fondo("Fondo camino", [
        cielo("cam", [[0, "#cdbf9f"], [0.8, "#e6d8b8"], [1, "#efe3c6"]]),
        lineasCielo("cam_lineas", -1150, -600, "rgba(120,96,60,0.18)", 18),
        {nombre: "cam_montes_lejos", color: "#a8a28a", borde: P.tinta, poligono: [[X0, -120], [-360, -330], [-230, -240], [-90, -420], [60, -260], [200, -380], [340, -230], [X1, -300], [X1, 0], [X0, 0]]},
        tramado("cam_montes_trama", [[-90, -420], [60, -260], [60, 0], [-90, 0]], {angulo: 50, sep: 6, max: 40}),
        {nombre: "cam_colina", color: P.verde, borde: P.tinta, poligono: [[X0, -60], [-200, -150], [60, -90], [260, -170], [X1, -100], [X1, 0], [X0, 0]]},
        tramado("cam_colina_trama", [[-200, -150], [60, -90], [60, 0], [-200, 0]], {angulo: 30, sep: 7, max: 30}),
        ...[[-380, -50, 0.8], [-300, -70, 1], [330, -90, 0.9], [410, -60, 1.1]].map(([x, y, e], k) => arbol(`cam_arbol${k}`, x, y, e)),
        {nombre: "cam_suelo", rect: [X0, 0, X1, 520], borde: T0, degradado: lineal([0, 0], [0, 520], [[0, P.sepiaClaro], [1, P.sepia]])},
        // el sendero serpentea hacia las montanas, del color de la tierra (recto y claro parecia un triangulo de luz)
        {nombre: "cam_camino", color: "#a88a62", borde: P.tinta, poligono: [[-14, 0], [14, 0], [56, 70], [24, 150], [96, 290], [250, 520], [-230, 520], [-70, 290], [-118, 150], [-56, 70]]},
        ...[[-40, 120], [70, 230], [-150, 360], [160, 430]].map(([x, y], k) => ({nombre: `cam_piedra${k}`, en: [x, y], elipse: [9 + k * 2, 4 + k], color: P.sepiaOsc, borde: P.tinta})),
    ]),
    // gruta de San Vito: roca, boca oscura, velas; el suelo en y = 0
    fondo("Fondo gruta", [
        {nombre: "gru_fondo", rect: [X0, -1150, X1, 520], borde: T0, degradado: lineal([0, -1150], [0, 520], [[0, "#2a241e"], [1, "#16120e"]])},
        {nombre: "gru_roca", color: "#5a4c3e", borde: P.tinta, poligono: [[X0, -1150], [X1, -1150], [X1, 0], [300, 0], [280, -320], [200, -520], [60, -600], [-80, -590], [-220, -500], [-300, -300], [-310, 0], [X0, 0]]},
        tramado("gru_roca_trama1", [[X0, -1150], [-120, -1150], [-300, -300], [-310, 0], [X0, 0]], {angulo: 70, sep: 6, color: "rgba(10,8,6,0.4)", max: 50}),
        tramado("gru_roca_trama2", [[120, -1150], [X1, -1150], [X1, 0], [300, 0], [280, -320]], {angulo: 110, sep: 6, color: "rgba(10,8,6,0.4)", max: 50}),
        {nombre: "gru_luz", en: [0, -200], circulo: {r: 360, lados: 32}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 360, [[0, "rgba(255,190,100,0.28)"], [1, "rgba(255,160,60,0)"]])},
        {nombre: "gru_suelo", rect: [X0, 0, X1, 520], borde: T0, degradado: lineal([0, 0], [0, 520], [[0, "#4a3e32"], [1, "#1e1812"]])},
        {nombre: "gru_altar", color: "#7a6a58", borde: P.tinta, poligono: [[-90, 0], [90, 0], [90, -60], [-90, -60]], partes: [
            tramado("gru_altar_trama", [[-90, 0], [90, 0], [90, -60], [-90, -60]], {angulo: 80, sep: 5, max: 40})]},
    ]),
];

// ------------------------------------------------------------------ escritura de assets
const PERSONAS = Object.keys(ROPA);
const ASSETS = [...PERSONAS.map(asset_persona), asset_zapatos(), asset_zapato(), asset_vela(), asset_escenario(), asset_carreta(), asset_santo(), ...FONDOS];
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ------------------------------------------------------------------ galerias (para revisar la fase 2), cuadro vertical 720 x 1280
const VERT = {tamano: [720, 1280], centro: [360, 640]};
const etiqueta = (texto, desde, hasta) => ({texto, desde, hasta, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 32, color: P.tinta, fuente: "serif", velocidad: 0});
const accionesBaile = ["Quieto", "Caminar", "Bailar", "Bailar frenético", "Agotada", "Caer", "Espanto", "Señalar"];
const TS = 2600;
guardar("galeria_personajes.json", {
    tipo: "escena", nombre: "0. Galería de personajes", duracion: TS * accionesBaile.length + 2 * TS, precision: "decimal", camara: VERT,
    objetos: [
        {instancia: "Fondo plaza", nombre: "fondo", en: [360, 1000], plano: -10},
        // los cuatro del pueblo hacen todas las acciones (desfasados), los demas su oficio
        ...["Frau Troffea", "Vecina", "Vecino", "Vecino viejo"].map((n, i) => ({instancia: n, nombre: `p${i}`, en: [110 + i * 165, 1000], escala: 1.3,
            acciones: [...accionesBaile.map((a, k) => [k * TS + i * 120, a, a !== "Caer" && a !== "Señalar"]), [accionesBaile.length * TS, "Quieto"]]})),
        ...[["Médico", "Discutir"], ["Médico joven", "Discutir"], ["Tamborilero", "Tambor"], ["Flautista", "Flauta"], ["Carpintero", "Martillar"]].map(([n, a], i) => ({instancia: n, nombre: `o${i}`,
            en: [80 + i * 140, 1000], escala: 1.15, claves: {opacidad: [[0, 0], [accionesBaile.length * TS - 1, 0, "mantener"], [accionesBaile.length * TS, 1]]}, evento: a})),
    ],
    dialogos: [...accionesBaile.map((a, i) => etiqueta(a, i * TS + 100, (i + 1) * TS - 100)), etiqueta("Médicos, músicos y carpintero", accionesBaile.length * TS + 100, (accionesBaile.length + 2) * TS - 100)],
});
const nombresFondos = FONDOS.map((f) => f.nombre);
const TF = 2600;
guardar("galeria_fondos.json", {
    tipo: "escena", nombre: "0. Galería de fondos y objetos", duracion: TF * (nombresFondos.length + 1), precision: "decimal",
    camara: {...VERT, claves: {x: [[0, 360, "mantener"], ...nombresFondos.map((_, i) => [TF * (i + 1) - 1, 360 + i * 4000, "mantener"]), ...nombresFondos.map((_, i) => [TF * (i + 1), 360 + (i + 1) * 4000, "mantener"])].sort((a, b) => a[0] - b[0]).filter((k, i, l) => i === 0 || k[0] !== l[i - 1][0])}},
    objetos: [
        ...nombresFondos.map((n, i) => ({instancia: n, nombre: `fondo_${i}`, en: [360 + i * 4000, 1000], plano: -10})),
        {instancia: "Escenario", nombre: "escenario", en: [4360, 1000], escala: 1.1},
        {instancia: "Frau Troffea", nombre: "baila", padre: "escenario", enganche: "tablado", evento: "Bailar frenético", escala: 0.9},
        {instancia: "Carreta", nombre: "carreta", en: [8300, 1000], escala: 1.1, evento: "Andar"},
        {instancia: "Vecina", nombre: "en_carreta", padre: "carreta", enganche: "carga", evento: "Sentado", escala: 0.85, en: [0, 40]},
        {instancia: "Figura de San Vito", nombre: "santo", en: [12360, 940], escala: 1.4},
        {instancia: "Zapatos rojos", nombre: "zapatos", en: [12360, 990], escala: 1.6},
        {instancia: "Vela", nombre: "vela1", en: [12280, 940], escala: 1.3}, {instancia: "Vela", nombre: "vela2", en: [12440, 940], escala: 1.3},
        {instancia: "Zapato rojo", nombre: "zapato", en: [16360, 1040], escala: 2},
    ],
    dialogos: [...nombresFondos.map((n, i) => etiqueta(n, TF * i + 100, TF * (i + 1) - 100)), etiqueta("Zapato rojo (final)", TF * nombresFondos.length + 100, TF * (nombresFondos.length + 1) - 100)],
});
console.log(`escrito en ${DIR}: ${ASSETS.length} assets y 2 galerías`);
