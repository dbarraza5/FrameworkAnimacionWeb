// "Se lo devolvieron" (el caso Dahmer, TikTok vertical): documento/planeacion_dahmer.md y guion_dahmer.md.
// Fase 2: PAPEL RECORTADO SINIESTRO, paleta fria y urbana de 1991 (noche azul gris, luz de sodio de los faroles, luces
// de patrulla). Colores planos sin tinta ni tramas; ojos como huecos negros; cada persona con SU tono de piel (el racismo
// es parte de la historia). Dahmer: una figura alta y palida SIN RASGOS. Nada grafico.
// Todo mira a la derecha, pies en y = 0.
//   node herramientas/ejemplos/dahmer/generar.mjs   -> asset_NN.json + galeria_*.json + estilo_dahmer.json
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
const T0 = "rgba(0,0,0,0)";      // sin borde (el borde por defecto engruesa las partes finas)
const pts2 = (l) => l.map(([x, y]) => [r2(x), r2(y)]);
const trazo = (n, pts, g = 1.2, color) => {
    const ida = [], vuelta = [];
    for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * g / 2, ny = dx / l * g / 2;
        ida.push([pts[i][0] + nx, pts[i][1] + ny]); vuelta.push([pts[i][0] - nx, pts[i][1] - ny]);
    }
    return {nombre: n, color, borde: T0, poligono: pts2([...ida, ...vuelta.reverse()])};
};
const rect = (n, x0, y0, x1, y1, color, extra = {}) => ({nombre: n, color, borde: T0, poligono: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ...extra});

// ------------------------------------------------------------------ paleta
const P = {
    hueco: "#050505", boca: "#140c0c",
    sodio: "#e2bb62", sodioHalo: "rgba(226,187,98,0.16)",
    azulPat: "#3a6cff", rojoPat: "#ff2a32",
};

// ------------------------------------------------------------------ acciones (claves cada 50 ms, sin las que repiten)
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
    return {K, eventos: [ev("EventoGeneral", "Nodo_Default", 0, t), ...ventanas.map((v) => ev(v.nombre, "EventoGeneral", v.t0, v.t1))], total: t};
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

// ================================================================== PERSONAS DE 1991 (papel recortado siniestro)
// cadera en y -106; mira a la derecha. r: {piel, pielOsc, pelo, peloTipo, torso, manga, mangaLejos, pantalon, pantalonLejos,
// zapatos, gorra?, placa?, cinto?, manta?, esposas?, sinCara?, descalzo?}
function persona(r) {
    const pierna = (id, lejos) => ({nombre: `muslo_${id}`, pivote: [0, -106], color: lejos ? r.pantalonLejos : r.pantalon, borde: T0,
        poligono: [[-8, -112], [8, -112], [6, -58], [-6, -58]], partes: [
            {nombre: `espinilla_${id}`, pivote: [0, -58], color: lejos ? r.pantalonLejos : r.pantalon, borde: T0, poligono: [[-6, -60], [6, -60], [5, -6], [-5, -6]],
                partes: [r.descalzo ? {nombre: `zapato_${id}`, color: lejos ? r.pielOsc : r.piel, borde: T0, poligono: [[-5, -8], [5, -8], [14, -2], [14, 0], [-5, 0]]}
                    : {nombre: `zapato_${id}`, color: r.zapatos, borde: T0, poligono: [[-7, -9], [6, -9], [17, -3], [17, 0], [-7, 0]]}]}]});
    const brazo = (id, lejos) => ({nombre: `brazo_${id}`, pivote: [0, -176], color: lejos ? r.mangaLejos : r.manga, borde: T0,
        poligono: [[-7, -182], [7, -182], [6, -140], [-6, -140]], partes: [
            {nombre: `antebrazo_${id}`, pivote: [0, -141], color: lejos ? r.mangaLejos : r.manga, borde: T0, poligono: [[-6, -142], [6, -142], [5, -110], [-5, -110]],
                partes: [{nombre: `mano_${id}`, en: [0, -105], circulo: {r: 5.5, lados: 10}, color: lejos ? r.pielOsc : r.piel, borde: T0},
                    ...(id === "del" && r.esposas ? ESPOSAS() : [])]}]});
    const pelo = [], peloAtras = [];
    if (r.peloTipo === "corto") pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: [[-10, -212], [-6, -228], [8, -231], [20, -224], [19, -219], [6, -223], [-4, -217], [-9, -200]]});
    if (r.peloTipo === "rapado") pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: [[-9, -210], [-4, -226], [8, -229], [19, -223], [18, -220], [6, -225], [-4, -219], [-8, -202]]});
    if (r.peloTipo === "afro") peloAtras.push({nombre: "pelo_atras", en: [2, -218], elipse: [24, 22], color: r.pelo, borde: T0});
    if (r.peloTipo === "coleta") { pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: [[-10, -212], [-6, -228], [8, -232], [20, -225], [19, -219], [6, -224], [-4, -218], [-9, -202]]});
        peloAtras.push({nombre: "coleta", pivote: [-10, -218], color: r.pelo, borde: T0, poligono: [[-8, -222], [-20, -220], [-26, -196], [-22, -186], [-14, -200], [-8, -214]]}); }
    if (r.peloTipo === "largo") { pelo.push({nombre: "pelo", color: r.pelo, borde: T0, poligono: [[-10, -212], [-6, -229], [8, -232], [21, -224], [19, -218], [6, -223], [-4, -218], [-9, -204]]});
        peloAtras.push({nombre: "pelo_atras", color: r.pelo, borde: T0, poligono: [[-12, -226], [2, -232], [4, -200], [-2, -176], [-16, -176], [-18, -206]]}); }
    const cara = r.sinCara ? [] : [
        {nombre: "ojo", en: [15, -213], elipse: [3.4, 3.8], color: P.hueco, borde: T0},                 // hueco negro, sin brillo
        {nombre: "boca", pivote: [18, -198], color: P.boca, borde: T0, poligono: [[14, -199], [21, -199.4], [21, -198.2], [14, -197.8]]}];
    const gorra = r.gorra ? [{nombre: "gorra", color: r.gorra, borde: T0, poligono: [[-12, -222], [-10, -236], [6, -240], [20, -234], [20, -224]]},
        {nombre: "gorra_visera", color: "#0c0e12", borde: T0, poligono: [[12, -225], [30, -222], [30, -219], [12, -221]]},
        {nombre: "gorra_insignia", en: [10, -232], circulo: {r: 2.6, lados: 8}, color: r.placa || "#c8b06a", borde: T0}] : [];
    const cabeza = {nombre: "cabeza", pivote: [2, -190], partes: [
        {nombre: "cuello", color: r.pielOsc, borde: T0, poligono: [[-4, -194], [6, -194], [6, -184], [-4, -184]]},
        ...peloAtras,
        {nombre: "craneo", en: [6, -210], elipse: [16, 19], color: r.piel, borde: T0},
        {nombre: "nariz", color: r.piel, borde: T0, poligono: [[20, -216], [26, -205], [20, -203]]},
        ...cara, ...(r.gorra ? [] : pelo), ...gorra]};
    const torso = {nombre: "torso", color: r.torso, borde: T0, poligono: [[-13, -186], [10, -186], [14, -176], [13, -112], [-13, -112], [-15, -150]],
        partes: [
            ...(r.cuello ? [{nombre: "torso_cuello", color: r.cuello, borde: T0, poligono: [[-4, -186], [8, -186], [5, -176], [0, -174]]}] : []),
            ...(r.placa ? [{nombre: "placa", color: r.placa, borde: T0, poligono: [[4, -168], [9, -170], [10, -163], [7, -160], [4, -163]]}] : []),
            ...(r.cinto ? [rect("cinto", -13, -120, 13, -112, r.cinto)] : [])]};
    // manta (Konerak): lo envuelve de los hombros a medio muslo; va delante de todo menos la cabeza
    const manta = r.manta ? [{nombre: "manta", color: r.manta, borde: T0, poligono: [[-17, -188], [12, -190], [20, -176], [21, -112], [16, -76], [-14, -74], [-20, -110], [-21, -160]],
        partes: [trazo("manta_pliegue1", [[2, -186], [6, -80]], 1.2, r.mantaPliegue), trazo("manta_pliegue2", [[-10, -170], [-6, -78]], 1, r.mantaPliegue),
            {nombre: "manta_mano", en: [14, -150], circulo: {r: 5, lados: 10}, color: r.piel, borde: T0}]}] : [];
    return [{nombre: "cuerpo", pivote: [0, -106], partes: [brazo("tras", true), pierna("tras", true), torso, pierna("del", false),
        // el brazo delantero va DESPUES de la cabeza (al levantarlo pasa por delante); con la manta (Konerak) los brazos quedan adentro
        ...(r.manta ? [brazo("del", false), ...manta, cabeza] : [cabeza, brazo("del", false)])]}];
}
// esposas de Tracy Edwards: un aro en la muneca y el otro colgando de la cadena (se mece con el brazo)
const ESPOSAS = () => [{nombre: "esposas", partes: [
    {nombre: "esposa_aro1", en: [0, -110], circulo: {r: 5, lados: 12}, color: T0, borde: "#b9bcc4"},
    {nombre: "esposa_colgante", pivote: [0, -106], claves: {rotacion: [[0, -14, "suave"], [450, 14, "suave"], [900, -14]]}, bucle: "repetir", partes: [
        trazo("esposa_cadena", [[0, -106], [0, -94]], 1.4, "#9a9ea8"),
        {nombre: "esposa_aro2", en: [0, -88], circulo: {r: 5.5, lados: 12}, color: T0, borde: "#b9bcc4"}]}]}];
const NEUTRO = Object.fromEntries([["cuerpo", {y: 0, rotacion: 0}], ["cabeza", {rotacion: 0}],
    ...["del", "tras"].flatMap((id) => [[`muslo_${id}`, {rotacion: 0}], [`espinilla_${id}`, {rotacion: 0}], [`brazo_${id}`, {rotacion: 0}], [`antebrazo_${id}`, {rotacion: -6}]])]);
const piernas = (p, a = 22, b = 28) => ({muslo_del: {rotacion: -a * S(p)}, espinilla_del: {rotacion: b * max0(S(p))}, muslo_tras: {rotacion: a * S(p)}, espinilla_tras: {rotacion: b * max0(-S(p))}});
const ACCIONES = [
    {nombre: "Quieto", dur: 2000, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {y: -0.6 * S(p)}, cabeza: {rotacion: 1.2 * S(p)}, brazo_del: {rotacion: 2 * S(p)}, brazo_tras: {rotacion: -2 * S(p)}}; }},
    {nombre: "Caminar", dur: 1000, pose: (tl, d) => { const p = fase(tl, d);
        return {...piernas(p), brazo_del: {rotacion: 16 * S(p)}, brazo_tras: {rotacion: -16 * S(p)}, cuerpo: {y: -2 * Math.abs(C(p))}}; }},
    // correr (Tracy Edwards): inclinado, zancadas largas, brazos que bombean
    {nombre: "Correr", dur: 600, pose: (tl, d) => { const p = fase(tl, d);
        return {...piernas(p, 42, 70), brazo_del: {rotacion: 48 * S(p)}, antebrazo_del: {rotacion: -70}, brazo_tras: {rotacion: -48 * S(p)}, antebrazo_tras: {rotacion: -70},
            cuerpo: {y: -6 * Math.abs(C(p)), rotacion: 12}, cabeza: {rotacion: -8}}; }},
    // tambalearse (Konerak, drogado): se mece lento, las rodillas flojas, la cabeza caida
    {nombre: "Tambalearse", dur: 2400, pose: (tl, d) => { const p = fase(tl, d);
        return {cuerpo: {rotacion: 7 * S(p), y: 5 + 3 * Math.abs(S(p))}, muslo_del: {rotacion: -12 + 6 * S(p)}, espinilla_del: {rotacion: 18}, muslo_tras: {rotacion: -8 - 6 * S(p)}, espinilla_tras: {rotacion: 16},
            brazo_del: {rotacion: 6 * S(p + 0.6)}, brazo_tras: {rotacion: 6 * S(p + 1)}, cabeza: {rotacion: 20 + 10 * S(p + 1.3)}}; }},
    {nombre: "Señalar", dur: 1000, pose: (tl) => { const a = lim(tl / 250); return {brazo_del: {rotacion: -88 * a}, antebrazo_del: {rotacion: -4}, cabeza: {rotacion: -4 * a}}; }},
    // insistir (las jovenes): un brazo que explica con fuerza y la cabeza que se adelanta
    {nombre: "Insistir", dur: 900, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -75 - 30 * S(p)}, antebrazo_del: {rotacion: -50 - 25 * S(2 * p)}, brazo_tras: {rotacion: -30}, antebrazo_tras: {rotacion: -60}, cabeza: {rotacion: -6 + 4 * S(2 * p)}, cuerpo: {rotacion: 4, y: -1 * S(2 * p)}}; }},
    // explicar (Dahmer, tranquilo): un gesto chico y lento
    {nombre: "Explicar", dur: 2000, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -45 - 10 * S(p)}, antebrazo_del: {rotacion: -55 - 8 * S(p)}, cabeza: {rotacion: 3 * S(p)}, cuerpo: {y: -0.5 * S(p)}}; }},
    // callar (policia): la palma levantada hacia adelante, "basta"
    {nombre: "Callar", dur: 1200, pose: (tl, d) => { const a = lim(tl / 200), p = fase(tl, d);
        return {brazo_del: {rotacion: -66 * a}, antebrazo_del: {rotacion: (-6 - 104 * a) + 3 * S(2 * p)}, cabeza: {rotacion: 6 * a}, cuerpo: {rotacion: -3 * a}}; }},
    // reirse (policias en la patrulla): la cabeza atras, los hombros que se sacuden
    {nombre: "Reír", dur: 900, pose: (tl, d) => { const p = fase(tl, d);
        return {cabeza: {rotacion: -14 + 4 * S(3 * p)}, cuerpo: {y: -1.5 * Math.abs(S(3 * p)), rotacion: -3}, brazo_del: {rotacion: -25}, antebrazo_del: {rotacion: -95}, brazo_tras: {rotacion: -20}, antebrazo_tras: {rotacion: -90}}; }},
    // llamar por telefono: la mano a la oreja
    {nombre: "Teléfono", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -44}, antebrazo_del: {rotacion: -158}, cabeza: {rotacion: 5 + 2 * S(p)}, brazo_tras: {rotacion: 4 * S(p)}}; }},
    // hacer senas a la patrulla (Tracy): los dos brazos arriba, agitandose
    {nombre: "Hacer señas", dur: 700, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -165 + 25 * S(p)}, antebrazo_del: {rotacion: -10}, brazo_tras: {rotacion: -165 - 25 * S(p)}, antebrazo_tras: {rotacion: -10}, cuerpo: {y: -2 * Math.abs(S(p))}, cabeza: {rotacion: -10}}; }},
    // guiar (el policia lleva al chico, Dahmer lo agarra del hombro): el brazo adelante, a la altura del hombro del otro
    {nombre: "Guiar", dur: 1000, pose: (tl, d) => { const p = fase(tl, d); return {...piernas(p, 18, 24), brazo_del: {rotacion: -62}, antebrazo_del: {rotacion: -14}, brazo_tras: {rotacion: -14 * S(p)}, cuerpo: {y: -2 * Math.abs(C(p))}}; }},
    {nombre: "Mano en el hombro", dur: 2000, pose: (tl, d) => { const p = fase(tl, d); return {brazo_del: {rotacion: -62}, antebrazo_del: {rotacion: -14}, cabeza: {rotacion: 2 * S(p)}, cuerpo: {y: -0.5 * S(p)}}; }},
    // espanto (vecinos, jovenes): la mano a la boca
    {nombre: "Espanto", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -62}, antebrazo_del: {rotacion: -146}, cabeza: {rotacion: -6 + 2 * S(p)}, cuerpo: {y: -0.6 * S(p)}}; }},
    // mirar alrededor (los policias en la sala): la cabeza que va y viene, las manos en el cinto
    {nombre: "Mirar alrededor", dur: 3000, pose: (tl, d) => { const p = fase(tl, d);
        return {cabeza: {rotacion: 10 * S(p)}, brazo_del: {rotacion: 10}, antebrazo_del: {rotacion: -40}, brazo_tras: {rotacion: 8}, antebrazo_tras: {rotacion: -40}}; }},
    // hablar por radio (en la patrulla): la mano con el microfono a la boca
    {nombre: "Radio", dur: 1500, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -58}, antebrazo_del: {rotacion: -138}, cabeza: {rotacion: -2 + 3 * S(2 * p)}}; }},
];
// ropa: tonos medios (contra la noche azul oscuro, nada se funde con el fondo: leccion del baile)
const ROPA = {
    // Konerak: descalzo, envuelto en la manta que le ponen las jovenes (nunca desnudo en pantalla)
    "Konerak": {piel: "#b48c6a", pielOsc: "#977256", pelo: "#0e0c0c", peloTipo: "corto", torso: "#b48c6a", manga: "#b48c6a", mangaLejos: "#977256",
        pantalon: "#b48c6a", pantalonLejos: "#977256", descalzo: true, manta: "#9c9484", mantaPliegue: "#7c7466"},
    "Konerak sin manta": {piel: "#b48c6a", pielOsc: "#977256", pelo: "#0e0c0c", peloTipo: "corto", torso: "#6a6e78", manga: "#6a6e78", mangaLejos: "#565a62",
        pantalon: "#4a5064", pantalonLejos: "#3c4152", zapatos: "#2a2a2e"},
    // las tres jovenes que llamaron a la policia
    "Joven 1": {piel: "#6e4c3a", pielOsc: "#5a3e30", pelo: "#121010", peloTipo: "afro", torso: "#7a5c86", manga: "#7a5c86", mangaLejos: "#634a6e",
        pantalon: "#55688a", pantalonLejos: "#45556f", zapatos: "#d6d2c6"},
    "Joven 2": {piel: "#5e4032", pielOsc: "#4c3428", pelo: "#121010", peloTipo: "coleta", torso: "#9a8248", manga: "#9a8248", mangaLejos: "#7e6a3a",
        pantalon: "#454852", pantalonLejos: "#383a42", zapatos: "#2a2a2e"},
    "Joven 3": {piel: "#7c5a44", pielOsc: "#664938", pelo: "#1a1412", peloTipo: "largo", torso: "#4e7a74", manga: "#4e7a74", mangaLejos: "#40645f",
        pantalon: "#5e6a82", pantalonLejos: "#4c566a", zapatos: "#d6d2c6"},
    // Dahmer: alto, palido, SIN RASGOS (sin ojos ni boca); ropa gris beige, apagada
    "Dahmer": {piel: "#d2cdc0", pielOsc: "#b4afa2", pelo: "#a8996e", peloTipo: "corto", torso: "#807c70", manga: "#807c70", mangaLejos: "#6a675d",
        pantalon: "#4c4c52", pantalonLejos: "#3e3e44", zapatos: "#2a2622", sinCara: true},
    // policias de Milwaukee: uniforme azul (un poco mas claro que la noche), gorra, placa dorada, cinto negro
    "Policía 1": {piel: "#c4ab98", pielOsc: "#a8917f", pelo: "#3a2e24", peloTipo: "corto", torso: "#3a4a6c", manga: "#3a4a6c", mangaLejos: "#2e3b57",
        pantalon: "#2a3550", pantalonLejos: "#222b42", zapatos: "#0e0f12", gorra: "#232c40", placa: "#d2b862", cinto: "#0e0f12", cuello: "#c8ccd4"},
    "Policía 2": {piel: "#d0b8a4", pielOsc: "#b39d8a", pelo: "#6a5438", peloTipo: "rapado", torso: "#3a4a6c", manga: "#3a4a6c", mangaLejos: "#2e3b57",
        pantalon: "#2a3550", pantalonLejos: "#222b42", zapatos: "#0e0f12", gorra: "#232c40", placa: "#d2b862", cinto: "#0e0f12", cuello: "#c8ccd4"},
    // Tracy Edwards: camisa clara, jeans, unas esposas colgando de una muneca
    "Tracy Edwards": {piel: "#5c4032", pielOsc: "#4a3428", pelo: "#121010", peloTipo: "rapado", torso: "#9c9c96", manga: "#9c9c96", mangaLejos: "#80807a",
        pantalon: "#46536c", pantalonLejos: "#394357", zapatos: "#e0dcd0", esposas: true},
    // el juicio (1992): Dahmer con el mono naranja de preso; el juez con toga negra
    "Dahmer preso": {piel: "#d2cdc0", pielOsc: "#b4afa2", pelo: "#a8996e", peloTipo: "corto", torso: "#b8642e", manga: "#b8642e", mangaLejos: "#9a5226",
        pantalon: "#b8642e", pantalonLejos: "#9a5226", zapatos: "#2a2622", sinCara: true},
    "Juez": {piel: "#c9b4a0", pielOsc: "#ad9886", pelo: "#9a9a96", peloTipo: "corto", torso: "#16161a", manga: "#16161a", mangaLejos: "#0e0e12",
        pantalon: "#16161a", pantalonLejos: "#0e0e12", zapatos: "#0a0a0a", cuello: "#d8d8d8"},
    // vecino (para el pasillo)
    "Vecino": {piel: "#8a6650", pielOsc: "#735440", pelo: "#2a2420", peloTipo: "corto", torso: "#6a5a4a", manga: "#6a5a4a", mangaLejos: "#574a3c",
        pantalon: "#3e4250", pantalonLejos: "#33363f", zapatos: "#1e1c1a"},
};
const asset_persona = (nombre) => conAcciones(nombre, persona(ROPA[nombre]), ACCIONES, NEUTRO,
    {enganches: {mano: {parte: "antebrazo_del", en: [0, -104]}, hombro: {parte: "brazo_del", en: [0, -178]}}});

// ================================================================== OBJETOS
// patrulla de 1991 (de costado, mirando a la derecha): sedan blanco y azul oscuro, barra de luces roja y azul que
// alterna (bucle de 600 ms), ruedas que giran al andar
function asset_patrulla() {
    const rueda = (id, x) => ({nombre: `rueda_${id}`, en: [x, -22], pivote: [0, 0], partes: [
        {nombre: `cubierta_${id}`, circulo: {r: 22, lados: 20}, color: "#0c0c0e", borde: T0},
        {nombre: `llanta_${id}`, circulo: {r: 11, lados: 12}, color: "#6a6e76", borde: T0},
        rect(`rayo_${id}`, -2, -10, 2, 10, "#3a3d44")]});
    const luz = (n, x, color, t0) => ({nombre: n, color, borde: T0, poligono: [[x - 14, -98], [x + 14, -98], [x + 14, -90], [x - 14, -90]],
        claves: {opacidad: [[0, t0 ? 0.15 : 1, "mantener"], [300, t0 ? 1 : 0.15, "mantener"], [600, t0 ? 0.15 : 1]]}, bucle: "repetir"});
    const halo = (n, x, color, t0) => ({nombre: n, en: [x, -94], circulo: {r: 70, lados: 24}, mezcla: "suma", borde: T0,
        degradado: radial([0, 0], 70, [[0, color], [1, "rgba(0,0,0,0)"]]),
        claves: {opacidad: [[0, t0 ? 0 : 1, "mantener"], [300, t0 ? 1 : 0, "mantener"], [600, t0 ? 0 : 1]]}, bucle: "repetir"});
    const partes = [{nombre: "patrulla", partes: [
        {nombre: "carroceria", color: "#d4d6da", borde: T0, poligono: [[-150, -20], [-152, -52], [-140, -60], [-70, -62], [-44, -88], [40, -88], [70, -62], [140, -56], [152, -40], [150, -20]]},
        {nombre: "franja", color: "#1e2a48", borde: T0, poligono: [[-150, -44], [150, -44], [150, -32], [-150, -32]]},
        {nombre: "ventana_tras", color: "#1a2030", borde: T0, poligono: [[-62, -62], [-40, -84], [-6, -84], [-6, -62]]},
        {nombre: "ventana_del", color: "#1a2030", borde: T0, poligono: [[0, -62], [0, -84], [36, -84], [60, -62]]},
        {nombre: "escudo", en: [-40, -48], circulo: {r: 7, lados: 10}, color: "#c8b06a", borde: T0},
        rect("faro", 142, -52, 150, -44, "#f0e6b8"), rect("piloto", -152, -52, -146, -44, "#a8222a"),
        rect("parachoques", -156, -24, 156, -18, "#5a5e66"),
        rect("barra", -24, -90, 24, -88, "#2a2d33"),
        luz("luz_roja", -12, P.rojoPat, 0), luz("luz_azul", 12, P.azulPat, 1),
        halo("halo_rojo", -12, "rgba(255,42,50,0.5)", 0), halo("halo_azul", 12, "rgba(58,108,255,0.5)", 1),
        rueda("tras", -92), rueda("del", 96)]}];
    const ACC = [
        {nombre: "Quieto", dur: 1200, pose: () => ({})},
        {nombre: "Andar", dur: 1000, pose: (tl, d) => ({rueda_tras: {rotacion: 360 * tl / d}, rueda_del: {rotacion: 360 * tl / d}})},
    ];
    return conAcciones("Patrulla", partes, ACC, {rueda_tras: {rotacion: 0}, rueda_del: {rotacion: 0}});
}
// silueta para el conteo de victimas (sin rasgos, sin nada que la haga "un cuerpo": una figura de papel de pie)
const asset_silueta = () => ({tipo: "asset", nombre: "Silueta", partes: [{nombre: "silueta", color: "#c9c4b0", borde: T0, poligono: pts2([
    [-14, 0], [-12, -100], [-18, -110], [-16, -180], [-6, -188], [-8, -200], [-10, -222], [0, -232], [12, -228], [16, -212], [10, -194], [16, -184], [20, -176], [18, -108], [12, -100], [14, 0], [4, 0], [2, -96], [-2, -96], [-4, 0]])}]});
// placa de policia (para el desenlace) y martillo del juez (golpea)
const asset_placa = () => ({tipo: "asset", nombre: "Placa", partes: [{nombre: "placa", partes: [
    {nombre: "placa_estrella", color: "#d2b862", borde: T0, poligono: pts2(Array.from({length: 14}, (_, k) => { const a = -PI / 2 + k * PI / 7, rr = k % 2 ? 13 : 24; return [rr * C(a), rr * S(a)]; }))},
    {nombre: "placa_centro", circulo: {r: 8, lados: 12}, color: "#a88e44", borde: T0}]}]});
function asset_martillo() {
    const partes = [{nombre: "martillo", partes: [
        {nombre: "base", en: [0, -4], elipse: [36, 7], color: "#3a2a20", borde: T0},
        {nombre: "mazo", pivote: [60, -20], partes: [
            rect("mazo_mango", -10, -24, 60, -16, "#5a4030"),
            {nombre: "mazo_cabeza", color: "#4a3428", borde: T0, poligono: [[-28, -40], [-2, -40], [-2, 0], [-28, 0]]}]}]}];
    const ACC = [{nombre: "Quieto", dur: 1000, pose: () => ({})},
        {nombre: "Golpe", dur: 700, pose: (tl) => { const t = tl / 700, sube = t < 0.5 ? lim(t / 0.4) : 1 - lim((t - 0.5) / 0.12); return {mazo: {rotacion: 32 * sube}}; }}];
    return conAcciones("Martillo del juez", partes, ACC, {mazo: {rotacion: 0}});
}
// manta tirada en el suelo (el plano final)
const asset_manta_suelo = () => ({tipo: "asset", nombre: "Manta en el suelo", partes: [{nombre: "manta_suelo", color: "#9c9484", borde: T0,
    poligono: [[-60, 0], [-48, -8], [-10, -12], [30, -7], [62, -3], [58, 2], [10, 5], [-40, 4]], partes: [trazo("manta_suelo_pliegue", [[-30, -4], [20, -3]], 1.2, "#7c7466")]}]});

// ------------------------------------------------------------------ lo que encontro la policia (version fuerte, fase 4):
// OBJETOS en penumbra, nunca restos. El refrigerador se abre y solo sale luz fria (corte antes de ver adentro); el armario
// es negro; el barril, una silueta azul con vapor; las Polaroid, boca abajo.
function asset_refrigerador() {
    const partes = [{nombre: "refri", partes: [
        rect("refri_cuerpo", -70, -330, 70, 0, "#b8b6aa"), rect("refri_zocalo", -70, -14, 70, 0, "#4a4a46"),
        rect("refri_junta", -70, -232, 70, -228, "#7a786e"),
        // el interior: solo luz (fria) que crece al abrir
        {nombre: "refri_luz", rect: [-66, -326, 66, -4], borde: T0, degradado: lineal([0, -326], [0, -4], [[0, "#f2f6ff"], [1, "#9fb0c8"]]), claves: {opacidad: [[0, 0]]}},
        {nombre: "refri_resplandor", en: [80, -170], circulo: {r: 420, lados: 28}, mezcla: "suma", borde: T0,
            degradado: radial([0, 0], 420, [[0, "rgba(210,225,255,0.55)"], [1, "rgba(210,225,255,0)"]]), claves: {opacidad: [[0, 0]]}},
        // estantes y, en el del medio, la silueta oscura de una cabeza de perfil (solo la forma, contra la luz)
        {nombre: "refri_adentro", claves: {opacidad: [[0, 0]]}, partes: [
            rect("refri_estante1", -66, -232, 66, -228, "rgba(120,130,150,0.9)"), rect("refri_estante2", -66, -130, 66, -126, "rgba(120,130,150,0.9)"),
            // perfil de una cabeza (mirando a la derecha) apoyada en el estante: craneo redondo, frente, ceja, nariz, labios,
            // menton y el cuello cortado recto. Solo la forma negra (nada de detalle)
            {nombre: "refri_silueta", color: "#0a0b0e", borde: T0, poligono: pts2([[-22, -130], [-21, -144], [-27, -154], [-32, -166], [-34, -179], [-32, -192], [-26, -203], [-16, -211],
                [-3, -215], [10, -214], [21, -208], [28, -199], [31, -190], [31, -184], [29, -181], [31, -177], [36, -169], [38, -164], [33, -162], [32, -158], [34, -155],
                [32, -152.5], [33, -149], [30, -146], [30, -141], [26, -137], [18, -135], [10, -134], [8, -130]])},
            // un filo de luz fria en la nuca y la coronilla (el contraluz del refrigerador)
            trazo("refri_silueta_filo", [[-28, -150], [-33, -166], [-34, -179], [-31, -193], [-24, -204], [-14, -211]], 1.6, "rgba(200,215,240,0.35)")]},
        // las puertas (pivote en la bisagra derecha): al abrir se achican hacia la bisagra
        {nombre: "refri_puerta_arriba", pivote: [70, -280], color: "#c4c2b6", borde: T0, poligono: [[-70, -330], [70, -330], [70, -230], [-70, -230]], partes: [
            rect("refri_manija1", -60, -300, -54, -250, "#6a6860")]},
        {nombre: "refri_puerta_abajo", pivote: [70, -120], color: "#c4c2b6", borde: T0, poligono: [[-70, -226], [70, -226], [70, -14], [-70, -14]], partes: [
            rect("refri_manija2", -60, -210, -54, -150, "#6a6860")]}]}];
    const ACC = [
        {nombre: "Cerrado", dur: 1000, pose: () => ({})},
        {nombre: "Abrir", dur: 900, pose: (tl) => { const a = lim(tl / 500), e = 1 - (1 - a) ** 2;
            return {refri_puerta_arriba: {escala_x: 1 - 0.85 * e}, refri_puerta_abajo: {escala_x: 1 - 0.85 * e}, refri_luz: {opacidad: e}, refri_resplandor: {opacidad: e}, refri_adentro: {opacidad: e}}; }},
    ];
    return conAcciones("Refrigerador", partes, ACC, {refri_puerta_arriba: {escala_x: 1}, refri_puerta_abajo: {escala_x: 1}, refri_luz: {opacidad: 0}, refri_resplandor: {opacidad: 0}, refri_adentro: {opacidad: 0}});
}
// armario entreabierto: la puerta corrida y adentro, negro; un filo de luz en el borde de un estante
const asset_armario = () => ({tipo: "asset", nombre: "Armario", partes: [{nombre: "armario", partes: [
    rect("arm_cuerpo", -110, -420, 110, 0, "#2a2620"), rect("arm_hueco", -96, -406, 96, -10, "#020203"),
    rect("arm_estante1", -96, -300, 96, -294, "#1a1814"), rect("arm_estante2", -96, -180, 96, -174, "#1a1814"),
    trazo("arm_filo", [[-96, -301], [40, -301]], 1.2, "rgba(220,200,150,0.35)"),
    {nombre: "arm_puerta", color: "#3a342c", borde: T0, poligono: [[-110, -420], [-10, -408], [-10, -12], [-110, 0]], partes: [
        {nombre: "arm_pomo", en: [-24, -210], circulo: {r: 4, lados: 8}, color: "#7a6a4a", borde: T0}]}]}]});
// barril azul de 57 galones (silueta), con vapor que sube
const asset_barril = () => ({tipo: "asset", nombre: "Barril", partes: [{nombre: "barril", partes: [
    {nombre: "barril_cuerpo", color: "#1e3a6a", borde: T0, poligono: [[-62, 0], [-66, -40], [-66, -200], [-62, -240], [62, -240], [66, -200], [66, -40], [62, 0]]},
    ...[-200, -120, -40].map((y, k) => rect(`barril_aro${k}`, -66, y - 4, 66, y + 4, "#162c52")),
    {nombre: "barril_tapa", en: [0, -240], elipse: [62, 10], color: "#122444", borde: T0},
    {nombre: "barril_brillo", color: "rgba(120,160,220,0.25)", borde: T0, poligono: [[26, -230], [40, -230], [44, -10], [30, -10]]},
    // tres volutas desfasadas un tercio del ciclo (las claves muestrean el ciclo corrido; mismo periodo: cierra)
    ...[0, 1, 2].map((k) => { const T = 2400, o = k * 800, u = (t) => ((t + o) % T) / T, ts = [0, 400, 800, 1200, 1600, 2000, 2400];
        return {nombre: `barril_vapor${k}`, en: [-20 + k * 20, -250], elipse: [16, 10], color: "rgba(180,190,200,0.18)", borde: T0, bucle: "repetir",
            claves: {y: ts.map((t) => [t, r2(-250 - 170 * u(t)), "lineal"]), opacidad: ts.map((t) => [t, r2(u(t) < 0.15 ? u(t) / 0.15 : 1 - u(t)), "lineal"]),
                escala_x: ts.map((t) => [t, r2(1 + 1.4 * u(t)), "lineal"])}}; })]}]});
// cajon abierto con Polaroid BOCA ABAJO (se ve el dorso blanco)
// cajon abierto visto DESDE ARRIBA, con Polaroid BOCA ABAJO (dorsos blancos sueltos, cada una con su sombra)
const asset_cajon = () => ({tipo: "asset", nombre: "Cajón con Polaroid", partes: [{nombre: "cajon", partes: [
    rect("cajon_borde", -170, -250, 170, 0, "#3a3028"), rect("cajon_fondo", -156, -238, 156, -14, "#16120e"),
    ...[[-100, -180, -12], [-30, -196, 8], [50, -170, -5], [112, -190, 14], [-110, -90, 6], [-36, -110, -16], [40, -84, 10], [110, -100, -8], [0, -150, 22]].map(([x, y, r], k) => ({
        nombre: `polaroid${k}`, en: [x, y], rotacion: r, partes: [rect(`polaroid${k}_sombra`, -24, -26, 28, 32, "rgba(0,0,0,0.45)"),
            rect(`polaroid${k}_dorso`, -26, -30, 26, 30, "#dcdad0"), rect(`polaroid${k}_franja`, -26, 20, 26, 30, "#c6c4ba")]})),
    {nombre: "cajon_tirador", en: [0, -8], elipse: [22, 5], color: "#6a5a40", borde: T0}]}]});
// moscas: puntitos negros que dan vueltas (bucle)
const asset_moscas = () => ({tipo: "asset", nombre: "Moscas", partes: [{nombre: "moscas", partes: Array.from({length: 6}, (_, k) => {
    const r = 14 + k * 5, d = [1200, 2400, 1200, 2400, 1200, 2400][k], ph = k * 1.3, pts = 8;   // periodos que cierran entre si
    return {nombre: `mosca${k}`, en: [0, 0], circulo: {r: 2.2, lados: 6}, color: "#050505", borde: T0,
        claves: {x: Array.from({length: pts + 1}, (_, i) => [Math.round(i * d / pts), r2(r * C(ph + i * 2 * PI / pts)), "suave"]),
            y: Array.from({length: pts + 1}, (_, i) => [Math.round(i * d / pts), r2(0.6 * r * S(ph + 2 * i * 2 * PI / pts)), "suave"])}, bucle: "repetir"};
})}]});
// puerta que se abre (para la 213 de la escalera): la hoja se achica hacia la bisagra izquierda y deja el negro
// respaldos de los asientos delanteros de la patrulla (primer plano, vistos desde atras), con apoyacabezas
const asset_asientos = () => ({tipo: "asset", nombre: "Asientos patrulla", partes: [{nombre: "asientos", partes: [-240, 240].flatMap((x, k) => [
    {nombre: `asiento${k}_apoya`, color: "#16171c", borde: T0, poligono: [[x - 62, -350], [x - 56, -410], [x + 56, -410], [x + 62, -350]]},
    rect(`asiento${k}_poste1`, x - 40, -352, x - 30, -320, "#2a2c32"), rect(`asiento${k}_poste2`, x + 30, -352, x + 40, -320, "#2a2c32"),
    {nombre: `asiento${k}_respaldo`, color: "#121318", borde: T0, poligono: [[x - 130, 400], [x - 124, -280], [x - 100, -322], [x + 100, -322], [x + 124, -280], [x + 130, 400]]},
    trazo(`asiento${k}_filo`, [[x - 124, -280], [x - 100, -320], [x + 100, -320], [x + 124, -280]], 2, "#2a2c34"),
    ...[0, 1, 2].map((j) => rect(`asiento${k}_costura${j}`, x - 110, -220 + j * 90, x + 110, -217 + j * 90, "#0c0d10"))])}]});
// letras de palo (generales): P O L I C E con trazos gruesos; x, y = esquina de abajo a la izquierda
const LETRAS = {P: [[[0, 0], [0, -1], [0.6, -1], [0.7, -0.9], [0.7, -0.6], [0.6, -0.5], [0, -0.5]]], O: [[[0.1, 0], [0, -0.1], [0, -0.9], [0.1, -1], [0.6, -1], [0.7, -0.9], [0.7, -0.1], [0.6, 0], [0.1, 0]]],
    L: [[[0, -1], [0, 0], [0.62, 0]]], I: [[[0.12, -1], [0.12, 0]]], C: [[[0.7, -0.9], [0.6, -1], [0.1, -1], [0, -0.9], [0, -0.1], [0.1, 0], [0.6, 0], [0.7, -0.1]]],
    E: [[[0.7, -1], [0, -1], [0, 0], [0.7, 0]], [[0, -0.5], [0.55, -0.5]]]};
function letras(n, texto, x, y, alto, color, grueso = alto * 0.16) {
    const partes = []; let ox = x;
    [...texto].forEach((ch, i) => { (LETRAS[ch] || []).forEach((l, j) => partes.push(trazo(`${n}_${i}${j}`, l.map(([u, v]) => [ox + u * alto, y + v * alto]), grueso, color)));
        ox += ({I: 0.42, L: 0.82}[ch] || 0.95) * alto; });
    return {nombre: n, partes};
}
// la puerta de la patrulla vista desde afuera en 3/4 (DELANTE de las personas): todo menos el hueco de la ventana
const asset_ventana_patrulla = () => ({tipo: "asset", nombre: "Ventana patrulla", partes: [{nombre: "ventana_patrulla", partes: [
    // la barra de luces asomando sobre el techo (alternan)
    rect("vp_barra_base", -120, -1016, 160, -1000, "#1a1b20"),
    {nombre: "vp_luz_roja", color: "#ff2a32", borde: T0, poligono: [[-110, -1040], [10, -1044], [10, -1016], [-110, -1016]], claves: {opacidad: [[0, 1, "mantener"], [300, 0.25, "mantener"], [600, 1]]}, bucle: "repetir"},
    {nombre: "vp_luz_azul", color: "#3a6cff", borde: T0, poligono: [[30, -1044], [150, -1040], [150, -1016], [30, -1016]], claves: {opacidad: [[0, 0.25, "mantener"], [300, 1, "mantener"], [600, 0.25]]}, bucle: "repetir"},
    ...[["vp_halo_rojo", -50, "rgba(255,42,50,0.5)", 1], ["vp_halo_azul", 90, "rgba(58,108,255,0.5)", 0]].map(([n, x, col, on]) => ({nombre: n, en: [x, -1030], circulo: {r: 160, lados: 24}, mezcla: "suma", borde: T0,
        degradado: radial([0, 0], 160, [[0, col], [1, "rgba(0,0,0,0)"]]), claves: {opacidad: [[0, on, "mantener"], [300, 1 - on, "mantener"], [600, on]]}, bucle: "repetir"})),
    // el techo (oscuro, con un filo de luz) y la franja blanca de arriba
    {nombre: "vp_techo", color: "#16171c", borde: T0, poligono: [[-460, -1000], [460, -1000], [460, -900], [-130, -900], [-200, -960], [-460, -960]]},
    rect("vp_techo_filo", -460, -1004, 460, -998, "#3a3c44"),
    // parante delantero, en diagonal (grueso y negro) y el marco de la izquierda
    {nombre: "vp_parante_a", color: "#0d0e12", borde: T0, poligono: [[-460, -960], [-200, -960], [-130, -900], [-280, -700], [-280, -560], [-460, -560]]},
    trazo("vp_parante_a_filo", [[-200, -958], [-132, -902], [-282, -700]], 3, "#2e3038"),
    // parante trasero (derecha)
    {nombre: "vp_parante_b", color: "#0d0e12", borde: T0, poligono: [[280, -900], [460, -900], [460, -560], [280, -560]]},
    rect("vp_parante_b_filo", 278, -900, 284, -560, "#2e3038"),
    // la puerta blanca, el burlete negro y POLICE en letras grandes, cortadas por el borde
    rect("vp_burlete", -460, -580, 460, -548, "#0b0c0f"),
    {nombre: "vp_puerta", rect: [-460, -548, 460, 1100], borde: T0, degradado: lineal([0, -548], [0, 200], [[0, "#dfe1e6"], [1, "#a9acb4"]])},
    rect("vp_manija", 170, -500, 250, -484, "#8a8c92"),
    letras("vp_police", "POLICE", -300, -300, 120, "#111216", 22),
    // el espejo lateral (izquierda)
    {nombre: "vp_espejo", color: "#101115", borde: T0, poligono: [[-460, -720], [-370, -730], [-360, -610], [-460, -600]], partes: [
        {nombre: "vp_espejo_vidrio", color: "#2a3346", borde: T0, poligono: [[-452, -714], [-378, -722], [-370, -618], [-452, -610]]}]},
    // el vidrio de la ventana bajado: solo un reflejo muy suave
    {nombre: "vp_reflejo", color: "rgba(220,230,250,0.05)", borde: T0, poligono: [[60, -900], [120, -900], [-20, -560], [-80, -560]]}]}]});
// policia DE ESPALDAS, sentado (para verlo desde el asiento de atras): nuca con la gorra, orejas, hombros y la espalda
// del uniforme; los brazos (el izquierdo del dibujo puede subir el microfono a la boca). Cabeza en (0, -210).
function asset_policia_espaldas(nombre, r) {
    const brazo = (id, lado) => ({nombre: `brazo_${id}`, pivote: [lado * 34, -176], color: r.torso, borde: T0,
        poligono: [[lado * 26, -184], [lado * 42, -180], [lado * 44, -134], [lado * 30, -132]], partes: [
            {nombre: `antebrazo_${id}`, pivote: [lado * 37, -136], color: r.torso, borde: T0, poligono: [[lado * 30, -138], [lado * 44, -138], [lado * 42, -100], [lado * 30, -100]],
                partes: [{nombre: `mano_${id}`, en: [lado * 36, -96], circulo: {r: 6, lados: 10}, color: r.piel, borde: T0},
                    ...(id === "izq" ? [{nombre: "microfono", color: "#16171b", borde: T0, poligono: [[lado * 30, -104], [lado * 42, -104], [lado * 41, -84], [lado * 31, -84]], claves: {opacidad: [[0, 0]]}}] : [])]}]});
    const partes = [{nombre: "cuerpo", pivote: [0, -110], partes: [
        brazo("izq", -1), brazo("der", 1),
        {nombre: "torso", color: r.torso, borde: T0, poligono: [[-32, -186], [32, -186], [38, -172], [34, -100], [-34, -100], [-38, -172]], partes: [
            trazo("torso_costura", [[0, -184], [0, -102]], 1.4, r.mangaLejos),
            rect("cinto", -34, -108, 34, -100, "#0e0f12")]},
        {nombre: "cabeza", pivote: [0, -190], partes: [
            rect("cuello", -8, -196, 8, -184, r.pielOsc),
            ...[-1, 1].map((l) => ({nombre: `oreja_${l > 0 ? "der" : "izq"}`, en: [l * 17, -210], elipse: [4, 7], color: r.pielOsc, borde: T0})),
            {nombre: "craneo", en: [0, -212], elipse: [17, 20], color: r.pelo, borde: T0},
            {nombre: "nuca", color: r.pielOsc, borde: T0, poligono: [[-11, -198], [11, -198], [8, -192], [-8, -192]]},
            // la gorra vista de atras: copa y banda
            {nombre: "gorra", color: r.gorra, borde: T0, poligono: [[-19, -222], [-16, -238], [0, -243], [16, -238], [19, -222]]},
            rect("gorra_banda", -19, -224, 19, -218, "#0e1018")]}]}];
    const NEU = {cuerpo: {y: 0, rotacion: 0}, cabeza: {rotacion: 0}, brazo_izq: {rotacion: 0}, antebrazo_izq: {rotacion: 0}, brazo_der: {rotacion: 0}, antebrazo_der: {rotacion: 0}, microfono: {opacidad: 0}};
    const ACC = [
        {nombre: "Quieto", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {y: -0.8 * S(p)}, cabeza: {rotacion: 1.2 * S(p + 1)}}; }},
        // reirse: los hombros se sacuden y la cabeza va hacia atras y a los costados
        {nombre: "Reír", dur: 900, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {y: -2.5 * Math.abs(S(3 * p))}, cabeza: {rotacion: 7 * S(3 * p)}, brazo_der: {rotacion: -8}, brazo_izq: {rotacion: 8}}; }},
        // hablar por radio: sube el microfono a la boca (el brazo izquierdo del dibujo, hacia el centro) y asiente
        {nombre: "Radio", dur: 1400, pose: (tl, d) => { const p = fase(tl, d), a = lim(tl / 300);
            return {brazo_izq: {rotacion: 115 * a}, antebrazo_izq: {rotacion: -205 * a}, microfono: {opacidad: a}, cabeza: {rotacion: -4 + 2 * S(2 * p)}}; }},
    ];
    return conAcciones(nombre, partes, ACC, NEU);
}
// estrado del juez (delante de el): frente de madera, el sello y la placa con el nombre
const asset_estrado = () => ({tipo: "asset", nombre: "Estrado", partes: [{nombre: "estrado", partes: [
    rect("estrado_frente", -200, -300, 200, 0, "#2e2118"), rect("estrado_tapa", -216, -318, 216, -296, "#4e3828"),
    ...[-140, 140].map((x, k) => rect(`estrado_panel${k}`, x - 40, -250, x + 40, -40, "#271b13")),
    {nombre: "estrado_sello", en: [0, -170], circulo: {r: 52, lados: 24}, color: "#6a5634", borde: T0, partes: [{nombre: "estrado_sello2", circulo: {r: 38, lados: 20}, color: "#4e3e24", borde: T0}]},
    rect("estrado_placa", -64, -290, 64, -266, "#8a7a52")]}]});
function asset_puerta() {
    const partes = [{nombre: "puerta", partes: [rect("puerta_hueco", 0, -488, 176, 0, "#020203"),
        {nombre: "puerta_luz", rect: [0, -488, 176, 0], borde: T0, degradado: lineal([0, -488], [0, 0], [[0, "rgba(160,180,200,0.0)"], [1, "rgba(160,180,200,0.18)"]]), claves: {opacidad: [[0, 0]]}},
        {nombre: "puerta_hoja", pivote: [0, -244], color: "#3e3830", borde: T0, poligono: [[0, -488], [176, -488], [176, 0], [0, 0]], partes: [
            rect("puerta_chapa", 56, -420, 124, -380, "#6a6250"), digitos("puerta_213", "213", 64, -386, 28, "#151412"),
            {nombre: "puerta_pomo", en: [158, -240], circulo: {r: 5, lados: 8}, color: "#8a7a52", borde: T0}]}]}];
    const ACC = [{nombre: "Cerrada", dur: 1000, pose: () => ({})},
        {nombre: "Abrir", dur: 1200, pose: (tl) => { const e = 1 - (1 - lim(tl / 900)) ** 3; return {puerta_hoja: {escala_x: 1 - 0.88 * e}, puerta_luz: {opacidad: e}}; }}];
    return conAcciones("Puerta 213", partes, ACC, {puerta_hoja: {escala_x: 1}, puerta_luz: {opacidad: 0}});
}

// ================================================================== FONDOS (vertical; suelo en y = 0, x de -460 a 460)
const X0 = -460, X1 = 460;
function fondo(nombre, partes) { return {tipo: "asset", nombre, partes: [{nombre: nombre.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "_"), partes}]}; }
const cielo = (n) => ({nombre: `${n}_cielo`, rect: [X0, -1150, X1, 0], borde: T0, degradado: lineal([0, -1150], [0, 0], [[0, "#05070b"], [0.6, "#0f1520"], [1, "#1a2231"]])});
// edificio de ladrillo (Milwaukee): pared, cornisa, ventanas (algunas con luz de sodio amarilla, la mayoria negras)
function edificio(n, x, w, h, {pared = "#3c3434", luces = []} = {}) {
    const x0 = x - w / 2, partes = [rect(`${n}_pared`, x0, -h, x0 + w, 0, pared), rect(`${n}_cornisa`, x0 - 6, -h - 10, x0 + w + 6, -h, "#2a2424")];
    const cols = Math.max(2, Math.round(w / 70)), filas = Math.max(2, Math.round(h / 110));
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
        const cx = x0 + (c + 0.5) * w / cols, cy = -h + 40 + f * (h - 80) / filas, k = f * cols + c, luz = luces.includes(k);
        partes.push(rect(`${n}_ventana${k}`, cx - 13, cy, cx + 13, cy + 40, luz ? "#b8964a" : "#0b0c10"));
        if (luz) partes.push(rect(`${n}_persiana${k}`, cx - 13, cy + 8, cx + 13, cy + 10, "#7a6232"));
    }
    return {nombre: n, partes};
}
// numeros de 7 segmentos (para la puerta 213): generico
const SEG = {0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg"};
function digitos(n, texto, x, y, alto, color) {
    const w = alto * 0.5, g = alto * 0.12, partes = [];
    [...texto].forEach((ch, i) => {
        const ox = x + i * (w + g * 2.2) - (ch === "1" ? w * 0.45 : 0);   // el 1 va centrado en su lugar
        const s = {a: [[ox, y - alto], [ox + w, y - alto]], b: [[ox + w, y - alto], [ox + w, y - alto / 2]], c: [[ox + w, y - alto / 2], [ox + w, y]],
            d: [[ox, y], [ox + w, y]], e: [[ox, y - alto / 2], [ox, y]], f: [[ox, y - alto], [ox, y - alto / 2]], g: [[ox, y - alto / 2], [ox + w, y - alto / 2]]};
        for (const k of SEG[ch] || "") partes.push(trazo(`${n}_${i}${k}`, s[k], g, color));
    });
    return {nombre: n, partes};
}
const FONDOS = [
    // la esquina de 25th y State, de noche: edificios de ladrillo, farol de sodio con su cono de luz, telefono publico,
    // vereda y calle
    fondo("Fondo esquina", [
        cielo("esq"),
        edificio("esq_edif1", -300, 300, 620, {pared: "#3a3232", luces: [4]}),
        edificio("esq_edif2", 70, 260, 520, {pared: "#433836", luces: [1, 6]}),
        edificio("esq_edif3", 340, 260, 700, {pared: "#362f30", luces: [9]}),
        rect("esq_vereda", X0, -6, X1, 70, "#4a4e56"), rect("esq_cordon", X0, 70, X1, 82, "#62666e"),
        {nombre: "esq_calle", rect: [X0, 82, X1, 1100], borde: T0, degradado: lineal([0, 82], [0, 1100], [[0, "#24272e"], [1, "#121418"]])},
        ...Array.from({length: 5}, (_, k) => rect(`esq_linea${k}`, X0 + 30 + k * 200, 300, X0 + 130 + k * 200, 310, "#7a7860")),
        // telefono publico (en un poste, sobre la vereda)
        {nombre: "esq_telefono", partes: [rect("esq_tel_poste", -132, -120, -124, 0, "#3a3f48"), rect("esq_tel_caja", -146, -190, -110, -120, "#566070"),
            rect("esq_tel_techo", -150, -200, -106, -190, "#3a3f48"), rect("esq_tel_auricular", -144, -176, -136, -140, "#1c1e22")]},
        // el farol (la unica luz calida: sodio)
        {nombre: "esq_farol", partes: [rect("esq_farol_poste", 196, -560, 206, 0, "#25282e"), trazo("esq_farol_brazo", [[201, -556], [150, -580]], 6, "#25282e"),
            {nombre: "esq_farol_lampara", color: P.sodio, borde: T0, poligono: [[132, -578], [168, -578], [162, -568], [138, -568]]},
            {nombre: "esq_farol_cono", mezcla: "suma", borde: T0, poligono: [[138, -568], [162, -568], [330, 40], [-30, 40]],
                degradado: lineal([150, -568], [150, 40], [[0, "rgba(226,187,98,0.34)"], [1, "rgba(226,187,98,0.06)"]])},
            {nombre: "esq_farol_halo", en: [150, -572], circulo: {r: 90, lados: 24}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 90, [[0, "rgba(226,187,98,0.45)"], [1, "rgba(226,187,98,0)"]])}]},
        {nombre: "esq_charco", en: [150, 40], elipse: [160, 18], mezcla: "suma", borde: T0, degradado: radial([0, 0], 160, [[0, "rgba(226,187,98,0.22)"], [1, "rgba(226,187,98,0)"]])},
    ]),
    // la patrulla POR DENTRO, vista desde el asiento de atras (los respaldos van aparte, delante: "Asientos patrulla").
    // Parabrisas con parantes y espejo; afuera la calle de noche (edificios, farol, asfalto mojado); el capo con el reflejo
    // de las luces roja y azul; el tablero con el velocimetro verde, el volante, la radio al centro con su microfono y
    // el cable en espiral, y la escopeta vertical entre los asientos (tipica de las patrullas de 1991). Suelo (y = 0) = asientos.
    fondo("Fondo patrulla", [
        // afuera: cielo, edificios con alguna ventana encendida, el farol y la calle que se aleja
        {nombre: "pat_cielo", rect: [X0, -1150, X1, -560], borde: T0, degradado: lineal([0, -1150], [0, -560], [[0, "#04060a"], [1, "#151b28"]])},
        ...[[-420, 130, 330], [-280, 110, 250], [-150, 150, 380], [10, 120, 280], [150, 160, 360], [320, 140, 300]].map(([x, w, h], k) => ({nombre: `pat_edif${k}`, partes: [
            rect(`pat_edif${k}_m`, x, -560 - h, x + w, -560, k % 2 ? "#141418" : "#19181c"),
            ...[0, 1, 2].filter((j) => (k + j) % 3 === 0).map((j) => rect(`pat_edif${k}_v${j}`, x + 20 + j * 30, -540 - h + 40 + j * 50, x + 34 + j * 30, -540 - h + 60 + j * 50, "#8a7238"))]})),
        {nombre: "pat_calle", color: "#16181d", borde: T0, poligono: [[X0, -560], [X1, -560], [X1, -380], [X0, -380]]},
        {nombre: "pat_calle_fuga", color: "#1e2128", borde: T0, poligono: [[-30, -560], [30, -560], [300, -380], [-300, -380]]},
        ...[0, 1, 2].map((k) => rect(`pat_linea${k}`, -3 - k * 2, -548 + k * 50, 3 + k * 2, -530 + k * 62, "#8a8460")),
        rect("pat_farol_poste", 250, -900, 258, -560, "#22252c"),
        {nombre: "pat_farol", en: [236, -900], circulo: {r: 7, lados: 10}, color: P.sodio, borde: T0},
        {nombre: "pat_farol_halo", en: [236, -900], circulo: {r: 110, lados: 24}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 110, [[0, "rgba(226,187,98,0.45)"], [1, "rgba(226,187,98,0)"]])},
        {nombre: "pat_reflejo_asfalto", en: [200, -470], elipse: [40, 70], mezcla: "suma", borde: T0, degradado: radial([0, 0], 70, [[0, "rgba(226,187,98,0.3)"], [1, "rgba(226,187,98,0)"]])},
        // el capo (blanco y sucio de noche) con el reflejo de las luces que alternan
        {nombre: "pat_capo", color: "#9a9ca2", borde: T0, poligono: [[X0, -380], [-300, -440], [300, -440], [X1, -380], [X1, -340], [X0, -340]]},
        {nombre: "pat_capo_rojo", color: "rgba(255,42,50,0.35)", borde: T0, poligono: [[-260, -436], [-40, -436], [-60, -400], [-300, -404]],
            claves: {opacidad: [[0, 1, "mantener"], [300, 0, "mantener"], [600, 1]]}, bucle: "repetir"},
        {nombre: "pat_capo_azul", color: "rgba(58,108,255,0.35)", borde: T0, poligono: [[40, -436], [260, -436], [300, -404], [60, -400]],
            claves: {opacidad: [[0, 0, "mantener"], [300, 1, "mantener"], [600, 0]]}, bucle: "repetir"},
        // el marco del parabrisas: techo, parantes inclinados y el espejo retrovisor
        rect("pat_techo", X0, -1150, X1, -930, "#0b0c0f"),
        {nombre: "pat_parante_izq", color: "#0b0c0f", borde: T0, poligono: [[X0, -1150], [-330, -930], [-400, -340], [X0, -340]]},
        {nombre: "pat_parante_der", color: "#0b0c0f", borde: T0, poligono: [[X1, -1150], [330, -930], [400, -340], [X1, -340]]},
        {nombre: "pat_espejo", partes: [rect("pat_espejo_brazo", -4, -930, 4, -880, "#1a1b20"), rect("pat_espejo_marco", -90, -890, 90, -840, "#1a1b20"),
            rect("pat_espejo_vidrio", -84, -886, 84, -846, "#232a38"), rect("pat_espejo_brillo", -70, -880, -20, -876, "rgba(200,210,230,0.25)")]},
        // el tablero
        {nombre: "pat_tablero", color: "#17181c", borde: T0, poligono: [[X0, -340], [-300, -360], [300, -360], [X1, -340], [X1, 0], [X0, 0]]},
        rect("pat_tablero_borde", X0, -346, X1, -338, "#24262c"),
        rect("pat_piso", X0, 0, X1, 1100, "#0a0b0d"), rect("pat_consola", -70, -60, 70, 1100, "#141519"),
        // velocimetro y tacometro (luz verde) frente al volante
        ...[-290, -170].map((x, k) => ({nombre: `pat_reloj${k}`, en: [x, -280], circulo: {r: 34, lados: 20}, color: "#0c1a12", borde: T0, partes: [
            {nombre: `pat_reloj${k}_luz`, circulo: {r: 30, lados: 20}, color: T0, borde: "rgba(120,230,150,0.55)"},
            trazo(`pat_reloj${k}_aguja`, [[0, 0], [-16 + k * 30, -18]], 2.4, "#9fe0a0")]})),
        // el volante (aro, rayos y centro)
        {nombre: "pat_volante", partes: [
            trazo("pat_volante_aro", Array.from({length: 33}, (_, i) => [-230 + 120 * C(i * PI / 16), -230 + 120 * S(i * PI / 16)]), 16, "#0a0a0c"),
            trazo("pat_volante_rayo1", [[-350, -230], [-110, -230]], 12, "#0a0a0c"), trazo("pat_volante_rayo2", [[-230, -230], [-230, -110]], 12, "#0a0a0c"),
            {nombre: "pat_volante_centro", en: [-230, -230], circulo: {r: 30, lados: 16}, color: "#121216", borde: T0}]},
        // la radio, al centro del tablero, con su pantallita y el microfono colgado con el cable en espiral
        {nombre: "pat_radio", partes: [rect("pat_radio_caja", -95, -320, 95, -250, "#262a32"), rect("pat_radio_pantalla", -80, -308, -6, -284, "#0e1a12"),
            ...[0, 1, 2, 3].map((k) => ({nombre: `pat_radio_boton${k}`, en: [12 + k * 20, -296], circulo: {r: 6, lados: 8}, color: "#4a4e58", borde: T0})),
            rect("pat_radio_rejilla", 6, -276, 86, -262, "#1a1d22"),
            {nombre: "pat_radio_luz", en: [-60, -264], circulo: {r: 5, lados: 10}, color: "#5a1a14", borde: T0},
            rect("pat_mic_gancho", 100, -310, 110, -290, "#3a3d44"),
            {nombre: "pat_mic", color: "#1c1d22", borde: T0, poligono: [[96, -292], [122, -292], [126, -240], [92, -240]]},
            trazo("pat_mic_cable", [[110, -240], [100, -220], [120, -205], [100, -190], [120, -175], [100, -160], [120, -145], [104, -130], [80, -120]], 3, "#0e0f12")]},
        // la escopeta vertical, en su soporte entre los asientos
        {nombre: "pat_escopeta", partes: [rect("pat_escopeta_soporte", -14, -240, 14, -220, "#2a2c32"),
            {nombre: "pat_escopeta_cuerpo", color: "#141210", borde: T0, poligono: [[-5, -620], [5, -620], [6, -260], [14, -200], [12, -60], [-10, -60], [-8, -200], [-5, -260]]},
            rect("pat_escopeta_brillo", -2, -610, 1, -270, "rgba(160,170,190,0.25)")]},
    ]),
    // la patrulla vista desde AFUERA, por la ventana del copiloto, en 3/4 (como la referencia del usuario). El auto mira a
    // la IZQUIERDA: el parabrisas y el tablero a la izquierda, los asientos a la derecha. La ventana (en "Ventana patrulla")
    // va de x -280 a 280 y de y -900 a -560, con el parante delantero en diagonal. Detras se ve: la ventana del conductor
    // con la calle de noche, el techo interior, el retrovisor, el tablero con relojes, el volante, la radio con teclado y el
    // cable en espiral, y los dos asientos con apoyacabezas.
    fondo("Fondo patrulla perfil", [
        {nombre: "pp_cielo", rect: [X0, -1800, X1, -560], borde: T0, degradado: lineal([0, -1800], [0, -560], [[0, "#04060a"], [1, "#151b28"]])},
        ...[[-460, 160, 520], [-290, 120, 420], [-160, 170, 560], [20, 130, 450], [160, 150, 520], [320, 140, 470]].map(([x, w, h], k) => ({nombre: `pp_edif${k}`, partes: [
            rect(`pp_edif${k}_m`, x, -560 - h, x + w, -560, k % 2 ? "#131317" : "#18171b"),
            ...[0, 1, 2, 3].filter((j) => (k + j) % 3 === 0).map((j) => rect(`pp_edif${k}_v${j}`, x + 18 + j * 28, -540 - h + 40 + j * 70, x + 32 + j * 28, -540 - h + 60 + j * 70, "#8a7238"))]})),
        {nombre: "pp_farol_halo", en: [120, -820], circulo: {r: 120, lados: 24}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 120, [[0, "rgba(226,187,98,0.35)"], [1, "rgba(226,187,98,0)"]])},
        {nombre: "pp_farol", en: [120, -820], circulo: {r: 6, lados: 10}, color: P.sodio, borde: T0},
        rect("pp_calle", X0, -700, X1, 1100, "#121418"),
        // el interior: techo, parante del otro lado, la puerta de enfrente (con su manija) y el parabrisas
        {nombre: "pp_techo_int", color: "#2a2b31", borde: T0, poligono: [[-280, -900], [280, -900], [280, -860], [-60, -850], [-200, -840]]},
        {nombre: "pp_parante_lejos", color: "#121318", borde: T0, poligono: [[-110, -850], [-80, -850], [-30, -690], [-60, -690]]},
        {nombre: "pp_puerta_lejos", color: "#24262c", borde: T0, poligono: [[-60, -700], [280, -712], [280, -560], [-60, -560]]},
        rect("pp_puerta_lejos_manija", 20, -660, 80, -648, "#2a2c34"), rect("pp_puerta_lejos_borde", -60, -704, 280, -696, "#22242a"),
        {nombre: "pp_espejo_lejos", color: "#0e0f12", borde: T0, poligono: [[-30, -740], [10, -746], [14, -712], [-26, -708]], partes: [
            {nombre: "pp_espejo_lejos_vidrio", color: "#2a3346", borde: T0, poligono: [[-24, -738], [6, -742], [9, -716], [-21, -713]]}]},
        // el tablero (izquierda) con los relojes verdes
        {nombre: "pp_tablero", color: "#25272d", borde: T0, poligono: [[-280, -730], [-140, -742], [20, -712], [70, -690], [70, -560], [-280, -560]]},
        rect("pp_tablero_borde", -280, -736, 20, -728, "#24262c"),
        ...[-215, -165].map((x, k) => ({nombre: `pp_reloj${k}`, en: [x, -680], elipse: [22, 26], color: "#0c1a12", borde: T0, partes: [
            {nombre: `pp_reloj${k}_aro`, elipse: [20, 24], color: T0, borde: "rgba(120,230,150,0.5)"},
            trazo(`pp_reloj${k}_aguja`, [[0, 0], [-10 + k * 18, -12]], 2, "#9fe0a0")]})),
        // la radio en la consola: pantallita, luces, teclado de 3 x 4 y el cable en espiral que cuelga
        {nombre: "pp_radio", partes: [
            {nombre: "pp_radio_caja", color: "#22262e", borde: T0, poligono: [[-10, -716], [60, -704], [60, -600], [-10, -606]]},
            rect("pp_radio_pantalla", -2, -700, 40, -684, "#0e1a12"), rect("pp_radio_texto", 2, -695, 30, -690, "rgba(150,230,160,0.6)"),
            {nombre: "pp_radio_luz", en: [-4, -706], circulo: {r: 3, lados: 8}, color: "#5a1a14", borde: T0},
            {nombre: "pp_radio_luz2", en: [6, -706], circulo: {r: 3, lados: 8}, color: "#1e5a24", borde: T0},
            ...Array.from({length: 12}, (_, k) => rect(`pp_radio_tecla${k}`, 2 + (k % 3) * 16, -676 + Math.floor(k / 3) * 16, 12 + (k % 3) * 16, -667 + Math.floor(k / 3) * 16, "#3a3e48")),
            trazo("pp_radio_cable", [[52, -606], [40, -596], [58, -586], [40, -576], [58, -566], [40, -556], [58, -546], [44, -536]], 3, "#0a0b0e")]},
        // el volante redondo (un poco de costado) con sus rayos, delante del conductor
        {nombre: "pp_volante", partes: [
            trazo("pp_volante_aro", Array.from({length: 33}, (_, i) => [-110 + 62 * C(i * PI / 16), -650 + 74 * S(i * PI / 16)]), 13, "#0b0b0d"),
            trazo("pp_volante_rayo1", [[-170, -650], [-50, -650]], 10, "#0b0b0d"), trazo("pp_volante_rayo2", [[-110, -650], [-110, -580]], 10, "#0b0b0d"),
            {nombre: "pp_volante_centro", en: [-110, -650], elipse: [20, 24], color: "#141418", borde: T0},
            trazo("pp_volante_columna", [[-110, -650], [-150, -600]], 14, "#0b0b0d")]},
        // el retrovisor colgando del techo
        {nombre: "pp_retrovisor", partes: [rect("pp_retro_brazo", -70, -868, -64, -846, "#141418"),
            {nombre: "pp_retro", color: "#141418", borde: T0, poligono: [[-120, -850], [-20, -846], [-22, -812], [-118, -818]]},
            {nombre: "pp_retro_vidrio", color: "#26304a", borde: T0, poligono: [[-114, -846], [-26, -842], [-28, -816], [-112, -821]]}]},
        // los asientos (derecha): el del conductor mas lejos, el del copiloto mas cerca y grande
        {nombre: "pp_asiento_cond", partes: [
            {nombre: "pp_asiento_cond_apoya", color: "#2e3038", borde: T0, poligono: [[40, -830], [90, -836], [96, -778], [44, -772]]},
            rect("pp_asiento_cond_poste", 62, -774, 70, -750, "#2a2c34"),
            {nombre: "pp_asiento_cond_resp", color: "#2a2c33", borde: T0, poligono: [[34, -752], [104, -760], [120, -560], [44, -560]]}]},
        {nombre: "pp_asiento_cop", partes: [
            {nombre: "pp_asiento_cop_apoya", color: "#34363e", borde: T0, poligono: [[150, -870], [226, -878], [236, -790], [156, -782]]},
            rect("pp_asiento_cop_poste", 184, -786, 196, -756, "#2a2c34"),
            {nombre: "pp_asiento_cop_resp", color: "#2f3138", borde: T0, poligono: [[140, -760], [250, -772], [270, -560], [150, -560]]},
            trazo("pp_asiento_cop_filo", [[140, -760], [250, -772]], 2, "#4a4c56")]},
        {nombre: "pp_luz_farol", en: [80, -760], circulo: {r: 300, lados: 28}, mezcla: "suma", borde: T0,
            degradado: radial([0, 0], 300, [[0, "rgba(226,187,98,0.16)"], [1, "rgba(226,187,98,0)"]])},
    ]),
    // la sala del departamento 213: paredes apagadas, alfombra, sillon, lampara de luz pobre, una pecera (dato real, nada
    // grafico), persianas, y a la derecha LA PUERTA ENTREABIERTA Y NEGRA del cuarto de al lado
    fondo("Fondo sala 213", [
        {nombre: "sal_pared", rect: [X0, -1150, X1, 0], borde: T0, degradado: lineal([0, -1150], [0, 0], [[0, "#14161a"], [1, "#2c2e2c"]])},
        rect("sal_zocalo", X0, -24, X1, 0, "#1c1d1e"),
        {nombre: "sal_alfombra", rect: [X0, 0, X1, 1100], borde: T0, degradado: lineal([0, 0], [0, 1100], [[0, "#2e2a26"], [1, "#141210"]])},
        // ventana con persianas (la calle de noche apenas)
        rect("sal_ventana", -380, -620, -200, -360, "#0e1420"),
        ...Array.from({length: 11}, (_, k) => rect(`sal_persiana${k}`, -380, -616 + k * 24, -200, -606 + k * 24, "#3a3c3e")),
        // sillon
        {nombre: "sal_sillon", partes: [rect("sal_sillon_respaldo", -420, -190, -150, -110, "#3e3a34"), rect("sal_sillon_asiento", -430, -110, -140, -50, "#4a453e"),
            rect("sal_sillon_pata1", -420, -50, -404, 0, "#1a1816"), rect("sal_sillon_pata2", -166, -50, -150, 0, "#1a1816")]},
        // la pecera (luz fria, burbujas que suben)
        {nombre: "sal_pecera", partes: [rect("sal_pecera_mueble", -110, -150, 30, 0, "#2a2622"),
            {nombre: "sal_pecera_agua", color: "#1e4048", borde: T0, poligono: [[-100, -260], [20, -260], [20, -150], [-100, -150]]},
            {nombre: "sal_pecera_luz", en: [-40, -205], circulo: {r: 120, lados: 24}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 120, [[0, "rgba(90,170,180,0.25)"], [1, "rgba(90,170,180,0)"]])},
            ...[0, 1, 2].map((k) => ({nombre: `sal_burbuja${k}`, en: [-70 + k * 40, -160], circulo: {r: 3, lados: 8}, color: "rgba(200,230,235,0.6)", borde: T0,
                claves: {y: [[0, -160, "lineal"], [2000, -255]], opacidad: [[0, 0], [300, 1], [1700, 1], [2000, 0]]}, bucle: "repetir"}))]},
        // lampara de pie, luz pobre
        {nombre: "sal_lampara", partes: [rect("sal_lampara_pie", 84, -330, 90, 0, "#1e1e20"),
            {nombre: "sal_lampara_pantalla", color: "#8a7a58", borde: T0, poligono: [[60, -380], [114, -380], [124, -330], [50, -330]]},
            {nombre: "sal_lampara_luz", en: [87, -350], circulo: {r: 170, lados: 24}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 170, [[0, "rgba(220,180,110,0.22)"], [1, "rgba(220,180,110,0)"]])}]},
        // LA PUERTA del cuarto de al lado: marco, hoja entreabierta y el hueco negro (nunca se ve adentro)
        {nombre: "sal_puerta", partes: [rect("sal_puerta_marco", 230, -560, 420, 0, "#1a1a1c"),
            rect("sal_puerta_hueco", 244, -546, 406, 0, "#020203"),
            {nombre: "sal_puerta_hoja", color: "#3a3630", borde: T0, poligono: [[244, -546], [330, -520], [330, 0], [244, 0]]},
            {nombre: "sal_puerta_pomo", en: [318, -270], circulo: {r: 5, lados: 8}, color: "#8a7a52", borde: T0}]},
    ]),
    // la escalera y el pasillo del edificio: la puerta 213 al final del descanso
    fondo("Fondo escalera", [
        {nombre: "esc_pared", rect: [X0, -1150, X1, 0], borde: T0, degradado: lineal([0, -1150], [0, 0], [[0, "#101214"], [1, "#2a2a28"]])},
        {nombre: "esc_piso", rect: [X0, 0, X1, 1100], borde: T0, degradado: lineal([0, 0], [0, 1100], [[0, "#2a2724"], [1, "#121110"]])},
        // escalones que suben hacia la izquierda
        ...Array.from({length: 9}, (_, k) => rect(`esc_escalon${k}`, -460 + k * 22, -k * 40, -200, -k * 40 + 40, k % 2 ? "#34312c" : "#3a3631")),
        trazo("esc_baranda", [[-460, -80], [-260, -400]], 5, "#1a1816"),
        // la puerta 213
        rect("esc_puerta_marco", 60, -500, 260, 0, "#1a1a1c"), rect("esc_puerta", 72, -488, 248, 0, "#3e3830"),
        {nombre: "esc_puerta_pomo", en: [230, -240], circulo: {r: 5, lados: 8}, color: "#8a7a52", borde: T0},
        rect("esc_puerta_chapa", 128, -420, 196, -380, "#6a6250"), digitos("esc_213", "213", 136, -386, 28, "#151412"),
        // la bombita del pasillo
        {nombre: "esc_bombita", en: [160, -720], circulo: {r: 8, lados: 10}, color: "#d8c890", borde: T0},
        {nombre: "esc_bombita_luz", en: [160, -720], circulo: {r: 260, lados: 24}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 260, [[0, "rgba(216,200,144,0.18)"], [1, "rgba(216,200,144,0)"]])},
    ]),
    // el tribunal (1992): paneles de madera, el estrado del juez, el sello
    fondo("Fondo tribunal", [
        {nombre: "tri_pared", rect: [X0, -1150, X1, 0], borde: T0, degradado: lineal([0, -1150], [0, 0], [[0, "#1a1410"], [1, "#3a2c22"]])},
        ...Array.from({length: 6}, (_, k) => rect(`tri_panel${k}`, X0 + 20 + k * 152, -900, X0 + 150 + k * 152, -320, "#3a2c22")),
        {nombre: "tri_sello", en: [0, -760], circulo: {r: 70, lados: 28}, color: "#5a4a30", borde: T0, partes: [{nombre: "tri_sello_centro", circulo: {r: 50, lados: 24}, color: "#463a26", borde: T0}]},
        // banderas a los lados del sello
        ...[-400, 340].map((x, k) => ({nombre: `tri_bandera${k}`, partes: [rect(`tri_asta${k}`, x - 3, -720, x + 3, -120, "#6a5a3a"),
            {nombre: `tri_tela${k}`, color: k ? "#5a2a2a" : "#2a3450", borde: T0, poligono: [[x + 3, -710], [x + 80, -700], [x + 76, -540], [x + 3, -560]]},
            ...[0, 1, 2].map((j) => rect(`tri_franja${k}${j}`, x + 3, -680 + j * 44, x + 78, -671 + j * 44, k ? "#7a4a44" : "#4a5470"))]})),
        // baranda que separa al publico (izquierda) y las bancas
        rect("tri_baranda", X0, -130, -60, -116, "#4a3626"), ...Array.from({length: 9}, (_, k) => rect(`tri_balaustre${k}`, X0 + 10 + k * 46, -116, X0 + 18 + k * 46, 0, "#3a2a1e")),
        {nombre: "tri_piso", rect: [X0, 0, X1, 1100], borde: T0, degradado: lineal([0, 0], [0, 1100], [[0, "#2a2018"], [1, "#100c08"]])},
    ]),
    // la cocina del 213 en penumbra (donde estan el refrigerador, el armario y el barril): pared sucia, linoleo, una bombita
    fondo("Fondo cocina", [
        {nombre: "coc_pared", rect: [X0, -1150, X1, 0], borde: T0, degradado: lineal([0, -1150], [0, 0], [[0, "#08090a"], [1, "#1e201c"]])},
        rect("coc_azulejos", X0, -260, X1, 0, "#1a1c18"), ...Array.from({length: 9}, (_, k) => rect(`coc_junta${k}`, X0 + k * 110, -260, X0 + k * 110 + 2, 0, "#121410")),
        {nombre: "coc_piso", rect: [X0, 0, X1, 1100], borde: T0, degradado: lineal([0, 0], [0, 1100], [[0, "#24221c"], [1, "#0a0908"]])},
        ...Array.from({length: 6}, (_, k) => rect(`coc_linoleo${k}`, X0, 30 + k * k * 22, X1, 32 + k * k * 22, "#1a1814")),
        {nombre: "coc_bombita_luz", en: [0, -760], circulo: {r: 300, lados: 24}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 300, [[0, "rgba(200,190,150,0.14)"], [1, "rgba(200,190,150,0)"]])},
    ]),
];

// ------------------------------------------------------------------ sombras de papel (silueta translucida desplazada detras)
function sombra(asset) {
    const a = JSON.parse(JSON.stringify(asset));
    a.nombre = `${asset.nombre} (sombra)`;
    const rec = (ps) => ps.forEach((p) => { if (p.color && p.color !== T0) p.color = "rgba(2,3,6,0.6)"; if (p.borde && p.borde !== T0) p.borde = "rgba(2,3,6,0.6)"; delete p.degradado; delete p.mezcla; if (p.partes) rec(p.partes); });
    rec(a.partes);
    return a;
}

// ------------------------------------------------------------------ escritura de assets
const PERSONAS = Object.keys(ROPA);
const BASE = [...PERSONAS.map(asset_persona), asset_patrulla(), asset_silueta(), asset_placa(), asset_martillo(), asset_manta_suelo(), asset_refrigerador(), asset_armario(), asset_barril(), asset_cajon(), asset_moscas(), asset_puerta(), asset_estrado(), asset_asientos(), asset_ventana_patrulla(), asset_policia_espaldas("Policía 1 de espaldas", ROPA["Policía 1"]), asset_policia_espaldas("Policía 2 de espaldas", ROPA["Policía 2"]), ...FONDOS];
const ASSETS = [...BASE, ...PERSONAS.map((n) => sombra(BASE.find((a) => a.nombre === n))), sombra(asset_patrulla())];
for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ------------------------------------------------------------------ galerias y prueba de estilo (vertical 720 x 1280)
const VERT = {tamano: [720, 1280], centro: [360, 640]};
const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
const etiqueta = (texto, desde, hasta) => ({texto, desde, hasta, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 30, color: "#c9c4b0", fuente: "serif", velocidad: 0});
const SUELO = 1000, LUGAR = 4000;
// figura + su sombra de papel (desplazada, detras)
const fig = (persona, nombre, x, acciones, extra = {}, des = [12, 6], suelo = SUELO) => [
    {instancia: `${persona} (sombra)`, nombre: `${nombre}_sombra`, en: [x + des[0], suelo + des[1]], acciones, plano: -1, ...(extra.escala ? {escala: extra.escala} : {}), ...(extra.espejo ? {espejo: true} : {}),
        ...(extra.claves ? {claves: {...extra.claves, ...(extra.claves.x ? {x: extra.claves.x.map(([t, v, i]) => [t, v + des[0], i])} : {})}} : {})},
    {instancia: persona, nombre, en: [x, suelo], acciones, ...extra}];
const vineta = (x) => ({nombre: `vineta_${x}`, en: [x, 760], plano: 8, rect: [-700, -900, 700, 900], borde: T0,
    degradado: radial([0, 0], 820, [[0, "rgba(0,0,0,0)"], [0.55, "rgba(0,0,0,0.12)"], [1, "rgba(0,0,0,0.85)"]])});

const accionesGal = ["Quieto", "Caminar", "Correr", "Tambalearse", "Señalar", "Insistir", "Explicar", "Callar", "Reír", "Teléfono", "Hacer señas", "Guiar", "Espanto", "Mirar alrededor", "Radio"];
const TS = 2200;
guardar("galeria_personajes.json", {
    tipo: "escena", nombre: "0. Galería de personajes", duracion: TS * accionesGal.length, precision: "decimal", camara: {...VERT, claves: {y: [[0, 760]]}},
    objetos: [
        {instancia: "Fondo esquina", nombre: "fondo", en: [360, SUELO], plano: -10},
        ...PERSONAS.flatMap((n, i) => fig(n, `p${i}`, 40 + (i % 5) * 160, accionesGal.map((a, k) => [k * TS + i * 90, a, !["Señalar"].includes(a)]),
            {escala: n === "Dahmer" ? 1.12 : n.startsWith("Konerak") ? 0.92 : 1}, [10, 5], i < 5 ? SUELO : SUELO + 330)),
        vineta(360),
    ],
    dialogos: accionesGal.map((a, i) => etiqueta(a, i * TS + 100, (i + 1) * TS - 100)),
});
const nombresFondos = FONDOS.map((f) => f.nombre);
const TF = 2600;
const camCortes = (n) => ({x: [[0, 360, "mantener"], ...Array.from({length: n - 1}, (_, i) => [[TF * (i + 1) - 1, 360 + i * LUGAR, "mantener"], [TF * (i + 1), 360 + (i + 1) * LUGAR, "mantener"]]).flat()]});
guardar("galeria_fondos.json", {
    tipo: "escena", nombre: "0. Galería de fondos y objetos", duracion: TF * nombresFondos.length, precision: "decimal",
    camara: {...VERT, claves: {...camCortes(nombresFondos.length), y: [[0, 760]]}},
    objetos: [
        ...nombresFondos.map((n, i) => ({instancia: n, nombre: `fondo_${i}`, en: [360 + i * LUGAR, SUELO], plano: -10})),
        {instancia: "Patrulla", nombre: "patrulla", en: [360, SUELO + 150], escala: 1.3, evento: "Andar"},
        {instancia: "Manta en el suelo", nombre: "manta", en: [160, SUELO + 40], escala: 1.4},
        ...[0, 1, 2, 3, 4].map((k) => ({instancia: "Silueta", nombre: `silueta${k}`, en: [8180 + k * 70, SUELO], escala: 0.9, claves: {opacidad: [[0, k < 3 ? 0.25 : 0.9]]}})),
        {instancia: "Placa", nombre: "placa", en: [16360 - 80, SUELO - 340], escala: 1.6},
        {instancia: "Martillo del juez", nombre: "martillo", en: [16360 + 60, SUELO - 316], escala: 1.6, evento: "Golpe"},
        ...[0, 1, 2, 3, 4].map((i) => vineta(360 + i * LUGAR)),
    ],
    dialogos: nombresFondos.map((n, i) => etiqueta(n, TF * i + 100, TF * (i + 1) - 100)),
});
// PRUEBA DE ESTILO (6 s): la esquina de noche, la patrulla con las luces, las tres jovenes, el policia le entrega el chico
// (envuelto en la manta) a la silueta palida; se van juntos hacia el edificio
guardar("estilo_dahmer.json", {
    tipo: "escena", nombre: "Prueba de estilo: Se lo devolvieron", duracion: 6000, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {x: [[0, 360, "suave"], [6000, 380]], y: [[0, 760, "suave"], [6000, 790]], zoom: [[0, 1.0, "suave"], [6000, 1.12]]}},
    objetos: [
        {instancia: "Fondo esquina", nombre: "fondo", en: [360, SUELO], plano: -10},
        {instancia: "Patrulla", nombre: "patrulla", en: [560, SUELO + 150], escala: 1.25, evento: "Quieto", plano: 2},
        ...fig("Joven 1", "joven1", 40, [[0, "Insistir"]]), ...fig("Joven 2", "joven2", 110, [[0, "Señalar"], [1200, "Insistir"]]),
        ...fig("Joven 3", "joven3", -20, [[0, "Espanto"]]),
        ...fig("Policía 1", "poli1", 260, [[0, "Callar"], [2200, "Quieto"]], {espejo: true}),
        ...fig("Konerak", "konerak", 330, [[0, "Tambalearse"], [3000, "Caminar"]], {escala: 0.92, claves: {x: [[0, 330], [3000, 330, "suave"], [6000, 560]]}}),
        ...fig("Dahmer", "dahmer", 420, [[0, "Explicar"], [3000, "Guiar"]], {escala: 1.12, claves: {x: [[0, 420], [3000, 420, "suave"], [6000, 650]]}}),
        vineta(360),
    ],
    dialogos: [
        {texto: "SE LO DEVOLVIERON", desde: 0, hasta: 6000, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 44, color: "#d8d2bc", fuente: "serif", velocidad: 0, entrada: 0},
        {texto: "MILWAUKEE · 1991", desde: 400, hasta: 6000, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 62]}, tamano: 24, color: "#b0222a", fuente: "serif", velocidad: 0, entrada: 500},
    ],
});
console.log(`escrito en ${DIR}: ${ASSETS.length} assets, 2 galerías y la prueba de estilo`);
