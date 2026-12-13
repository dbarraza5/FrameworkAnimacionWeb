// "¿Que es el dinero?" (serie "Cosas que crees que entiendes", ep. 1; vertical 9:16): documento/planeacion_dinero.md.
// Fase 2: PRUEBA DE TRES ESTILOS (comun/estilos.mjs): papel recortado, cartoon con contorno y pizarra.
// Las vecinas, el saco, la oveja, la jarra, la balanza, la plata, el billete, el banco central y los fondos se construyen
// UNA vez y se visten con cada estilo. Los HILOS (rojo: promesa/deuda; dorado: respaldo en metal) se arman en la escena.
//   node herramientas/ejemplos/dinero/generar.mjs   -> asset_NN.json + estilo_*.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {S, C, PI, lim, lineal, fase, T0, pts2, trazo, rect, conAcciones, sombra, persona, NEUTRO, ACCIONES_BASE, SUELO, LUGAR, ZONA, camaraPlanos, narrador} from "../comun/papel.mjs";
import {estilos, hilo} from "../comun/estilos.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
// fondos anchos (2200): sirven al vertical (720) y al horizontal 16:9 (1280) sin que se vea el borde
const X0 = -1100, X1 = 1100;

// ================================================================== PERSONAS (del modulo comun) y la accion "Dar"
// "Dar": el brazo de adelante horizontal (como Senalar) -> la mano queda en (71, -176) * escala, desde el pie (para el hilo)
const ACC = [...ACCIONES_BASE,
    {nombre: "Dar", dur: 1000, pose: (tl) => { const a = lim(tl / 300), e = a * a * (3 - 2 * a); return {brazo_del: {rotacion: -88 * e}, antebrazo_del: {rotacion: -4}, cabeza: {rotacion: 3 * e}}; }}];
export const MANO = [71, -176];
const VECINA1 = {piel: "#c98d62", pielOsc: "#b07650", pelo: "#2a1a12", peloTipo: "largo", torso: "#d9a24a", manga: "#d9a24a", mangaLejos: "#c08a36",
    falda: "#d9a24a", medias: "#c98d62", mediasLejos: "#b07650", zapatos: "#6a4a32", descalzo: true};
const VECINA2 = {piel: "#b8805a", pielOsc: "#9e6a48", pelo: "#1e140e", peloTipo: "coleta", torso: "#4f7fa8", manga: "#4f7fa8", mangaLejos: "#3f6a90",
    falda: "#4f7fa8", medias: "#b8805a", mediasLejos: "#9e6a48", zapatos: "#6a4a32", descalzo: true};

// ================================================================== OBJETOS (pie en y = 0)
const saco = () => [{nombre: "saco", partes: [
    {nombre: "saco_cuerpo", color: "#c9a46a", poligono: pts2([[-22, 0], [-26, -20], [-20, -40], [-8, -48], [8, -48], [20, -40], [26, -20], [22, 0]])},
    {nombre: "saco_atado", color: "#8a6a3a", poligono: [[-9, -50], [9, -50], [6, -44], [-6, -44]]},
    {nombre: "saco_boca", color: "#e8d28a", poligono: [[-7, -50], [-2, -60], [3, -52], [8, -58], [7, -50]]}]}];
const oveja = () => [{nombre: "oveja", partes: [
    ...[[-20, -4], [20, -4]].map(([x], k) => rect(`oveja_pata${k}`, x - 3, -20, x + 3, 0, "#3a3030")),
    ...[[-22, -32, 14], [-6, -38, 16], [12, -36, 15], [24, -28, 12], [-14, -22, 13], [6, -22, 14]].map(([x, y, r], k) => ({nombre: `oveja_lana${k}`, en: [x, y], circulo: {r, lados: 14}, color: "#f2eee4"})),
    {nombre: "oveja_cabeza", en: [36, -38], elipse: [9, 12], color: "#3a3030"}, {nombre: "oveja_oreja", en: [32, -46], elipse: [5, 3], color: "#3a3030"},
    {nombre: "oveja_ojo", en: [39, -41], circulo: {r: 1.6, lados: 6}, color: "#ffffff"}]}];
const jarra = () => [{nombre: "jarra", partes: [
    {nombre: "jarra_cuerpo", color: "#c87a4a", poligono: pts2([[-10, 0], [-20, -16], [-20, -34], [-10, -46], [-8, -56], [8, -56], [10, -46], [20, -34], [20, -16], [10, 0]])},
    {nombre: "jarra_franja", color: "#8a4a2a", poligono: [[-20, -28], [20, -28], [20, -22], [-20, -22]]},
    {nombre: "jarra_aceite", color: "#e8c84a", poligono: [[-7, -58], [7, -58], [5, -55], [-5, -55]]}]}];
const plata = () => [{nombre: "plata", partes: [
    {nombre: "plata_trozo", color: "#c8ced6", poligono: [[-14, 0], [-16, -8], [-8, -16], [6, -15], [15, -8], [13, 0]]},
    {nombre: "plata_brillo", color: "#f4f8fc", poligono: [[-6, -12], [2, -13], [-2, -9]]}]}];
// balanza: poste, y la viga con los platillos (grupo con pivote en el centro de la viga, para inclinarse)
function balanza() {
    const platillo = (n, x) => ({nombre: n, partes: [trazo(`${n}_c1`, [[x, -120], [x - 22, -70]], 1.5, "#6a5a3a"), trazo(`${n}_c2`, [[x, -120], [x + 22, -70]], 1.5, "#6a5a3a"),
        {nombre: `${n}_plato`, color: "#b89a4a", poligono: [[x - 26, -70], [x + 26, -70], [x + 18, -62], [x - 18, -62]]}]});
    return {partes: [
        rect("bal_base", -40, -8, 40, 0, "#7a5a36"), rect("bal_poste", -4, -128, 4, -8, "#8a6a40"),
        {nombre: "bal_viga", pivote: [0, -124], partes: [rect("bal_barra", -70, -126, 70, -120, "#b89a4a"), platillo("bal_izq", -64), platillo("bal_der", 64)]},
        {nombre: "bal_eje", en: [0, -124], circulo: {r: 5, lados: 10}, color: "#d8c070"}],
        N: {bal_viga: {rotacion: 0}},
        ACC: [{nombre: "Quieta", dur: 1000, pose: () => ({})},
            // inclinarse (una vez): el lado derecho baja, con un rebote
            {nombre: "Pesar", dur: 1400, pose: (tl) => { const t = lim(tl / 1400); return {bal_viga: {rotacion: 12 * (1 - Math.exp(-5 * t) * C(9 * t))}}; }}]};
}
// billete generico (diseno propio): marco, guilloches de lineas onduladas, medallon y numero en barras
const billete = () => [{nombre: "billete", partes: [
    rect("bil_papel", -90, -46, 90, 0, "#9cc89a"), rect("bil_marco", -84, -41, 84, -5, "#7fb07e"), rect("bil_centro", -80, -37, 80, -9, "#b6dab2"),
    ...[0, 1, 2].map((k) => trazo(`bil_ondas${k}`, Array.from({length: 17}, (_, i) => [-76 + i * 9.5, -30 + k * 7 + 2 * S(i * 1.3 + k)]), 0.9, "#6a9a6a")),
    {nombre: "bil_medallon", en: [0, -23], elipse: [17, 13], color: "#e8f2e2"}, {nombre: "bil_medallon2", en: [0, -23], elipse: [11, 8], color: "#7fb07e"},
    rect("bil_num1", -74, -36, -62, -30, "#4a7a4a"), rect("bil_num2", 62, -16, 74, -10, "#4a7a4a")]}];
// el banco central: frontis triangular, columnas y escalinata
const banco = () => [{nombre: "banco", partes: [
    rect("bc_escalon1", -110, -12, 110, 0, "#d8d0c0"), rect("bc_escalon2", -100, -22, 100, -12, "#e4dccc"),
    rect("bc_base", -92, -30, 92, -22, "#ece4d4"), ...Array.from({length: 6}, (_, k) => rect(`bc_columna${k}`, -82 + k * 31, -120, -70 + k * 31, -30, "#f2ece0")),
    rect("bc_dintel", -96, -134, 96, -120, "#e4dccc"), {nombre: "bc_frontis", color: "#ece4d4", poligono: [[-100, -134], [0, -176], [100, -134]]},
    {nombre: "bc_escudo", en: [0, -148], circulo: {r: 9, lados: 14}, color: "#c8a84a"}]}];

// ================================================================== FONDOS (suelo en y = 0)
const aldea = () => [
    {nombre: "al_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#9ccbe8"], [1, "#f4e4c0"]])},
    {nombre: "al_sol", en: [280, -880], circulo: {r: 56, lados: 26}, color: "#ffe39a"},
    {nombre: "al_colina", color: "#d8c08a", poligono: pts2([[X0, -230], [-200, -290], [100, -240], [X1, -280], [X1, 0], [X0, 0]])},
    // casitas de adobe de techo plano y una palmera
    ...[[-400, -260, 120, 120], [-150, -230, 100, 110], [250, -270, 130, 130]].map(([x, y, w, h], k) => ({nombre: `al_casa${k}`, partes: [
        rect(`al_casa${k}_muro`, x, y, x + w, y + h, k % 2 ? "#d8b07a" : "#c9a06a"), rect(`al_casa${k}_techo`, x - 6, y - 10, x + w + 6, y + 2, "#a8804a"),
        rect(`al_casa${k}_puerta`, x + w * 0.4, y + h * 0.45, x + w * 0.62, y + h, "#6a4a30")]})),
    {nombre: "al_palmera", partes: [{nombre: "al_tronco", color: "#8a6a40", poligono: [[60, -150], [70, -150], [80, -420], [72, -420]]},
        ...[-60, -20, 20, 60, 100].map((a, k) => ({nombre: `al_hoja${k}`, color: "#5a8a4a", poligono: pts2([[76, -420], [76 + 90 * C((a - 90) * PI / 180), -420 + 50 * S((a - 90) * PI / 180) + 30], [76 + 80 * C((a - 90) * PI / 180), -420 + 40 * S((a - 90) * PI / 180) + 46]])}))]},
    {nombre: "al_suelo", rect: [X0, -150, X1, 1100], degradado: lineal([0, -150], [0, 500], [[0, "#e2c890"], [1, "#c8a870"]])},
];
const templo = () => [
    {nombre: "te_pared", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#d8c098"], [1, "#c8ac80"]])},
    ...Array.from({length: 14}, (_, f) => Array.from({length: 7}, (_, c) => rect(`te_ladrillo${f}_${c}`, X0 + c * 140 + (f % 2) * 70, -1400 + f * 92, X0 + c * 140 + (f % 2) * 70 + 130, -1400 + f * 92 + 84, "rgba(160,120,70,0.18)"))).flat(),
    rect("te_mesa", -260, -110, 260, -94, "#8a6a40"), rect("te_mesa_frente", -250, -94, 250, 0, "#7a5a36"),
    {nombre: "te_piso", rect: [X0, 0, X1, 1100], degradado: lineal([0, 0], [0, 600], [[0, "#b89a6a"], [1, "#9a7c50"]])},
];
const oscuro = () => [{nombre: "os_fondo", rect: [X0, -1500, X1, 1100], degradado: lineal([0, -1500], [0, 1100], [[0, "#2a2e3a"], [1, "#14161e"]])}];

// ================================================================== LOS ESTILOS
const ESTILOS = estilos({fondo: /^(al_cielo|al_suelo|te_pared|te_piso|os_fondo)$/});
const PROBAR = ["papel", "cartoon", "pizarra", "plano"];
const SOMBRA = "rgba(40,30,20,0.22)";
const ASSETS = [];
const objeto = (nombre, partes, E) => ({tipo: "asset", nombre: `${nombre} ${E.sufijo}`, partes: [{nombre: `${nombre.toLowerCase().replace(/\W+/g, "_")}_todo`, partes: E.partes(partes)}]});
for (const clave of PROBAR) {
    const E = ESTILOS[clave], bal = balanza();
    const v1 = conAcciones(`Vecina 1 ${E.sufijo}`, E.partes(persona(VECINA1)), ACC, NEUTRO), v2 = conAcciones(`Vecina 2 ${E.sufijo}`, E.partes(persona(VECINA2)), ACC, NEUTRO);
    ASSETS.push(v1, v2, objeto("Saco", saco(), E), objeto("Oveja", oveja(), E), objeto("Jarra", jarra(), E), objeto("Plata", plata(), E),
        conAcciones(`Balanza ${E.sufijo}`, E.partes(bal.partes), bal.ACC, bal.N), objeto("Billete", billete(), E), objeto("Banco central", banco(), E),
        objeto("Fondo aldea", aldea(), E), objeto("Fondo templo", templo(), E), objeto("Fondo oscuro", oscuro(), E));
    if (clave === "papel") ASSETS.push(sombra(v1, SOMBRA), sombra(v2, SOMBRA));
}
// ================================================================== ESTILO ELEGIDO: INFOGRAFIA PLANA (resto de la fase 2; sin sombra de papel)
const EL = ESTILOS.plano, PAPEL = EL.partes;
const conSuSombra = (a) => [a, sombra(a, SOMBRA)];
const agregarEn = (partes, nombre, extra) => partes.map((p) => p.nombre === nombre ? {...p, partes: [...(p.partes || []), ...extra]}
    : p.partes ? {...p, partes: agregarEn(p.partes, nombre, extra)} : p);
const unico = (nombre, partes) => ({tipo: "asset", nombre: `${nombre} ${EL.sufijo}`, partes: [{nombre: `${nombre.toLowerCase().replace(/\W+/g, "_")}_todo`, partes: PAPEL(partes)}]});
const conAcc = (nombre, partes, acc, n) => conAcciones(`${nombre} ${EL.sufijo}`, PAPEL(partes), acc, n);

// ------------------------------------------------------------------ personas (todas con "Dar"; algunas con un objeto en la mano)
const martilloMano = (id) => id !== "del" ? [] : [{nombre: "martillo", detras: true, partes: [
    {nombre: "martillo_mango", color: "#8a6a40", poligono: [[-1.8, -112], [1.8, -112], [1.8, -66], [-1.8, -66]]}, rect("martillo_cabeza", -9, -72, 9, -62, "#6a6e74")]}];
const ACC_P = [...ACC,
    // cargar a cuestas (doblado bajo el peso), impaciente (golpea el pie, mira a un lado), golpear con el martillo, pagar
    {nombre: "Cargar", dur: 1000, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {rotacion: 20, y: 6 + 1.5 * S(2 * p)}, brazo_del: {rotacion: -150}, antebrazo_del: {rotacion: -30}, brazo_tras: {rotacion: -150}, antebrazo_tras: {rotacion: -30}, cabeza: {rotacion: -14},
        muslo_del: {rotacion: -14 * S(p)}, muslo_tras: {rotacion: 14 * S(p)}}; }},
    {nombre: "Impaciente", dur: 900, pose: (tl, d) => { const p = fase(tl, d); return {espinilla_del: {rotacion: 10 * Math.max(0, S(2 * p))}, muslo_del: {rotacion: -6 * Math.max(0, S(2 * p))}, cabeza: {rotacion: -8}, brazo_del: {rotacion: -30}, antebrazo_del: {rotacion: -110}}; }},
    {nombre: "Golpear", dur: 700, pose: (tl, d) => { const u = (tl % d) / d, a = u < 0.6 ? u / 0.6 : 1 - (u - 0.6) / 0.4, e = a * a; return {brazo_del: {rotacion: -150 + 110 * (1 - e)}, antebrazo_del: {rotacion: -20}, cuerpo: {rotacion: 6 * (1 - e)}, martillo: {opacidad: 1}}; }},
    {nombre: "Pagar", dur: 1200, pose: (tl, d) => { const p = fase(tl, d); return {brazo_del: {rotacion: -72 + 3 * S(p)}, antebrazo_del: {rotacion: -6}, cabeza: {rotacion: 4}}; }}];
const N_P = {...NEUTRO, martillo: {opacidad: 0}};
const piel = (k) => [["#e8c2a0", "#cfa684"], ["#c98d62", "#b07650"], ["#a8724e", "#8e5e3e"], ["#f0d0b4", "#d8b496"]][k];
const tunica = (k, color, colorOsc, pelo, peloTipo, extra = {}) => ({piel: piel(k)[0], pielOsc: piel(k)[1], pelo, peloTipo, torso: color, manga: color, mangaLejos: colorOsc,
    falda: color, medias: piel(k)[0], mediasLejos: piel(k)[1], zapatos: "#6a4a32", descalzo: true, ...extra});
const moderno = (k, torso, torsoOsc, pantalon, pelo, peloTipo, extra = {}) => ({piel: piel(k)[0], pielOsc: piel(k)[1], pelo, peloTipo, torso, manga: torso, mangaLejos: torsoOsc,
    pantalon, pantalonLejos: pantalon, zapatos: "#2a2420", ...extra});
const SOMBRERO_CONICO = [{nombre: "sombrero_conico", color: "#d8c07a", poligono: [[-22, -222], [6, -250], [34, -222]]}];
const CRUZ = [rect("cofia_cruz1", 2, -236, 10, -233, "#d83a32"), rect("cofia_cruz2", 4.5, -238.5, 7.5, -230.5, "#d83a32")];
const PERSONAS = [
    ["Vecino 1", persona(tunica(2, "#8a9a5a", "#748448", "#2a1a12", "corto"))],
    ["Vecino 2", persona(tunica(1, "#b86a4a", "#9a583c", "#1e140e", "rapado"))],
    ["Feriante 1", persona(tunica(3, "#c8506a", "#a84058", "#3a2216", "melena"))],
    ["Feriante 2", persona(tunica(0, "#5a8ab8", "#4a74a0", "#5a3a22", "corto"))],
    ["Escriba", persona(tunica(1, "#efe6d0", "#d8ceb6", "#2a1a12", "rapado"))],
    ["Sacerdote", persona(tunica(2, "#f4f0e4", "#ddd6c4", "#1e140e", "rapado", {gorroLana: "#d8b04a", gorroLanaBorde: "#b8902e"}))],
    ["Comerciante", persona(tunica(0, "#7a5aa0", "#644888", "#4a2e1a", "corto", {panuelo: "#d8a04a"}))],
    ["Herrero", persona(tunica(2, "#8a6a4a", "#745838", "#2a1a12", "corto", {prop: martilloMano}))],
    ["Cliente 1", persona(tunica(3, "#5aa08a", "#488a74", "#6a3a22", "coleta"))],
    ["Cliente 2", persona(tunica(1, "#c8a04a", "#b08a38", "#2a1a12", "corto"))],
    ["Comerciante chino", agregarEn(persona(tunica(0, "#3a5a8a", "#2e4a74", "#1a1410", "corto")), "cabeza", SOMBRERO_CONICO)],
    ["Banquero", persona(moderno(0, "#2e3440", "#262b35", "#2e3440", "#6a6a6a", "canoso", {sombrero: "#1e2228", sombreroCinta: "#5a5a5a", cuello: "#f4f0e4", botones: "#c8b06a"}))],
    ["Panadera", persona(moderno(3, "#f4ece0", "#ddd4c4", "#6a5a4a", "#8a4a2a", "melena", {panuelo: "#d8504a", tirantes: "#ffffff"}))],
    ["Niño", persona(moderno(1, "#e8b04a", "#d09a38", "#4a5a7a", "#2a1a12", "corto", {gorra: "#3a7ab8", placa: "#3a7ab8"}))],
    ["Taxista", persona(moderno(0, "#5a6a5a", "#4a584a", "#3a3a3a", "#4a3a2a", "corto", {gorra: "#e8c040", placa: "#2a2a2a"}))],
    ["Enfermera", agregarEn(persona(moderno(2, "#8ac0d8", "#74a8c0", "#8ac0d8", "#1e140e", "mono", {gorroLana: "#ffffff", gorroLanaBorde: "#ffffff"})), "cabeza", CRUZ)],
    ["Pizzero", persona(moderno(0, "#ffffff", "#e8e4dc", "#3a3a3a", "#2a1a12", "corto", {gorroLana: "#ffffff", gorroLanaBorde: "#ffffff", panuelo: "#d83a32"}))],
];
// el cliente de la pizzeria (gancho): sentado a la mesa, saca el billete y se queda mirandolo
const billeteMano = (id) => id !== "del" ? [] : [{nombre: "billete_mano", partes: [rect("bm_papel", -3, -114, 26, -99, "#9cc89a"), rect("bm_centro", 1, -111, 22, -102, "#b6dab2"),
    {nombre: "bm_medallon", en: [11.5, -106.5], elipse: [4, 3], color: "#e8f2e2"}]}];
const SENTADO = {cuerpo: {y: 46}, muslo_del: {rotacion: -88}, espinilla_del: {rotacion: 88}, muslo_tras: {rotacion: -84}, espinilla_tras: {rotacion: 86}};
const ACC_CLIENTE = [...ACC_P,
    {nombre: "Sentado", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {...SENTADO, cuerpo: {y: 46 - 0.6 * S(p)}, cabeza: {rotacion: 2 * S(p)}, brazo_del: {rotacion: -20}, antebrazo_del: {rotacion: -60}}; }},
    // mirar el billete: lo levanta frente a la cara, inclina la cabeza (la pregunta)
    {nombre: "Mirar billete", dur: 2400, pose: (tl, d) => { const a = lim(tl / 400), e = a * a * (3 - 2 * a), p = fase(tl, d);
        return {...SENTADO, brazo_del: {rotacion: -20 - 32 * e}, antebrazo_del: {rotacion: -60 + 8 * e}, cabeza: {rotacion: 16 * e + 1.5 * S(p)}, billete_mano: {opacidad: 1}}; }}];
    // explicar sentado (muy confiado): el billete en una mano, la otra gesticula
ACC_CLIENTE.push({nombre: "Explicar sentado", dur: 1400, pose: (tl, d) => { const p = fase(tl, d);
    return {...SENTADO, brazo_del: {rotacion: -36}, antebrazo_del: {rotacion: -40}, brazo_tras: {rotacion: -55 - 20 * S(2 * p)}, antebrazo_tras: {rotacion: -60 + 15 * S(2 * p)}, cabeza: {rotacion: -4 + 3 * S(p)}, billete_mano: {opacidad: 1}}; }});
const N_CLIENTE = {...N_P, billete_mano: {opacidad: 0}};
// el hijo (sentado frente al papa): pregunta levantando la mano, curioso
const ACC_HIJO = [...ACC_P,
    {nombre: "Sentado", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {...SENTADO, cuerpo: {y: 46 - 0.6 * S(p)}, cabeza: {rotacion: 2 * S(p)}, brazo_del: {rotacion: -20}, antebrazo_del: {rotacion: -60}}; }},
    {nombre: "Preguntar sentado", dur: 1400, pose: (tl, d) => { const a = lim(tl / 300), p = fase(tl, d); return {...SENTADO, brazo_del: {rotacion: -60 * a}, antebrazo_del: {rotacion: -50 * a + 6 * S(2 * p)}, cabeza: {rotacion: -8 * a + 2 * S(p)}}; }}];
const hijo = conAcc("Hijo", persona(moderno(1, "#4aa0c8", "#3a88b0", "#3a3a4a", "#2a1a12", "corto", {})), ACC_HIJO, N_P);
const cliente = conAcc("Cliente pizzería", persona(moderno(3, "#d8603a", "#c04e2c", "#3a4a6a", "#5a3a22", "corto", {prop: billeteMano})), ACC_CLIENTE, N_CLIENTE);
const personasAssets = [...PERSONAS.map(([n, partes]) => conAcc(n, partes, ACC_P, N_P)), cliente, hijo];

// ------------------------------------------------------------------ objetos
const vasija = (c1, c2) => [{nombre: "vasija", partes: [{nombre: "vasija_cuerpo", color: c1, poligono: pts2([[-12, 0], [-22, -14], [-20, -30], [-10, -38], [-10, -46], [10, -46], [10, -38], [20, -30], [22, -14], [12, 0]])},
    rect("vasija_franja", -21, -24, 21, -19, c2)]}];
const manzana = (n, c, r = 12, k = 1) => ({nombre: n, partes: [{nombre: `${n}_fruta`, en: [0, -r], circulo: {r, lados: 16}, color: c}, rect(`${n}_rabo`, -1, -2.2 * r, 1, -1.8 * r, "#6a4a2a"),
    {nombre: `${n}_hoja`, color: k ? "#5a9a4a" : "#6a5a3a", poligono: [[1, -2 * r], [9, -2.3 * r], [3, -1.8 * r]]}]});
const moneda = (c = "#d8c070", c2 = "#b8a050") => [{nombre: "mon", partes: [{nombre: "mon_cara", en: [0, -20], circulo: {r: 20, lados: 24}, color: c},
    {nombre: "mon_aro", en: [0, -20], circulo: {r: 16, lados: 22}, color: c2},
    // el sello: una cabeza de leon estilizada (melena de rayos y cara)
    ...Array.from({length: 10}, (_, i) => ({nombre: `mon_melena${i}`, color: c, poligono: pts2([[9 * C(i * PI / 5), -20 + 9 * S(i * PI / 5)], [14 * C(i * PI / 5 + 0.3), -20 + 14 * S(i * PI / 5 + 0.3)], [9 * C(i * PI / 5 + 0.6), -20 + 9 * S(i * PI / 5 + 0.6)]])})),
    {nombre: "mon_leon", en: [0, -20], circulo: {r: 8, lados: 14}, color: c}, {nombre: "mon_ojo", en: [3, -22], circulo: {r: 1.2, lados: 6}, color: c2}]}];
const banderaBillete = (cols) => [...billete(), {nombre: "bandera", partes: cols.map((c, k) => rect(`bandera_${k}`, -84, -41 + k * 36 / cols.length, -54, -41 + (k + 1) * 36 / cols.length, c))}];
const OBJ = [
    unico("Pizza", [{nombre: "pz_base", en: [0, -8], elipse: [62, 14], color: "#e8b060"}, {nombre: "pz_salsa", en: [0, -10], elipse: [54, 11], color: "#d8502e"},
        {nombre: "pz_queso", en: [0, -11], elipse: [48, 9], color: "#f4d27a"}, ...[[-24, -12], [8, -9], [28, -13], [-6, -14]].map(([x, y], k) => ({nombre: `pz_peperoni${k}`, en: [x, y], elipse: [6, 2.5], color: "#a8302a"})),
        // vapor: tres curvas que suben y se desvanecen (bucle de 1,6 s)
        ...[-20, 0, 20].map((x, k) => ({...trazo(`pz_vapor${k}`, Array.from({length: 7}, (_, i) => [x + 6 * S(i * 1.1 + k), -30 - i * 12]), 2.5, "rgba(255,255,255,0.7)"),
            claves: {opacidad: [[0, 0], [400 + k * 200, 0.9], [1600, 0]], y: [[0, 0], [1600, -24]]}, bucle: "repetir"}))]),
    // la mano grande con el billete (primer plano del gancho): manga, palma, dedos por delante del billete
    unico("Mano con billete", [rect("mb_manga", -150, -10, -40, 60, "#5a6a8a"), ...billete().map((p) => ({...p, nombre: "mb_billete"})),
        {nombre: "mb_palma", en: [-60, -12], elipse: [30, 26], color: "#e8c2a0"}, ...[0, 1, 2, 3].map((k) => ({nombre: `mb_dedo${k}`, color: "#e8c2a0", poligono: pts2([[-50, -36 + k * 9], [-24, -38 + k * 9], [-22, -31 + k * 9], [-50, -29 + k * 9]])})),
        {nombre: "mb_pulgar", color: "#dcb490", poligono: [[-72, -30], [-40, -48], [-36, -42], [-66, -22]]}]),
    unico("Mesa de pizzería", [rect("mp_mantel", -80, -104, 80, -96, "#d84a3a"), ...[0, 1, 2, 3, 4].map((k) => rect(`mp_cuadro${k}`, -80 + k * 32, -104, -64 + k * 32, -96, "#f4ece0")),
        rect("mp_tapa", -82, -96, 82, -90, "#8a5a36"), rect("mp_pata1", -70, -90, -62, 0, "#6a4428"), rect("mp_pata2", 62, -90, 70, 0, "#6a4428")]),
    unico("Silla", [rect("si_respaldo", -30, -132, -24, -58, "#8a5a36"), rect("si_travesano", -30, -118, -2, -112, "#8a5a36"), rect("si_asiento", -30, -62, 24, -56, "#a8703e"),
        rect("si_pata1", -30, -56, -24, 0, "#6a4428"), rect("si_pata2", 18, -56, 24, 0, "#6a4428")]),
    unico("Papas", Array.from({length: 7}, (_, k) => ({nombre: `papa${k}`, en: [-24 + (k % 4) * 16, -8 - Math.floor(k / 4) * 12], elipse: [10, 7], color: k % 2 ? "#b8885a" : "#a87a4e"}))),
    unico("Ovillo", [{nombre: "ov_bola", en: [0, -16], circulo: {r: 16, lados: 18}, color: "#e8e0d0"}, ...[0, 1, 2].map((k) => trazo(`ov_hebra${k}`, [[-12, -24 + k * 6], [0, -28 + k * 8], [12, -22 + k * 6]], 1.4, "#c8bca8"))]),
    unico("Gallina", [{nombre: "ga_cuerpo", en: [0, -22], elipse: [20, 14], color: "#b8683c"}, {nombre: "ga_cola", color: "#8f4b2a", poligono: [[-16, -26], [-30, -42], [-26, -22]]},
        {nombre: "ga_cabeza", en: [16, -38], circulo: {r: 7, lados: 12}, color: "#b8683c"}, {nombre: "ga_cresta", color: "#d8402e", poligono: [[12, -44], [15, -50], [18, -45], [21, -49], [22, -43]]},
        {nombre: "ga_pico", color: "#efc24a", poligono: [[22, -39], [28, -37], [22, -35]]}, {nombre: "ga_ojo", en: [18, -39], circulo: {r: 1.3, lados: 6}, color: "#231a12"},
        rect("ga_pata1", -4, -9, -2, 0, "#e8b84a"), rect("ga_pata2", 4, -9, 6, 0, "#e8b84a")]),
    unico("Vasija", vasija("#c87a4a", "#8a4a2a")),
    unico("Canasta", [{nombre: "ca_cesta", color: "#c8a060", poligono: [[-22, -24], [22, -24], [16, 0], [-16, 0]]}, ...[0, 1, 2].map((k) => rect(`ca_trama${k}`, -20 + k, -18 + k * 6, 20 - k, -16 + k * 6, "#a88040")),
        {nombre: "ca_pan", en: [-4, -26], elipse: [14, 7], color: "#d89a50"}, {nombre: "ca_pan2", en: [9, -27], elipse: [9, 6], color: "#e0a85a"}]),
    unico("Viga", [rect("viga", -90, -10, 90, 0, "#9a6a40"), rect("viga_veta", -80, -6, 70, -4, "#8a5a34")]),
    // la tablilla de arcilla: las marcas aparecen una a una con la accion "Marcar"
    conAcc("Tablilla", [rect("tb_arcilla", -36, -56, 36, 0, "#c89a6a"), ...Array.from({length: 12}, (_, k) => ({nombre: `tb_marca${k}`, color: "#8a5e3a",
        poligono: pts2([[-28 + (k % 4) * 17, -46 + Math.floor(k / 4) * 15], [-20 + (k % 4) * 17, -46 + Math.floor(k / 4) * 15], [-24 + (k % 4) * 17, -38 + Math.floor(k / 4) * 15]])}))],
        [{nombre: "Quieta", dur: 1000, pose: () => ({})}, {nombre: "Marcar", dur: 2400, pose: (tl) => Object.fromEntries(Array.from({length: 12}, (_, k) => [`tb_marca${k}`, {opacidad: tl > k * 180 ? 1 : 0}]))}],
        Object.fromEntries(Array.from({length: 12}, (_, k) => [`tb_marca${k}`, {opacidad: 1}]))),
    unico("Piedras con plata", [...Array.from({length: 14}, (_, k) => ({nombre: `pd${k}`, en: [-44 + (k % 6) * 17 + (Math.floor(k / 6) % 2) * 8, -9 - Math.floor(k / 6) * 13], circulo: {r: 10, lados: 9}, color: ["#8a8a86", "#7a7a76", "#9a9a94"][k % 3]})),
        {nombre: "pd_plata", en: [6, -40], circulo: {r: 5, lados: 8}, color: "#e8eef6"}, {nombre: "pd_brillo", color: "#ffffff", poligono: [[6, -52], [8, -43], [17, -40], [8, -37], [6, -28], [4, -37], [-5, -40], [4, -43]]}]),
    // manzana que se pudre junto a la plata: la roja se apaga y aparece la podrida (accion "Pudrirse", una vez)
    conAcc("Manzana y plata", [manzana("mz_sana", "#d8402e"), {...manzana("mz_podrida", "#7a5a32", 10, 0), partes: manzana("mz_podrida", "#7a5a32", 10, 0).partes.map((p) => ({...p}))},
        {nombre: "mz_plata", partes: plata().map((p) => ({...p, nombre: "mz_plata_trozo"}))}].map((p) => p.nombre === "mz_plata" ? p : p),
        [{nombre: "Quieta", dur: 1000, pose: () => ({})}, {nombre: "Pudrirse", dur: 1600, pose: (tl) => { const u = lim(tl / 1400); return {mz_sana: {opacidad: 1 - u}, mz_podrida: {opacidad: u}}; }}],
        {mz_sana: {opacidad: 1}, mz_podrida: {opacidad: 0}}),
    // plata que se parte en trocitos (accion "Partir", una vez)
    conAcc("Plata partida", [{nombre: "pp_a", partes: [{nombre: "pp_a_f", color: "#c8ced6", poligono: [[-14, 0], [-16, -8], [-8, -16], [-3, -15], [-3, 0]]}]},
        {nombre: "pp_b", partes: [{nombre: "pp_b_f", color: "#c8ced6", poligono: [[-3, 0], [-3, -15], [6, -15], [5, 0]]}]},
        {nombre: "pp_c", partes: [{nombre: "pp_c_f", color: "#c8ced6", poligono: [[5, 0], [6, -15], [15, -8], [13, 0]]}]}],
        [{nombre: "Entera", dur: 1000, pose: () => ({})}, {nombre: "Partir", dur: 900, pose: (tl) => { const u = lim(tl / 500), e = 1 - (1 - u) ** 2; return {pp_a: {x: -10 * e, rotacion: -12 * e}, pp_c: {x: 10 * e, rotacion: 12 * e}, pp_b: {y: -4 * e}}; }}],
        {pp_a: {x: 0, rotacion: 0}, pp_b: {y: 0}, pp_c: {x: 0, rotacion: 0}}),
    unico("Cebada", [...Array.from({length: 7}, (_, k) => trazo(`ce_tallo${k}`, [[-6 + k * 2, 0], [-18 + k * 6, -46]], 1.6, "#c8a040")), rect("ce_atado", -8, -18, 8, -13, "#8a6a30"),
        ...Array.from({length: 7}, (_, k) => ({nombre: `ce_espiga${k}`, en: [-18 + k * 6, -50], elipse: [2.5, 7], color: "#e0b850"}))]),
    unico("Yunque", [{nombre: "yu_cuerpo", color: "#4a4e54", poligono: [[-40, -40], [30, -40], [44, -34], [20, -28], [12, -28], [12, -10], [22, 0], [-22, 0], [-12, -10], [-12, -28], [-30, -30]]}]),
    // moneda de electro con sello de leon: "Girar" (se angosta y se ensancha) y "Fundirse" (se pone naranja y se aplasta), ambas sobre su base
    conAcc("Moneda de electro", [{nombre: "me_todo", pivote: [0, 0], partes: [...moneda(), {nombre: "me_calor", en: [0, -20], circulo: {r: 21, lados: 24}, color: "#f08a3a"}]}],
        [{nombre: "Quieta", dur: 1000, pose: () => ({})},
            {nombre: "Girar", dur: 1400, pose: (tl, d) => ({me_todo: {escala_x: Math.max(0.05, Math.abs(C(fase(tl, d))))}})},
            {nombre: "Fundirse", dur: 2000, pose: (tl) => { const u = lim(tl / 1800), e = u * u * (3 - 2 * u); return {me_calor: {opacidad: Math.min(0.9, lim(tl / 600))}, me_todo: {escala_y: 1 - 0.82 * e, escala_x: 1 + 0.9 * e}}; }}],
        {me_todo: {escala_x: 1, escala_y: 1}, me_calor: {opacidad: 0}}),
    unico("Saco de monedas", [{nombre: "sm_saco", color: "#5a5048", poligono: pts2([[-24, 0], [-28, -24], [-20, -46], [-6, -54], [8, -54], [20, -46], [28, -24], [24, 0]])},
        rect("sm_atado", -9, -56, 9, -50, "#3a322c"), ...[[-10, -22], [8, -30], [0, -12]].map(([x, y], k) => ({nombre: `sm_mon${k}`, en: [x, y], circulo: {r: 6, lados: 10}, color: "#7a7470", partes: [rect(`sm_agujero${k}`, -1.8, -1.8, 1.8, 1.8, "#3a322c")]}))]),
    unico("Recibo con sellos", [rect("rc_papel", -24, -70, 24, 0, "#f4ead2"), ...[0, 1].map((k) => rect(`rc_sello${k}`, -16 + k * 18, -60 + k * 30, -2 + k * 18, -46 + k * 30, "#c83a2a")),
        ...[0, 1, 2].map((k) => rect(`rc_texto${k}`, -18, -34 + k * 8, 10 - k * 6, -32 + k * 8, "#8a7a5a"))]),
    unico("Lingote", [{nombre: "li_cuerpo", color: "#e8c04a", poligono: [[-30, 0], [-22, -20], [22, -20], [30, 0]]}, {nombre: "li_brillo", color: "#f8e08a", poligono: [[-20, -18], [8, -18], [4, -14], [-18, -14]]}]),
    ...[["Billete país A", ["#d83a32", "#ffffff", "#3a5ab8"]], ["Billete país B", ["#2a8a4a", "#f4d040"]], ["Billete país C", ["#f4d040", "#3a3a3a", "#d83a32"]], ["Billete país D", ["#3a7ab8", "#ffffff"]]].map(([n, cols]) => unico(n, banderaBillete(cols))),
    unico("Gran dólar", [...billete().map((p) => ({...p})), {nombre: "gd_sello", en: [55, -23], circulo: {r: 9, lados: 14}, color: "#4a7a4a"}]),
    // el televisor de 1971: mueble de madera, pantalla con una silueta tras un atril (no se parece a nadie)
    unico("Televisor antiguo", [rect("tv_mueble", -70, -110, 70, 0, "#8a5a36"), rect("tv_pantalla", -56, -98, 40, -20, "#9ab0b8"),
        {nombre: "tv_silueta_cab", en: [-8, -72], circulo: {r: 9, lados: 12}, color: "#2a3038"}, {nombre: "tv_silueta", color: "#2a3038", poligono: [[-26, -20], [-24, -56], [-8, -62], [8, -56], [10, -20]]},
        {nombre: "tv_atril", color: "#5a4a3a", poligono: [[-20, -20], [-16, -44], [0, -44], [4, -20]]}, ...[0, 1].map((k) => ({nombre: `tv_perilla${k}`, en: [56, -80 + k * 30], circulo: {r: 6, lados: 10}, color: "#d8c070"})),
        trazo("tv_antena1", [[-10, -110], [-40, -160]], 2, "#3a3a3a"), trazo("tv_antena2", [[10, -110], [40, -160]], 2, "#3a3a3a")]),
    unico("Pan", [{nombre: "pan_hogaza", en: [0, -12], elipse: [22, 12], color: "#d8964a"}, ...[0, 1, 2].map((k) => trazo(`pan_corte${k}`, [[-12 + k * 10, -20], [-6 + k * 10, -14]], 2, "#b87a34"))]),
    unico("Etiqueta de precio", [{nombre: "et_tarjeta", color: "#f8f2e0", poligono: [[-40, -60], [30, -60], [44, -40], [30, -20], [-40, -20]]}, {nombre: "et_hoyo", en: [32, -40], circulo: {r: 4, lados: 8}, color: "#c8b894"}, trazo("et_hilo", [[36, -40], [60, -70]], 1.5, "#8a7a5a")]),
    unico("Calendario", [rect("cal_base", -40, -90, 40, 0, "#ffffff"), rect("cal_franja", -40, -90, 40, -70, "#d83a32"), rect("cal_aro1", -24, -96, -18, -84, "#5a5a5a"), rect("cal_aro2", 18, -96, 24, -84, "#5a5a5a")]),
    unico("Imprenta", [rect("im_cuerpo", -110, -170, 110, 0, "#5a6a7a"), rect("im_panel", -96, -150, 96, -100, "#4a5866"), ...[0, 1].map((k) => ({nombre: `im_rodillo${k}`, en: [-40 + k * 80, -70], circulo: {r: 26, lados: 20}, color: "#3a4450"})),
        rect("im_bandeja", -130, -40, -100, -30, "#8a9aa8"), {nombre: "im_boton_base", en: [0, -125], elipse: [40, 16], color: "#8a2a24"}, {nombre: "im_boton", en: [0, -130], elipse: [36, 14], color: "#e0402e"}]),
    // la mano que apunta con el dedo (sobre el boton de imprimir)
    // la mano que apunta HACIA ABAJO (al boton de imprimir; la punta del indice en (16, 0)): la manga entra desde arriba, el puno con tres dedos doblados y
    // el pulgar al costado, y el INDICE (al lado del pulgar) extendido hacia abajo; la punta del indice en (0, 0)
    unico("Mano que apunta", [{nombre: "ma_manga", color: "#3a4a6a", poligono: [[-24, -260], [24, -260], [22, -120], [-22, -120]]}, rect("ma_punio_camisa", -24, -128, 24, -112, "#f2ece0"),
        {nombre: "ma_dorso", color: "#e8c2a0", poligono: pts2([[-22, -114], [22, -114], [26, -80], [20, -56], [-20, -56], [-24, -80]])},
        ...[0, 1, 2].map((k) => ({nombre: `ma_doblado${k}`, en: [-16 + k * 11, -56], elipse: [6.5, 8], color: "#dcb490"})),
        {nombre: "ma_pulgar", color: "#dcb490", poligono: [[22, -104], [32, -88], [30, -70], [22, -74]]},
        {nombre: "ma_indice", color: "#e8c2a0", poligono: pts2([[10, -62], [22, -62], [22, -6], [16, 0], [10, -6]])},
        {nombre: "ma_una", color: "#f6dccb", poligono: [[12, -12], [20, -12], [20, -4], [16, -1], [12, -4]]}]),
    unico("Tarjeta", [rect("tj_cuerpo", -40, -50, 40, 0, "#3a6ab8"), rect("tj_chip", -28, -36, -12, -24, "#e8c04a"), rect("tj_franja", -40, -14, 40, -8, "#2a4a88")]),
    unico("Lector de tarjetas", [rect("lt_cuerpo", -30, -90, 30, 0, "#3a3a40"), rect("lt_pantalla", -22, -82, 22, -56, "#8ad8a0"), ...Array.from({length: 9}, (_, k) => rect(`lt_tecla${k}`, -20 + (k % 3) * 14, -48 + Math.floor(k / 3) * 13, -10 + (k % 3) * 14, -40 + Math.floor(k / 3) * 13, "#6a6a74"))]),
    // la moneda digital hecha de bloques brillantes y una pantallita de computador
    unico("Moneda de bloques", Array.from({length: 37}, (_, k) => { const i = k % 7 - 3, j = Math.floor(k / 7) - 2; return Math.hypot(i, j) <= 3.2 ? rect(`mb_bloque${k}`, i * 12 - 5, -44 + j * 12 - 5, i * 12 + 5, -44 + j * 12 + 5, (i + j) % 2 ? "#f0b030" : "#f8d060") : null; }).filter(Boolean)),
    unico("Pantallita", [rect("pt_marco", -18, -30, 18, -6, "#3a3a40"), rect("pt_pantalla", -15, -27, 15, -9, "#6ac8e8"), rect("pt_pie", -3, -6, 3, 0, "#3a3a40"), rect("pt_base", -10, -2, 10, 0, "#3a3a40")]),
    // el boton de suscribirse (diseno propio): rectangulo rojo de esquinas redondeadas; el texto va en la escena
    unico("Botón suscribirse", [{nombre: "bs_boton", color: "#d83a32", poligono: pts2([...Array.from({length: 9}, (_, k) => [90 + 18 * C(-PI / 2 + k * PI / 8), -18 + 18 * S(-PI / 2 + k * PI / 8)]),
        ...Array.from({length: 9}, (_, k) => [-90 + 18 * C(PI / 2 + k * PI / 8), -18 + 18 * S(PI / 2 + k * PI / 8)])])}]),
];

// ------------------------------------------------------------------ fondos
const pared = (n, c1, c2) => ({nombre: `${n}_pared`, rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, c1], [1, c2]])});
const piso = (n, c1, c2) => ({nombre: `${n}_piso`, rect: [X0, 0, X1, 1100], degradado: lineal([0, 0], [0, 600], [[0, c1], [1, c2]])});
const FONDOS = [
    ["Fondo pizzería", [pared("pi", "#f2dcc0", "#e8c8a0"), ...Array.from({length: 9}, (_, k) => rect(`pi_azulejo${k}`, X0 + k * 104, -300, X0 + k * 104 + 52, -250, "rgba(216,80,60,0.25)")),
        {nombre: "pi_horno", partes: [{nombre: "pi_horno_boveda", color: "#b8604a", poligono: pts2([[-420, -150], [-420, -380], ...Array.from({length: 9}, (_, i) => [-300 + 120 * C(PI - i * PI / 8), -380 - 80 * S(i * PI / 8)]), [-180, -380], [-180, -150]])},
            {nombre: "pi_horno_boca", color: "#2a1410", poligono: [[-360, -170], [-360, -270], [-300, -310], [-240, -270], [-240, -170]]}, {nombre: "pi_fuego", en: [-300, -200], elipse: [40, 24], color: "#f0902e"}]},
        rect("pi_pizarra", 120, -620, 380, -420, "#2a3a32"), ...[0, 1, 2].map((k) => rect(`pi_menu${k}`, 140, -590 + k * 50, 300 - k * 30, -580 + k * 50, "#e8e4d8")),
        rect("pi_mostrador", X0, -150, X1, 0, "#a8603a"), rect("pi_mostrador_tapa", X0, -160, X1, -146, "#d8c0a0"), piso("pi", "#8a5a3a", "#6a4430")]],
    ["Fondo feria antigua", [{nombre: "fa_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#9ccbe8"], [1, "#f4e4c0"]])},
        {nombre: "fa_colina", color: "#c8b07a", poligono: pts2([[X0, -220], [-150, -300], [150, -230], [X1, -290], [X1, 0], [X0, 0]])},
        ...[[-380, "#c8506a"], [-60, "#e0a03a"], [240, "#5a8ab8"]].map(([x, c], k) => ({nombre: `fa_toldo${k}`, partes: [rect(`fa_palo${k}a`, x, -330, x + 6, -150, "#8a6a40"), rect(`fa_palo${k}b`, x + 160, -330, x + 166, -150, "#8a6a40"),
            {nombre: `fa_tela${k}`, color: c, poligono: [[x - 10, -340], [x + 176, -340], [x + 166, -300], [x, -300]]}]})),
        {nombre: "fa_suelo", rect: [X0, -150, X1, 1100], degradado: lineal([0, -150], [0, 500], [[0, "#e2c890"], [1, "#c8a870"]])},
        rect("fa_manta1", -400, 20, -120, 60, "#b84a3a"), rect("fa_manta2", 120, 20, 400, 60, "#4a7ab8")]],
    ["Fondo zigurat", [{nombre: "zi_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#e8b878"], [1, "#f8e4c0"]])},
        ...[[300, 140], [240, 120], [180, 100], [120, 80]].map(([w, h], k) => rect(`zi_piso${k}`, -w, -140 - [0, 140, 260, 360][k] - h, w, -140 - [0, 140, 260, 360][k], ["#c8986a", "#d0a070", "#d8a878", "#e0b080"][k])),
        rect("zi_escalera", -30, -580, 30, -140, "#b8885a"),
        {nombre: "zi_suelo", rect: [X0, -150, X1, 1100], degradado: lineal([0, -150], [0, 500], [[0, "#e2c890"], [1, "#c8a870"]])}]],
    ["Fondo taller de Lidia", [pared("tl", "#c8a880", "#b08a60"), {nombre: "tl_fragua", partes: [rect("tl_fragua_base", 200, -260, 420, 0, "#7a5a40"), {nombre: "tl_brasas", en: [310, -270], elipse: [90, 20], color: "#f07a2e"},
        {nombre: "tl_campana", color: "#5a4a3a", poligono: [[180, -560], [440, -560], [400, -330], [220, -330]]}]}, rect("tl_estante", -420, -520, -160, -504, "#7a5a3a"),
        ...[0, 1, 2].map((k) => ({nombre: `tl_vasija${k}`, en: [-380 + k * 80, -540], elipse: [20, 30], color: ["#b8784a", "#c8885a", "#a8683a"][k]})), piso("tl", "#8a6a4a", "#6a4e34")]],
    ["Fondo casa de depósito china", [pared("ch", "#e8d4b0", "#d8bc90"), {nombre: "ch_techo", color: "#3a4a3a", poligono: pts2([[X0, -620], [-300, -700], [0, -720], [300, -700], [X1, -620], [X1, -580], [X0, -580]])},
        ...[-400, -150, 150, 400].map((x, k) => rect(`ch_columna${k}`, x - 16, -580, x + 16, 0, "#b83a2a")), rect("ch_mostrador", -260, -140, 260, 0, "#7a3a2a"), rect("ch_mostrador_tapa", -270, -150, 270, -136, "#5a2a20"),
        ...[0, 1].map((k) => ({nombre: `ch_farol${k}`, en: [-260 + k * 520, -480], elipse: [24, 32], color: "#e04a3a"})), piso("ch", "#a8805a", "#8a6440")]],
    ["Fondo bóveda", [pared("bo", "#4a4e58", "#3a3e48"), ...Array.from({length: 3}, (_, f) => rect(`bo_estante${f}`, -420, -520 + f * 160, 420, -510 + f * 160, "#6a6e78")),
        {nombre: "bo_puerta", en: [0, -330], circulo: {r: 120, lados: 28}, color: "#7a7e88", partes: [{nombre: "bo_rueda", en: [0, 0], circulo: {r: 40, lados: 16}, color: "#9a9ea8"}]}, piso("bo", "#3a3e48", "#2a2e36")]],
    ["Fondo panadería", [pared("pa", "#e8d0b0", "#d8b890"), rect("pa_ventana", 140, -620, 360, -400, "#1e2a4a"), {nombre: "pa_luna", en: [300, -560], circulo: {r: 18, lados: 16}, color: "#f0e6c0"},
        {nombre: "pa_horno", partes: [rect("pa_horno_cuerpo", -440, -420, -180, 0, "#a8584a"), {nombre: "pa_horno_boca", color: "#2a1410", poligono: [[-390, -120], [-390, -240], [-310, -290], [-230, -240], [-230, -120]]},
            {nombre: "pa_horno_luz", en: [-310, -180], elipse: [60, 40], color: "#f0a04a"}]},
        rect("pa_estante", 100, -330, 420, -318, "#8a6440"), ...[0, 1, 2, 3].map((k) => ({nombre: `pa_pan${k}`, en: [140 + k * 75, -345], elipse: [30, 16], color: "#d8964a"})),
        {nombre: "pa_luz", en: [-310, -200], circulo: {r: 320, lados: 28}, degradado: {tipo: "radial", centro: [0, 0], radio: 320, colores: [[0, "rgba(255,200,120,0.3)"], [1, "rgba(255,200,120,0)"]]}},
        piso("pa", "#a8805a", "#8a6440")]],
    ["Fondo ciudad", [{nombre: "ci_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#2a3a5a"], [1, "#6a7a9a"]])},
        ...Array.from({length: 9}, (_, k) => { const w = 70 + (k * 37) % 50, h = 260 + (k * 97) % 380, x = X0 + k * 102; return {nombre: `ci_edificio${k}`, partes: [rect(`ci_edificio${k}_cuerpo`, x, -h, x + w, 0, ["#3a4a6a", "#4a5a7a", "#34445e"][k % 3]),
            ...Array.from({length: 6}, (_, j) => rect(`ci_ventana${k}_${j}`, x + 12 + (j % 2) * (w / 2 - 6), -h + 30 + Math.floor(j / 2) * 60, x + 26 + (j % 2) * (w / 2 - 6), -h + 50 + Math.floor(j / 2) * 60, (k + j) % 3 ? "#f0d890" : "#4a5a7a"))]}; }),
        {nombre: "ci_suelo", rect: [X0, 0, X1, 1100], degradado: lineal([0, 0], [0, 500], [[0, "#3a3e48"], [1, "#2a2e36"]])}]],
].map(([n, partes]) => unico(n, partes));
// ------------------------------------------------------------------ el billete DETALLADO y la mano (primer plano del gancho)
// billete generico de diseno propio (no copia ninguna moneda real), 360 x 170, con el borde inferior en y = 0:
// guardas de lineas onduladas, roseta de guilloche, medallon con un edificio de columnas, "100" en las esquinas,
// numero de serie, hilo de seguridad y marca de agua
function billeteDetallado() {
    const V = "#4a8a5a", V2 = "#2f6a40", CL = "#cfe8c8";
    const rosa = (n, cx, cy, R, k, fase0, col) => trazo(n, Array.from({length: 97}, (_, i) => { const a = i * 2 * PI / 96, r = R * (1 + 0.16 * S(k * a + fase0)); return [cx + r * C(a), cy + r * S(a)]; }), 1.1, col);
    const cien = (n, x, y, h, col) => [rect(`${n}_1`, x, y - h, x + h * 0.16, y, col),
        ...[0, 1].map((k) => ({nombre: `${n}_0${k}`, en: [x + h * (0.48 + k * 0.5), y - h / 2], elipse: [h * 0.2, h / 2], color: col, partes: [{nombre: `${n}_0${k}_h`, en: [0, 0], elipse: [h * 0.09, h * 0.32], color: CL}]}))];
    return [
        rect("bd_papel", -180, -170, 180, 0, "#a8d4a4"), rect("bd_marco", -172, -162, 172, -8, "#8cc488"), rect("bd_interior", -164, -154, 164, -16, "#bfe0b8"),
        // guardas: bandas de lineas onduladas arriba y abajo
        ...[0, 1, 2, 3].map((k) => trazo(`bd_onda_sup${k}`, Array.from({length: 41}, (_, i) => [-164 + i * 8.2, -150 + k * 3.2 + 2 * S(i * 0.9 + k)]), 0.8, V)),
        ...[0, 1, 2, 3].map((k) => trazo(`bd_onda_inf${k}`, Array.from({length: 41}, (_, i) => [-164 + i * 8.2, -30 + k * 3.2 + 2 * S(i * 0.9 + k + 1.5)]), 0.8, V)),
        // la roseta de guilloche (izquierda)
        {nombre: "bd_roseta_fondo", en: [-105, -85], circulo: {r: 46, lados: 40}, color: "#d6ecd0"},
        ...[0, 1, 2, 3, 4].map((k) => rosa(`bd_roseta${k}`, -105, -85, 14 + k * 7, 8 + (k % 2) * 4, k * 0.6, k % 2 ? V : V2)),
        // el medallon central con un edificio de columnas
        {nombre: "bd_medallon", en: [20, -85], elipse: [50, 52], color: "#e4f2de"}, {nombre: "bd_medallon_aro", en: [20, -85], elipse: [44, 46], color: "#b8dcb0"},
        {nombre: "bd_medallon_in", en: [20, -85], elipse: [40, 42], color: "#e8f4e2"},
        {nombre: "bd_frontis", color: V2, poligono: [[-6, -102], [20, -116], [46, -102]]}, rect("bd_dintel", -6, -102, 46, -98, V2),
        ...[0, 1, 2, 3].map((k) => rect(`bd_col${k}`, -2 + k * 13, -97, 3 + k * 13, -66, V)), rect("bd_base", -8, -66, 48, -61, V2),
        // marca de agua (derecha) y el hilo de seguridad
        {nombre: "bd_marca_agua", en: [120, -85], elipse: [30, 36], color: "#cde7c6"}, {nombre: "bd_marca_agua2", en: [120, -88], circulo: {r: 12, lados: 16}, color: "#d8eed2"},
        ...Array.from({length: 9}, (_, k) => rect(`bd_hilo${k}`, 76, -158 + k * 17, 81, -150 + k * 17, "#7a9aa0")),
        // el valor en las esquinas y el numero de serie
        ...cien("bd_cien_a", -158, -118, 26, V2), ...cien("bd_cien_b", 104, -22, 22, V2),
        ...Array.from({length: 8}, (_, k) => rect(`bd_serie${k}`, 96 + k * 8, -146, 101 + k * 8, -136, "#b84a3a")),
        ...[0, 1, 2].map((k) => rect(`bd_micro${k}`, -40, -48 + k * 5, 70 - k * 20, -46.5 + k * 5, V)),
    ];
}
// la mano: manga de saco y punio de camisa, nudillos detras del billete y el pulgar por delante
const manoDetallada = () => [
    {nombre: "md_manga", color: "#3a4a6a", poligono: [[-330, 60], [-330, -40], [-250, -70], [-220, 40]]},
    {nombre: "md_punio", color: "#f2ece0", poligono: [[-262, -72], [-236, -84], [-206, 16], [-230, 34]]},
    {nombre: "md_mano_dorso", color: "#e2b892", poligono: pts2([[-236, -80], [-206, -112], [-178, -124], [-160, -118], [-150, -60], [-160, -30], [-200, 0], [-214, 10]])},
    // los dedos (detras del billete; se ven solo los nudillos que asoman a la izquierda del borde)
    ...[0, 1, 2, 3].map((k) => ({nombre: `md_nudillo${k}`, en: [-184, -112 + k * 26], elipse: [12, 11], color: "#d8ac86"})),
];
const pulgar = () => [{nombre: "md_pulgar", color: "#ebc39e", poligono: pts2([[-196, -40], [-176, -66], [-150, -78], [-128, -80], [-118, -72], [-124, -62], [-146, -56], [-170, -36]])},
    {nombre: "md_una", color: "#f6dccb", poligono: [[-132, -79], [-119, -73], [-124, -65], [-134, -70]]}];
// el fondo del primer plano: luces calidas de la pizzeria desenfocadas (bokeh) sobre un fondo oscuro
const fondoPrimerPlano = () => [
    {nombre: "pp_fondo", rect: [X0, -1500, X1, 1100], degradado: lineal([0, -1500], [0, 1100], [[0, "#5a3a2a"], [0.5, "#3a2418"], [1, "#2a1a12"]])},
    ...Array.from({length: 22}, (_, k) => { const x = X0 + 40 + ((k * 211) % 860), y = -1300 + ((k * 337) % 1900), r = 30 + (k * 23) % 70, c = ["255,190,110", "255,150,90", "255,220,150"][k % 3];
        return {nombre: `pp_luz${k}`, en: [x, y], circulo: {r, lados: 24}, degradado: {tipo: "radial", centro: [0, 0], radio: r, colores: [[0, `rgba(${c},0.45)`], [0.7, `rgba(${c},0.25)`], [1, `rgba(${c},0)`]]}}; }),
];
OBJ.push(unico("Billete detallado", billeteDetallado()), unico("Mano con billete detallado", [...manoDetallada(), {nombre: "md_billete", partes: billeteDetallado()}, ...pulgar()]));
FONDOS.push(unico("Fondo primer plano", fondoPrimerPlano()));

// el globo de deuda: una nube de pensamiento (la cola, dos bolitas, termina en (0, 0), sobre la cabeza de quien debe);
// el objeto que se debe se pone encima, en la escena, centrado en (24, -78) x escala
OBJ.push(unico("Globo de deuda", [{nombre: "gd_bolita1", en: [0, -6], circulo: {r: 5, lados: 10}, color: "#ffffff"}, {nombre: "gd_bolita2", en: [8, -22], circulo: {r: 8, lados: 12}, color: "#ffffff"},
    ...[[24, -78, 34], [-4, -72, 24], [52, -72, 24], [8, -100, 24], [40, -102, 24], [24, -56, 26]].map(([x, y, r], k) => ({nombre: `gd_nube${k}`, en: [x, y], circulo: {r, lados: 18}, color: "#ffffff"}))]));
// ------------------------------------------------------------------ la boveda DETALLADA y los billetes detallados con bandera
function bovedaDetallada() {
    const lingote = (n, x, y, e = 1) => ({nombre: n, partes: [{nombre: `${n}_c`, color: "#e8b830", poligono: pts2([[x - 26 * e, y], [x - 19 * e, y - 16 * e], [x + 19 * e, y - 16 * e], [x + 26 * e, y]])},
        {nombre: `${n}_b`, color: "#fbe08a", poligono: pts2([[x - 17 * e, y - 14 * e], [x + 6 * e, y - 14 * e], [x + 3 * e, y - 11 * e], [x - 15 * e, y - 11 * e]])}]});
    const pila = (n, x, y, filas, e = 1) => Array.from({length: filas}, (_, f) => Array.from({length: filas - f}, (_, i) => lingote(`${n}_${f}_${i}`, x + (i - (filas - f - 1) / 2) * 50 * e, y - f * 16 * e, e))).flat();
    const cx = -160, cy = -420, R = 190;
    return [
        {nombre: "bv_pared", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#3a3e48"], [1, "#4a4f5a"]])},
        ...Array.from({length: 12}, (_, f) => Array.from({length: 5}, (_, c) => rect(`bv_bloque${f}_${c}`, X0 + c * 190 + (f % 2) * 95 + 4, -1400 + f * 110 + 4, X0 + c * 190 + (f % 2) * 95 + 186, -1400 + f * 110 + 106, (f + c) % 3 ? "#444955" : "#4c515e"))).flat(),
        // la puerta redonda: marco, anillos, pernos, bisagras y el volante de 6 rayos
        {nombre: "bv_marco", en: [cx, cy], circulo: {r: R + 26, lados: 48}, color: "#2a2e36"},
        {nombre: "bv_puerta", en: [cx, cy], circulo: {r: R, lados: 48}, color: "#9aa2ae"},
        {nombre: "bv_anillo1", en: [cx, cy], circulo: {r: R - 22, lados: 44}, color: "#8890a0"},
        {nombre: "bv_anillo2", en: [cx, cy], circulo: {r: R - 60, lados: 40}, color: "#a8b0bc"},
        ...Array.from({length: 16}, (_, k) => ({nombre: `bv_perno${k}`, en: [cx + (R - 11) * C(k * PI / 8), cy + (R - 11) * S(k * PI / 8)], circulo: {r: 6, lados: 10}, color: "#c8ced8"})),
        ...[0, 1].map((k) => rect(`bv_bisagra${k}`, cx + R - 6, cy - 110 + k * 180, cx + R + 34, cy - 70 + k * 180, "#6a707c")),
        ...Array.from({length: 6}, (_, k) => trazo(`bv_rayo${k}`, [[cx, cy], [cx + 78 * C(k * PI / 3), cy + 78 * S(k * PI / 3)]], 9, "#5a606c")),
        ...Array.from({length: 6}, (_, k) => ({nombre: `bv_manija${k}`, en: [cx + 82 * C(k * PI / 3), cy + 82 * S(k * PI / 3)], circulo: {r: 10, lados: 10}, color: "#5a606c"})),
        {nombre: "bv_centro", en: [cx, cy], circulo: {r: 24, lados: 18}, color: "#c8a84a"}, {nombre: "bv_centro2", en: [cx, cy], circulo: {r: 12, lados: 14}, color: "#8a7030"},
        // estantes a la derecha con pilas de lingotes
        ...[0, 1].map((k) => rect(`bv_estante${k}`, 130, -560 + k * 200, 450, -546 + k * 200, "#6a707c")),
        ...pila("bv_oro_a", 210, -560, 3, 0.8), ...pila("bv_oro_b", 370, -560, 2, 0.8), ...pila("bv_oro_c", 290, -360, 3, 0.8),
        // la lampara y su haz de luz
        trazo("bv_cable", [[260, -1500], [260, -900]], 3, "#2a2e36"), {nombre: "bv_pantalla", color: "#c8a84a", poligono: [[230, -900], [290, -900], [310, -860], [210, -860]]},
        {nombre: "bv_haz", color: "rgba(255,230,160,0.10)", poligono: [[210, -860], [310, -860], [460, 0], [60, 0]]},
        // el piso de baldosas
        {nombre: "bv_piso", rect: [X0, 0, X1, 1100], degradado: lineal([0, 0], [0, 600], [[0, "#3a3e48"], [1, "#2a2e36"]])},
        ...Array.from({length: 10}, (_, k) => rect(`bv_baldosa${k}`, X0 + k * 92, 0, X0 + k * 92 + 46, 40, "#454a56")),
    ];
}
const pilaLingotes = () => {
    const ln = (n, x, y) => ({nombre: n, partes: [{nombre: `${n}_c`, color: "#e8b830", poligono: [[x - 26, y], [x - 19, y - 16], [x + 19, y - 16], [x + 26, y]]}, {nombre: `${n}_b`, color: "#fbe08a", poligono: [[x - 17, y - 14], [x + 6, y - 14], [x + 3, y - 11], [x - 15, y - 11]]}]});
    return [rect("pl_mesa", -90, -10, 90, 0, "#5a3e2a"), rect("pl_pata1", -80, 0, -70, 60, "#4a3220"), rect("pl_pata2", 70, 0, 80, 60, "#4a3220"),
        ...[[-52, -10], [0, -10], [52, -10], [-26, -26], [26, -26], [0, -42]].map(([x, y], k) => ln(`pl_l${k}`, x, y))];
};
const billetePais = (cols) => [...billeteDetallado(), {nombre: "bp_bandera", partes: [rect("bp_marco", -164, -154, -126, -122, "#f4f4ec"), ...cols.map((c, k) => rect(`bp_franja${k}`, -162, -152 + k * 28 / cols.length, -128, -152 + (k + 1) * 28 / cols.length, c))]}];
FONDOS.push(unico("Fondo bóveda detallada", bovedaDetallada()));
OBJ.push(unico("Pila de lingotes", pilaLingotes()),
    ...[["A", ["#d83a32", "#ffffff", "#3a5ab8"]], ["B", ["#2a8a4a", "#f4d040"]], ["C", ["#f4d040", "#3a3a3a", "#d83a32"]]].map(([k, cols]) => unico(`Billete detallado país ${k}`, billetePais(cols))));

// manos alzadas (escena 7: sostienen el billete): antebrazo con manga y la palma abierta hacia arriba; base en y = 0
const manoAlzada = (manga, piel) => [{nombre: "ma_manga", color: manga, poligono: [[-16, 0], [16, 0], [13, -110], [-13, -110]]},
    {nombre: "ma_palma", color: piel, poligono: pts2([[-14, -108], [14, -108], [16, -140], [-16, -140]])},
    ...[0, 1, 2, 3].map((k) => ({nombre: `ma_dedo${k}`, color: piel, poligono: pts2([[-15 + k * 8, -138], [-9 + k * 8, -138], [-9.5 + k * 8, -170 + Math.abs(k - 1.5) * 6], [-14.5 + k * 8, -170 + Math.abs(k - 1.5) * 6]])})),
    {nombre: "ma_pulgar", color: piel, poligono: [[14, -116], [26, -132], [30, -128], [18, -108]]}];
OBJ.push(...[["1", "#3a6ab8", "#e8c2a0"], ["2", "#d8603a", "#a8724e"], ["3", "#5aa08a", "#c98d62"], ["4", "#7a5aa0", "#f0d0b4"]].map(([k, m, p]) => unico(`Mano alzada ${k}`, manoAlzada(m, p))));
ASSETS.push(...personasAssets, ...OBJ, ...FONDOS);

for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// (los hilos: hilo() en comun/estilos.mjs)

// ================================================================== ESCENAS DE PRUEBA (una por estilo, ~9,5 s, tres planos)
// A (0-3,6 s): la promesa: una vecina le da el saco de trigo a la otra; entre sus manos aparece el hilo rojo, que brilla.
// B (3,6-6,6 s): el siclo: la plata cae en la balanza ("1 siclo"); la oveja (2 siclos) y la jarra (1/2 siclo).
// C (6,6-9,6 s): el billete flota sostenido por una red de hilos rojos, con el banco central en el medio.
const L = (k) => 360 + k * LUGAR, TB = 3600, TC = 6600, TF = 9600, EP = 1.35;
function red(E, cx, cy, t0) {
    // puntitos (personas/casas) en anillos alrededor del billete y del banco; hilos entre vecinos y hacia el centro
    const nodos = Array.from({length: 46}, (_, i) => { const a = i * 2.39996, r = 150 + 34 * Math.sqrt(i); return [Math.round(cx + r * C(a)), Math.round(cy + r * S(a) * 1.25)]; });
    const lineas = [];
    // cada punto se une con su vecino mas cercano (y uno de cada cinco, con el centro): una red, no un enredo
    nodos.forEach((p, i) => { const q = nodos.map((o, j) => [j, Math.hypot(o[0] - p[0], o[1] - p[1])]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]);
        lineas.push(trazo(`red_l${i}`, [p, nodos[q[0][0]]], 1.6, "rgba(216,58,50,0.75)"), trazo(`red_m${i}`, [p, nodos[q[1][0]]], 1.2, "rgba(216,58,50,0.5)"));
        if (i % 5 === 0) lineas.push(trazo(`red_c${i}`, [p, [cx, cy - 40]], 1.4, "rgba(216,58,50,0.6)")); });
    return {nombre: "red", en: [0, 0], plano: 1, partes: E.partes([...lineas, ...nodos.map(([x, y], i) => ({nombre: `red_n${i}`, en: [x, y], circulo: {r: i % 4 ? 5 : 8, lados: 10}, color: i % 4 ? "#f2e6d0" : "#e8b060"}))]),
        claves: {opacidad: [[0, 0, "mantener"], [t0, 0, "suave"], [t0 + 900, 1]]}};
}
function prueba(clave) {
    const E = ESTILOS[clave], conSombra = clave === "papel", s = E.sufijo;
    const fig = (asset, nombre, x, acciones, extra = {}) => [
        ...(conSombra ? [{instancia: `${asset} ${s} (sombra)`, nombre: `${nombre}_sombra`, en: [x + 6, SUELO + 4], escala: EP, acciones, plano: -1, ...(extra.espejo ? {espejo: true} : {})}] : []),
        {instancia: `${asset} ${s}`, nombre, en: [x, SUELO], escala: EP, acciones, ...extra}];
    // las manos de las dos vecinas con el brazo extendido ("Dar"): la 1 mira a la derecha, la 2 (espejo) a la izquierda
    const xa = 210, xb = 510, mano = (x, sg) => [x + sg * MANO[0] * EP, SUELO + MANO[1] * EP];
    const ma = mano(xa, 1), mb = mano(xb, -1);
    return {
        tipo: "escena", nombre: `Prueba de estilo: ${{papel: "Papel recortado", cartoon: "Cartoon con contorno", pizarra: "Pizarra", plano: "Infografía plana"}[clave]}`,
        duracion: TF, precision: "decimal", zona_segura: ZONA,
        camara: camaraPlanos([
            {t: 0, de: [360, 820, 1.25], a: [360, 820, 1.32]},
            {t: TB, de: [L(1), 820, 1.25], a: [L(1), 820, 1.3]},
            {t: TC, de: [L(2), 640, 1.4], a: [L(2), 640, 1.05]}], TF),
        objetos: [
            // A: la aldea; el saco pasa de una a otra y aparece el hilo
            {instancia: `Fondo aldea ${s}`, nombre: "fondo_aldea", en: [360, SUELO], plano: -10},
            ...fig("Vecina 1", "vecina1", xa, [[0, "Quieto"], [600, "Dar", false]]),
            ...fig("Vecina 2", "vecina2", xb, [[0, "Quieto"], [900, "Dar", false]], {espejo: true}),
            {instancia: `Saco ${s}`, nombre: "saco", en: [300, SUELO], escala: 1.6, plano: 2, claves: {x: [[0, 300, "mantener"], [700, 300, "suave"], [1500, 420]]}},
            hilo("hilo1", E, ma, mb, 1600, {brillo: 2600}),
            // B: el templo; la plata cae en la balanza; la oveja y la jarra
            {instancia: `Fondo templo ${s}`, nombre: "fondo_templo", en: [L(1), SUELO], plano: -10},
            {instancia: `Balanza ${s}`, nombre: "balanza", en: [L(1), SUELO - 110], escala: 1.3, acciones: [[0, "Quieta"], [TB + 900, "Pesar", false]]},
            {instancia: `Plata ${s}`, nombre: "plata", en: [L(1) + 83, SUELO - 210], escala: 1.3, plano: 2,
                claves: {y: [[0, SUELO - 420, "mantener"], [TB + 400, SUELO - 420, "suave"], [TB + 900, SUELO - 211]], opacidad: [[0, 0, "mantener"], [TB + 400, 1]]}},
            {instancia: `Oveja ${s}`, nombre: "oveja", en: [L(1) - 185, SUELO - 110], escala: 1.5, espejo: true},
            {instancia: `Jarra ${s}`, nombre: "jarra", en: [L(1) + 160, SUELO - 110], escala: 1.5},
            // C: la red de hilos, el banco central y el billete que flota
            {instancia: `Fondo oscuro ${s}`, nombre: "fondo_oscuro", en: [L(2), SUELO], plano: -10},
            red(E, L(2), 640, TC + 200),
            {instancia: `Banco central ${s}`, nombre: "banco", en: [L(2), 700], escala: 0.9, plano: 2},
            {instancia: `Billete ${s}`, nombre: "billete", en: [L(2), 560], escala: 1.8, plano: 3, claves: {y: [[0, 560, "suave"], [TC + 1500, 545, "suave"], [TF, 560]]}},
            ...[-1, 1].map((sg, k) => hilo(`hilo_bil${k}`, E, [L(2) + sg * 150, 540], [L(2) + sg * 60, 470], TC + 600 + k * 150, {comba: -10})),
        ],
        dialogos: [
            narrador("Hoy te doy trigo; algún día me devuelves el favor.", 200, TB - 150),
            {texto: "\"Te debo una\"", desde: 2000, hasta: TB - 100, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 40, color: clave === "pizarra" ? "#f4f1e6" : "#5a3020", fuente: "serif", velocidad: 0, entrada: 300},
            narrador("A una porción fija de plata la llamaron siclo.", TB + 150, TC - 150),
            ...[["1 siclo", L(1) + 30, SUELO - 330], ["2 siclos", L(1) - 240, SUELO - 220], ["½ siclo", L(1) + 100, SUELO - 220]].map(([t, x, y], k) => ({texto: t, desde: TB + 1300 + k * 350, hasta: TC - 80,
                estilo: "texto", en: [x, y], tamano: 30, color: clave === "pizarra" ? "#f4f1e6" : "#3a2410", fuente: "serif", velocidad: 0, entrada: 200})),
            {texto: "*valores de ejemplo", desde: TB + 2000, hasta: TC - 80, estilo: "texto", en: [L(1) - 240, SUELO - 40], tamano: 18, color: clave === "pizarra" ? "#c8d4c8" : "#5a4a3a", fuente: "serif", velocidad: 0},
            narrador("Detrás del billete no hay oro… solo confianza.", TC + 150, TF - 100),
        ],
    };
}
PROBAR.forEach((c) => guardar(`estilo_${c}.json`, prueba(c)));
// ================================================================== GALERIA DEL ESTILO ELEGIDO (para revisar la fase 2)
const GAL = [["Fondo pizzería (plano)", [["Pizzero", -150, "Quieto", true], ["Cliente pizzería", -260, "Pagar"]], [["Pizza", 60, -160, 1.6], ["Mano con billete", 150, -500, 1.4]]],
    ["Fondo feria antigua (plano)", [["Feriante 1", -220, "Dar"], ["Feriante 2", 160, "Dar", true]], [["Papas", -280, 40, 1.6], ["Ovillo", -180, 40, 1.6], ["Gallina", 200, 40, 1.8], ["Vasija", 300, 40, 1.6]]],
    ["Fondo aldea (plano)", [["Vecino 1", -230, "Cargar"], ["Vecino 2", 100, "Dar", true], ["Vecina 1", 250, "Quieto"]], [["Viga", -150, -260, 1.2], ["Canasta", 0, 0, 1.6]]],
    ["Fondo templo (plano)", [["Escriba", -230, "Explicar"], ["Sacerdote", 220, "Dar", true]], [["Tablilla", -60, -110, 1.6, "Marcar"], ["Piedras con plata", 90, -110, 1.4], ["Manzana y plata", 170, -110, 1.5, "Pudrirse"], ["Plata partida", 40, -110, 2, "Partir"], ["Cebada", -150, -110, 1.4]]],
    ["Fondo zigurat (plano)", [["Comerciante", -200, "Explicar"], ["Cliente 1", 40, "Impaciente"], ["Cliente 2", 140, "Impaciente"]], []],
    ["Fondo taller de Lidia (plano)", [["Herrero", -140, "Golpear"]], [["Yunque", -20, 0, 1.6], ["Moneda de electro", 120, -160, 2.4, "Girar"], ["Moneda de electro", 230, -160, 2.4, "Fundirse"]]],
    ["Fondo casa de depósito china (plano)", [["Comerciante chino", -200, "Cargar"]], [["Saco de monedas", -100, 0, 1.6], ["Recibo con sellos", 100, -150, 1.6]]],
    ["Fondo bóveda (plano)", [["Banquero", -200, "Dar"]], [["Lingote", 100, -360, 1.6], ["Lingote", 160, -360, 1.6], ["Billete país A", 0, -40, 1], ["Billete país B", 200, -40, 1], ["Gran dólar", 100, -200, 1.6]]],
    ["Fondo panadería (plano)", [["Panadera", -150, "Dar"], ["Niño", 40, "Quieto", true], ["Taxista", 150, "Quieto", true], ["Enfermera", 260, "Quieto", true]], [["Pan", -60, -260, 1.4]]],
    ["Fondo ciudad (plano)", [], [["Tarjeta", -200, -300, 2], ["Lector de tarjetas", -60, -100, 2], ["Moneda de bloques", 150, -300, 2], ["Pantallita", 260, -60, 2], ["Televisor antiguo", -150, 100, 1.6]]],
    ["Fondo oscuro (plano)", [], [["Imprenta", -100, 0, 1.2], ["Mano que apunta", -100, -200, 1.4], ["Etiqueta de precio", 200, -300, 1.6], ["Calendario", 200, -80, 1.6], ["Botón suscribirse", 60, 260, 1.6], ["Banco central", 150, 420, 1]]],
];
const TG = 2400, G = (k) => 360 + k * LUGAR;
guardar("galeria_plano.json", {
    tipo: "escena", nombre: "0. Galería (plano)", duracion: TG * GAL.length, precision: "decimal",
    camara: {tamano: [720, 1280], centro: [360, 640], claves: {x: [[0, 360, "mantener"], ...GAL.slice(1).flatMap((_, i) => [[TG * (i + 1) - 1, G(i), "mantener"], [TG * (i + 1), G(i + 1), "mantener"]])], y: [[0, 800]], zoom: [[0, 1.1]]}},
    objetos: GAL.flatMap(([f, gente, cosas], i) => [{instancia: f, nombre: `fondo_${i}`, en: [G(i), SUELO], plano: -10},
        ...gente.flatMap(([n, dx, ev, esp], j) => [{instancia: `${n} (plano)`, nombre: `p${i}_${j}`, en: [G(i) + dx, SUELO], escala: EP, evento: ev, ...(esp ? {espejo: true} : {})}]),
        ...cosas.map(([n, dx, dy, e, ev], j) => ({instancia: `${n} (plano)`, nombre: `o${i}_${j}`, en: [G(i) + dx, SUELO + dy], escala: e, plano: 2, ...(ev ? {evento: ev} : {})}))]),
    dialogos: GAL.map(([n], i) => ({texto: n, desde: TG * i + 100, hasta: TG * (i + 1) - 100, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 22, color: "#3a2a1e", fuente: "serif", velocidad: 0})),
});
console.log(`escrito en ${DIR}: ${ASSETS.length} assets, ${PROBAR.length} pruebas de estilo y la galeria`);
