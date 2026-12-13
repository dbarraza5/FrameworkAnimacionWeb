// Escenas de "La ballena explosiva" (guion_ballena.md), infografia plana, vertical 9:16; suelo en y = 1000.
//   node herramientas/ejemplos/ballena/escenas.mjs   (despues de generar.mjs) -> escena_1.json ...
// Tiempos estimados del guion (13 caracteres por segundo); la fase de audio los acomoda con la voz real.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {SUELO, LUGAR, ZONA, camaraPlanos, narrador, titulo, plano, rect, T0, rayasVHS, iconoVHS, temblor, S, C, PI} from "../comun/papel.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const L = (k) => 360 + k * LUGAR, EP = 1.35;
const o = (asset, nombre, x, y, escala, acciones, extra = {}) => ({instancia: `${asset} (plano)`, nombre, en: [x, y], escala, ...(acciones ? {acciones} : {}), ...extra});
const rotulo = (texto, desde, hasta, extra = {}) => titulo(texto, desde, hasta, {color: "#2a2a3a", fuente: "sans", ...extra});
const texto = (t, desde, hasta, en, tamano, color, extra = {}) => ({texto: t, desde, hasta, estilo: "texto", en, tamano, color, fuente: "sans", velocidad: 0, ...extra});
const vis = (t, v0) => [[0, v0, "mantener"]];     // el valor inicial (la clave siguiente lo cambia en t)
// un punto de la pantalla (px de 720 x 1280) en el mundo, para una camara en cx, cy con zoom z
const pantalla = ([cx, cy, z], [px, py]) => [Math.round(cx + (px - 360) / z), Math.round(cy + (py - 640) / z)];

// ------------------------------------------------------------------ la playa del dia de la explosion (escenas 1 y 2)
const BX = L(0) - 30, BY = SUELO - 40;       // la ballena
const T_BUM = 1000, T_VUELO = T_BUM + 80, T_FRZ = T_BUM + 780;     // estalla, salen los trozos, se congela la imagen
// los trozos vuelan en parabola desde el lomo; en la escena 1 se congelan en T_FRZ, en la 2 vuelven a la ballena (rebobinado)
const TROZOS = Array.from({length: 9}, (_, k) => ({k, x0: BX + (k - 4) * 40, y0: SUELO - 200, vx: (k - 4) * 0.12, vy: -1.5 - (k % 3) * 0.3, giro: (k % 2 ? 1 : -1) * 0.28}));
const posTrozo = (p, t) => [Math.round(p.x0 + p.vx * t), Math.round(p.y0 + p.vy * t + 0.0016 * t * t), Math.round(p.giro * t)];
function trozos(nombre, tiempo) {       // tiempo(tl de la escena) -> t de vuelo (null: sin clave)
    return TROZOS.map((p) => {
        const ks = {x: [], y: [], rotacion: []};
        for (const [ts, tv] of tiempo) { const [x, y, r] = posTrozo(p, tv); ks.x.push([ts, x]); ks.y.push([ts, y]); ks.rotacion.push([ts, r]); }
        return o(p.k % 3 ? "Trozo chico" : "Trozo grande", `${nombre}${p.k}`, ks.x[0][1], ks.y[0][1], p.k % 3 ? 1.2 : 0.35, null, {plano: 6, claves: ks});
    });
}
const DUR_VUELO = T_FRZ - T_VUELO;
const muestras = (n) => Array.from({length: n + 1}, (_, i) => i / n);
// la nube de la explosion "congelada": se fija con claves_partes en su tamano de T_FRZ
const NUBE = {escala_x: 1.2, escala_y: 1.3, opacidad: 1};

// ================================================================== 1. EL GANCHO (~8 s)
// A (0-0,9 s): de cerca, el trabajador baja la manija. B: plano abierto, la ballena estalla y los trozos salen volando.
// C (desde T_FRZ): la imagen se congela como un video en pausa (destello, velo y el icono de pausa); "media tonelada de dinamita".
const FIN1 = 8000, CAM1C = [L(0) - 20, 880, 0.75];
const escena1 = {
    tipo: "escena", nombre: "1. El gancho", duracion: FIN1, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0) - 200, 1060, 1.6], a: [L(0) - 200, 1060, 1.7]},
        {t: 900, de: [L(0) - 20, 900, 0.68], a: [L(0) - 20, 900, 0.7]},
        {t: T_FRZ, de: [L(0) - 20, 900, 0.7], a: [L(0) - 20, 860, 0.8]}], FIN1),
    objetos: [
        o("Fondo playa", "fondo_playa", L(0), SUELO, 1, null, {plano: -10}),
        o("Ballena", "ballena", BX, BY, 0.62, [[0, "Oler"], [T_BUM, "Sacudida", false], [T_FRZ, "Quieta"]]),
        o("Detonador", "detonador", L(0) - 140, SUELO + 53, 0.9, [[0, "Arriba"], [500, "Bajar", false]], {plano: 3}),
        o("Trabajador", "trabajador", L(0) - 232, SUELO + 90, EP, [[0, "Detonar", false]], {plano: 4}),
        o("Explosión", "explosion", BX, BY, 1, [[0, "Nada"], [T_BUM, "Estallar", false]], {plano: 5,
            claves_partes: {ex_nube: {...Object.fromEntries(Object.entries(NUBE).map(([c, v]) => [c, [[0, v]]])), peso: vis(T_FRZ, 0).concat([[T_FRZ, 1]])}}}),
        ...trozos("trozo", [[0, 0], ...muestras(14).map((u) => [Math.round(T_VUELO + u * DUR_VUELO), Math.round(u * DUR_VUELO)])]).map((t) => ({...t, claves: {...t.claves, opacidad: vis(T_VUELO, 0).concat([[T_VUELO, 1]])}})),
        // la pausa: destello, velo frio e icono
        {...plano("flash", L(0), "#ffffff", [[0, 0, "mantener"], [T_FRZ, 0.75], [T_FRZ + 300, 0]]), plano: 9},
        {...plano("velo_pausa", L(0), "#3a4a6a", [[0, 0, "mantener"], [T_FRZ, 0.16, "mantener"]]), plano: 8},
        iconoVHS("pausa", ...pantalla(CAM1C, [80, 250]), 64, T_FRZ, FIN1),
    ],
    efectos: [
        // la arena salta con la explosion; vida corta: se apaga antes de la pausa
        {tipo: "particulas", nombre: "Arena de la explosión", en: [BX, SUELO - 80], inicio: T_BUM, fin: T_BUM + 240, tasa: 260, vida: 700, velocidad: 620, angulo: -90, dispersion: 70,
            gravedad: 520, tam_ini: 9, tam_fin: 5, color_ini: "#e7d3a6", color_fin: "#c2a777", sonido: "no_lleva"},
    ],
    dialogos: [
        narrador("En 1970, en Oregón, intentaron deshacerse de una ballena muerta… con media tonelada de dinamita.", 150, FIN1 - 150),
        rotulo("1970 · Florence, Oregón", 1000, 3800),
        texto("PAUSA", T_FRZ, FIN1, [pantalla(CAM1C, [80, 250])[0] + 60, pantalla(CAM1C, [80, 250])[1]], 44, "#f4f4f0"),
        rotulo("½ TONELADA DE DINAMITA", 4600, FIN1 - 100, {color: "#b8302a", tamano: 46}),
    ],
};

// ================================================================== 2. EL PROBLEMA (~16 s)
// A (0-1,5 s): rebobinado de VHS: los trozos vuelven a la ballena y la nube se encoge; "3 días antes".
// B (1,5-8 s): la ballena entera en la playa: la cota de 14 m; DÍA 1, 2, 3 y el olor crece; los curiosos retroceden.
// C (8-16 s): llega la camioneta de Carreteras; brota el cartel "PLAYA = CARRETERA" y se pinta la linea de la carretera en la arena.
const FIN2 = 15000, T_REB = 1500, TC2 = 8000, CAM2A = [L(0) - 20, 880, 0.8];
const T_CAM = 8600, T_PARA = 10200, T_CARTEL = 11800, T_LINEA = 12800, CX = L(0) + 400;
const reb = (u) => Math.round(u * 1200);      // el rebobinado dura 1,2 s
const cota = {nombre: "cota_14m", en: [BX - 34, 520], plano: 6, partes: [rect("cota_linea", -474, -3, 474, 3, "#2a2a3a"), rect("cota_ext1", -477, -22, -471, 22, "#2a2a3a"), rect("cota_ext2", 471, -22, 477, 22, "#2a2a3a")],
    claves: {escala_x: [[0, 0.01, "mantener"], [2000, 0.01, "suave"], [2600, 1]], opacidad: vis(2000, 0).concat([[2000, 1, "mantener"], [5000, 1, "suave"], [5400, 0]])}};
const escena2 = {
    tipo: "escena", nombre: "2. El problema", duracion: FIN2, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: CAM2A, a: [L(0) - 20, 900, 0.68]},
        {t: T_REB, de: [L(0) - 20, 900, 0.68], a: [L(0) - 20, 900, 0.72]},
        {t: TC2, de: [L(0) + 60, 1000, 0.68], a: [L(0) + 60, 1000, 0.7]}], FIN2),
    objetos: [
        o("Fondo playa", "fondo_playa", L(0), SUELO, 1, null, {plano: -10}),
        o("Ballena", "ballena", BX, BY, 0.62, [[0, "Quieta"], [T_REB, "Oler"]]),
        o("Detonador", "detonador", L(0) - 140, SUELO + 53, 0.9, [[0, "Arriba"]], {plano: 3, claves: {opacidad: vis(T_REB, 1).concat([[T_REB, 0, "mantener"]])}}),
        o("Trabajador", "trabajador", L(0) - 232, SUELO + 90, EP, [[0, "Quieto"]], {plano: 4, claves: {opacidad: vis(T_REB, 1).concat([[T_REB, 0, "mantener"]])}}),
        // la nube se encoge hacia la ballena
        o("Explosión", "explosion", BX, BY, 1, [[0, "Nada"]], {plano: 5, claves_partes: {ex_nube: {escala_x: [[0, NUBE.escala_x], [1200, 0.1]], escala_y: [[0, NUBE.escala_y], [1200, 0.1]], opacidad: [[0, 1], [1100, 1], [1200, 0, "mantener"]], peso: [[0, 1]]}}}),
        // los trozos vuelven por el mismo camino, al reves
        ...trozos("trozo", muestras(14).map((u) => [reb(u), Math.round((1 - u) * DUR_VUELO)])).map((t) => ({...t, claves: {...t.claves, opacidad: [[0, 1], [1199, 1, "mantener"], [1200, 0, "mantener"]]}})),
        ...rayasVHS(L(0) - 20, 900, 0, T_REB),
        iconoVHS("rebobinar", ...pantalla(CAM2A, [80, 250]), 60, 0, T_REB),
        // B: la cota, los curiosos (retroceden un poco cada dia)
        cota,
        o("Curioso 1", "cur_a", L(0) - 280, SUELO + 80, EP, [[0, "Taparse la nariz"]], {plano: 3, claves: {opacidad: vis(T_REB, 0).concat([[T_REB, 1, "mantener"]]), x: [[0, L(0) - 280, "mantener"], [5800, L(0) - 280, "suave"], [6200, L(0) - 330, "mantener"], [6600, L(0) - 330, "suave"], [7000, L(0) - 390]]}}),
        o("Curioso 3", "cur_b", L(0) - 160, SUELO + 90, EP, [[0, "Taparse la nariz"]], {plano: 3, claves: {opacidad: vis(T_REB, 0).concat([[T_REB, 1, "mantener"]]), x: [[0, L(0) - 160, "mantener"], [5800, L(0) - 160, "suave"], [6200, L(0) - 200, "mantener"], [6600, L(0) - 200, "suave"], [7000, L(0) - 250]]}}),
        // C: la camioneta, el cartel que brota y la linea de carretera pintada en la arena
        o("Camioneta de Carreteras", "camioneta", L(0) + 900, SUELO + 100, 0.7, [[0, "Andar"], [T_PARA, "Quieta"]], {plano: 4, espejo: true, claves: {x: [[0, L(0) + 900, "mantener"], [T_CAM, L(0) + 900, "suave"], [T_PARA, L(0) + 120]]}}),
        o("Cartel de carretera", "cartel", CX, SUELO + 20, 0.8, null, {plano: 2, claves: {escala_y: [[0, 0.01, "mantener"], [T_CARTEL, 0.01, "suave"], [T_CARTEL + 300, 0.9, "suave"], [T_CARTEL + 450, 0.78, "suave"], [T_CARTEL + 550, 0.8]], opacidad: vis(T_CARTEL, 0).concat([[T_CARTEL, 1, "mantener"]])}}),
        ...Array.from({length: 8}, (_, k) => ({nombre: `linea${k}`, en: [L(0) - 420 + k * 130, SUELO + 150], plano: 1, rect: [-40, -7, 40, 7], color: "#f2d23a", borde: T0,
            claves: {escala_x: [[0, 0.01, "mantener"], [T_LINEA + k * 150, 0.01, "suave"], [T_LINEA + k * 150 + 200, 1]], opacidad: vis(T_LINEA + k * 150, 0).concat([[T_LINEA + k * 150, 1, "mantener"]])}})),
    ],
    efectos: [
        // el olor crece dia a dia
        // (tres focos a lo largo del lomo; cada dia sale mas)
        ...[[5000, 5800, 2], [5800, 6600, 4], [6600, TC2, 7], [TC2, FIN2, 3]].flatMap(([a, b, tasa], k) => [-220, 60, 300].map((dx, j) => ({tipo: "particulas", nombre: `Olor día ${k + 1}.${j + 1}`,
            en: [BX + dx, SUELO - 250 + Math.abs(dx) * 0.15], inicio: a, fin: b, tasa, vida: 2400, velocidad: 50, angulo: -90, dispersion: 35, gravedad: -8,
            tam_ini: 16, tam_fin: 60, color_ini: "#a8cc78", color_fin: "#dfe9c4", opacidad: 0.4, sonido: "no_lleva"}))),
    ],
    dialogos: [
        rotulo("3 DÍAS ANTES", 100, T_REB, {color: "#f4f4f0", entrada: 0}),
        narrador("Un cachalote de 14 metros llegó muerto a la playa de Florence, y cada día olía peor.", T_REB + 150, TC2 - 150),
        texto("14 METROS", 2600, 5200, [BX - 34 - 130, 470], 48, "#2a2a3a"),
        ...["DÍA 1", "DÍA 2", "DÍA 3"].map((d, k) => texto(d, 5000 + k * 800, k === 2 ? TC2 : 5800 + k * 800, [L(0) - 420, 330], 54, "#3a6a2a")),
        narrador("¿Y quién debía sacarlo? La Oficina de Carreteras… porque en Oregón, la playa es legalmente una carretera.", TC2 + 150, FIN2 - 150),
        rotulo("OFICINA DE CARRETERAS", 9600, T_CARTEL),
        texto("PLAYA = CARRETERA", T_CARTEL + 450, FIN2, [CX - 132, SUELO + 20 - 316], 26, "#f4f4f0"),
    ],
};

// ================================================================== 3. EL PLAN (~7,6 s)
// La pizarra se dibuja al ritmo de la frase (un paso cada 0,7 s) y el puntero toca cada paso. Al final, corte a la gaviota con servilleta.
const FIN3 = 6800, T_DIB = 450, PASO = 620, T_GAV = 5000, T_CIERRE = 5200;
const PZ = [[-310, -600], [-170, -590], [-60, -590], [65, -590], [175, -610], [255, -590], [370, -610], [-75, -430]];    // los pasos de la pizarra
const tPaso = (k) => T_DIB + k * PASO;
const escena3 = {
    tipo: "escena", nombre: "3. El plan", duracion: FIN3, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0), 600, 0.66], a: [L(0), 600, 0.7]},
        {t: T_CIERRE, de: [L(0) + 300, 690, 1.5], a: [L(0) + 300, 690, 1.8]}], FIN3),
    objetos: [
        o("Pizarra del plan", "pizarra", L(0), SUELO, 1, [[0, "Vacia"]], {plano: -5,
            claves_partes: Object.fromEntries(PZ.map((_, k) => [`pz_p${k + 1}`, {opacidad: [[0, 0, "mantener"], [tPaso(k), 0], [tPaso(k) + 200, 1]], peso: [[0, 1]]}]))}),
        o("Puntero", "puntero", L(0) + PZ[0][0] + 200, SUELO + PZ[0][1] + 220, 1, null, {plano: 3, claves: {
            x: [[0, L(0) + 300, "mantener"], [T_DIB - 300, L(0) + 300, "suave"], ...PZ.map(([x], k) => [tPaso(k) + 150, L(0) + x, "suave"]), [T_GAV - 200, L(0) - 75, "suave"], [T_CIERRE, L(0) + 700]],
            y: [[0, SUELO - 300, "mantener"], [T_DIB - 300, SUELO - 300, "suave"], ...PZ.map(([, y], k) => [tPaso(k) + 150, SUELO + y + 20, "suave"]), [T_GAV - 200, SUELO - 410, "suave"], [T_CIERRE, SUELO - 200]]}}),
        o("Gaviota", "gaviota", L(0) + 300, SUELO - 296, 1.6, [[0, "Comer con servilleta"]], {plano: 4, claves: {opacidad: vis(T_GAV, 0).concat([[T_GAV + 150, 1]]), y: [[0, SUELO - 340, "mantener"], [T_GAV, SUELO - 340, "suave"], [T_GAV + 200, SUELO - 296]]}}),
    ],
    dialogos: [
        rotulo("EL PLAN", 200, T_CIERRE),
        narrador("El plan: volarla en pedacitos tan chicos que las gaviotas se encargaran del resto.", 150, FIN3 - 150),
        texto("¡BUM!", tPaso(2) + 100, T_CIERRE, [L(0) - 130, SUELO - 720], 40, "#f2d86a", {fuente: "serif", entrada: 150}),
    ],
};


// ------------------------------------------------------------------ comunes de las escenas 4 y 5
// un trozo que cae del cielo en x, de y0 al suelo yS entre t0 y t0 + dur, girando; rebota apenas y queda
const cae = (asset, nombre, x, yS, t0, dur, escala, extra = {}) => o(asset, nombre, x, -300, escala, null, {plano: 6, ...extra, claves: {
    y: [[0, -300, "mantener"], [t0, -300, "entrar"], [t0 + dur, yS], [t0 + dur + 90, yS - 14, "suave"], [t0 + dur + 200, yS]],
    rotacion: [[0, 0, "mantener"], [t0, 0], [t0 + dur, (nombre.length % 2 ? 1 : -1) * 320]]}});
// una calcomania de concesionario (estrella de puntas) en x, y con radio r; aparece con un salto en t
const estrella = (nombre, x, y, r, t, hasta) => ({nombre, en: [x, y], plano: 9, partes: [
    {nombre: `${nombre}_borde`, color: "#b8302a", borde: T0, poligono: Array.from({length: 32}, (_, i) => { const q = (i % 2 ? 0.84 : 1) * r * 1.06, a = i * PI / 16; return [Math.round(q * C(a)), Math.round(q * S(a))]; })},
    {nombre: `${nombre}_fondo`, color: "#f8e04a", borde: T0, poligono: Array.from({length: 32}, (_, i) => { const q = (i % 2 ? 0.84 : 1) * r, a = i * PI / 16; return [Math.round(q * C(a)), Math.round(q * S(a))]; })}],
    claves: {escala_x: [[0, 0.01, "mantener"], [t, 0.01, "suave"], [t + 220, 1.12, "suave"], [t + 380, 1]], escala_y: [[0, 0.01, "mantener"], [t, 0.01, "suave"], [t + 220, 1.12, "suave"], [t + 380, 1]],
        rotacion: [[0, -8, "mantener"], [t + 380, -8, "suave"], [t + 1400, 4, "suave"], [t + 2400, -6, "suave"], [hasta, 2]], opacidad: [[0, 0, "mantener"], [t, 1, "mantener"], [hasta, 0, "mantener"]]}});
// texto centrado en x (ancho estimado: 0,58 del tamano por letra)
const centrado = (t, desde, hasta, x, y, tamano, color, extra = {}) => texto(t, desde, hasta, [Math.round(x - t.length * tamano * 0.29), y], tamano, color, extra);

// ================================================================== 4. LA EXPLOSION (~16,5 s)
// A (0-6,8 s): el publico y la prensa en las dunas, a 400 m. ¡BUM! a lo lejos; silencio; miran arriba... y llueve ballena: se cubren y corren.
// B (6,8-11 s): el estacionamiento: un auto nuevo y brillante; cae un trozo enorme y lo aplasta (temblor). El dueno, espantado.
// C (11-16,5 s): de cerca, el auto aplastado y la calcomania de la promocion: "¡UNA OFERTA DEL TAMAÑO DE UNA BALLENA!".
const FIN4 = 15600, T_BUM4 = 2600, T_LLUVIA = 4600, TB4 = 6800, T_CAE4 = 8400, TC4 = 11000, T_STICKER = 11300;
const XB4 = L(0) + 60, YB4 = SUELO - 250;     // la ballena chiquita en la playa del fondo
const CAM4C = [L(1) - 20, 900, 1.35];
const camara4 = temblor(camaraPlanos([
    {t: 0, de: [L(0), 880, 0.8], a: [L(0), 870, 0.84]},
    {t: TB4, de: [L(1), 880, 0.8], a: [L(1), 880, 0.84]},
    {t: TC4, de: CAM4C, a: [L(1) - 20, 900, 1.42]}], FIN4), T_CAE4, 520, 18);
const corre = (x0, x1, t0) => ({x: [[0, x0, "mantener"], [t0, x0], [t0 + 2200, x1]]});
const escena4 = {
    tipo: "escena", nombre: "4. La explosión", duracion: FIN4, precision: "decimal", zona_segura: ZONA,
    camara: camara4,
    objetos: [
        // A: las dunas
        o("Fondo dunas", "fondo_dunas", L(0), SUELO, 1, null, {plano: -10}),
        o("Ballena", "ballena_lejos", XB4, YB4, 0.12, [[0, "Quieta"]], {plano: -9}),
        o("Explosión", "explosion_lejos", XB4, YB4, 0.45, [[0, "Nada"], [T_BUM4, "Estallar", false]], {plano: -8}),
        o("Curioso 2", "cur_a", L(0) - 260, SUELO + 40, EP, [[0, "Quieto"], [T_BUM4 + 100, "Espanto"], [3500, "Mirar arriba"], [T_LLUVIA + 300, "Correr"]], {plano: 3, espejo: true, claves: corre(L(0) - 260, L(0) - 900, T_LLUVIA + 300)}),
        o("Reportero con cámara", "reportero", L(0) - 80, SUELO + 60, EP, [[0, "Foto"], [T_LLUVIA + 900, "Cubrirse"]], {plano: 3}),
        o("Curioso 4", "cur_b", L(0) + 120, SUELO + 50, EP, [[0, "Quieto"], [T_BUM4 + 150, "Espanto"], [3500, "Mirar arriba"], [T_LLUVIA + 200, "Cubrirse"]], {plano: 3}),
        o("Curioso 1", "cur_c", L(0) + 280, SUELO + 70, EP, [[0, "Quieto"], [T_BUM4 + 50, "Espanto"], [3500, "Mirar arriba"], [T_LLUVIA + 500, "Correr"]], {plano: 3, claves: corre(L(0) + 280, L(0) + 900, T_LLUVIA + 500)}),
        ...Array.from({length: 14}, (_, k) => cae(k % 4 ? "Trozo chico" : "Trozo grande", `lluvia${k}`, L(0) - 420 + ((k * 263) % 840), SUELO + 40 + (k % 3) * 25,
            T_LLUVIA + (k * 170) % 2000, 650, k % 4 ? 1.2 : 0.28)),
        // B y C: el estacionamiento
        o("Fondo estacionamiento", "fondo_estac", L(1), SUELO, 1, null, {plano: -10}),
        ...Array.from({length: 6}, (_, k) => cae("Trozo chico", `lluviaB${k}`, L(1) - 360 + k * 140, SUELO - 10 + (k % 2) * 40, TB4 + 150 + (k * 410) % 1400, 700, 1.0, {plano: 2})),
        o("Auto", "auto", L(1) + 20, SUELO - 20, 0.9, [[0, "Quieto"], [T_CAE4, "Aplastarse", false]], {plano: 1}),
        // los brillos del auto nuevo (antes del golpe)
        ...[[-120, -170], [150, -110], [260, -90]].map(([dx, dy], k) => ({nombre: `brillo${k}`, en: [L(1) + 20 + dx * 0.9, SUELO - 20 + dy * 0.9], plano: 2,
            poligono: [[0, -16], [4, -4], [16, 0], [4, 4], [0, 16], [-4, 4], [-16, 0], [-4, -4]], color: "#ffffff", borde: T0,
            claves: {opacidad: [[0, 0, "mantener"], ...Array.from({length: 4}, (_, i) => [[TB4 + 200 + k * 230 + i * 400, 1], [TB4 + 400 + k * 230 + i * 400, 0]]).flat()].filter(([t]) => t < T_CAE4).concat([[T_CAE4, 0, "mantener"]]), rotacion: [[TB4, 0], [T_CAE4, 180]]}})),
        o("Trozo grande", "trozo_cae", L(1) + 40, -300, 0.9, null, {plano: 3, claves: {y: [[0, -300, "mantener"], [T_CAE4 - 500, -300, "entrar"], [T_CAE4, SUELO - 170], [T_CAE4 + 120, SUELO - 150, "suave"], [T_CAE4 + 300, SUELO - 156]], rotacion: [[T_CAE4 - 500, -40], [T_CAE4, 10]]}}),
        o("Público 1", "pub1", L(1) - 400, SUELO + 40, EP, [[0, "Mirar arriba"], [TB4 + 500, "Cubrirse"]], {plano: 4}),
        o("Público 2", "pub2", L(1) + 300, SUELO + 50, EP, [[0, "Mirar arriba"], [TB4 + 700, "Correr"]], {plano: 4, espejo: true, claves: corre(L(1) + 300, L(1) + 900, TB4 + 700)}),
        // el dueno del auto: mira su auto nuevo... y se espanta
        o("Curioso 4", "dueno", L(1) - 230, SUELO + 60, EP, [[0, "Quieto"], [T_CAE4 + 250, "Espanto"]], {plano: 4}),
        estrella("calcomania", ...pantalla(CAM4C, [420, 330]), 180, T_STICKER, FIN4),
    ],
    efectos: [
        {tipo: "particulas", nombre: "Arena del golpe", en: [L(1) + 40, SUELO - 40], inicio: T_CAE4, fin: T_CAE4 + 150, tasa: 200, vida: 700, velocidad: 300, angulo: -90, dispersion: 80,
            gravedad: 600, tam_ini: 8, tam_fin: 4, color_ini: "#d9a6a0", color_fin: "#9aa0a6", sonido: "no_lleva"},
    ],
    dialogos: [
        narrador("El público miraba desde lejos, seguro. Hasta que… empezó a llover ballena.", 150, TB4 - 150),
        rotulo("A 400 METROS… «SEGUROS»", 300, T_BUM4),
        texto("¡BUM!", T_BUM4, T_BUM4 + 1000, [XB4 - 90, YB4 - 230], 64, "#d8402e", {fuente: "serif", entrada: 100}),
        narrador("Un trozo enorme aplastó un auto recién comprado… en una promoción llamada “una oferta del tamaño de una ballena”.", TB4 + 150, FIN4 - 150),
        texto("¡OFERTA", TB4, T_CAE4, [L(1) - 92, SUELO - 172], 15, "#b8302a"),
        texto("BALLENA!", TB4, T_CAE4, [L(1) - 92, SUELO - 152], 15, "#b8302a"),
        ...["¡UNA OFERTA", "DEL TAMAÑO DE", "UNA BALLENA!"].map((l, k) => { const [x, y] = pantalla(CAM4C, [420, 330]);
            return centrado(l, T_STICKER + 380, FIN4, x, y - 40 + k * 40, 26, "#b8302a", {fuente: "serif"}); }),
    ],
};

// ================================================================== 5. EL FINAL (~16 s)
// A (0-8,6 s): se despeja el humo: los restos siguen ahi. Las gaviotas se van espantadas; "PLAN: FALLIDO" y la cota "TODAVÍA CASI 14 METROS".
//    Llegan dos trabajadores con pala y la arena tapa los restos.
// B (8,6-16 s, frase opcional): hoy, el parque con el cartel; un turista saca una foto y la gaviota con servilleta y cubiertos come arriba del cartel.
const FIN5 = 14600, T_HUYEN = 1400, T_PALAS = 5000, TB5 = 8200, T_GAV5 = 11600;
const GAV5 = [[BX - 150, SUELO - 195], [BX + 100, SUELO - 245], [BX + 300, SUELO - 251]];
const escena5 = {
    tipo: "escena", nombre: "5. El final", duracion: FIN5, precision: "decimal", zona_segura: ZONA,
    camara: camaraPlanos([
        {t: 0, de: [L(0) - 20, 900, 0.72], a: [L(0) - 20, 900, 0.68]},
        {t: TB5, de: [L(1), 880, 0.8], a: [L(1), 860, 0.86]}], FIN5),
    objetos: [
        o("Fondo playa", "fondo_playa", L(0), SUELO, 1, null, {plano: -10}),
        o("Restos de ballena", "restos", BX, BY, 0.62, [[0, "Oler"]]),
        // el humo que se despeja
        o("Explosión", "humo", BX, BY, 1, [[0, "Nada"]], {plano: 5, claves_partes: {ex_nube: {escala_x: [[0, 1.4], [1800, 1.9]], escala_y: [[0, 1.5], [1800, 2]], opacidad: [[0, 0.85], [1800, 0, "mantener"]], peso: [[0, 1]]}}}),
        // las gaviotas sobre el lomo... y se van volando
        ...GAV5.map(([x, y], k) => o("Gaviota", `gaviota${k}`, x, y, 1.4, [[0, k % 2 ? "Picotear" : "Quieta"], [T_HUYEN + k * 120, "Volar"]], {plano: 3, espejo: k === 0, claves: {
            x: [[0, x, "mantener"], [T_HUYEN + k * 120, x], [T_HUYEN + k * 120 + 1500, x + (k === 0 ? -700 : 600 + k * 100)]], y: [[0, y, "mantener"], [T_HUYEN + k * 120, y], [T_HUYEN + k * 120 + 1500, y - 800 - k * 100]]}})),
        {...cota, nombre: "cota_casi", claves: {escala_x: [[0, 0.01, "mantener"], [3000, 0.01, "suave"], [3500, 1]], opacidad: [[0, 0, "mantener"], [3000, 1, "mantener"], [5400, 1, "suave"], [5700, 0]]}},
        // la arena tapa los restos y llegan las palas
        o("Montículo de arena", "arena", BX - 34, SUELO - 10, 1, null, {plano: 2, claves: {escala_x: [[0, 2.4]], escala_y: [[0, 0.02, "mantener"], [T_PALAS + 700, 0.02, "suave"], [TB5 - 300, 2.6]], opacidad: [[0, 0, "mantener"], [T_PALAS + 700, 1, "mantener"]]}}),
        o("Trabajador con pala", "pala_a", L(0) - 700, SUELO + 90, EP, [[0, "Caminar"], [T_PALAS + 800, "Palear"]], {plano: 4, claves: {x: [[0, L(0) - 700, "mantener"], [T_PALAS, L(0) - 700], [T_PALAS + 800, L(0) - 320]]}}),
        o("Trabajador con pala 2", "pala_b", L(0) + 700, SUELO + 100, EP, [[0, "Caminar"], [T_PALAS + 800, "Palear"]], {plano: 4, espejo: true, claves: {x: [[0, L(0) + 700, "mantener"], [T_PALAS, L(0) + 700], [T_PALAS + 800, L(0) + 300]]}}),
        // B: el parque de hoy
        o("Fondo parque", "fondo_parque", L(1), SUELO, 1, null, {plano: -10}),
        o("Cartel del parque", "cartel_parque", L(1) - 40, SUELO - 40, 1, null, {plano: 1}),
        o("Turista con cámara", "turista", L(1) + 300, SUELO + 60, EP, [[0, "Quieto"], [TB5 + 1500, "Foto"]], {plano: 3, espejo: true}),
        o("Gaviota", "gaviota_final", L(1) - 160, SUELO - 486, 1.4, [[0, "Comer con servilleta"]], {plano: 2, claves: {
            opacidad: [[0, 0, "mantener"], [T_GAV5, 1, "mantener"]], x: [[0, L(1) - 600, "mantener"], [T_GAV5, L(1) - 600, "suave"], [T_GAV5 + 600, L(1) - 160]], y: [[0, SUELO - 700, "mantener"], [T_GAV5, SUELO - 700, "suave"], [T_GAV5 + 600, SUELO - 486]]}}),
    ],
    dialogos: [
        narrador("Las gaviotas huyeron espantadas, y casi toda la ballena seguía ahí. Al final… la enterraron igual.", 150, TB5 - 150),
        rotulo("PLAN: FALLIDO", 3000, T_PALAS, {color: "#b8302a"}),
        texto("TODAVÍA CASI 14 METROS", 3500, 5600, [BX - 34 - 300, 470], 48, "#2a2a3a"),
        // (frase opcional del guion: si el video pasa de 60 s, se corta desde aqui)
        narrador("Hoy, Florence tiene un parque en su honor: el Parque Memorial de la Ballena Explosiva.", TB5 + 150, FIN5 - 150),
        rotulo("HOY", TB5 + 100, TB5 + 2400),
        texto("PARQUE MEMORIAL DE LA", TB5, FIN5, [L(1) - 40 - 220, SUELO - 40 - 420], 22, "#fff4dc", {fuente: "serif"}),
        texto("BALLENA EXPLOSIVA", TB5, FIN5, [L(1) - 40 - 220, SUELO - 40 - 386], 26, "#fff4dc", {fuente: "serif"}),
    ],
};

// voces (fase de audio): Damian, el narrador (ElevenLabs)
const VOCES = {narrador: {motor: "elevenlabs", voz: "BPwS5yO6aXvwg8auqNwS"}};
[escena1, escena2, escena3, escena4, escena5].forEach((e, i) => { e.voces = VOCES; guardar(`escena_${i + 1}.json`, e); });
console.log(`escrito en ${DIR}: escena_1..5.json (${[FIN1, FIN2, FIN3, FIN4, FIN5].map((d) => d / 1000).join(" + ")} s)`);
