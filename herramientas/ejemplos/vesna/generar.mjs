// "Cayo desde 10.000 metros" (Vesna Vulovic, 1972; TikTok vertical): documento/planeacion_vesna.md y guion_vesna.md.
// Fase 2: PAPEL RECORTADO con paleta de los anos 70 (cielo de invierno, nieve, el DC-9 de JAT). Nada morboso: la explosion
// es un destello y piezas de papel que se separan. Usa las piezas comunes de ../comun/papel.mjs.
//   node herramientas/ejemplos/vesna/generar.mjs   -> asset_NN.json + galeria_*.json + estilo_vesna.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {S, C, PI, lim, lineal, radial, fase, T0, pts2, trazo, rect, aro, conAcciones, persona, NEUTRO, piernas, ACCIONES_BASE, sombra, digitos, letras} from "../comun/papel.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));

// ------------------------------------------------------------------ paleta (anos 70, invierno)
const P = {
    cieloAlto: "#173a6e", cieloBajo: "#9cc8e4", nube: "#eef4f8", nubeSombra: "#c9d8e6",
    nieve: "#eef3f6", nieveSombra: "#bccbd8", pino: "#2f4a3e", pinoOsc: "#22362d", tronco: "#4a3a2e",
    jatAzul: "#1f3f8a", jatRojo: "#c4302b", fuselaje: "#f4f2ec", fuselajeSombra: "#d6d3ca", ventana: "#2a3446",
    uniforme: "#3a6ea5", uniformeOsc: "#2e5884", papel: "#efe6d2", papelOsc: "#dccfb2", oro: "#d9b44a",
};

// ================================================================== PERSONAS
const MULETAS = (id) => [{nombre: `muleta_${id}`, color: "#9aa0a8", borde: T0, poligono: [[-2, -104], [2, -104], [3, 0 + 6], [-1, 6]]}];   // (cuelga de la mano hasta el suelo, aprox.)
const ROPA = {
    // Vesna, 22 anos (1972): uniforme de azafata de los 70 (chaqueta y falda, gorrito ladeado, pañuelo, moño)
    "Vesna": {piel: "#f0d2bc", pielOsc: "#dcb9a0", pelo: "#4a2e20", peloTipo: "mono", torso: P.uniforme, manga: P.uniforme, mangaLejos: P.uniformeOsc,
        falda: P.uniforme, medias: "#e3c3ad", mediasLejos: "#cfae98", zapatos: "#1e2430", gorroAzafata: P.uniforme, panuelo: P.jatRojo, botones: "#d8c070"},
    "Vesna con muletas": {piel: "#f0d2bc", pielOsc: "#dcb9a0", pelo: "#4a2e20", peloTipo: "melena", torso: "#c98a5a", manga: "#c98a5a", mangaLejos: "#ad744a",
        pantalon: "#5a4a6a", pantalonLejos: "#4a3c58", zapatos: "#3a2a20", prop: MULETAS},
    // Vesna mayor (la que mira el cielo al final)
    "Vesna mayor": {piel: "#ecd0bc", pielOsc: "#d6b59f", pelo: "#8a7a70", peloTipo: "melena", torso: "#6a3a4a", manga: "#6a3a4a", mangaLejos: "#55303c",
        pantalon: "#3a3a48", pantalonLejos: "#2e2e3a", zapatos: "#2a2420", cejas: "#6a5a50"},
    "Otra azafata": {piel: "#e8c8b0", pielOsc: "#d2b098", pelo: "#c9a060", peloTipo: "mono", torso: P.uniforme, manga: P.uniforme, mangaLejos: P.uniformeOsc,
        falda: P.uniforme, medias: "#dcbca6", mediasLejos: "#c8a892", zapatos: "#1e2430", gorroAzafata: P.uniforme, panuelo: P.jatRojo, botones: "#d8c070"},
    // Bruno Honke: aldeano mayor, ex medico de la guerra; abrigo grueso y gorro de lana
    "Bruno Honke": {piel: "#e2bea4", pielOsc: "#c9a48a", pelo: "#9a948a", peloTipo: "canoso", torso: "#5a4632", manga: "#5a4632", mangaLejos: "#4a3828",
        pantalon: "#3e4048", pantalonLejos: "#33353c", zapatos: "#24201a", gorroLana: "#8a2e2a", gorroLanaBorde: "#6e2420", botones: "#2a2018"},
};
const ACCIONES = [...ACCIONES_BASE,
    // subir la escalerilla (las rodillas mas altas; el ascenso lo da la escena con claves de y)
    {nombre: "Subir", dur: 900, pose: (tl, d) => { const p = fase(tl, d); return {...piernas(p, 40, 50), brazo_del: {rotacion: 10 * S(p)}, brazo_tras: {rotacion: -10 * S(p)}, cuerpo: {rotacion: 5}}; }},
    // empujar el carrito: los dos brazos adelante y abajo, pasos cortos
    {nombre: "Empujar", dur: 1100, pose: (tl, d) => { const p = fase(tl, d);
        return {...piernas(p, 12, 16), brazo_del: {rotacion: -55}, antebrazo_del: {rotacion: -20}, brazo_tras: {rotacion: -50}, antebrazo_tras: {rotacion: -20}, cuerpo: {rotacion: 6}}; }},
    // caminar con muletas: los dos brazos adelante sosteniendo, pasos lentos y el cuerpo que se balancea
    {nombre: "Muletas", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
        return {...piernas(p, 12, 14), brazo_del: {rotacion: -14 + 8 * S(p)}, antebrazo_del: {rotacion: -4}, brazo_tras: {rotacion: -14 - 8 * S(p)}, antebrazo_tras: {rotacion: -4},
            cuerpo: {rotacion: 3 * S(p), y: -1.5 * Math.abs(S(p))}, cabeza: {rotacion: 4}}; }},
    // sonreir y saludar (subiendo al avion)
    {nombre: "Sonreír", dur: 1600, pose: (tl, d) => { const p = fase(tl, d); return {cabeza: {rotacion: -4 + 2 * S(p)}, brazo_del: {rotacion: -20}, antebrazo_del: {rotacion: -60}}; }},
];
const asset_persona = (nombre) => conAcciones(nombre, persona(ROPA[nombre]), ACCIONES, NEUTRO, {enganches: {mano: {parte: "antebrazo_del", en: [0, -104]}}});

// ================================================================== EL AVION (DC-9 de JAT, de costado, mirando a la derecha)
// cuatro piezas (nariz, delantera, media -la de Vesna-, cola) que en "Estallar" se separan girando; un destello blanco
const VENT = (n, x0, x1, y = -14) => Array.from({length: Math.floor((x1 - x0) / 22)}, (_, k) => ({nombre: `${n}_v${k}`, en: [x0 + 11 + k * 22, y], elipse: [5, 6.5], color: P.ventana, borde: T0}));
const franja = (n, x0, x1) => [rect(`${n}_franja`, x0, 0, x1, 7, P.jatAzul), rect(`${n}_franja2`, x0, 7, x1, 10, P.jatRojo)];
function piezasAvion() {
    const cuerpo = (n, x0, x1) => rect(`${n}_cuerpo`, x0, -30, x1, 30, P.fuselaje);
    const panza = (n, x0, x1) => rect(`${n}_panza`, x0, 14, x1, 30, P.fuselajeSombra);
    return [
        {nombre: "cola", pivote: [-200, 0], partes: [
            {nombre: "cola_cono", color: P.fuselaje, borde: T0, poligono: [[-120, -30], [-120, 30], [-250, 14], [-300, -8], [-300, -24], [-240, -30]]},
            {nombre: "cola_deriva", color: P.jatRojo, borde: T0, poligono: [[-210, -30], [-262, -150], [-300, -150], [-286, -26]]},
            rect("cola_deriva_franja", -282, -110, -246, -98, "#f4f2ec"),
            {nombre: "cola_horizontal", color: P.jatRojo, borde: T0, poligono: [[-300, -152], [-250, -158], [-236, -150], [-300, -144]]},
            {nombre: "cola_motor", color: "#c9c6bc", borde: T0, poligono: [[-150, -44], [-232, -44], [-238, -24], [-150, -24]], partes: [rect("cola_motor_boca", -156, -44, -148, -24, "#3a3a40")]},
            ...franja("cola", -250, -120), ...VENT("cola", -200, -124)]},
        {nombre: "media", pivote: [-30, 0], partes: [cuerpo("media", -122, 62), panza("media", -122, 62), ...franja("media", -122, 62), ...VENT("media", -116, 60),
            {nombre: "media_ala", color: "#c9c6bc", borde: T0, poligono: [[-60, 18], [30, 18], [-10, 40], [-90, 40]]}]},
        {nombre: "delantera", pivote: [130, 0], partes: [cuerpo("delantera", 60, 210), panza("delantera", 60, 210), ...franja("delantera", 60, 210), ...VENT("delantera", 104, 206),
            letras("delantera_jat", "JAT", 104, 27, 14, P.jatAzul, 3),
            {nombre: "delantera_puerta", color: T0, borde: T0, partes: [aro("delantera_puerta_marco", 226, -4, 9, 22, 1.5, P.fuselajeSombra, 16)]}]},
        {nombre: "nariz", pivote: [250, 0], partes: [
            {nombre: "nariz_cono", color: P.fuselaje, borde: T0, poligono: [[208, -30], [270, -28], [300, -12], [306, 4], [292, 22], [240, 30], [208, 30]]},
            {nombre: "nariz_cabina", color: P.ventana, borde: T0, poligono: [[262, -22], [286, -14], [290, -8], [262, -10]]},
            rect("nariz_franja", 208, 0, 296, 7, P.jatAzul), rect("nariz_franja2", 208, 7, 290, 10, P.jatRojo)]},
    ];
}
function asset_avion() {
    const partes = [{nombre: "avion", partes: [...piezasAvion(),
        // el destello (blanco calido) y unos papelitos que salen volando
        {nombre: "destello", en: [-40, 0], circulo: {r: 160, lados: 28}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 160, [[0, "rgba(255,250,235,1)"], [0.4, "rgba(255,220,160,0.7)"], [1, "rgba(255,200,120,0)"]])},
        ...Array.from({length: 10}, (_, k) => ({nombre: `chispa${k}`, en: [-40, 0], color: k % 2 ? P.fuselaje : P.fuselajeSombra, borde: T0, poligono: [[-6, -3], [5, -5], [7, 3], [-4, 5]]}))]}];
    const N = {cola: {x: 0, y: 0, rotacion: 0}, media: {x: 0, y: 0, rotacion: 0}, delantera: {x: 0, y: 0, rotacion: 0}, nariz: {x: 0, y: 0, rotacion: 0}, avion: {y: 0},
        destello: {opacidad: 0, escala_x: 0.2, escala_y: 0.2}, ...Object.fromEntries(Array.from({length: 10}, (_, k) => [`chispa${k}`, {x: 0, y: 0, rotacion: 0, opacidad: 0}]))};
    const ACC = [
        {nombre: "Volar", dur: 3000, pose: (tl, d) => ({avion: {y: 3 * S(fase(tl, d))}})},
        // estallar (una vez): destello que crece y se apaga; las piezas se separan, giran y caen; los papelitos vuelan
        {nombre: "Estallar", dur: 2600, pose: (tl) => { const t = tl / 1000, a = lim(t / 0.15), b = lim((t - 0.05) / 2.4), e = 1 - (1 - b) ** 2, g = b * b;
            const fl = t < 0.15 ? a : Math.max(0, 1 - (t - 0.15) / 0.6);
            const ch = Object.fromEntries(Array.from({length: 10}, (_, k) => { const ang = k * 2 * PI / 10 + 0.3; return [`chispa${k}`, {x: 260 * e * C(ang), y: 260 * e * S(ang) + 200 * g, rotacion: 400 * e * (k % 2 ? 1 : -1), opacidad: t < 0.08 ? 0 : 1 - b * 0.7}]; }));
            return {destello: {opacidad: fl, escala_x: 0.2 + 1.4 * a, escala_y: 0.2 + 1.4 * a},
                nariz: {x: 120 * e, y: -30 * e + 300 * g, rotacion: 40 * e}, delantera: {x: 60 * e, y: -50 * e + 260 * g, rotacion: -25 * e},
                media: {x: -10 * e, y: 40 * e + 320 * g, rotacion: 70 * e}, cola: {x: -110 * e, y: -20 * e + 280 * g, rotacion: -55 * e}, ...ch}; }},
    ];
    return conAcciones("Avión DC-9", partes, ACC, N);
}
// el trozo de fuselaje que cae (con Vesna adentro: solo se ve su silueta en una ventana y el carrito): gira lento al caer
function asset_trozo() {
    const partes = [{nombre: "trozo", pivote: [0, 0], partes: [
        {nombre: "trozo_cuerpo", color: P.fuselaje, borde: T0, poligono: [[-120, -36], [-96, -42], [-70, -34], [-40, -44], [10, -38], [60, -44], [96, -32], [118, -40], [124, 30], [96, 40], [60, 32], [20, 42], [-30, 34], [-80, 42], [-116, 34]]},
        rect("trozo_panza", -118, 18, 122, 34, P.fuselajeSombra), ...franja("trozo", -118, 122).map((p) => ({...p, poligono: p.poligono})),
        ...VENT("trozo", -110, 110, -16),
        // en una ventana, la silueta de alguien adentro (sin detalle)
        {nombre: "trozo_silueta", en: [11, -18], elipse: [4, 5], color: "#0e1218", borde: T0},
        // el borde roto (dentado, oscuro)
        trazo("trozo_rotura1", [[-120, -36], [-112, -10], [-124, 6], [-116, 34]], 3, "#3a3a40"), trazo("trozo_rotura2", [[118, -40], [126, -12], [116, 8], [124, 30]], 3, "#3a3a40")]}];
    return conAcciones("Trozo de fuselaje", partes, [
        {nombre: "Caer", dur: 4000, pose: (tl, d) => ({trozo: {rotacion: 360 * tl / d}})},
        {nombre: "Quieto", dur: 1000, pose: () => ({})}], {trozo: {rotacion: 0}});
}
const asset_escalerilla = () => ({tipo: "asset", nombre: "Escalerilla", partes: [{nombre: "escalerilla", partes: [
    {nombre: "esc_lado", color: "#c9ccd2", borde: T0, poligono: [[0, 0], [24, 0], [184, -190], [160, -190]]},
    ...Array.from({length: 9}, (_, k) => rect(`esc_peldano${k}`, 10 + k * 19, -10 - k * 21, 40 + k * 19, -4 - k * 21, "#9aa0aa")),
    trazo("esc_baranda", [[0, -60], [160, -250]], 4, "#8a9098"), trazo("esc_poste1", [[0, 0], [0, -60]], 3, "#8a9098"), trazo("esc_poste2", [[160, -190], [160, -250]], 3, "#8a9098"),
    rect("esc_ruedas", -6, -6, 40, 0, "#2a2a30")]}]});
const asset_carrito = () => ({tipo: "asset", nombre: "Carrito", partes: [{nombre: "carrito", partes: [
    rect("carrito_caja", -26, -96, 26, -8, "#b9bec6"), rect("carrito_tapa", -28, -100, 28, -94, "#8a9098"), rect("carrito_manija", -28, -96, -24, -80, "#5a5e66"),
    ...[0, 1, 2].map((k) => rect(`carrito_cajon${k}`, -22, -88 + k * 26, 22, -68 + k * 26, "#a5abb4")),
    ...[-18, 18].map((x, k) => ({nombre: `carrito_rueda${k}`, en: [x, -4], circulo: {r: 4, lados: 8}, color: "#2a2a30", borde: T0}))]}]});
// libro de records abierto con el sello; la medalla aparte
const asset_libro = () => ({tipo: "asset", nombre: "Libro de récords", partes: [{nombre: "libro", partes: [
    {nombre: "libro_tapa", color: "#a8282a", borde: T0, poligono: [[-170, 6], [170, 6], [176, -6], [-176, -6]]},
    {nombre: "libro_pag_izq", color: P.papel, borde: T0, poligono: [[-164, 0], [-4, 6], [-4, -206], [-164, -214]]},
    {nombre: "libro_pag_der", color: "#f6eedd", borde: T0, poligono: [[4, 6], [164, 0], [164, -214], [4, -206]]},
    ...Array.from({length: 7}, (_, k) => trazo(`libro_linea${k}`, [[-150, -180 + k * 22], [-20, -176 + k * 22]], 2, "rgba(90,70,50,0.25)")),
    digitos("libro_10160", "10160", 26, -120, 40, "#2a2018"),
    {nombre: "libro_sello", en: [84, -60], circulo: {r: 26, lados: 24}, color: P.oro, borde: T0, partes: [{nombre: "libro_sello_centro", circulo: {r: 18, lados: 20}, color: "#b8932e", borde: T0}]}]}]});
const asset_medalla = () => ({tipo: "asset", nombre: "Medalla", partes: [{nombre: "medalla", partes: [
    {nombre: "medalla_cinta1", color: P.jatAzul, borde: T0, poligono: [[-16, -110], [0, -110], [10, -40], [-6, -40]]},
    {nombre: "medalla_cinta2", color: P.jatRojo, borde: T0, poligono: [[0, -110], [16, -110], [6, -40], [-10, -40]]},
    {nombre: "medalla_disco", en: [0, -20], circulo: {r: 26, lados: 28}, color: P.oro, borde: T0, partes: [{nombre: "medalla_relieve", circulo: {r: 18, lados: 24}, color: "#c9a23c", borde: T0},
        {nombre: "medalla_brillo", color: "rgba(255,250,220,0.6)", borde: T0, poligono: [[-14, -10], [-6, -18], [-2, -14], [-10, -6]]}]}]}]});
// la cama del hospital: Vesna acostada (cabeza en la almohada, manta hasta el cuello) y el monitor con el pulso que avanza
function asset_cama() {
    const pulso = [[0, 0], [20, 0], [26, -10], [32, 14], [38, -30], [44, 18], [50, 0], [80, 0]];
    const partes = [{nombre: "cama", partes: [
        rect("cama_pata1", -150, -60, -140, 0, "#8a9098"), rect("cama_pata2", 140, -60, 150, 0, "#8a9098"),
        rect("cama_colchon", -160, -96, 160, -60, "#e6eef0"), rect("cama_cabecera", -170, -170, -156, -60, "#9aa2aa"),
        {nombre: "cama_almohada", en: [-120, -104], elipse: [34, 14], color: "#f6f8f8", borde: T0},
        // Vesna: pelo y cara de perfil mirando arriba; la manta la cubre
        {nombre: "cama_pelo", en: [-126, -116], elipse: [17, 13], color: "#4a2e20", borde: T0},
        {nombre: "cama_cara", en: [-112, -118], elipse: [12, 14], color: "#f0d2bc", borde: T0},
        {nombre: "cama_venda", color: "#f4f4f2", borde: T0, poligono: [[-130, -130], [-104, -132], [-100, -124], [-128, -120]]},
        {nombre: "cama_manta", color: "#9cc0c4", borde: T0, poligono: [[-98, -112], [150, -112], [160, -96], [160, -70], [-100, -74]]},
        trazo("cama_manta_pliegue", [[-40, -108], [120, -104]], 2, "#86aab0"),
        // el monitor (al costado) con su linea de pulso en bucle
        rect("monitor_pie", 196, -150, 202, 0, "#5a5e66"), rect("monitor_caja", 170, -230, 250, -160, "#2a2e36"), rect("monitor_pantalla", 178, -222, 242, -168, "#0c1a12"),
        {nombre: "monitor_pulso", partes: [trazo("monitor_pulso_linea", pulso.map(([x, y]) => [180 + x * 0.75, -194 + y * 0.7]), 2, "#7ef09a")],
            claves: {opacidad: [[0, 1, "suave"], [500, 0.4, "suave"], [1000, 1]]}, bucle: "repetir"}]}];
    return {tipo: "asset", nombre: "Cama de hospital", partes};
}
// el giro: la maleta (version oficial) y la silueta del avion de combate (2009)
const asset_maleta = () => ({tipo: "asset", nombre: "Maleta", partes: [{nombre: "maleta", partes: [
    rect("maleta_cuerpo", -60, -90, 60, 0, "#6a4a2e"), rect("maleta_franja", -60, -50, 60, -42, "#4a321e"), rect("maleta_asa", -16, -104, 16, -94, "#3a2818"),
    ...[-40, 40].map((x, k) => rect(`maleta_cierre${k}`, x - 6, -94, x + 6, -84, "#c8b06a"))]}]});
const asset_caza = () => ({tipo: "asset", nombre: "Avión de combate", partes: [{nombre: "caza", color: "#2a2e36", borde: T0, poligono: pts2([
    [120, 0], [60, -8], [10, -10], [-30, -60], [-50, -60], [-30, -10], [-80, -8], [-100, -40], [-114, -40], [-104, -4], [-120, 0], [-104, 4], [-80, 8], [-30, 10], [-50, 40], [-30, 40], [10, 10], [60, 8]])}]});

// ================================================================== FONDOS (vertical; suelo en y = 0, x de -460 a 460)
const X0 = -460, X1 = 460;
function fondo(nombre, partes) { return {tipo: "asset", nombre, partes: [{nombre: nombre.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "_"), partes}]}; }
// una nube de papel (varios circulos y una base plana)
const nube = (n, x, y, e = 1, color = P.nube, sombraC = P.nubeSombra) => ({nombre: n, partes: [
    {nombre: `${n}_sombra`, color: sombraC, borde: T0, poligono: pts2([[x - 70 * e, y + 4 * e], [x + 80 * e, y + 4 * e], [x + 70 * e, y + 14 * e], [x - 60 * e, y + 14 * e]])},
    ...[[-46, 0, 26], [-14, -14, 32], [24, -8, 28], [52, 2, 20]].map(([dx, dy, r], k) => ({nombre: `${n}_c${k}`, en: [x + dx * e, y + dy * e], circulo: {r: r * e, lados: 18}, color, borde: T0})),
    rect(`${n}_base`, x - 70 * e, y - 4 * e, x + 76 * e, y + 6 * e, color)]});
// pino de papel (tres triangulos) con nieve en las puntas
const pino = (n, x, y, e = 1) => ({nombre: n, partes: [rect(`${n}_tronco`, x - 4 * e, y - 16 * e, x + 4 * e, y, P.tronco),
    ...[0, 1, 2].map((k) => ({nombre: `${n}_t${k}`, color: k % 2 ? P.pinoOsc : P.pino, borde: T0, poligono: pts2([[x - (38 - k * 9) * e, y - (14 + k * 30) * e], [x, y - (70 + k * 30) * e], [x + (38 - k * 9) * e, y - (14 + k * 30) * e]])})),
    {nombre: `${n}_nieve`, color: P.nieve, borde: T0, poligono: pts2([[x - 10 * e, y - 118 * e], [x, y - 130 * e], [x + 10 * e, y - 118 * e]])}]});
// copos que caen (bucle): una lluvia lenta de puntos
const copos = (n, x0, x1, y0, y1, k = 26, dur = 4000) => ({nombre: n, partes: Array.from({length: k}, (_, i) => {
    const x = x0 + ((i * 137) % (x1 - x0)), o = (i * 997) % dur, h = y1 - y0, yy = (t) => y0 + (((t + o) % dur) / dur) * h;
    const ts = [0, dur - o - 1, dur - o, dur].filter((t, j, l) => t >= 0 && t <= dur && l.indexOf(t) === j).sort((a, b) => a - b);
    return {nombre: `${n}_${i}`, en: [x, 0], circulo: {r: 2 + (i % 3), lados: 6}, color: "rgba(255,255,255,0.85)", borde: T0, bucle: "repetir",
        claves: {y: ts.map((t) => [t, Math.round(t === dur - o - 1 ? y1 : t === dur - o ? y0 : yy(t)), "lineal"])}};
})});
const FONDOS = [
    // a 10.000 metros: el cielo profundo arriba, el mar de nubes abajo, el sol bajo de invierno
    fondo("Fondo cielo alto", [
        {nombre: "ca_cielo", rect: [X0, -1500, X1, 0], borde: T0, degradado: lineal([0, -1500], [0, 0], [[0, P.cieloAlto], [0.7, "#4f86bf"], [1, P.cieloBajo]])},
        {nombre: "ca_sol", en: [250, -620], circulo: {r: 46, lados: 28}, color: "#fff6dc", borde: T0},
        {nombre: "ca_sol_halo", en: [250, -620], circulo: {r: 220, lados: 28}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 220, [[0, "rgba(255,240,200,0.45)"], [1, "rgba(255,240,200,0)"]])},
        {nombre: "ca_mar_nubes", rect: [X0, -40, X1, 1100], borde: T0, degradado: lineal([0, -40], [0, 600], [[0, P.nube], [1, P.nubeSombra]])},
        ...[[-360, -40, 1.4], [-120, -60, 1.8], [160, -46, 1.5], [380, -54, 1.6]].map(([x, y, e], k) => nube(`ca_nube${k}`, x, y, e)),
    ]),
    // la caida: cielo frio y nubes que SUBEN (bucle de 2 s, periodo exacto: suben 1200 en 2000 ms y se repiten cada 1200)
    fondo("Fondo cielo caída", [
        {nombre: "cc_cielo", rect: [X0, -1500, X1, 1100], borde: T0, degradado: lineal([0, -1500], [0, 1100], [[0, "#2c5a92"], [1, "#a9cbe2"]])},
        {nombre: "cc_nubes", claves: {y: [[0, 0, "lineal"], [2000, -1200]]}, bucle: "repetir", partes: [0, 1, 2, 3].flatMap((rep) =>
            [[-300, 200, 1.2], [180, -100, 1.5], [-80, -420, 1.0], [300, -700, 1.3], [-260, -960, 1.4]].map(([x, y, e], k) => nube(`cc_n${rep}_${k}`, x, y + rep * 1200, e, "rgba(240,246,250,0.9)", "rgba(200,216,230,0.8)")))},
    ]),
    // la ladera nevada con pinos (donde cae el trozo), cielo gris de enero
    fondo("Fondo ladera nevada", [
        {nombre: "ln_cielo", rect: [X0, -1500, X1, 0], borde: T0, degradado: lineal([0, -1500], [0, 0], [[0, "#8a98a8"], [1, "#d0d8e0"]])},
        {nombre: "ln_montes", color: "#aab8c6", borde: T0, poligono: [[X0, -260], [-300, -420], [-120, -330], [60, -470], [240, -340], [X1, -400], [X1, 0], [X0, 0]]},
        ...[[-400, -250, 0.6], [-330, -280, 0.55], [300, -320, 0.6], [380, -300, 0.55]].map(([x, y, e], k) => pino(`ln_pino_lejos${k}`, x, y, e)),
        {nombre: "ln_ladera", color: P.nieve, borde: T0, poligono: [[X0, -120], [-100, -40], [X1, 80], [X1, 1100], [X0, 1100]]},
        {nombre: "ln_ladera_sombra", color: P.nieveSombra, borde: T0, poligono: [[X0, 300], [X1, 600], [X1, 1100], [X0, 1100]]},
        ...[[-380, -90, 1.1], [-250, -50, 1.3], [260, 40, 1.2], [390, 70, 1.4], [-420, 200, 1.6], [420, 300, 1.7]].map(([x, y, e], k) => pino(`ln_pino${k}`, x, y, e)),
        copos("ln_copos", X0, X1, -1200, 600),
    ]),
    // la pista del aeropuerto (1972): cielo gris, la terminal lejos, el asfalto; el avion y la escalerilla van aparte
    fondo("Fondo pista", [
        {nombre: "pi_cielo", rect: [X0, -1500, X1, 0], borde: T0, degradado: lineal([0, -1500], [0, 0], [[0, "#7f93aa"], [1, "#c8d2dc"]])},
        rect("pi_terminal", -420, -120, 100, 0, "#a39a8a"), ...Array.from({length: 10}, (_, k) => rect(`pi_ventanal${k}`, -400 + k * 50, -90, -370 + k * 50, -40, "#5a6474")),
        rect("pi_torre", 160, -300, 200, 0, "#a39a8a"), rect("pi_torre_cabina", 140, -340, 220, -300, "#5a6474"),
        {nombre: "pi_asfalto", rect: [X0, 0, X1, 1100], borde: T0, degradado: lineal([0, 0], [0, 1100], [[0, "#6a6e74"], [1, "#3e4248"]])},
        ...Array.from({length: 4}, (_, k) => rect(`pi_linea${k}`, -440 + k * 240, 160, -340 + k * 240, 170, "#d8c070")),
    ]),
    // la cabina por dentro, de costado: la pared con ventanillas, el piso; los asientos van delante (en la escena)
    fondo("Fondo cabina", [
        {nombre: "cb_pared", rect: [X0, -1500, X1, 0], borde: T0, degradado: lineal([0, -1500], [0, 0], [[0, "#d8d2c4"], [1, "#efe9dc"]])},
        rect("cb_portaequipaje", X0, -420, X1, -340, "#c4bca8"), rect("cb_luz", X0, -340, X1, -330, "#fff4d0"),
        ...Array.from({length: 6}, (_, k) => ({nombre: `cb_ventana${k}`, en: [-380 + k * 150, -230], elipse: [26, 34], color: "#9cc8e4", borde: T0, partes: [
            aro(`cb_ventana${k}_marco`, 0, 0, 30, 38, 6, "#bfb7a2", 24)]})),
        {nombre: "cb_piso", rect: [X0, 0, X1, 1100], borde: T0, degradado: lineal([0, 0], [0, 1100], [[0, "#8a3a34"], [1, "#5a2420"]])},
    ]),
    // el hospital: pared verde palida, ventana con luz de invierno
    fondo("Fondo hospital", [
        {nombre: "ho_pared", rect: [X0, -1500, X1, 0], borde: T0, degradado: lineal([0, -1500], [0, 0], [[0, "#b8d0c4"], [1, "#d8e6dc"]])},
        rect("ho_ventana", -360, -560, -120, -300, "#e8f0f6"), trazo("ho_ventana_cruz1", [[-240, -560], [-240, -300]], 6, "#9aa8a0"), trazo("ho_ventana_cruz2", [[-360, -430], [-120, -430]], 6, "#9aa8a0"),
        {nombre: "ho_luz", en: [-240, -430], circulo: {r: 300, lados: 24}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 300, [[0, "rgba(255,255,255,0.25)"], [1, "rgba(255,255,255,0)"]])},
        rect("ho_zocalo", X0, -30, X1, 0, "#8aa496"),
        {nombre: "ho_piso", rect: [X0, 0, X1, 1100], borde: T0, degradado: lineal([0, 0], [0, 1100], [[0, "#c8ccc4"], [1, "#9aa098"]])},
    ]),
    // papel liso (para el libro de records, los carteles del giro y los titulos): fibra y una mancha de luz
    fondo("Fondo papel", [
        {nombre: "pa_papel", rect: [X0, -1500, X1, 1100], borde: T0, degradado: lineal([0, -1500], [0, 1100], [[0, "#efe6d2"], [1, "#dccfb2"]])},
        ...Array.from({length: 14}, (_, k) => trazo(`pa_fibra${k}`, [[X0 + ((k * 211) % 900), -1400 + k * 170], [X0 + ((k * 211) % 900) + 120, -1390 + k * 170]], 1.2, "rgba(120,100,70,0.12)")),
        {nombre: "pa_luz", en: [0, -300], circulo: {r: 700, lados: 28}, mezcla: "suma", borde: T0, degradado: radial([0, 0], 700, [[0, "rgba(255,250,235,0.25)"], [1, "rgba(255,250,235,0)"]])},
    ]),
];

// ------------------------------------------------------------------ escritura
const PERSONAS = Object.keys(ROPA);
const BASE = [...PERSONAS.map(asset_persona), asset_avion(), asset_trozo(), asset_escalerilla(), asset_carrito(), asset_libro(), asset_medalla(), asset_cama(), asset_maleta(), asset_caza(), ...FONDOS];
const ASSETS = [...BASE, ...PERSONAS.map((n) => sombra(BASE.find((a) => a.nombre === n)))];
for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ------------------------------------------------------------------ galerias y prueba de estilo (vertical 720 x 1280)
const VERT = {tamano: [720, 1280], centro: [360, 640]};
const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
const SUELO = 1000, LUGAR = 4000;
const etiqueta = (texto, desde, hasta, color = "#2a2018") => ({texto, desde, hasta, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 30, color, fuente: "serif", velocidad: 0});
const fig = (persona, nombre, x, acciones, extra = {}, des = [8, 5], suelo = SUELO) => [
    {instancia: `${persona} (sombra)`, nombre: `${nombre}_sombra`, en: [x + des[0], suelo + des[1]], acciones, plano: -1, ...(extra.escala ? {escala: extra.escala} : {}), ...(extra.espejo ? {espejo: true} : {})},
    {instancia: persona, nombre, en: [x, suelo], acciones, ...extra}];
const accionesGal = ["Quieto", "Caminar", "Subir", "Empujar", "Sonreír", "Saludar", "Señalar", "Espanto", "Muletas", "Arrodillarse", "Mirar arriba"];
const TS = 2200;
guardar("galeria_personajes.json", {
    tipo: "escena", nombre: "0. Galería de personajes", duracion: TS * accionesGal.length, precision: "decimal", camara: {...VERT, claves: {y: [[0, 860]]}},
    objetos: [{instancia: "Fondo pista", nombre: "fondo", en: [360, SUELO], plano: -10},
        ...PERSONAS.flatMap((n, i) => fig(n, `p${i}`, 80 + i * 130, accionesGal.map((a, k) => [k * TS + i * 90, a, !["Señalar", "Arrodillarse"].includes(a)]), {escala: 1.3}))],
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
        {instancia: "Avión DC-9", nombre: "avion", en: [360, 600], escala: 1.0, evento: "Volar"},
        {instancia: "Trozo de fuselaje", nombre: "trozo", en: [360 + LUGAR, 600], escala: 1.3, evento: "Caer"},
        {instancia: "Trozo de fuselaje", nombre: "trozo_nieve", en: [360 + 2 * LUGAR, 980], escala: 1.3, rotacion: -24, evento: "Quieto"},
        {instancia: "Escalerilla", nombre: "escalerilla", en: [300 + 3 * LUGAR, SUELO], escala: 1.3},
        {instancia: "Carrito", nombre: "carrito", en: [360 + 4 * LUGAR, SUELO], escala: 1.4},
        {instancia: "Cama de hospital", nombre: "cama", en: [380 + 5 * LUGAR, SUELO], escala: 1.3},
        {instancia: "Libro de récords", nombre: "libro", en: [360 + 6 * LUGAR, 900], escala: 1.3},
        {instancia: "Medalla", nombre: "medalla", en: [560 + 6 * LUGAR, 620], escala: 1.5},
        {instancia: "Maleta", nombre: "maleta", en: [200 + 6 * LUGAR, 620], escala: 1.3},
        {instancia: "Avión de combate", nombre: "caza", en: [360 + 6 * LUGAR, 420], escala: 1.4},
    ],
    dialogos: nombresFondos.map((n, i) => etiqueta(n, TF * i + 100, TF * (i + 1) - 100, i < 2 ? "#f4f2ec" : "#2a2018")),
});
// PRUEBA DE ESTILO (6 s): el DC-9 vuela sobre el mar de nubes; destello; se parte; la camara sigue el trozo que cae
guardar("estilo_vesna.json", {
    tipo: "escena", nombre: "Prueba de estilo: Cayó desde 10.000 metros", duracion: 6000, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: {x: [[0, 360, "suave"], [2000, 360, "suave"], [6000, 330]], y: [[0, 620, "suave"], [2200, 620, "suave"], [6000, 900]], zoom: [[0, 1.0, "suave"], [2200, 1.0, "suave"], [6000, 1.25]]}},
    objetos: [
        {instancia: "Fondo cielo alto", nombre: "fondo", en: [360, SUELO], plano: -10},
        {instancia: "Avión DC-9", nombre: "avion", en: [360, 560], escala: 1.05, acciones: [[0, "Volar"], [2000, "Estallar", false]], claves: {x: [[0, 300], [2000, 380, "lineal"]]}},
    ],
    dialogos: [
        {texto: "CAYÓ DESDE 10.000 METROS", desde: 0, hasta: 6000, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 40, color: "#f4f2ec", fuente: "serif", velocidad: 0},
        {texto: "26 DE ENERO DE 1972", desde: 300, hasta: 6000, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 56]}, tamano: 22, color: "#fff0c8", fuente: "serif", velocidad: 0, entrada: 400},
    ],
});
console.log(`escrito en ${DIR}: ${ASSETS.length} assets, 2 galerías y la prueba de estilo`);
