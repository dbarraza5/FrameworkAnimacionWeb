// "Mike, el pollo sin cabeza" (TikTok vertical): documento/planeacion_mike.md y guion_mike.md.
// Fase 2: PRUEBA DE TRES ESTILOS (comun/estilos.mjs): papel recortado, cartoon calido y cartoon antiguo (anos 40).
// Mike, las gallinas, Olsen, el corral, el esquema del tronco encefalico y la cocina se construyen UNA vez y se visten.
//   node herramientas/ejemplos/mike/generar.mjs   -> asset_NN.json + estilo_*.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {S, C, PI, lim, max0, lineal, fase, T0, pts2, trazo, rect, conAcciones, sombra, persona, NEUTRO, ACCIONES_BASE, aro, SUELO, LUGAR, VERT, ZONA, camaraPlanos, narrador, piernas, letras} from "../comun/papel.mjs";
import {estilos, pelicula, recolorear, mez} from "../comun/estilos.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));

const COL = {
    mike: "#f4efe4", mikeOsc: "#d8d0bf", mikeLejos: "#c9c0ad", venda: "#ffffff", vendaLinea: "#d6cfc2",
    gallina: "#b8683c", gallinaOsc: "#8f4b2a", gallinaLejos: "#7e4226",
    pata: "#e8b84a", pataOsc: "#c9962e", cresta: "#d8402e", pico: "#efc24a", ojo: "#231a12",
    cielo1: "#a9d3e8", cielo2: "#f4e7c8", colina: "#b9c98a", suelo1: "#dcbf8e", suelo2: "#b8935e", madera: "#9a6a44", maderaClara: "#b98a5c",
    granero: "#b4432e", graneroOsc: "#8a3020", paja: "#e6c870",
};

// ================================================================== POLLO (de costado, mira a la derecha; pies en y = 0)
// conCabeza: false -> Mike: el cuello termina en una venda. Las partes que se animan van con pivote (sin "en").
function pollo({conCabeza, pluma, plumaOsc, plumaLejos}) {
    const pata = (id, x, lejos) => ({nombre: `pata_${id}`, pivote: [x, -24], partes: [
        {nombre: `muslo_${id}`, color: lejos ? plumaLejos : plumaOsc, poligono: pts2([[x - 6, -30], [x + 5, -30], [x + 3, -17], [x - 3, -17]])},
        {nombre: `tarso_${id}`, color: lejos ? COL.pataOsc : COL.pata, poligono: pts2([[x - 1.6, -18], [x + 1.6, -18], [x + 1.4, -2], [x - 1.4, -2]])},
        {nombre: `dedos_${id}`, color: lejos ? COL.pataOsc : COL.pata, poligono: pts2([[x - 7, 0], [x - 2, -3], [x + 2, -3], [x + 9, -0.5], [x + 9, 0.8], [x - 7, 0.8]])}]});
    const cabeza = conCabeza ? [{nombre: "cabeza", partes: [
        {nombre: "cresta", color: COL.cresta, poligono: [[13, -80], [15, -88], [18, -83], [21, -90], [24, -83], [27, -86], [27, -78]]},
        {nombre: "craneo", en: [21, -75], circulo: {r: 8.5, lados: 16}, color: pluma},
        {nombre: "pico", color: COL.pico, poligono: [[28, -78], [36, -74.5], [28, -71.5]]},
        {nombre: "barbilla", en: [27, -67], elipse: [2.6, 4.2], color: COL.cresta},
        {nombre: "ojo", en: [23.5, -77], circulo: {r: 1.7, lados: 8}, color: COL.ojo, partes: [{nombre: "ojo_brillo", en: [0.5, -0.6], circulo: {r: 0.5, lados: 5}, color: "#ffffff"}]}]}]
        // Mike: el cuello vendado (la venda con dos vueltas marcadas y el tope redondeado)
        : [{nombre: "venda", partes: [
            {nombre: "venda_tela", color: COL.venda, poligono: [[12.5, -63], [24, -62], [25.5, -71], [14, -74]]},
            {nombre: "venda_tope", en: [19.8, -73], elipse: [6, 3.4], color: COL.venda},
            trazo("venda_vuelta1", [[13, -66], [24.6, -65]], 0.8, COL.vendaLinea), trazo("venda_vuelta2", [[13.6, -70], [25.2, -68.6]], 0.8, COL.vendaLinea)]}];
    const partes = [
        pata("t", -5, true),
        {nombre: "cuerpo", pivote: [0, -26], partes: [
            {nombre: "cola", pivote: [-18, -42], color: plumaOsc, poligono: [[-14, -46], [-30, -68], [-27, -58], [-40, -62], [-31, -50], [-40, -46], [-28, -40], [-20, -32]]},
            {nombre: "cuerpo_forma", en: [0, -39], elipse: [25, 17], color: pluma},
            {nombre: "pecho", en: [14, -42], elipse: [10, 12], color: pluma},
            // el cuello (y la cabeza o la venda) sube hacia adelante; pivote en la base
            {nombre: "cuello", pivote: [14, -48], partes: [{nombre: "cuello_forma", color: pluma, poligono: [[7, -50], [21, -52], [25, -64], [13, -67]]}, ...cabeza]},
            {nombre: "ala", pivote: [-2, -46], color: plumaOsc, poligono: [[-10, -49], [9, -47], [13, -40], [5, -30], [-12, -31], [-18, -40]],
                partes: [trazo("ala_pluma1", [[-12, -38], [4, -35]], 0.7, plumaLejos), trazo("ala_pluma2", [[-10, -34], [3, -32]], 0.7, plumaLejos)]}]},
        pata("d", 5, false),
    ];
    const N = {cuerpo: {y: 0, rotacion: 0}, cuello: {rotacion: 0}, ala: {rotacion: 0}, cola: {rotacion: 0}, pata_d: {rotacion: 0}, pata_t: {rotacion: 0}};
    const ACC = [
        {nombre: "Quieto", dur: 2000, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {y: -0.6 * S(p)}, cuello: {rotacion: 3 * S(2 * p)}, cola: {rotacion: 2 * S(p)}}; }},
        // caminar de pollo: patas alternadas y el cuello que "bombea" adelante y atras (sin cabeza, igual)
        {nombre: "Caminar", dur: 700, pose: (tl, d) => { const p = fase(tl, d);
            return {pata_d: {rotacion: 24 * S(p)}, pata_t: {rotacion: -24 * S(p)}, cuerpo: {y: -1.6 * Math.abs(S(p))}, cuello: {rotacion: 10 * S(2 * p)}, cola: {rotacion: 3 * S(2 * p)}, ala: {rotacion: -2 * S(2 * p)}}; }},
        {nombre: "Picotear", dur: 1200, pose: (tl, d) => { const p = fase(tl, d), u = max0(S(p)) ** 2;
            return {cuello: {rotacion: 62 * u}, cuerpo: {rotacion: 10 * u, y: -0.5}, cola: {rotacion: -6 * u}}; }},
        // espanto (una vez): salta hacia atras, el cuello atras y las alas arriba
        {nombre: "Espanto", dur: 900, pose: (tl) => { const t = lim(tl / 900), b = S(PI * lim(t / 0.5)), a = lim(t / 0.15);
            return {cuerpo: {y: -12 * b, rotacion: -10 * a}, cuello: {rotacion: -26 * a}, ala: {rotacion: -45 * a + 15 * S(tl / 40)}, cola: {rotacion: -18 * a}}; }},
        {nombre: "Sacudirse", dur: 600, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {rotacion: 6 * S(3 * p)}, ala: {rotacion: -22 * Math.abs(S(3 * p))}, cuello: {rotacion: -6 * S(3 * p)}}; }},
        // recibir el gotero: el cuello estirado hacia arriba, quieto; apenas traga
        // atragantarse: espasmos del cuello y las alas
        {nombre: "Atragantarse", dur: 700, pose: (tl, d) => { const p = fase(tl, d); return {cuello: {rotacion: -12 + 16 * S(3 * p)}, cuerpo: {y: -2.5 * Math.abs(S(3 * p)), rotacion: 4 * S(p)}, ala: {rotacion: -24 * Math.abs(S(2 * p))}, cola: {rotacion: 8 * S(3 * p)}}; }},
        {nombre: "Comer", dur: 1400, pose: (tl, d) => { const p = fase(tl, d); return {cuello: {rotacion: -22 + 2 * S(2 * p)}, cuerpo: {y: -0.4 * S(p)}, ala: {rotacion: -2}}; }},
    ];
    return {partes, N, ACC};
}

// ================================================================== OLSEN (persona del modulo comun: overol, sombrero) con un gotero
const ROPA_OLSEN = {piel: "#ecc6a2", pielOsc: "#d3a986", pelo: "#6a5040", peloTipo: "corto", torso: "#e2d7bf", manga: "#e2d7bf", mangaLejos: "#cbbfa5",
    pantalon: "#4f6f8f", pantalonLejos: "#3f5c78", zapatos: "#4a3426", sombrero: "#8e7452", sombreroCinta: "#4a3426", tirantes: "#4f6f8f",
    // en la mano de adelante: el gotero (tubo de vidrio y perilla de goma) y el hacha; cada accion muestra el suyo
    prop: (id) => id !== "del" ? [] : [
        {nombre: "gotero", detras: true, partes: [
            // se sostiene como un lapiz: el tubo sale de la mano hacia el lado -x del antebrazo (con el brazo horizontal, apunta abajo)
            {nombre: "gotero_tubo", color: "rgba(206,232,240,0.92)", poligono: [[-2, -106.8], [-2, -103.2], [-22, -104.2], [-22, -105.8]]},
            {nombre: "gotero_leche", color: "#fbf6ea", poligono: [[-9, -105.9], [-9, -104.1], [-20, -104.5], [-20, -105.5]]},
            {nombre: "gotero_perilla", en: [6, -105], elipse: [5, 3.6], color: "#b5402e"}]},
        // la hoja va del lado -x del brazo: es el lado que va adelante al bajar el hacha (y mira a Mike con el brazo arriba)
        {nombre: "hacha", detras: true, partes: [
            {nombre: "hacha_mango", color: "#9a6a44", poligono: [[-1.9, -126], [1.9, -126], [1.9, -56], [-1.9, -56]]},
            {nombre: "hacha_hoja", color: "#8f9aa4", poligono: [[-1.5, -76], [-15, -82], [-19, -67], [-15, -52], [-1.5, -58]]},
            {nombre: "hacha_filo", color: "#d8dee2", poligono: [[-15, -82], [-19, -67], [-15, -52], [-17, -67]]}]}]};
const N_OLSEN = {...NEUTRO, gotero: {opacidad: 0}, hacha: {opacidad: 0}};
const ACC_OLSEN = [...ACCIONES_BASE,
    // alimentar con el gotero: el brazo adelante, el gotero apunta abajo, al cuello de Mike; aprieta la perilla
    // el brazo adelante a la altura del hombro y el antebrazo hacia abajo: el gotero apunta vertical al cuello de Mike
    {nombre: "Gotero", dur: 1400, pose: (tl, d) => { const p = fase(tl, d); return {brazo_del: {rotacion: -126 + 2 * S(p)}, antebrazo_del: {rotacion: 36}, cuerpo: {rotacion: 2}, cabeza: {rotacion: 16}, gotero: {opacidad: 1}}; }},
    // levantar el hacha (una vez) y el hachazo (una vez: baja en 0,2 s y se queda abajo)
    {nombre: "Levantar hacha", dur: 1000, pose: (tl) => { const a = lim(tl / 700), e = a * a * (3 - 2 * a);
        return {brazo_del: {rotacion: -168 * e}, antebrazo_del: {rotacion: -18 * e}, brazo_tras: {rotacion: -150 * e}, antebrazo_tras: {rotacion: -20 * e}, cabeza: {rotacion: -8 * e}, hacha: {opacidad: 1}}; }},
    {nombre: "Hachazo", dur: 800, pose: (tl) => { const u = lim(tl / 200), e = u * u;
        return {brazo_del: {rotacion: -168 + 120 * e}, antebrazo_del: {rotacion: -18 + 6 * e}, brazo_tras: {rotacion: -150 + 104 * e}, antebrazo_tras: {rotacion: -20 + 6 * e},
            cuerpo: {rotacion: 5 * e, y: 7 * e}, muslo_del: {rotacion: -16 * e}, espinilla_del: {rotacion: 20 * e}, muslo_tras: {rotacion: 12 * e}, espinilla_tras: {rotacion: 16 * e},
            cabeza: {rotacion: 10 * e}, hacha: {opacidad: 1}}; }},
    // buscar con desesperacion (la jeringa): mira a un lado y otro, las manos revuelven
    {nombre: "Buscar", dur: 900, pose: (tl, d) => { const p = fase(tl, d); return {cabeza: {rotacion: 14 * S(2 * p)}, brazo_del: {rotacion: -45 + 30 * S(3 * p)}, antebrazo_del: {rotacion: -30}, brazo_tras: {rotacion: -35 - 25 * S(3 * p)}, cuerpo: {rotacion: 12 + 6 * S(p)}}; }}];

// ================================================================== FONDOS (suelo en y = 0; ancho de -460 a 460)
const X0 = -460, X1 = 460;
function corral() {
    return [
        {nombre: "co_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, COL.cielo1], [1, COL.cielo2]])},
        {nombre: "co_sol", en: [250, -760], circulo: {r: 54, lados: 26}, color: "#fff0b8"},
        {nombre: "co_colina", color: COL.colina, poligono: pts2([[X0, -300], [-200, -380], [80, -320], [300, -390], [X1, -330], [X1, 0], [X0, 0]])},
        // el granero rojo a la izquierda, con su puerta en X
        {nombre: "co_granero", partes: [rect("co_granero_pared", -470, -420, -200, -140, COL.granero), {nombre: "co_granero_techo", color: COL.graneroOsc, poligono: [[-485, -420], [-335, -520], [-185, -420]]},
            rect("co_granero_puerta", -380, -300, -290, -140, "#f1e2c4"), trazo("co_granero_x1", [[-380, -300], [-290, -140]], 5, COL.granero), trazo("co_granero_x2", [[-290, -300], [-380, -140]], 5, COL.granero),
            rect("co_granero_ventana", -360, -390, -310, -350, "#f1e2c4")]},
        // el gallinero chico a la derecha
        {nombre: "co_gallinero", partes: [rect("co_gallinero_pared", 240, -300, 430, -150, "#c9a46e"), {nombre: "co_gallinero_techo", color: "#7a5a3a", poligono: [[226, -300], [335, -350], [444, -300]]},
            rect("co_gallinero_puerta", 310, -220, 350, -150, "#5a3e26"), trazo("co_gallinero_rampa", [[300, -150], [270, -120]], 6, COL.madera)]},
        {nombre: "co_suelo", rect: [X0, -150, X1, 1100], degradado: lineal([0, -150], [0, 500], [[0, COL.suelo1], [1, COL.suelo2]])},
        // la cerca del corral (postes y dos travesanos)
        ...Array.from({length: 10}, (_, k) => rect(`co_poste${k}`, X0 + 20 + k * 100, -230, X0 + 32 + k * 100, -130, COL.madera)),
        rect("co_trav1", X0, -212, X1, -202, COL.maderaClara), rect("co_trav2", X0, -170, X1, -160, COL.maderaClara),
        // paja suelta, el comedero y piedritas
        ...Array.from({length: 14}, (_, k) => trazo(`co_paja${k}`, [[X0 + 40 + ((k * 151) % 880), -60 + ((k * 89) % 300)], [X0 + 58 + ((k * 151) % 880), -66 + ((k * 89) % 300)]], 2.4, COL.paja)),
        {nombre: "co_comedero", partes: [{nombre: "co_comedero_caja", color: COL.madera, poligono: [[170, -40], [330, -40], [320, -8], [180, -8]]}, rect("co_comedero_grano", 182, -44, 318, -38, COL.paja)]},
        ...Array.from({length: 10}, (_, k) => ({nombre: `co_piedra${k}`, en: [X0 + 60 + ((k * 211) % 860), 30 + ((k * 137) % 420)], elipse: [5 + (k % 3), 3 + (k % 2)], color: "#a98a5c"})),
    ];
}
function cocina() {
    return [
        {nombre: "ci_pared", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#f2e4c4"], [1, "#e6d2a8"]])},
        ...Array.from({length: 10}, (_, k) => rect(`ci_raya${k}`, X0 + 30 + k * 92, -1500, X0 + 44 + k * 92, -40, "rgba(190,150,100,0.18)")),
        // la ventana con cortinas a cuadros
        rect("ci_ventana_marco", 80, -560, 330, -330, "#fff8e8"), rect("ci_ventana", 94, -546, 316, -344, "#bfe2f0"), trazo("ci_ventana_cruz", [[205, -546], [205, -344]], 6, "#fff8e8"),
        {nombre: "ci_cortina1", color: "#d0584a", poligono: [[70, -580], [150, -580], [120, -440], [140, -320], [70, -320]]},
        {nombre: "ci_cortina2", color: "#d0584a", poligono: [[340, -580], [260, -580], [290, -440], [270, -320], [340, -320]]},
        // la estufa de hierro a la izquierda, con la tetera
        {nombre: "ci_estufa", partes: [rect("ci_estufa_cuerpo", -440, -330, -250, -40, "#3c3a38"), rect("ci_estufa_puerta", -410, -240, -330, -150, "#57524c"),
            rect("ci_estufa_tubo", -380, -900, -350, -330, "#3c3a38"), {nombre: "ci_tetera", en: [-300, -352], elipse: [30, 22], color: "#8aa0a8"}]},
        rect("ci_zocalo", X0, -40, X1, 0, "#c8a46e"),
        {nombre: "ci_piso", rect: [X0, 0, X1, 1100], degradado: lineal([0, 0], [0, 600], [[0, "#b98a5a"], [1, "#9a6e44"]])},
        // la mesa (al frente): Mike se para encima, a 150 de altura
        {nombre: "ci_mesa", partes: [rect("ci_mesa_tapa", -170, -150, 190, -134, "#a8744a"), rect("ci_mesa_pata1", -160, -134, -144, 0, "#8a5a36"), rect("ci_mesa_pata2", 164, -134, 180, 0, "#8a5a36"),
            rect("ci_mantel", -150, -152, 170, -146, "#efe4cc")]},
    ];
}
// esquema de libro de ciencias: la cabeza del pollo de perfil, el corte (linea punteada), la parte de arriba que se va
// y la de abajo que queda (el tronco encefalico resaltado y la oreja). Accion "Corte" (una vez) y "Quieto".
function esquema() {
    const cx = 0, cy = -640, r = 170, yc = -600, s0 = Math.asin((yc - cy) / r);
    const arco = (a0, a1, n = 28) => Array.from({length: n + 1}, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * C(a), cy + r * S(a)]; });
    const TINTA = "#3a2c22";
    const arriba = {nombre: "es_arriba", pivote: [0, yc], partes: [
        {nombre: "es_cresta", color: "#e07a6a", poligono: [[-70, -790], [-50, -860], [-20, -800], [10, -880], [40, -805], [80, -850], [90, -790]]},
        {nombre: "es_craneo_arriba", color: "#f6eedc", poligono: pts2(arco(PI - s0, 2 * PI + s0))},
        {nombre: "es_cerebro", en: [-15, -665], elipse: [92, 52], color: "#efc3bd"},
        trazo("es_cerebro_surco1", [[-80, -670], [-40, -690], [0, -668], [40, -690]], 2, "#d89a92"), trazo("es_cerebro_surco2", [[-70, -645], [-20, -655], [30, -640], [60, -652]], 2, "#d89a92"),
        {nombre: "es_ojo", en: [95, -675], circulo: {r: 14, lados: 14}, color: TINTA},
        {nombre: "es_pico", color: "#f0c860", poligono: [[160, -690], [250, -650], [160, -615]]},
        ...pts2(arco(PI - s0, 2 * PI + s0)).slice(0, -1).map((p, i, l) => trazo(`es_borde_arriba${i}`, [p, pts2(arco(PI - s0, 2 * PI + s0))[i + 1]], 3, TINTA))]};
    const abajo = {nombre: "es_abajo", partes: [
        {nombre: "es_cuello", color: "#f6eedc", poligono: [[-95, -520], [-110, -260], [110, -260], [95, -520]]},
        {nombre: "es_craneo_abajo", color: "#f6eedc", poligono: pts2([...arco(s0, PI - s0)])},
        trazo("es_borde_abajo", pts2(arco(s0, PI - s0)), 3, TINTA), trazo("es_borde_cuello1", [[-96, -499], [-110, -260]], 3, TINTA), trazo("es_borde_cuello2", [[96, -499], [110, -260]], 3, TINTA),
        // el tronco encefalico (lo que controla lo automatico): resaltado, con un brillo que late
        {nombre: "es_tronco_brillo", en: [-30, -560], elipse: [40, 62], color: "rgba(224,122,95,0.35)"},
        {nombre: "es_tronco", color: "#e07a5f", poligono: [[-48, -598], [-14, -598], [-8, -520], [-20, -500], [-40, -505]]},
        // la oreja (atras, abajo del corte)
        // la oreja: un circulo blanco pequeno con contorno fino
        {nombre: "es_oreja", en: [-118, -562], circulo: {r: 11, lados: 16}, color: "#ffffff"}, aro("es_oreja_borde", -118, -562, 11, 11, 2, TINTA, 20),
        // flechas de las etiquetas (el texto va en la escena)
        trazo("es_flecha_tronco", [[-20, -540], [90, -440]], 3, TINTA), trazo("es_flecha_oreja", [[-130, -560], [-250, -470]], 3, TINTA)]};
    // la linea del corte, punteada: 13 trazos que aparecen uno tras otro
    const linea = Array.from({length: 13}, (_, i) => rect(`es_corte${i}`, -260 + i * 42, yc - 3, -236 + i * 42, yc + 3, "#c0392b"));
    const partes = [{nombre: "es_papel", rect: [X0, -1500, X1, 400], color: "#f3ead6"},
        ...Array.from({length: 12}, (_, k) => rect(`es_renglon${k}`, X0, -1100 + k * 80, X1, -1098 + k * 80, "rgba(120,150,190,0.25)")),
        abajo, arriba, ...linea];
    const N = {es_arriba: {x: 0, y: 0, rotacion: 0, opacidad: 1}, es_tronco_brillo: {opacidad: 0}, es_flecha_tronco: {opacidad: 0}, es_flecha_oreja: {opacidad: 0},
        ...Object.fromEntries(linea.map((l) => [l.nombre, {opacidad: 0}]))};
    const ACC = [
        {nombre: "Quieto", dur: 1000, pose: () => ({})},
        // corte: la linea se dibuja (0-0,7 s), la parte de arriba se separa y se desvanece (0,9-1,8 s), late el tronco y aparecen las flechas
        {nombre: "Corte", dur: 2600, pose: (tl) => { const u = lim((tl - 900) / 900), e = u * u * (3 - 2 * u);
            return {...Object.fromEntries(linea.map((l, i) => [l.nombre, {opacidad: tl > i * 55 ? 1 : 0}])),
                es_arriba: {x: 70 * e, y: -170 * e, rotacion: 12 * e, opacidad: 1 - 0.8 * e},
                es_tronco_brillo: {opacidad: tl > 1800 ? 0.6 + 0.4 * S(fase(tl - 1800, 800)) : 0}, es_flecha_tronco: {opacidad: lim((tl - 1900) / 250)}, es_flecha_oreja: {opacidad: lim((tl - 2100) / 250)}}; }},
    ];
    return {partes, N, ACC};
}

// ================================================================== LOS ESTILOS (cielo, suelo, pared, piso y papel del esquema: sin contorno ni mancha)
const ESTILOS = estilos({fondo: /^(co_cielo|co_suelo|ci_pared|ci_piso|es_papel|es_renglon\d+)$/});
const PROBAR = ["papel", "cartoon", "antiguo"];
const SOMBRA = "rgba(60,40,20,0.22)";
const ASSETS = [];
for (const clave of PROBAR) {
    const E = ESTILOS[clave];
    const mike = pollo({conCabeza: false, pluma: COL.mike, plumaOsc: COL.mikeOsc, plumaLejos: COL.mikeLejos});
    const gallina = pollo({conCabeza: true, pluma: COL.gallina, plumaOsc: COL.gallinaOsc, plumaLejos: COL.gallinaLejos});
    const es = esquema();
    const a = [
        conAcciones(`Mike ${E.sufijo}`, E.partes(mike.partes), mike.ACC, mike.N),
        conAcciones(`Gallina ${E.sufijo}`, E.partes(gallina.partes), gallina.ACC, gallina.N),
        conAcciones(`Olsen ${E.sufijo}`, E.partes(persona(ROPA_OLSEN)), ACC_OLSEN, N_OLSEN),
        {tipo: "asset", nombre: `Fondo corral ${E.sufijo}`, partes: [{nombre: `corral_${clave}`, partes: E.partes(corral())}]},
        {tipo: "asset", nombre: `Fondo cocina ${E.sufijo}`, partes: [{nombre: `cocina_${clave}`, partes: E.partes(cocina())}]},
        conAcciones(`Esquema del corte ${E.sufijo}`, E.partes(es.partes), es.ACC, es.N),
    ];
    ASSETS.push(...a);
    // papel: sombra de papel corrida para los personajes
    if (clave === "papel") ASSETS.push(sombra(a[0], SOMBRA), sombra(a[1], SOMBRA), sombra(a[2], SOMBRA));
}
// ================================================================== ESTILO ELEGIDO: PAPEL RECORTADO (resto de la fase 2)
const PAPEL = ESTILOS.papel.partes;
const conSuSombra = (a) => [a, sombra(a, SOMBRA)];
// agrega partes dentro de la parte "nombre" (p. ej. la cresta del disfraz en la cabeza de una persona)
const agregarEn = (partes, nombre, extra) => partes.map((p) => p.nombre === nombre ? {...p, partes: [...(p.partes || []), ...extra]}
    : p.partes ? {...p, partes: agregarEn(p.partes, nombre, extra)} : p);
// Mike CON cabeza (antes del hachazo)
const mikeCabeza = pollo({conCabeza: true, pluma: COL.mike, plumaOsc: COL.mikeOsc, plumaLejos: COL.mikeLejos});
// la estatua de Mike en Fruita: el mismo Mike, de bronce, quieto, sobre un pedestal
const bronce = (partes) => recolorearPartes(partes, "#9a7a4a", "#7a5c34");
function recolorearPartes(partes, claro, oscuro) {
    return partes.map((p) => ({...p, ...(p.color && p.color !== T0 ? {color: /Osc|Lejos/.test(p.nombre) || /ala|cola|muslo|tarso_t|dedos_t/.test(p.nombre) ? oscuro : claro} : {}),
        ...(p.partes ? {partes: recolorearPartes(p.partes, claro, oscuro)} : {})}));
}
const estatua = {tipo: "asset", nombre: "Estatua de Mike (papel)", partes: [{nombre: "estatua", partes: PAPEL([
    rect("estatua_pedestal", -34, 0, 34, 40, "#b8ad9c"), rect("estatua_placa", -20, 12, 20, 28, "#8a6a3a"),
    ...bronce(pollo({conCabeza: false, pluma: "#9a7a4a", plumaOsc: "#7a5c34", plumaLejos: "#6a4e2c"}).partes)])}]};

// el publico de la feria (anos 40) y los disfrazados de pollo de la fiesta de Fruita
const ACC_PUBLICO = [...ACCIONES_BASE,
    // pagar: estira la mano con la moneda
    {nombre: "Pagar", dur: 1200, pose: (tl, d) => { const p = fase(tl, d); return {brazo_del: {rotacion: -72 + 3 * S(p)}, antebrazo_del: {rotacion: -6}, cabeza: {rotacion: 4}, cuerpo: {y: -0.5 * S(p)}}; }},
    // el baile del pollo: aletea con los brazos y rebota
    {nombre: "Bailar pollo", dur: 800, pose: (tl, d) => { const p = fase(tl, d);
        return {brazo_del: {rotacion: -40 + 30 * S(2 * p)}, antebrazo_del: {rotacion: -90}, brazo_tras: {rotacion: -40 + 30 * S(2 * p)}, antebrazo_tras: {rotacion: -90}, cuerpo: {y: -3 * Math.abs(S(p))}, cabeza: {rotacion: 8 * S(2 * p)}, ...piernas(p, 12, 16)}; }}];
const moneda = (id) => id !== "del" ? [] : [{nombre: "moneda_mano", en: [6, -104], circulo: {r: 3.4, lados: 12}, color: "#d9b44a"}];
const PUBLICO = [
    ["Hombre de feria (papel)", {piel: "#e8c2a0", pielOsc: "#d0a682", pelo: "#3a2a1e", peloTipo: "corto", torso: "#7a7468", manga: "#7a7468", mangaLejos: "#666054",
        pantalon: "#5a554c", pantalonLejos: "#4a463e", zapatos: "#2a221a", sombrero: "#4a4038", sombreroCinta: "#2a221a", cuello: "#f0ead8", prop: moneda}],
    ["Mujer de feria (papel)", {piel: "#f0d0b4", pielOsc: "#d8b496", pelo: "#8a3a22", peloTipo: "melena", torso: "#3f7a8a", manga: "#3f7a8a", mangaLejos: "#336472",
        falda: "#3f7a8a", medias: "#e8c8a8", mediasLejos: "#d4b090", zapatos: "#5a2a22", labios: "#b03a3a", cuello: "#f6eedc", prop: moneda}],
    ["Niño de feria (papel)", {piel: "#ecc4a0", pielOsc: "#d2a884", pelo: "#c08a48", peloTipo: "corto", torso: "#c9a43a", manga: "#c9a43a", mangaLejos: "#b08e2e",
        pantalon: "#5a6e8a", pantalonLejos: "#4a5c74", zapatos: "#3a2a1e", gorra: "#a03a2e", placa: "#a03a2e", tirantes: "#5a6e8a", prop: moneda}],
];
const CRESTA = [{nombre: "disfraz_cresta", color: COL.cresta, poligono: [[-6, -240], [-2, -254], [3, -244], [8, -258], [12, -244], [17, -252], [19, -238]]},
    {nombre: "disfraz_pico", color: COL.pico, poligono: [[22, -218], [34, -212], [22, -206]]}];
const DISFRAZ = {piel: "#ecc6a2", pielOsc: "#d3a986", pelo: "#3a2a1e", peloTipo: "corto", torso: "#f8f4ea", manga: "#f8f4ea", mangaLejos: "#e2dccd",
    pantalon: "#efc24a", pantalonLejos: "#d9a830", zapatos: "#e8a830", gorroLana: "#f8f4ea", gorroLanaBorde: "#f8f4ea"};
const personas = [
    ...PUBLICO.map(([n, r]) => conAcciones(n, PAPEL(persona(r)), ACC_PUBLICO, NEUTRO)),
    conAcciones("Disfrazado de pollo (papel)", PAPEL(agregarEn(persona(DISFRAZ), "cabeza", CRESTA)), ACC_PUBLICO, NEUTRO),
];

// objetos sueltos
const OBJETOS = [
    {tipo: "asset", nombre: "Moneda (papel)", partes: [{nombre: "moneda", partes: PAPEL([{nombre: "moneda_cara", en: [0, -8], circulo: {r: 8, lados: 16}, color: "#d9b44a"},
        {nombre: "moneda_aro", en: [0, -8], circulo: {r: 5.5, lados: 14}, color: "#e8c860"}])}]},
    // la jeringa (para destaparle la garganta): cilindro de vidrio, embolo y punta corta
    {tipo: "asset", nombre: "Jeringa (papel)", partes: [{nombre: "jeringa", partes: PAPEL([rect("jeringa_cilindro", -22, -10, 14, 0, "#d6eaf0"), rect("jeringa_liquido", -10, -8, 12, -2, "#fbf6ea"),
        rect("jeringa_embolo", -34, -7, -22, -3, "#9aa4ac"), rect("jeringa_tope", -37, -11, -33, 1, "#9aa4ac"), {nombre: "jeringa_punta", color: "#9aa4ac", poligono: [[14, -7], [26, -5], [14, -3]]}])}]},
    {tipo: "asset", nombre: "Hacha en el suelo (papel)", partes: [{nombre: "hacha_suelo", partes: PAPEL([rect("hs_mango", -60, -6, 30, 0, "#9a6a44"),
        {nombre: "hs_hoja", color: "#8f9aa4", poligono: [[18, -6], [26, -24], [40, -26], [36, -6]]}])}]},
    // la revista (diseno propio, sin el logo real): una tapa con un marco de foto; la foto (Mike) va encima en la escena
    {tipo: "asset", nombre: "Revista (papel)", partes: [{nombre: "revista", partes: PAPEL([rect("rv_tapa", -120, -330, 120, 0, "#f4ecd8"), rect("rv_banda", -120, -330, 120, -280, "#2f3e5a"),
        rect("rv_foto", -100, -265, 100, -60, "#c9d3d8"), rect("rv_linea1", -100, -45, 60, -37, "#2f3e5a"), rect("rv_linea2", -100, -28, 20, -22, "#8a8f96")])}]},
];

// fondos en papel
const recolor = (partes, f) => recolorear(partes, f);
const anochecer = (v) => { const c = mez(v, [24, 30, 62, v[3]], 0.55); return [c[0], c[1], c[2], v[3]]; };
function feria({vacia}) {
    const franjas = Array.from({length: 9}, (_, k) => ({nombre: `fe_franja${k}`, color: k % 2 ? "#f4e6c8" : "#c8402e",
        poligono: pts2([[-220 + k * 50, -470], [-170 + k * 50, -470], [-170 + k * 50 + (k - 4) * 4, 0], [-220 + k * 50 + (k - 4) * 4, 0]])}));
    return [
        {nombre: "fe_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], vacia ? [[0, "#0e1430"], [1, "#2a2a4a"]] : [[0, "#5a4a8a"], [0.6, "#e88a5a"], [1, "#f8c88a"]])},
        ...(vacia ? Array.from({length: 18}, (_, k) => ({nombre: `fe_estrella${k}`, en: [X0 + 30 + ((k * 173) % 880), -1400 + ((k * 211) % 800)], circulo: {r: 2, lados: 6}, color: "#f6f0d0"})) : []),
        {nombre: "fe_suelo", rect: [X0, -40, X1, 1100], degradado: lineal([0, -40], [0, 500], [[0, "#c8a874"], [1, "#a8865a"]])},
        // la carpa a rayas con su techo de cono y el banderin
        ...franjas,
        {nombre: "fe_techo", color: "#c8402e", poligono: [[-240, -470], [30, -700], [270, -470]]},
        {nombre: "fe_techo_borde", color: "#f4e6c8", poligono: pts2(Array.from({length: 11}, (_, k) => [-240 + k * 51, -470 + (k % 2 ? 22 : 0)]).concat([[270, -470], [-240, -470]]))},
        trazo("fe_mastil", [[30, -700], [30, -780]], 4, "#5a3e26"), {nombre: "fe_banderin", color: "#e8c850", poligono: [[32, -780], [80, -766], [32, -752]]},
        // la entrada (cortinas abiertas, adentro oscuro) y el cartel (el texto va en la escena)
        {nombre: "fe_entrada", color: "#2a1a14", poligono: [[-50, -300], [90, -300], [100, 0], [-60, 0]]},
        {nombre: "fe_cortina1", color: "#a83424", poligono: [[-60, -310], [10, -310], [-30, -150], [-66, 0], [-80, 0]]},
        {nombre: "fe_cortina2", color: "#a83424", poligono: [[100, -310], [30, -310], [70, -150], [106, 0], [120, 0]]},
        rect("fe_cartel", -190, -440, 230, -340, "#f6eedc"), rect("fe_cartel_borde", -190, -440, 230, -432, "#2a1a14"), rect("fe_cartel_borde2", -190, -348, 230, -340, "#2a1a14"),
        // la guirnalda de foquitos (apagados si la feria esta vacia)
        ...Array.from({length: 16}, (_, k) => ({nombre: `fe_foco${k}`, en: [X0 + 20 + k * 58, -560 - 40 * S(k / 15 * PI)], circulo: {r: 7, lados: 10}, color: vacia ? "#6a6450" : "#ffe08a"})),
        trazo("fe_cable", Array.from({length: 16}, (_, k) => [X0 + 20 + k * 58, -560 - 40 * S(k / 15 * PI)]), 2, "#3a2a1e"),
        // la boleteria a la derecha (el "25¢" va en la escena) y unas cajas
        {nombre: "fe_boleteria", partes: [rect("fe_bol_caja", 300, -220, 440, 0, "#d8a84a"), {nombre: "fe_bol_techo", color: "#c8402e", poligono: [[290, -220], [370, -270], [450, -220]]},
            rect("fe_bol_ventana", 320, -180, 420, -110, "#2a1a14")]},
        rect("fe_caja1", -420, -70, -330, 0, "#9a6a44"), rect("fe_caja2", -400, -130, -340, -70, "#b07a52"),
        ...(vacia ? [{nombre: "fe_mesa", partes: [rect("fe_mesa_tapa", -270, -110, -110, -98, "#7a5434"), rect("fe_mesa_pata1", -260, -98, -250, 0, "#5a3e26"), rect("fe_mesa_pata2", -130, -98, -120, 0, "#5a3e26")]}] : []),
    ];
}
function motel() {
    const neon = (n, texto, x, y, alto, color, brillo) => [
        {...letras(`${n}_brillo`, texto, x, y, alto, brillo, alto * 0.42)},
        letras(n, texto, x, y, alto, color, alto * 0.14)];
    return [
        {nombre: "mo_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#0a0e24"], [1, "#2a2440"]])},
        ...Array.from({length: 24}, (_, k) => ({nombre: `mo_estrella${k}`, en: [X0 + 20 + ((k * 151) % 900), -1450 + ((k * 197) % 900)], circulo: {r: 1.6 + (k % 2), lados: 6}, color: "#f0ead0"})),
        {nombre: "mo_luna", en: [-300, -1100], circulo: {r: 40, lados: 24}, color: "#f0e6c0"},
        {nombre: "mo_cerros", color: "#2a2030", poligono: pts2([[X0, -260], [-300, -340], [-120, -280], [120, -380], [300, -300], [X1, -340], [X1, 0], [X0, 0]])},
        {nombre: "mo_suelo", rect: [X0, -60, X1, 1100], degradado: lineal([0, -60], [0, 500], [[0, "#4a3a40"], [1, "#2e2428"]])},
        // cactus saguaro en silueta
        ...[[-400, 1], [380, 0.8]].map(([x, e], k) => ({nombre: `mo_cactus${k}`, color: "#1e2a24", poligono: pts2([[x - 10 * e, 0], [x - 10 * e, -200 * e], [x, -214 * e], [x + 10 * e, -200 * e], [x + 10 * e, -120 * e], [x + 34 * e, -130 * e],
            [x + 34 * e, -170 * e], [x + 44 * e, -170 * e], [x + 44 * e, -110 * e], [x + 10 * e, -100 * e], [x + 10 * e, 0]])})),
        // el motel: una tira baja de habitaciones, una ventana encendida
        rect("mo_edificio", -300, -230, 330, -40, "#c8a07a"), rect("mo_techo", -320, -250, 350, -226, "#6a4a3a"),
        ...Array.from({length: 6}, (_, k) => [rect(`mo_puerta${k}`, -270 + k * 100, -170, -232 + k * 100, -40, "#5a3e30"),
            rect(`mo_ventana${k}`, -220 + k * 100, -170, -190 + k * 100, -120, k === 3 ? "#ffd98a" : "#3a3048")]).flat(),
        // el letrero en un poste: MOTEL en rojo y PHOENIX en verde agua, con su brillo
        rect("mo_poste", -162, -500, -148, -40, "#3a3038"), rect("mo_tablero", -300, -700, -10, -500, "#1e1a24"),
        ...neon("mo_neon_motel", "MOTEL", -282, -610, 56, "#ff5a5a", "rgba(255,90,90,0.25)"),
        ...neon("mo_neon_phoenix", "PHOENIX", -282, -525, 34, "#7af0e0", "rgba(122,240,224,0.22)"),
    ];
}
function habitacion() {
    return [
        {nombre: "ha_pared", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#2a3448"], [1, "#3a4258"]])},
        // la ventana con el neon rojo de afuera
        rect("ha_ventana_marco", 120, -620, 380, -360, "#4a4458"), rect("ha_ventana", 132, -608, 368, -372, "#5a2a3a"),
        {nombre: "ha_resplandor", rect: [80, -660, 420, -320], color: "rgba(255,90,90,0.12)"},
        rect("ha_piso_borde", X0, -20, X1, 0, "#2a2232"),
        {nombre: "ha_piso", rect: [X0, 0, X1, 1100], degradado: lineal([0, 0], [0, 600], [[0, "#4a3a36"], [1, "#32282a"]])},
        // la cama, la mesita con la lampara encendida y la caja de madera donde duerme Mike
        {nombre: "ha_cama", partes: [rect("ha_cama_respaldo", -440, -300, -400, 0, "#5a3e30"), rect("ha_cama_colchon", -440, -170, -120, -90, "#e8e0cc"),
            rect("ha_cama_manta", -380, -176, -120, -84, "#8a3a3a"), {nombre: "ha_almohada", en: [-400, -186], elipse: [34, 14], color: "#f4eedc"}, rect("ha_cama_pata", -130, -90, -118, 0, "#5a3e30")]},
        rect("ha_mesita", -90, -150, 10, 0, "#6a4a36"),
        {nombre: "ha_lampara", partes: [rect("ha_lampara_pie", -46, -230, -36, -150, "#c8a860"), {nombre: "ha_pantalla", color: "#f0d890", poligono: [[-74, -290], [-8, -290], [4, -230], [-86, -230]]}]},
        {nombre: "ha_luz", en: [-40, -250], circulo: {r: 150, lados: 24}, degradado: {tipo: "radial", centro: [0, 0], radio: 150, colores: [[0, "rgba(255,220,140,0.35)"], [1, "rgba(255,220,140,0)"]]}},
        {nombre: "ha_caja", partes: [rect("ha_caja_cuerpo", 60, -90, 220, 0, "#a8784a"), rect("ha_caja_tabla1", 60, -64, 220, -58, "#8a5e36"), rect("ha_caja_tabla2", 60, -32, 220, -26, "#8a5e36")]},
    ];
}
function fiesta() {
    const banderines = (y, k0) => Array.from({length: 12}, (_, k) => ({nombre: `fi_band${k0}_${k}`, color: ["#d8402e", "#efc24a", "#4f8fc0", "#f4f0e4"][(k + k0) % 4],
        poligono: pts2([[X0 + 10 + k * 78, y + 8 * S(k / 11 * PI)], [X0 + 60 + k * 78, y + 8 * S((k + 0.6) / 11 * PI)], [X0 + 35 + k * 78, y + 40 + 8 * S(k / 11 * PI)]])}));
    return [
        {nombre: "fi_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#8ec8ec"], [1, "#e8f4fa"]])},
        {nombre: "fi_cerro", color: "#c89a6a", poligono: pts2([[X0, -420], [-250, -520], [-60, -470], [160, -560], [X1, -450], [X1, 0], [X0, 0]])},
        // la calle del pueblo: fachadas de ladrillo y una tienda
        ...[[-460, -200, "#b85a3a"], [-200, 40, "#c8a070"], [40, 260, "#a8483a"], [260, 460, "#d0b080"]].map(([a, b, c], k) => [rect(`fi_fachada${k}`, a, -480 + (k % 2) * 60, b, -60, c),
            ...[0, 1].map((j) => rect(`fi_ventana${k}_${j}`, a + 30 + j * 100, -400 + (k % 2) * 60, a + 90 + j * 100, -300 + (k % 2) * 60, "#f4ecd8"))]).flat(),
        {nombre: "fi_suelo", rect: [X0, -70, X1, 1100], degradado: lineal([0, -70], [0, 500], [[0, "#cfc4b0"], [1, "#b0a490"]])},
        trazo("fi_cuerda1", Array.from({length: 13}, (_, k) => [X0 + 10 + k * 78, -820 + 8 * S(k / 11 * PI)]), 2, "#5a4a3a"), ...banderines(-820, 0),
        trazo("fi_cuerda2", Array.from({length: 13}, (_, k) => [X0 + 10 + k * 78, -730 + 8 * S(k / 11 * PI)]), 2, "#5a4a3a"), ...banderines(-730, 2),
    ];
}
const FONDOS = [
    ["Fondo granja atardecer (papel)", recolor(corral(), (v) => v).map((p) => p.nombre === "co_cielo"
        ? {...p, degradado: lineal([0, -1500], [0, 0], [[0, "#e88a5a"], [0.6, "#f8c08a"], [1, "#fde2b0"]])}
        : p.nombre === "co_sol" ? {...p, en: [180, -330], circulo: {r: 80, lados: 28}, color: "#ffd27a"} : p)],
    ["Fondo feria (papel)", feria({vacia: false})],
    ["Fondo feria vacía (papel)", feria({vacia: true})],
    ["Fondo motel (papel)", motel()],
    ["Fondo habitación del motel (papel)", habitacion()],
    ["Fondo fiesta de Fruita (papel)", fiesta()],
].map(([n, partes]) => ({tipo: "asset", nombre: n, partes: [{nombre: n.replace(/\W+/g, "_").toLowerCase(), partes: PAPEL(partes)}]}));
ASSETS.push(...conSuSombra(conAcciones("Mike con cabeza (papel)", PAPEL(mikeCabeza.partes), mikeCabeza.ACC, mikeCabeza.N)),
    estatua, ...personas.flatMap(conSuSombra), ...OBJETOS, ...FONDOS);

for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ================================================================== ESCENAS DE PRUEBA (una por estilo, 8 s, tres planos)
// A (0-3,2 s): el corral; Mike camina muy campante y las gallinas se espantan.
// B (3,2-5,6 s): el esquema; el corte deja el tronco encefalico y una oreja.
// C (5,6-8 s): la cocina; Olsen le da leche con el gotero, Mike sobre la mesa.
const L = (k) => 360 + k * LUGAR, TB = 3200, TC = 5600, TF = 8000;
const EM = 2.3, EO = 1.35, EMC = 1.0;    // escalas: Mike y las gallinas en el corral, Olsen, Mike en la cocina
function prueba(clave) {
    const E = ESTILOS[clave], conSombra = clave === "papel";
    const fig = (asset, nombre, x, y, escala, acciones, extra = {}) => [
        ...(conSombra ? [{instancia: `${asset} ${E.sufijo} (sombra)`, nombre: `${nombre}_sombra`, en: [x + 6, y + 4], escala, acciones, plano: (extra.plano || 0) - 1,
            ...(extra.espejo ? {espejo: true} : {}), ...(extra.claves && extra.claves.x ? {claves: {x: extra.claves.x.map(([t, v, i]) => [t, v + 6, i])}} : {})}] : []),
        {instancia: `${asset} ${E.sufijo}`, nombre, en: [x, y], escala, acciones, ...extra}];
    const MESA = SUELO - 150;
    return {
        tipo: "escena", nombre: `Prueba de estilo: ${{papel: "Papel recortado", cartoon: "Cartoon cálido", antiguo: "Cartoon antiguo (años 40)"}[clave]}`,
        duracion: TF, precision: "decimal", zona_segura: ZONA,
        camara: camaraPlanos([
            {t: 0, de: [380, 880, 1.25], a: [400, 880, 1.3]},
            {t: TB, de: [L(1), 470, 1.0], a: [L(1), 470, 1.04]},
            {t: TC, de: [L(2) - 60, 770, 1.55], a: [L(2) - 60, 770, 1.62]}], TF),
        objetos: [
            {instancia: `Fondo corral ${E.sufijo}`, nombre: "fondo_corral", en: [360, SUELO], plano: -10},
            ...fig("Gallina", "gallina1", 560, SUELO + 30, EM, [[0, "Picotear"], [1500, "Espanto", false], [2400, "Quieto"]], {espejo: true}),
            ...fig("Gallina", "gallina2", 650, SUELO - 20, EM * 0.95, [[0, "Quieto"], [1650, "Espanto", false], [2550, "Quieto"]], {espejo: true}),
            ...fig("Mike", "mike", 140, SUELO + 10, EM, [[0, "Caminar"]], {claves: {x: [[0, 140], [TB, 470]]}}),
            {instancia: `Esquema del corte ${E.sufijo}`, nombre: "esquema", en: [L(1), SUELO], acciones: [[0, "Quieto"], [TB + 200, "Corte", false]], plano: -5},
            {instancia: `Fondo cocina ${E.sufijo}`, nombre: "fondo_cocina", en: [L(2), SUELO], plano: -10},
            ...fig("Olsen", "olsen", L(2) - 150, SUELO, EO, [[0, "Gotero"]]),
            ...fig("Mike", "mike_mesa", L(2) - 20, MESA, EMC, [[0, "Comer"]]),
            ...(clave === "antiguo" ? [...pelicula(360), ...pelicula(L(1), 560), ...pelicula(L(2))] : []),
        ],
        dialogos: [
            narrador("En 1945, a un pollo le cortaron la cabeza… y vivió 18 meses más.", 200, TB - 150),
            narrador("El hacha dejó intacta parte del tronco encefálico… y una oreja.", TB + 150, TC - 150),
            narrador("Olsen lo alimentaba con un gotero, directo por el esófago.", TC + 150, TF - 100),
            {texto: "tronco encefálico", desde: TB + 2150, hasta: TC - 60, estilo: "texto", en: [L(1) + 70, SUELO - 420], tamano: 28, color: "#3a2c22", fuente: "serif", velocidad: 0, entrada: 250},
            {texto: "oreja", desde: TB + 2250, hasta: TC - 60, estilo: "texto", en: [L(1) - 260, SUELO - 440], tamano: 28, color: "#3a2c22", fuente: "serif", velocidad: 0, entrada: 250},
        ],
    };
}
PROBAR.forEach((c) => guardar(`estilo_${c}.json`, prueba(c)));
// ================================================================== GALERIA DEL ESTILO ELEGIDO (para revisar la fase 2)
const GAL = ["Fondo granja atardecer (papel)", "Fondo corral (papel)", "Fondo feria (papel)", "Fondo feria vacía (papel)", "Fondo motel (papel)",
    "Fondo habitación del motel (papel)", "Fondo fiesta de Fruita (papel)", "Fondo cocina (papel)"];
const TG = 2600, G = (k) => 360 + k * LUGAR;
const pj = (asset, nombre, x, y, escala, evento, extra = {}) => [
    ...(/(Mike|Olsen|feria|pollo)/.test(asset) && !/Estatua|Revista|Hacha|Jeringa|Moneda/.test(asset) ? [{instancia: `${asset} (sombra)`, nombre: `${nombre}_s`, en: [x + 6, y + 4], escala, evento, plano: -1, ...(extra.espejo ? {espejo: true} : {})}] : []),
    {instancia: asset, nombre, en: [x, y], escala, ...(evento ? {evento} : {}), ...extra}];
guardar("galeria_papel.json", {
    tipo: "escena", nombre: "0. Galería (papel)", duracion: TG * GAL.length, precision: "decimal",
    camara: {...VERT, claves: {x: [[0, 360, "mantener"], ...GAL.slice(1).flatMap((_, i) => [[TG * (i + 1) - 1, G(i), "mantener"], [TG * (i + 1), G(i + 1), "mantener"]])], y: [[0, 820]], zoom: [[0, 1.15]]}},
    objetos: [
        ...GAL.map((n, i) => ({instancia: n, nombre: `fondo_${i}`, en: [G(i), SUELO], plano: -10})),
        // 0. la granja al atardecer: Olsen levanta el hacha, Mike (todavia con cabeza) no sospecha nada
        ...pj("Olsen (papel)", "olsen0", G(0) - 120, SUELO, EO, "Levantar hacha"), ...pj("Mike con cabeza (papel)", "mike0", G(0) + 120, SUELO, EM, "Quieto", {espejo: true}),
        // 1. el corral: Mike sin cabeza camina, una gallina picotea, el hacha en el suelo
        ...pj("Mike (papel)", "mike1", G(1) - 60, SUELO + 10, EM, "Caminar"), ...pj("Gallina (papel)", "gallina1", G(1) + 200, SUELO + 20, EM, "Picotear", {espejo: true}),
        ...pj("Hacha en el suelo (papel)", "hacha1", G(1) - 220, SUELO + 80, 1.6),
        // 2. la feria: el publico paga para ver a Mike
        ...pj("Hombre de feria (papel)", "pub1", G(2) - 230, SUELO + 40, EO, "Pagar"), ...pj("Mujer de feria (papel)", "pub2", G(2) - 130, SUELO + 50, EO, "Quieto"),
        ...pj("Niño de feria (papel)", "pub3", G(2) - 40, SUELO + 60, EO * 0.75, "Pagar"), ...pj("Mike (papel)", "mike2", G(2) + 200, SUELO + 40, EM, "Quieto", {espejo: true}),
        ...pj("Moneda (papel)", "moneda2", G(2) + 120, SUELO + 60, 2),
        // 3. la feria vacia de noche: la jeringa olvidada sobre la mesa
        ...pj("Jeringa (papel)", "jeringa3", G(3) - 190, SUELO - 110, 1.6),
        // 5. la habitacion: Mike se atraganta sobre la caja; Olsen busca
        ...pj("Olsen (papel)", "olsen5", G(5) - 260, SUELO, EO, "Buscar"), ...pj("Mike (papel)", "mike5", G(5) + 140, SUELO - 90, 1.7, "Atragantarse", {espejo: true}),
        // 6. la fiesta de Fruita: la estatua y los disfrazados de pollo
        ...pj("Estatua de Mike (papel)", "estatua6", G(6) + 20, SUELO - 40, 3.2), ...pj("Disfrazado de pollo (papel)", "disfraz6a", G(6) - 220, SUELO + 40, EO, "Bailar pollo"),
        ...pj("Disfrazado de pollo (papel)", "disfraz6b", G(6) + 230, SUELO + 50, EO, "Bailar pollo", {espejo: true}),
        // 7. la cocina: la revista sobre la mesa, con la foto de Mike
        ...pj("Revista (papel)", "revista7", G(7) + 60, SUELO - 150, 0.6), ...pj("Mike (papel)", "mike7", G(7) + 55, SUELO - 192, 1.3, "Quieto"),
        ...pj("Olsen (papel)", "olsen7", G(7) - 200, SUELO, EO, "Gotero"),
    ],
    dialogos: [
        ...GAL.map((n, i) => ({texto: n, desde: TG * i + 100, hasta: TG * (i + 1) - 100, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 24, color: "#3a2a1e", fuente: "serif", velocidad: 0})),
        // el cartel de la carpa (el texto empieza en "en"): MIKE EL MILAGROSO y el precio
        {texto: "MIKE EL MILAGROSO", desde: TG * 2 + 100, hasta: TG * 3 - 100, estilo: "texto", en: [G(2) - 172, SUELO - 400], tamano: 30, color: "#a83424", fuente: "serif", velocidad: 0},
        {texto: "25¢", desde: TG * 2 + 100, hasta: TG * 3 - 100, estilo: "texto", en: [G(2) + 2, SUELO - 362], tamano: 28, color: "#2a1a14", fuente: "serif", velocidad: 0},
    ],
});
console.log(`escrito en ${DIR}: ${ASSETS.length} assets, ${PROBAR.length} pruebas de estilo y la galeria`);
