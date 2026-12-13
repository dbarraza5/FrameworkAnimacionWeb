// "¿Que son las criptomonedas?" (serie "Cosas que crees que entiendes", ep. 2; vertical 9:16): documento/planeacion_cripto.md.
// Fase 2: los ASSETS en infografia plana (el estilo de la serie). Se REUTILIZAN los del episodio 1 (dinero/asset_*.json, por nombre)
// y se crean los nuevos: el pueblo de adobe, la puerta de Belen, los ancianos, Satoshi, los computadores testigo, la cadena de bloques,
// el planeta con el anillo de testigos, la montana rusa del precio y el cierre de la pizza.
//   node herramientas/ejemplos/cripto/generar.mjs   -> asset_NN.json + galeria_plano.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {S, C, PI, lim, lineal, fase, T0, pts2, trazo, rect, conAcciones, persona, NEUTRO, ACCIONES_BASE, SUELO, LUGAR, ZONA, VERT, alcanzar} from "../comun/papel.mjs";
import {estilos} from "../comun/estilos.mjs";
import {RIEL} from "./riel.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const suave = (u) => { const a = lim(u); return a * a * (3 - 2 * a); };
const E = estilos({fondo: /_(cielo|suelo|pared|piso|fondo|oscuro)$/}).plano, X = E.sufijo;
const unico = (nombre, partes) => ({tipo: "asset", nombre: `${nombre} ${X}`, partes: [{nombre: `${nombre.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "_")}_todo`, partes: E.partes(partes)}]});
const conAcc = (nombre, partes, acc, n) => conAcciones(`${nombre} ${X}`, E.partes(partes), acc, n);
// fondos anchos (2200), como en el episodio 1
const X0 = -1100, X1 = 1100;
const cielo = (n, c1, c2, hasta = 0) => ({nombre: `${n}_cielo`, rect: [X0, -1500, X1, hasta], degradado: lineal([0, -1500], [0, hasta], [[0, c1], [1, c2]])});
const suelo = (n, c1, c2, desde = 0) => ({nombre: `${n}_suelo`, rect: [X0, desde, X1, 1100], degradado: lineal([0, desde], [0, 600], [[0, c1], [1, c2]])});

// ================================================================== REUTILIZADOS del episodio 1 (mismos nombres)
const REUSO = ["Tablilla", "Banco central", "Imprenta", "Pizza", "Botón suscribirse", "Mano que apunta", "Fondo aldea", "Fondo ciudad", "Fondo oscuro",
    "Fondo pizzería", "Enfermera", "Moneda de bloques"].map((n) => `${n} ${X}`);
const DINERO = path.join(DIR, "..", "dinero");
const reusados = fs.readdirSync(DINERO).filter((f) => /^asset_\d+\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(path.join(DINERO, f), "utf8"))).filter((a) => REUSO.includes(a.nombre));
const faltan = REUSO.filter((n) => !reusados.some((a) => a.nombre === n));
if (faltan.length) throw new Error(`faltan del episodio 1: ${faltan.join(", ")}`);

// ================================================================== PERSONAS
// acciones de la serie: sentado (los testigos), levantar la mano, brazos cruzados, negar con la cabeza, dar (la sandalia), comer
const SENTADO = {cuerpo: {y: 46}, muslo_del: {rotacion: -88}, espinilla_del: {rotacion: 88}, muslo_tras: {rotacion: -84}, espinilla_tras: {rotacion: 86}};
const CRUZ_DEL = alcanzar([-4, -156]), CRUZ_TRAS = alcanzar([16, -152]), BOCA = alcanzar([22, -196]);
const cruzados = {brazo_del: {rotacion: CRUZ_DEL.brazo}, antebrazo_del: {rotacion: CRUZ_DEL.antebrazo}, brazo_tras: {rotacion: CRUZ_TRAS.brazo}, antebrazo_tras: {rotacion: CRUZ_TRAS.antebrazo}};
const ACC = [...ACCIONES_BASE,
    {nombre: "Dar", dur: 1000, pose: (tl) => { const e = suave(tl / 300); return {brazo_del: {rotacion: -88 * e}, antebrazo_del: {rotacion: -4}, cabeza: {rotacion: 3 * e}}; }},
    {nombre: "Mano arriba", dur: 1600, pose: (tl, d) => { const e = suave(tl / 250); return {brazo_del: {rotacion: -165 * e}, antebrazo_del: {rotacion: -10 * e + 4 * S(fase(tl, d))}, cabeza: {rotacion: -4 * e}}; }},
    {nombre: "Brazos cruzados", dur: 2000, pose: (tl, d) => ({...cruzados, cabeza: {rotacion: 2 * S(fase(tl, d))}})},
    {nombre: "Negar", dur: 700, pose: (tl, d) => ({...cruzados, cabeza: {rotacion: 9 * S(fase(tl, d))}})},
    {nombre: "Sentado", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {...SENTADO, cuerpo: {y: 46 - 0.6 * S(p)}, cabeza: {rotacion: 2 * S(p)}, brazo_del: {rotacion: -20}, antebrazo_del: {rotacion: -60}, brazo_tras: {rotacion: -16}, antebrazo_tras: {rotacion: -56}}; }},
    {nombre: "Sentado mano arriba", dur: 1600, pose: (tl, d) => { const e = suave(tl / 250); return {...SENTADO, brazo_del: {rotacion: -20 - 145 * e}, antebrazo_del: {rotacion: -60 + 50 * e + 4 * S(fase(tl, d))}, brazo_tras: {rotacion: -16}, antebrazo_tras: {rotacion: -56}, cabeza: {rotacion: -4 * e}}; }},
    {nombre: "Comer", dur: 1400, pose: (tl, d) => { const u = Math.max(0, S(fase(tl, d))); return {brazo_del: {rotacion: -20 + (BOCA.brazo + 20) * u}, antebrazo_del: {rotacion: -10 + (BOCA.antebrazo + 10) * u}, cabeza: {rotacion: -3 * u}}; }},
    {nombre: "Agarrarse", dur: 600, pose: (tl, d) => ({brazo_del: {rotacion: -70}, antebrazo_del: {rotacion: -20}, brazo_tras: {rotacion: -66}, antebrazo_tras: {rotacion: -24}, cabeza: {rotacion: 10 + 3 * S(fase(tl, d))}, cuerpo: {rotacion: 4}})},
    {nombre: "Brazos arriba", dur: 600, pose: (tl, d) => ({brazo_del: {rotacion: -160 + 8 * S(fase(tl, d))}, antebrazo_del: {rotacion: -10}, brazo_tras: {rotacion: -150 - 8 * S(fase(tl, d))}, antebrazo_tras: {rotacion: -10}, cabeza: {rotacion: -10}})},
];
const N = NEUTRO;
const piel = (k) => [["#e8c2a0", "#cfa684"], ["#c98d62", "#b07650"], ["#a8724e", "#8e5e3e"], ["#f0d0b4", "#d8b496"]][k];
const tunica = (k, color, colorOsc, pelo, peloTipo, extra = {}) => ({piel: piel(k)[0], pielOsc: piel(k)[1], pelo, peloTipo, torso: color, manga: color, mangaLejos: colorOsc,
    falda: color, medias: piel(k)[0], mediasLejos: piel(k)[1], zapatos: "#6a4a32", descalzo: true, ...extra});
const moderno = (k, torso, torsoOsc, pantalon, pelo, peloTipo, extra = {}) => ({piel: piel(k)[0], pielOsc: piel(k)[1], pelo, peloTipo, torso, manga: torso, mangaLejos: torsoOsc,
    pantalon, pantalonLejos: pantalon, zapatos: "#2a2420", ...extra});
// el turbante de los ancianos: el gorro de lana de la persona comun, en tela clara
const turbante = (c, b) => ({gorroLana: c, gorroLanaBorde: b});
const PERSONAS = [
    // las personas del episodio 1 (mismas recetas), ahora con las acciones de la serie
    ["Vecina 1", {piel: "#c98d62", pielOsc: "#b07650", pelo: "#2a1a12", peloTipo: "largo", torso: "#d9a24a", manga: "#d9a24a", mangaLejos: "#c08a36",    falda: "#d9a24a", medias: "#c98d62", mediasLejos: "#b07650", zapatos: "#6a4a32", descalzo: true}], ["Vecina 2", {piel: "#b8805a", pielOsc: "#9e6a48", pelo: "#1e140e", peloTipo: "coleta", torso: "#4f7fa8", manga: "#4f7fa8", mangaLejos: "#3f6a90",    falda: "#4f7fa8", medias: "#b8805a", mediasLejos: "#9e6a48", zapatos: "#6a4a32", descalzo: true}],
    ["Vecino 1", tunica(2, "#8a9a5a", "#748448", "#2a1a12", "corto")], ["Vecino 2", tunica(1, "#b86a4a", "#9a583c", "#1e140e", "rapado")],
    ["Feriante 1", tunica(3, "#c8506a", "#a84058", "#3a2216", "melena")], ["Feriante 2", tunica(0, "#5a8ab8", "#4a74a0", "#5a3a22", "corto")],
    ["Escriba", tunica(1, "#efe6d0", "#d8ceb6", "#2a1a12", "rapado")], ["Cliente 1", tunica(3, "#5aa08a", "#488a74", "#6a3a22", "coleta")], ["Cliente 2", tunica(1, "#c8a04a", "#b08a38", "#2a1a12", "corto")],
    ["Banquero", moderno(0, "#2e3440", "#262b35", "#2e3440", "#6a6a6a", "canoso", {sombrero: "#1e2228", sombreroCinta: "#5a5a5a", cuello: "#f4f0e4", botones: "#c8b06a"})],
    ["Panadera", moderno(3, "#f4ece0", "#ddd4c4", "#6a5a4a", "#8a4a2a", "melena", {panuelo: "#d8504a", tirantes: "#ffffff"})],
    ["Niño", moderno(1, "#e8b04a", "#d09a38", "#4a5a7a", "#2a1a12", "corto", {gorra: "#3a7ab8", placa: "#3a7ab8"})],
    ["Taxista", moderno(0, "#5a6a5a", "#4a584a", "#3a3a3a", "#4a3a2a", "corto", {gorra: "#e8c040", placa: "#2a2a2a"})],
    ["Pizzero", moderno(0, "#ffffff", "#e8e4dc", "#3a3a3a", "#2a1a12", "corto", {gorroLana: "#ffffff", gorroLanaBorde: "#ffffff", panuelo: "#d83a32"})],
    ["Niño del pueblo", tunica(1, "#d8a04a", "#c08a38", "#2a1a12", "corto")],
    ["Padre joven", tunica(1, "#6a8ab0", "#5a7898", "#2a1a12", "corto", {barba: "#2a1a12"})],
    ["Abuelo", tunica(1, "#8a7a5a", "#746648", "#8a8a8a", "canoso", {barba: "#9a9a9a"})],
    ["Bisabuelo", tunica(1, "#7a6a8a", "#665878", "#d8d8d8", "canoso", {barba: "#e8e8e8", barbaLarga: true})],
    ["Forastero", tunica(0, "#4a4a5a", "#3a3a48", "#1a1410", "corto", {barba: "#1a1410", ...turbante("#3a3a48", "#2a2a36")})],
    ["Booz", tunica(2, "#7a3a6a", "#64305a", "#2a1a12", "corto", {barba: "#2a1a12", panuelo: "#d8b04a", ...turbante("#efe6d0", "#d8b04a")})],
    ["Pariente", tunica(3, "#5a8a6a", "#4a7458", "#5a3a22", "corto", {barba: "#5a3a22"})],
    ...[["#efe6d0", "#d8ceb6", "#e8e8e8"], ["#c8b48a", "#b09e78", "#bdbdbd"], ["#a8b8c8", "#94a4b4", "#d0d0d0"], ["#d8c0a8", "#c0a890", "#f0f0f0"]].map(([c, co, b], k) =>
        [`Anciano ${k + 1}`, tunica(k % 4, c, co, b, "canoso", {barba: b, barbaLarga: k % 2 === 0, ...(k % 2 ? {} : turbante("#f4f0e4", "#d8ceb6"))})]),
    ["Archivero", moderno(0, "#5a4a3a", "#4a3c30", "#3a3a3a", "#6a6a6a", "canoso", {cuello: "#f4f0e4", botones: "#c8b06a"})],
    ["Programador", moderno(3, "#3a7a5a", "#2e6a4c", "#4a5a7a", "#8a5a32", "melena")],
    ["Repartidor", moderno(1, "#d83a32", "#b8302a", "#2a2a3a", "#2a1a12", "corto", {gorra: "#d83a32", placa: "#ffffff"})],
    ["Pasajero", moderno(2, "#e8c040", "#d0a830", "#3a4a6a", "#1e140e", "afro")],
].map(([n, r]) => conAcc(n, persona(r), ACC, N));

// SATOSHI: una figura de signos de pregunta (la cabeza es un "?" grande; en el torso, otro); nadie sabe quien es
const pregunta = (n, cx, cy, h, g, color) => { const r = h * 0.26, c = [cx, cy - h * 0.7];
    const arco = Array.from({length: 13}, (_, i) => { const a = PI * (1.05 + 1.35 * i / 12); return [c[0] + r * C(a), c[1] + r * S(a)]; });
    return [trazo(`${n}_arco`, [...arco, [cx, cy - h * 0.38], [cx, cy - h * 0.2]], g, color), {nombre: `${n}_punto`, en: [cx, cy - h * 0.02], circulo: {r: g * 0.7, lados: 12}, color}]; };
function satoshi() {
    const base = persona(moderno(0, "#5a6070", "#4a5060", "#4a5060", "#5a6070", "rapado", {ojos: "ninguno"}));
    const quitar = new Set(["craneo", "nariz", "cuello", "pelo", "pelo_atras"]);
    const limpia = (ps) => ps.map((p) => p.nombre === "cabeza" ? {...p, partes: pregunta("sat_cabeza", 6, -186, 70, 11, "#5a6070")} : (p.partes ? {...p, partes: limpia(p.partes)} : p)).filter((p) => !quitar.has(p.nombre));
    const partes = limpia(base);
    partes[0].partes.splice(3, 0, {nombre: "sat_torso_q", partes: pregunta("sat_torso", 0, -118, 60, 5, "#c8ccd6")});
    const ACC_S = [...ACC, {nombre: "Pensar", dur: 2000, pose: (tl, d) => { const p = fase(tl, d), m = alcanzar([20, -186]); return {brazo_del: {rotacion: m.brazo}, antebrazo_del: {rotacion: m.antebrazo}, cabeza: {rotacion: 6 * S(p)}}; }},
        {nombre: "Dibujar", dur: 900, pose: (tl, d) => ({brazo_del: {rotacion: -60 + 8 * S(fase(tl, d))}, antebrazo_del: {rotacion: -20 + 10 * S(2 * fase(tl, d))}, cabeza: {rotacion: 14}})}];
    return conAcc("Figura de Satoshi", partes, ACC_S, N);
}

// ================================================================== OBJETOS
// la moneda bitcoin generica (simbolo B con dos barras, sin logo); "Girar" la hace rodar (escala_x)
const simboloB = (n, cx, cy, h, g, color) => { const w = h * 0.5, y0 = cy - h / 2, y1 = cy + h / 2, ym = cy;
    const lomo = (ya, yb, k) => Array.from({length: 9}, (_, i) => { const a = -PI / 2 + PI * i / 8; return [cx - w / 2 + w * 0.55 + (w * 0.45 + k) * C(a), (ya + yb) / 2 + (yb - ya) / 2 * S(a)]; });
    return [trazo(`${n}_palo`, [[cx - w / 2, y0], [cx - w / 2, y1]], g, color), trazo(`${n}_arriba`, [[cx - w / 2, y0], ...lomo(y0, ym, 0), [cx - w / 2, ym]], g, color),
        trazo(`${n}_abajo`, [[cx - w / 2, ym], ...lomo(ym, y1, w * 0.08), [cx - w / 2, y1]], g, color),
        ...[-0.12, 0.12].flatMap((dx, k) => [trazo(`${n}_barra${k}a`, [[cx + dx * w * 2 - w * 0.08, y0 - h * 0.14], [cx + dx * w * 2 - w * 0.08, y0 + 2]], g * 0.7, color),
            trazo(`${n}_barra${k}b`, [[cx + dx * w * 2 - w * 0.08, y1 - 2], [cx + dx * w * 2 - w * 0.08, y1 + h * 0.14]], g * 0.7, color)])]; };
function monedaB() {
    const partes = [{nombre: "mb_canto", en: [0, -40], circulo: {r: 40, lados: 28}, color: "#c8861e"},
        {nombre: "mb_cara", en: [0, -40], circulo: {r: 35, lados: 28}, color: "#f2a93b"}, {nombre: "mb_aro", en: [0, -40], circulo: {r: 29, lados: 26}, color: "#f7c25a"},
        ...simboloB("mb_b", 0, -40, 32, 5, "#ffffff")];
    return conAcc("Moneda bitcoin", [{nombre: "mb_todo", pivote: [0, -40], partes}], [{nombre: "Quieta", dur: 1000, pose: () => ({})},
        {nombre: "Girar", dur: 1400, pose: (tl, d) => ({mb_todo: {escala_x: C(fase(tl, d))}})}], {mb_todo: {escala_x: 1}});
}
// la tablilla de un testigo (digital o de arcilla): renglones; "Anotar" escribe uno nuevo (una vez); "Rechazar" la marca en rojo
function tablillaTestigo(nombre, marco, fondo, linea) {
    const partes = [rect("tt_marco", -26, -64, 26, 0, marco), rect("tt_hoja", -21, -58, 21, -6, fondo),
        ...[0, 1, 2].map((k) => rect(`tt_renglon${k}`, -16, -50 + k * 11, 16 - (k % 2) * 8, -47 + k * 11, linea)),
        {nombre: "tt_nuevo", partes: [rect("tt_nuevo_l", -16, -17, 12, -14, "#2a9a5a")]},
        {nombre: "tt_rojo", partes: [trazo("tt_x1", [[-16, -54], [16, -10]], 4, "#d83a32"), trazo("tt_x2", [[16, -54], [-16, -10]], 4, "#d83a32")]}];
    return conAcc(nombre, partes, [{nombre: "Quieta", dur: 1000, pose: () => ({})},
        {nombre: "Anotar", dur: 600, pose: (tl) => ({tt_nuevo: {opacidad: lim(tl / 200), escala_x: lim(tl / 400)}})},
        {nombre: "Rechazar", dur: 600, pose: (tl) => ({tt_nuevo: {opacidad: 1}, tt_rojo: {opacidad: lim(tl / 150)}})}],
        {tt_nuevo: {opacidad: 0, escala_x: 1}, tt_rojo: {opacidad: 0}});
}
// un computador testigo: monitor con carita, bracitos y su tablilla; se sienta en un banquito (base en 0,0)
function computadorTestigo() {
    const partes = [rect("ct_pata1", -22, -40, -16, 0, "#7a5a3a"), rect("ct_pata2", 16, -40, 22, 0, "#7a5a3a"), rect("ct_asiento", -30, -46, 30, -38, "#9a6a44"),
        {nombre: "ct_cuerpo", pivote: [0, -46], partes: [rect("ct_caja", -30, -112, 30, -46, "#d8d2c0"), rect("ct_pantalla", -24, -106, 24, -64, "#2a4a5a"),
            {nombre: "ct_ojo1", en: [-9, -88], circulo: {r: 3.5, lados: 10}, color: "#7ae0c8"}, {nombre: "ct_ojo2", en: [9, -88], circulo: {r: 3.5, lados: 10}, color: "#7ae0c8"},
            trazo("ct_boca", [[-7, -76], [0, -72], [7, -76]], 2, "#7ae0c8"), rect("ct_base", -10, -50, 10, -46, "#b8b2a0")]},
        // la tablilla en las manos (al frente), con el renglon nuevo y la marca roja
        {nombre: "ct_brazo1", pivote: [-28, -70], partes: [trazo("ct_b1", [[-28, -70], [-34, -56], [-14, -48]], 2.5, "#5a5a5a")]},
        {nombre: "ct_tablilla", partes: [rect("ct_t_marco", -16, -64, 16, -36, "#3a3a40"), rect("ct_t_hoja", -13, -61, 13, -39, "#e8f0f4"),
            ...[0, 1].map((k) => rect(`ct_t_renglon${k}`, -10, -57 + k * 6, 10 - k * 4, -55 + k * 6, "#8a9aa8")),
            {nombre: "ct_t_nuevo", partes: [rect("ct_t_nuevo_l", -10, -45, 8, -43, "#2a9a5a")]},
            {nombre: "ct_t_rojo", partes: [trazo("ct_t_x1", [[-11, -60], [11, -40]], 3, "#d83a32"), trazo("ct_t_x2", [[11, -60], [-11, -40]], 3, "#d83a32")]}]},
        {nombre: "ct_brazo2", pivote: [28, -70], partes: [trazo("ct_b2", [[28, -70], [34, -56], [14, -48]], 2.5, "#5a5a5a")]}];
    const ACC_C = [{nombre: "Quieto", dur: 1800, pose: (tl, d) => ({ct_cuerpo: {rotacion: 1.5 * S(fase(tl, d))}})},
        {nombre: "Anotar", dur: 800, pose: (tl) => ({ct_t_nuevo: {opacidad: lim(tl / 200)}, ct_cuerpo: {rotacion: 4 * S(PI * lim(tl / 400))}})},
        {nombre: "Rechazar", dur: 800, pose: (tl) => ({ct_t_nuevo: {opacidad: 1}, ct_t_rojo: {opacidad: lim(tl / 150)}, ct_cuerpo: {rotacion: -5 * S(PI * lim(tl / 400))}})},
        {nombre: "Mano arriba", dur: 1200, pose: (tl, d) => ({ct_t_nuevo: {opacidad: 1}, ct_brazo2: {rotacion: -130 * suave(tl / 250) + 6 * S(fase(tl, d))}})}];
    return conAcc("Computador testigo", partes, ACC_C, {ct_cuerpo: {rotacion: 0}, ct_t_nuevo: {opacidad: 0}, ct_t_rojo: {opacidad: 0}, ct_brazo2: {rotacion: 0}});
}
// el planeta plano (centro en 0,0, radio 260) y el ANILLO de testigos a su alrededor (24 computadores mirando hacia afuera);
// "Anotar": todas las tablillas se escriben a la vez
const PLANETA = [{nombre: "pl_halo", en: [0, 0], circulo: {r: 290, lados: 48}, color: "rgba(120,180,230,0.25)"}, {nombre: "pl_mar", en: [0, 0], circulo: {r: 260, lados: 48}, color: "#4f8fc0"},
    ...[[[-150, -120], [-60, -170], [10, -120], [-20, -40], [-110, -20], [-170, -60]], [[40, 20], [140, -10], [200, 60], [150, 150], [60, 140], [20, 80]], [[-160, 80], [-90, 60], [-60, 130], [-120, 190], [-180, 150]],
        [[60, -200], [140, -190], [170, -130], [110, -110], [70, -150]]].map((p, k) => ({nombre: `pl_tierra${k}`, color: "#6aa85a", poligono: p}))];
function anillo() {
    const n = 24, R = 360, mini = (k) => { const a = -PI / 2 + k * 2 * PI / n, x = R * C(a), y = R * S(a), rot = a * 180 / PI + 90;
        return {nombre: `an_c${k}`, en: [Math.round(x), Math.round(y)], rotacion: Math.round(rot), partes: [rect(`an_caja${k}`, -14, -34, 14, 0, "#d8d2c0"), rect(`an_pant${k}`, -11, -31, 11, -12, "#2a4a5a"),
            rect(`an_tab${k}`, -9, -10, 9, 4, "#e8f0f4"), {nombre: `an_nuevo${k}`, partes: [rect(`an_nuevo${k}_l`, -6, -4, 6, -2, "#2a9a5a")]}]}; };
    const partes = [...PLANETA, ...Array.from({length: n}, (_, k) => mini(k))];
    return conAcc("Anillo de testigos", [{nombre: "an_todo", pivote: [0, 0], partes}], [{nombre: "Quieto", dur: 1000, pose: () => ({})},
        {nombre: "Anotar", dur: 900, pose: (tl) => Object.fromEntries(Array.from({length: n}, (_, k) => [`an_nuevo${k}`, {opacidad: lim(tl / 200)}]))}],
        {an_todo: {rotacion: 0}, ...Object.fromEntries(Array.from({length: n}, (_, k) => [`an_nuevo${k}`, {opacidad: 0}]))});
}
// el bloque (una pagina sellada): un cubo con renglones y un candado que se cierra ("Sellar", una vez)
function bloque() {
    const partes = [{nombre: "bl_lado", color: "#3a7aa8", poligono: [[40, -100], [60, -116], [60, -16], [40, 0]]}, {nombre: "bl_tapa", color: "#7ab8e0", poligono: [[-40, -100], [-20, -116], [60, -116], [40, -100]]},
        rect("bl_frente", -40, -100, 40, 0, "#5a9ac8"), ...[0, 1, 2, 3].map((k) => rect(`bl_renglon${k}`, -30, -88 + k * 14, 30 - (k % 2) * 16, -84 + k * 14, "#d8ecf8")),
        {nombre: "bl_candado", partes: [{nombre: "bl_arco", pivote: [12, -40], partes: [trazo("bl_arco_l", [[-10, -40], [-10, -54], [-4, -62], [4, -62], [10, -54], [10, -40]], 4, "#8a8f99")]},
            rect("bl_cuerpo", -14, -42, 14, -18, "#f2c230"), {nombre: "bl_ojo", en: [0, -32], circulo: {r: 3.5, lados: 10}, color: "#7a5a1a"}]}];
    return conAcc("Bloque con candado", partes, [{nombre: "Abierto", dur: 1000, pose: () => ({bl_arco: {rotacion: -35, y: -6}})},
        {nombre: "Sellar", dur: 600, pose: (tl) => { const e = suave(tl / 250); return {bl_arco: {rotacion: -35 * (1 - e), y: -6 * (1 - e)}}; }}], {bl_arco: {rotacion: 0, y: 0}});
}
// el documento de Satoshi: una hoja que "Dibujar" llena con un circulo de testigos alrededor de una moneda
function documento() {
    const n = 10, pasos = [{nombre: "do_moneda", partes: [{nombre: "do_m", en: [0, -130], circulo: {r: 22, lados: 20}, color: "#f2a93b"}, ...simboloB("do_b", 0, -130, 20, 3, "#ffffff")]},
        ...Array.from({length: n}, (_, k) => { const a = -PI / 2 + k * 2 * PI / n; return {nombre: `do_t${k}`, partes: [{nombre: `do_t${k}_c`, en: [Math.round(70 * C(a)), Math.round(-130 + 70 * S(a))], circulo: {r: 8, lados: 10}, color: "#3a4a5a"},
            trazo(`do_t${k}_h`, [[Math.round(56 * C(a)), Math.round(-130 + 56 * S(a))], [Math.round(26 * C(a)), Math.round(-130 + 26 * S(a))]], 1.6, "#9aa4b0")]}; })];
    const partes = [rect("do_sombra", -96, -236, 104, 6, "rgba(0,0,0,0.15)"), rect("do_hoja", -100, -240, 100, 0, "#faf8f2"), ...[0, 1, 2].map((k) => rect(`do_titulo${k}`, -80, -224 + k * 10, 60 - k * 30, -220 + k * 10, "#5a6070")),
        ...Array.from({length: 5}, (_, k) => rect(`do_linea${k}`, -80, -46 + k * 9, 80 - (k % 3) * 20, -43 + k * 9, "#b8bcc4")), ...pasos];
    return conAcc("Documento de Satoshi", partes, [{nombre: "Vacio", dur: 500, pose: () => ({})},
        {nombre: "Dibujar", dur: 2600, pose: (tl) => Object.fromEntries(pasos.map((p, i) => [p.nombre, {opacidad: lim((tl - i * 220) / 150)}]))}],
        Object.fromEntries(pasos.map((p) => [p.nombre, {opacidad: 0}])));
}
// la burbuja de recuerdo (globo de pensamiento) con la misma miniatura: dos manos y la sandalia; centro abajo en 0,0
const burbuja = () => [{nombre: "bu_cola1", en: [-10, -10], circulo: {r: 6, lados: 10}, color: "#ffffff"}, {nombre: "bu_cola2", en: [-2, -28], circulo: {r: 10, lados: 12}, color: "#ffffff"},
    ...[[-34, -78, 30], [0, -92, 36], [34, -78, 30], [0, -64, 34]].map(([x, y, r], k) => ({nombre: `bu_nube${k}`, en: [x, y], circulo: {r, lados: 18}, color: "#ffffff"})),
    {nombre: "bu_mano1", en: [-26, -80], circulo: {r: 9, lados: 12}, color: "#e8c2a0"}, {nombre: "bu_mano2", en: [26, -80], circulo: {r: 9, lados: 12}, color: "#c98d62"},
    {nombre: "bu_sandalia", color: "#9a6a3a", poligono: [[-14, -84], [12, -86], [16, -80], [12, -74], [-14, -76], [-18, -80]]}, trazo("bu_tira", [[-4, -86], [-2, -76]], 2, "#6a4a2a")];
const burbujaCasa = () => [...burbuja().filter((p) => /^bu_(cola|nube)/.test(p.nombre)), rect("bc_muro", -26, -98, 26, -66, "#e0b484"), rect("bc_techo", -30, -104, 30, -98, "#b08a60"),
    rect("bc_puerta", -6, -82, 6, -66, "#5a3a22"), {nombre: "bc_corazon", en: [18, -108], circulo: {r: 5, lados: 10}, color: "#e05a5a"}];
// la sandalia (para la mano de Booz y el pariente): una suela con tiras; centro en 0,0
const sandalia = () => [{nombre: "sa_suela", color: "#9a6a3a", poligono: [[-26, 0], [20, -2], [28, -8], [22, -14], [-24, -12], [-30, -6]]}, trazo("sa_tira1", [[-6, -12], [-2, -22], [6, -12]], 3, "#6a4a2a"), trazo("sa_tira2", [[12, -12], [14, -20]], 3, "#6a4a2a")];
// el libro gigante del archivo (abierto); "Anotar": aparece un renglon
function libro() {
    const partes = [{nombre: "li_tapa", color: "#7a3a2a", poligono: [[-150, 0], [-156, -12], [-6, -16], [0, -10], [6, -16], [156, -12], [150, 0]]},
        {nombre: "li_hoja1", color: "#f4ecd8", poligono: [[-146, -12], [-140, -110], [-4, -118], [0, -14]]}, {nombre: "li_hoja2", color: "#f4ecd8", poligono: [[146, -12], [140, -110], [4, -118], [0, -14]]},
        ...Array.from({length: 6}, (_, k) => trazo(`li_r${k}`, [[-128, -96 + k * 13], [-16, -100 + k * 13]], 1.5, "#8a7a6a")), ...Array.from({length: 4}, (_, k) => trazo(`li_s${k}`, [[16, -100 + k * 13], [126, -96 + k * 13]], 1.5, "#8a7a6a")),
        {nombre: "li_nuevo", partes: [trazo("li_nuevo_l", [[16, -48], [110, -45]], 2, "#2a5a9a")]}];
    return conAcc("Libro gigante", partes, [{nombre: "Quieto", dur: 1000, pose: () => ({})}, {nombre: "Anotar", dur: 700, pose: (tl) => ({li_nuevo: {opacidad: lim(tl / 250)}})}], {li_nuevo: {opacidad: 0}});
}
// el edificio de la memoria (registro, notaria, banco): frontis con columnas y tres placas (el texto va en la escena); base en 0,0
const edificio = () => [rect("ed_escalon2", -330, -24, 330, 0, "#b8b0a0"), rect("ed_escalon1", -310, -44, 310, -24, "#c8c0b0"), rect("ed_base", -290, -330, 290, -44, "#e8e2d4"),
    ...Array.from({length: 6}, (_, k) => ({nombre: `ed_col${k}`, partes: [rect(`ed_col${k}_f`, -262 + k * 104, -320, -230 + k * 104, -54, "#f4f0e6"), rect(`ed_col${k}_c`, -268 + k * 104, -334, -224 + k * 104, -320, "#d8d2c4")]})),
    rect("ed_dintel", -300, -380, 300, -334, "#d8d2c4"), {nombre: "ed_fronton", color: "#e8e2d4", poligono: [[-320, -380], [0, -480], [320, -380]]},
    ...[-200, 0, 200].map((x, k) => rect(`ed_placa${k}`, x - 84, -372, x + 84, -342, "#2e4a6a")), rect("ed_puerta", -46, -220, 46, -44, "#5a4a3a")];
// el cofre del limite (21.000.000, el numero va en la escena) con su candado; "Forcejear": el candado tiembla y no cede
function cofre21() {
    const partes = [rect("co_cuerpo", -110, -120, 110, 0, "#3a4a6a"), {nombre: "co_tapa", color: "#4a5a80", poligono: [[-114, -120], [-104, -170], [104, -170], [114, -120]]},
        rect("co_banda1", -80, -170, -64, 0, "#c8a040"), rect("co_banda2", 64, -170, 80, 0, "#c8a040"), rect("co_placa", -60, -100, 60, -60, "#e8eef4"),
        {nombre: "co_candado", pivote: [0, -130], partes: [trazo("co_arco", [[-14, -130], [-14, -150], [-6, -160], [6, -160], [14, -150], [14, -130]], 5, "#8a8f99"), rect("co_cand", -20, -134, 20, -100, "#f2c230"),
            {nombre: "co_ojo", en: [0, -117], circulo: {r: 4.5, lados: 10}, color: "#7a5a1a"}]}];
    return conAcc("Cofre del límite", partes, [{nombre: "Quieto", dur: 1000, pose: () => ({})},
        {nombre: "Forcejear", dur: 500, pose: (tl, d) => ({co_candado: {rotacion: 8 * S(fase(tl, d) * 2), y: 3 * Math.abs(S(fase(tl, d)))}})}], {co_candado: {rotacion: 0, y: 0}});
}
// el carrito de la montana rusa con el pasajero sentado adentro (el pasajero es otra instancia: aqui solo el carro); ruedas en 0,0
const carrito = () => [{nombre: "ca_cuerpo", color: "#d83a32", poligono: [[-60, -14], [-66, -64], [-40, -70], [56, -60], [64, -14]]}, rect("ca_franja", -62, -44, 62, -36, "#f2c230"),
    ...[-36, 36].map((x, k) => ({nombre: `ca_rueda${k}`, en: [x, -8], circulo: {r: 10, lados: 12}, color: "#2a2a30"}))];
// el riel del precio (una linea de grafico con durmientes y soportes); sus puntos estan en riel.mjs (la escena los recorre)
const riel = () => [...RIEL.slice(0, -1).map(([x, y], i) => rect(`ri_soporte${i}`, x - 3, y, x + 3, 380, "rgba(90,96,112,0.5)")),
    trazo("ri_riel_sombra", RIEL.map(([x, y]) => [x, y + 10]), 6, "#8a3a2a"), trazo("ri_riel", RIEL, 7, "#d8503a"),
    ...RIEL.slice(0, -1).map(([x, y], i) => rect(`ri_durmiente${i}`, x - 2, y - 6, x + 2, y + 12, "#5a4a3a"))];
// cajas de pizza (dos, apiladas; diseno propio, sin marca)
const cajasPizza = () => [0, 1].flatMap((k) => [rect(`cp_caja${k}`, -90, -28 - k * 30, 90, -k * 30, "#e8dcc4"), rect(`cp_borde${k}`, -90, -30 - k * 30, 90, -24 - k * 30, "#d0c0a0"),
    {nombre: `cp_dibujo${k}`, en: [0, -14 - k * 30], elipse: [22, 8], color: "#d8503a"}]);
const llave = () => [{nombre: "ll_aro", en: [-30, 0], circulo: {r: 16, lados: 16}, color: "#f2c230"}, {nombre: "ll_hueco", en: [-30, 0], circulo: {r: 7, lados: 12}, color: "#2a2a30"},
    rect("ll_cana", -16, -4, 40, 4, "#f2c230"), rect("ll_diente1", 26, 4, 32, 14, "#f2c230"), rect("ll_diente2", 34, 4, 40, 10, "#f2c230")];
const alcantarilla = () => [{nombre: "al_marco", en: [0, 0], elipse: [90, 26], color: "#5a5e66"}, {nombre: "al_hueco", en: [0, 0], elipse: [78, 20], color: "#1a1c20"},
    ...[-50, -25, 0, 25, 50].map((x, k) => rect(`al_barra${k}`, x - 4, -18, x + 4, 18, "#7a7e86"))];
function cofreB() {
    const partes = [rect("cb_cuerpo", -70, -80, 70, 0, "#7a4a2a"), {nombre: "cb_tapa", color: "#8a5a32", poligono: [[-74, -80], [-66, -112], [66, -112], [74, -80]]},
        rect("cb_banda", -74, -86, 74, -78, "#c8a040"), {nombre: "cb_sello", en: [0, -46], circulo: {r: 22, lados: 20}, color: "#f2a93b"}, ...simboloB("cb_b", 0, -46, 22, 3.5, "#ffffff"),
        {nombre: "cb_cadena", partes: [trazo("cb_c1", [[-70, -100], [70, -20]], 4, "#8a8f99"), trazo("cb_c2", [[70, -100], [-70, -20]], 4, "#8a8f99")]}];
    return conAcc("Cofre bitcoin", partes, [{nombre: "Abierto", dur: 1000, pose: () => ({})}, {nombre: "Cerrar para siempre", dur: 600, pose: (tl) => ({cb_cadena: {opacidad: lim(tl / 200), escala_x: 0.6 + 0.4 * suave(tl / 300)}})}],
        {cb_cadena: {opacidad: 0, escala_x: 1}});
}
// la vitrina con muchas monedas digitales distintas (formas y colores genericos, sin logos)
const vitrina = () => [rect("vi_marco", -240, -300, 240, 0, "#6a5a4a"), rect("vi_vidrio", -224, -286, 224, -14, "#d8ecf4"),
    ...[0, 1, 2].map((f) => rect(`vi_estante${f}`, -224, -200 + f * 90, 224, -194 + f * 90, "#8a7a6a")),
    ...Array.from({length: 27}, (_, k) => { const f = Math.floor(k / 9), c = k % 9, x = -196 + c * 49, y = -222 + f * 90, col = ["#f2a93b", "#7a8ae0", "#5ac8a8", "#e05a8a", "#a8a8b8", "#e8c040", "#5a9ad8", "#c86ae0", "#6ac85a"][(k * 4) % 9];
        return {nombre: `vi_m${k}`, partes: [{nombre: `vi_m${k}_c`, en: [x, y], circulo: {r: 16, lados: 16}, color: col}, k % 3 === 0 ? rect(`vi_m${k}_s`, x - 6, y - 6, x + 6, y + 6, "#ffffff")
            : k % 3 === 1 ? {nombre: `vi_m${k}_s`, color: "#ffffff", poligono: [[x, y - 8], [x + 8, y + 6], [x - 8, y + 6]]} : {nombre: `vi_m${k}_s`, en: [x, y], circulo: {r: 6, lados: 8}, color: "#ffffff"}]}; })];
const letrero = () => [rect("le_pata", -4, -120, 4, 0, "#5a4a3a"), rect("le_borde", -110, -190, 110, -110, "#2a2a30"), rect("le_tabla", -104, -184, 104, -116, "#f4f0e4")];
const cartelMia = () => [rect("cm_estaca", -5, -200, 5, 20, "#7a5232"), rect("cm_tabla", -70, -210, 70, -140, "#d8c09a"), rect("cm_tabla_borde", -70, -214, 70, -208, "#a8885a")];
// el terreno de Booz: una parcela arada con brotes
const terreno = () => [{nombre: "te_tierra", color: "#a87a4a", poligono: [[-260, 0], [-200, -60], [200, -60], [260, 0]]},
    ...Array.from({length: 5}, (_, k) => trazo(`te_surco${k}`, [[-240 + k * 8, -6 - k * 11], [240 - k * 8, -6 - k * 11]], 2, "#8a5e3a")),
    ...Array.from({length: 12}, (_, k) => ({nombre: `te_brote${k}`, color: "#6aa85a", poligono: [[-200 + (k % 6) * 80, -14 - Math.floor(k / 6) * 26], [-194 + (k % 6) * 80, -30 - Math.floor(k / 6) * 26], [-188 + (k % 6) * 80, -14 - Math.floor(k / 6) * 26]]}))];
const banco = () => [rect("bc_asiento", -330, -66, 330, -46, "#b8a888"), ...[-280, 0, 280].map((x, k) => rect(`bc_pata${k}`, x - 30, -46, x + 30, 0, "#a89878"))];

// ================================================================== FONDOS
// sala futurista: pantallas con codigo, un grafico que sube y baja, una grilla
const futurista = () => [cielo("fu", "#0a1430", "#1a2a50"), ...Array.from({length: 12}, (_, k) => trazo(`fu_grilla_v${k}`, [[X0 + k * 200, -1500], [X0 + k * 200, 0]], 1, "rgba(90,160,230,0.18)")),
    ...Array.from({length: 8}, (_, k) => trazo(`fu_grilla_h${k}`, [[X0, -1400 + k * 180], [X1, -1400 + k * 180]], 1, "rgba(90,160,230,0.18)")),
    ...[[-520, -900], [180, -1050], [-180, -560]].map(([x, y], k) => ({nombre: `fu_panel${k}`, partes: [rect(`fu_panel${k}_m`, x, y, x + 360, y + 260, "rgba(40,90,150,0.45)"),
        ...Array.from({length: 7}, (_, j) => rect(`fu_codigo${k}_${j}`, x + 20 + (j % 3) * 14, y + 24 + j * 30, x + 60 + ((j * 53 + k * 31) % 200), y + 34 + j * 30, j % 2 ? "rgba(122,224,200,0.8)" : "rgba(170,200,255,0.7)"))]})),
    trazo("fu_grafico", [[-700, -300], [-560, -420], [-440, -360], [-300, -620], [-180, -520], [-40, -800], [80, -640], [220, -900], [360, -700], [500, -980], [640, -760]], 6, "#5ae0a0"),
    suelo("fu", "#141c34", "#0a1020")];
// pueblo de adobe: casas bajas con vigas, una al centro (la casa del abuelo), camino de tierra
const casa = (n, x, w, h, c, extra = []) => ({nombre: n, partes: [rect(`${n}_muro`, x - w / 2, -h, x + w / 2, 0, c), rect(`${n}_techo`, x - w / 2 - 8, -h - 12, x + w / 2 + 8, -h, "#b08a60"),
    ...[0, 1, 2, 3].map((k) => rect(`${n}_viga${k}`, x - w / 2 + 14 + k * (w - 28) / 3, -h + 8, x - w / 2 + 24 + k * (w - 28) / 3, -h + 16, "#6a4a2a")),
    rect(`${n}_puerta`, x - 26, -110, x + 26, 0, "#5a3a22"), ...extra]});
const pueblo = () => [cielo("pu", "#8cc4e8", "#f4e2c0", 0), {nombre: "pu_cerro", color: "#d8b888", poligono: pts2([[X0, -260], [-500, -420], [-100, -300], [300, -440], [X1, -300], [X1, 0], [X0, 0]])},
    casa("pu_casa1", -700, 300, 260, "#d8a878", [rect("pu_casa1_v", -640, -200, -590, -150, "#3a2a1e")]), casa("pu_casa3", 700, 300, 280, "#d0a070", [rect("pu_casa3_v", 600, -210, 650, -160, "#3a2a1e")]),
    casa("pu_casa2", 0, 420, 340, "#e0b484", [rect("pu_casa2_v1", -150, -260, -90, -200, "#3a2a1e"), rect("pu_casa2_v2", 90, -260, 150, -200, "#3a2a1e")]),
    suelo("pu", "#e2c890", "#c8a870", -10), {nombre: "pu_camino", color: "#d8b880", poligono: [[-120, 0], [120, 0], [360, 1100], [-360, 1100]]}];
// la puerta de Belen: muralla de piedra con el arco de la puerta, torres y un banco de piedra para los ancianos
const puerta = () => [cielo("be", "#9cc8e4", "#f8e8c8", -100),
    rect("be_muro", X0, -560, X1, -10, "#d8c4a0"), ...Array.from({length: 40}, (_, k) => rect(`be_piedra${k}`, X0 + (k % 10) * 220 + (Math.floor(k / 10) % 2) * 110, -540 + Math.floor(k / 10) * 130, X0 + (k % 10) * 220 + (Math.floor(k / 10) % 2) * 110 + 200, -430 + Math.floor(k / 10) * 130, "rgba(170,140,100,0.35)")),
    ...Array.from({length: 22}, (_, k) => rect(`be_almena${k}`, X0 + k * 100, -600, X0 + k * 100 + 60, -560, "#d8c4a0")),
    ...[-260, 260].map((x, k) => rect(`be_torre${k}`, x - 90, -720, x + 90, -10, "#ceb894")),
    {nombre: "be_arco", color: "#3a2a1e", poligono: pts2([[-150, -10], [-150, -300], ...Array.from({length: 11}, (_, i) => [150 * C(PI - i * PI / 10), -300 - 110 * S(i * PI / 10)]), [150, -10]])},
    suelo("be", "#e2c890", "#c8a870", -10)];
// el archivo por dentro: estantes llenos de libros
const archivo = () => [{nombre: "ar_pared", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#c8b090"], [1, "#b09878"]])},
    ...Array.from({length: 4}, (_, f) => ({nombre: `ar_estante${f}`, partes: [rect(`ar_tabla${f}`, -800, -760 + f * 170, 800, -748 + f * 170, "#6a4a2a"),
        ...Array.from({length: 26}, (_, k) => rect(`ar_libro${f}_${k}`, -790 + k * 61, -760 + f * 170 - 90 - (k * 13 % 30), -790 + k * 61 + 44, -760 + f * 170, ["#8a3a2a", "#3a5a8a", "#5a7a3a", "#8a6a2a", "#5a3a6a"][(k + f) % 5]))]})),
    {nombre: "ar_piso", rect: [X0, 0, X1, 1100], degradado: lineal([0, 0], [0, 600], [[0, "#8a6a4a"], [1, "#6a4e34"]])}];
// el espacio (para el planeta y el anillo)
const espacio = () => [{nombre: "es_fondo", rect: [X0, -1500, X1, 1100], degradado: lineal([0, -1500], [0, 1100], [[0, "#0a0e24"], [1, "#1a1a3a"]])},
    ...Array.from({length: 60}, (_, k) => ({nombre: `es_estrella${k}`, en: [X0 + (k * 397) % 2200, -1450 + (k * 263) % 2500], circulo: {r: 1.5 + (k % 3), lados: 6}, color: "#f4f0e0"}))];
// la casa de Florida (2010): de dia, palmera, puerta
const florida = () => [cielo("fl", "#7ac4f0", "#e8f6ff"), {nombre: "fl_pasto", rect: [X0, -40, X1, 1100], degradado: lineal([0, -40], [0, 600], [[0, "#8acb6a"], [1, "#6aa850"]])},
    rect("fl_casa", -380, -420, 300, -30, "#f0d8c0"), {nombre: "fl_techo", color: "#c8705a", poligono: [[-420, -420], [-40, -600], [340, -420]]},
    rect("fl_puerta", -60, -250, 40, -30, "#5a7a9a"), {nombre: "fl_pomo", en: [24, -140], circulo: {r: 5, lados: 8}, color: "#f2c230"},
    rect("fl_ventana1", -300, -330, -160, -220, "#bfe0ea"), rect("fl_ventana2", 140, -330, 260, -220, "#bfe0ea"), rect("fl_vereda", -100, -30, 80, 1100, "#d8d0c0"),
    {nombre: "fl_palmera", partes: [{nombre: "fl_tronco", color: "#a87a4a", poligono: [[480, -30], [500, -30], [540, -560], [520, -560]]},
        ...Array.from({length: 6}, (_, k) => { const a = PI * (1.05 + k * 0.18); return trazo(`fl_hoja${k}`, [[530, -560], [530 + 90 * C(a + 0.3), -560 + 60 * S(a + 0.3)], [530 + 170 * C(a), -560 + 100 * S(a) + 30]], 14, "#4a9a4a"); })]}];

// ================================================================== TODOS
const ASSETS = [
    ...reusados,
    ...PERSONAS, satoshi(),
    monedaB(), tablillaTestigo("Tablilla de testigo", "#3a3a40", "#e8f0f4", "#8a9aa8"), computadorTestigo(), anillo(), bloque(), documento(), libro(), cofre21(), cofreB(),
    unico("Burbuja de recuerdo", burbuja()), unico("Burbuja de la casa", burbujaCasa()), unico("Sandalia", sandalia()), unico("Edificio de la memoria", edificio()), unico("Carrito", carrito()), unico("Riel del precio", riel()),
    unico("Cajas de pizza", cajasPizza()), unico("Llave dorada", llave()), unico("Alcantarilla", alcantarilla()), unico("Vitrina de monedas", vitrina()), unico("Letrero", letrero()),
    unico("Cartel MÍA", cartelMia()), unico("Terreno", terreno()), unico("Banco de piedra", banco()), unico("Planeta", PLANETA),
    unico("Fondo futurista", futurista()), unico("Fondo pueblo", pueblo()), unico("Fondo puerta de Belén", puerta()), unico("Fondo archivo", archivo()),
    unico("Fondo espacio", espacio()), unico("Fondo casa de Florida", florida()),
];
for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ================================================================== GALERIA (para revisar la fase 2): un plano por lugar, 3 s cada uno
const TG = 3000, G = (k) => 360 + k * LUGAR, EP = 1.35;
const o = (asset, nombre, x, y, escala, acciones, extra = {}) => ({instancia: `${asset} ${X}`, nombre, en: [x, y], escala, ...(acciones ? {acciones} : {}), ...extra});
const GAL = [
    {fondo: "Fondo futurista", titulo: "1. La pantalla futurista", cam: [G(0), 760, 0.75]},
    {fondo: "Fondo pueblo", titulo: "2. El pueblo y la casa del abuelo", cam: [G(1), 820, 0.75]},
    {fondo: "Fondo puerta de Belén", titulo: "3. La puerta de Belén", cam: [G(2), 820, 0.72]},
    {fondo: "Fondo archivo", titulo: "4. El archivo y el edificio", cam: [G(3), 760, 0.72]},
    {fondo: "Fondo oscuro", titulo: "5. Satoshi y su documento", cam: [G(4), 800, 0.9]},
    {fondo: "Fondo espacio", titulo: "6. Testigos y bloques", cam: [G(5), 700, 0.62]},
    {fondo: "Fondo oscuro", titulo: "7. 21 millones y la montaña rusa", cam: [G(6), 760, 0.7]},
    {fondo: "Fondo casa de Florida", titulo: "8. La pizza de 2010", cam: [G(7), 820, 0.8]},
    {fondo: "Fondo pizzería", titulo: "9. Las preguntas del cierre", cam: [G(8), 820, 0.75]},
];
const t = (k, ms) => k * TG + ms;
guardar("galeria_plano.json", {
    tipo: "escena", nombre: "0. Galería (plano)", duracion: TG * GAL.length, precision: "decimal", zona_segura: ZONA,
    camara: {...VERT, claves: Object.fromEntries(["x", "y", "zoom"].map((c, j) => [c, GAL.map((g, i) => [TG * i, g.cam[j], "mantener"])]))},
    objetos: [
        ...GAL.map((g, i) => o(g.fondo, `fondo_${i}`, G(i), SUELO, 1, null, {plano: -10})),
        // 1. monedas que giran
        ...[[-200, 500], [60, 380], [240, 560]].map(([x, y], k) => o("Moneda bitcoin", `mon${k}`, G(0) + x, y, 2, [[0, "Girar"]], {plano: 2})),
        // 2. el niño frente a la casa; abuelo y bisabuelo en transparencia; el forastero con su cartel; un vecino que niega
        o("Niño del pueblo", "nino", G(1) - 40, SUELO + 40, EP * 0.7, [[0, "Saludar"]], {plano: 3}),
        o("Padre joven", "padre", G(1) - 180, SUELO - 60, EP, [[0, "Quieto"]], {plano: 2, claves: {opacidad: [[0, 0.35]]}}),
        o("Abuelo", "abuelo", G(1) - 60, SUELO - 80, EP, [[0, "Quieto"]], {plano: 2, claves: {opacidad: [[0, 0.3]]}}),
        o("Bisabuelo", "bisabuelo", G(1) + 60, SUELO - 100, EP, [[0, "Quieto"]], {plano: 2, claves: {opacidad: [[0, 0.25]]}}),
        o("Forastero", "forastero", G(1) + 260, SUELO + 60, EP, [[0, "Señalar"]], {plano: 4, espejo: true}),
        o("Cartel MÍA", "cartel", G(1) + 150, SUELO + 60, 0.9, null, {plano: 3}),
        o("Vecino 1", "vecino", G(1) - 300, SUELO + 50, EP, [[0, "Negar"]], {plano: 4}),
        // 3. la puerta: Booz, el pariente con la sandalia, ancianos sentados en el banco con la mano arriba y su burbuja
        o("Banco de piedra", "banco", G(2) - 50, SUELO + 40, 0.6, null, {plano: 1}),
        ...[0, 1, 2, 3].map((k) => o(`Anciano ${k + 1}`, `anciano${k}`, G(2) - 200 + k * 100, SUELO + 40, EP * 0.85, [[0, "Sentado"], [t(2, 800 + k * 150), "Sentado mano arriba"]], {plano: 2})),
        ...[0, 1, 2, 3].map((k) => o("Burbuja de recuerdo", `burbuja${k}`, G(2) - 190 + k * 100, SUELO - 250, 0.9, null, {plano: 5, claves: {escala_x: [[0, 0.01, "mantener"], [t(2, 1200 + k * 150), 0.01, "suave"], [t(2, 1500 + k * 150), 1]], escala_y: [[0, 0.01, "mantener"], [t(2, 1200 + k * 150), 0.01, "suave"], [t(2, 1500 + k * 150), 1]]}})),
        o("Booz", "booz", G(2) - 280, SUELO + 120, EP, [[0, "Quieto"]], {plano: 4}),
        o("Pariente", "pariente", G(2) + 260, SUELO + 120, EP, [[0, "Dar"]], {plano: 4, espejo: true}),
        o("Sandalia", "sandalia", G(2) + 260 - 71 * EP, SUELO + 120 - 176 * EP, 1, null, {plano: 5}),
        o("Terreno", "terreno", G(2) + 120, SUELO + 260, 0.6, null, {plano: 1}),
        // 4. el edificio de la memoria y el archivero con el libro gigante (en el archivo)
        o("Edificio de la memoria", "edificio", G(3), SUELO - 300, 0.7, null, {plano: 1}),
        o("Archivero", "archivero", G(3) - 200, SUELO + 100, EP, [[0, "Explicar"]], {plano: 3}),
        o("Libro gigante", "libro", G(3) + 80, SUELO + 40, 1.2, [[0, "Quieto"], [t(3, 1200), "Anotar", false]], {plano: 3}),
        // 5. Satoshi piensa y su documento se dibuja
        o("Figura de Satoshi", "satoshi", G(4) - 160, SUELO + 40, EP * 1.1, [[0, "Pensar"], [t(4, 1200), "Dibujar"]], {plano: 3}),
        o("Documento de Satoshi", "documento", G(4) + 130, SUELO - 60, 1.3, [[0, "Vacio"], [t(4, 400), "Dibujar", false]], {plano: 2}),
        // 6. el planeta con el anillo que anota; un computador testigo, una tablilla rechazada y la cadena de bloques
        o("Anillo de testigos", "anillo", G(5), 520, 0.9, [[0, "Quieto"], [t(5, 1200), "Anotar", false]], {plano: 1, claves: {rotacion: [[t(5, 0), 0], [t(5, 3000), 20]]}}),
        o("Computador testigo", "pc", G(5) - 260, SUELO + 260, 1.6, [[0, "Quieto"], [t(5, 1000), "Anotar", false]], {plano: 3}),
        o("Computador testigo", "pc2", G(5) - 80, SUELO + 260, 1.6, [[0, "Quieto"], [t(5, 1400), "Rechazar", false]], {plano: 3}),
        ...[0, 1, 2].map((k) => o("Bloque con candado", `bloque${k}`, G(5) + 120 + k * 120, SUELO + 260, 0.9, [[0, "Abierto"], [t(5, 800 + k * 500), "Sellar", false]], {plano: 3})),
        // 7. el cofre del limite junto a la imprenta; el carrito en el riel
        o("Imprenta", "imprenta", G(6) - 240, SUELO - 200, 1.1, null, {plano: 2}),
        o("Cofre del límite", "cofre21", G(6) + 120, SUELO - 200, 1.1, [[0, "Quieto"], [t(6, 800), "Forcejear"]], {plano: 2}),
        o("Riel del precio", "riel", G(6) - 330, SUELO + 200, 1, null, {plano: 1}),
        o("Carrito", "carrito", G(6) - 330 + RIEL[3][0], SUELO + 200 + RIEL[3][1], 1, null, {plano: 3}),
        o("Pasajero", "pasajero", G(6) - 330 + RIEL[3][0], SUELO + 200 + RIEL[3][1] - 10, EP * 0.7, [[0, "Brazos arriba"]], {plano: 2}),
        // 8. el repartidor con las cajas; el programador come
        o("Repartidor", "repartidor", G(7) + 200, SUELO + 80, EP, [[0, "Espanto"]], {plano: 3, espejo: true}),
        o("Cajas de pizza", "cajas", G(7) + 40, SUELO - 70, 1, null, {plano: 4}),
        o("Programador", "programador", G(7) - 180, SUELO + 80, EP, [[0, "Comer"]], {plano: 3}),
        // 9. la llave, la alcantarilla, el cofre bitcoin, la vitrina, el letrero
        o("Vitrina de monedas", "vitrina", G(8) - 60, SUELO - 300, 0.9, null, {plano: 1}),
        o("Letrero", "letrero", G(8) + 230, SUELO - 160, 0.9, null, {plano: 2}),
        o("Alcantarilla", "alcantarilla", G(8) - 200, SUELO + 260, 1, null, {plano: 2}),
        o("Llave dorada", "llave", G(8) - 200, SUELO + 100, 1.2, null, {plano: 3, claves: {y: [[t(8, 600), SUELO + 60], [t(8, 1400), SUELO + 270]], opacidad: [[0, 1, "mantener"], [t(8, 1400), 0, "mantener"]]}}),
        o("Cofre bitcoin", "cofreb", G(8) + 160, SUELO + 260, 1.1, [[0, "Abierto"], [t(8, 1500), "Cerrar para siempre", false]], {plano: 3}),
    ],
    dialogos: [
        ...GAL.map((g, i) => ({texto: g.titulo, desde: TG * i + 100, hasta: TG * (i + 1) - 100, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 22, color: i === 0 || i === 4 || i === 5 || i === 6 ? "#f4f0e4" : "#2a2a3a", fuente: "sans", velocidad: 0})),
        {texto: "MÍA", desde: TG + 100, hasta: 2 * TG - 100, estilo: "texto", en: [G(1) + 150 - 26, SUELO + 60 - 158], tamano: 30, color: "#b8302a", fuente: "sans", velocidad: 0},
        ...["REGISTRO", "NOTARÍA", "BANCO"].map((p, k) => ({texto: p, desde: 3 * TG + 100, hasta: 4 * TG - 100, estilo: "texto", en: [G(3) + (k - 1) * 140 - p.length * 5, SUELO - 300 - 250], tamano: 16, color: "#f4f0e4", fuente: "sans", velocidad: 0})),
        {texto: "31/10/2008", desde: 4 * TG + 100, hasta: 5 * TG - 100, estilo: "texto", en: [G(4) + 130 - 30, SUELO - 60 - 268], tamano: 14, color: "#5a6070", fuente: "mono", velocidad: 0},
        {texto: "21.000.000", desde: 6 * TG + 100, hasta: 7 * TG - 100, estilo: "texto", en: [G(6) + 120 - 58, SUELO - 200 - 88], tamano: 22, color: "#2a3a5a", fuente: "mono", velocidad: 0},
        {texto: "SOLO EFECTIVO", desde: 8 * TG + 100, hasta: 9 * TG - 100, estilo: "texto", en: [G(8) + 230 - 80, SUELO - 160 - 150], tamano: 18, color: "#2a2a30", fuente: "sans", velocidad: 0},
        {texto: "O TARJETA", desde: 8 * TG + 100, hasta: 9 * TG - 100, estilo: "texto", en: [G(8) + 230 - 56, SUELO - 160 - 124], tamano: 18, color: "#2a2a30", fuente: "sans", velocidad: 0},
    ],
});
console.log(`escrito en ${DIR}: ${ASSETS.length} assets (${reusados.length} del episodio 1) y la galeria`);
