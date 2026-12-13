// "La ballena explosiva" en 3D (documento/planeacion_ballena_3d.md), fase 4: escenas 4 y 5.
// Mismos tiempos que la version 2D (version2d.json), para reutilizar su audio en la fase 5.
//   node herramientas/ejemplos/tres_d/ballena/escenas45.mjs   -> escena_4.json, escena_5.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {temblor} from "../../comun/papel.mjs";
import {PISO, CX, camZ, C, LUZ, o, playa, ballena, BALLENA, lomo, auto, sedan, nube, trozoSolido} from "./mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const V2D = JSON.parse(fs.readFileSync(path.join(DIR, "version2d.json"), "utf8"));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
const lleno = (color) => ({color, borde: color});
const r = Math.round;
const dialogos2d = (escena) => V2D[escena].dialogos.filter((d) => d.estilo === "narrador" || (d.en && !Array.isArray(d.en)));
const texto = (t, desde, hasta, en, tamano, color, extra = {}) => ({texto: t, desde, hasta, estilo: "texto", en, tamano, color, fuente: "sans", velocidad: 0, ...extra});
const objetivo = (claves) => ({nombre: "objetivo", en: [claves.x[0][1], claves.y[0][1]], z: claves.z[0][1], partes: [], claves});
const ver = (desde, hasta) => [[0, 0, "mantener"], [desde, 1, "mantener"], ...(hasta ? [[hasta, 0, "mantener"]] : [])];
const LUGAR = 7000;                                                   // separacion entre lugares (lecciones: mas que lo movil mas ancho)
let semilla = 4;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
const estrella = (nombre, x, y, z, rad, puntas = 16) => ({nombre, en: [x, y], z, partes: [
    {nombre: `${nombre}_borde`, poligono: Array.from({length: puntas * 2}, (_, i) => { const q = (i % 2 ? 0.8 : 1) * rad * 1.08, a = i * Math.PI / puntas; return [r(q * Math.cos(a)), r(q * Math.sin(a))]; }), ...lleno("#b8302a")},
    {nombre: `${nombre}_fondo`, poligono: Array.from({length: puntas * 2}, (_, i) => { const q = (i % 2 ? 0.8 : 1) * rad, a = i * Math.PI / puntas; return [r(q * Math.cos(a)), r(q * Math.sin(a))]; }), ...lleno("#f8e04a")}]});
// un trozo que cae del cielo en (x, z) entre t0 y t0 + dur, rebota apenas y queda en la arena (con sombra que crece)
// (un pedazo irregular de piel y grasa, centrado en su origen: queda apoyado con el centro a ~0,45 de su tamano del piso)
function cae(nombre, k, x, z, t0, dur, rad, yPiso = PISO) {
    const yC = yPiso - r(rad * 0.45), giro = (k % 2 ? 1 : -1);
    return {nombre, en: [x, yPiso - 2600], z, ...trozoSolido(k + 40, rad), sombra3d: {opacidad: 0.35, piso: yPiso, desenfoque: 4}, claves: {
        y: [[0, yPiso - 2600, "mantener"], [t0, yPiso - 2600, "entrar"], [t0 + dur, yC], [t0 + dur + 90, yC - 16, "suave"], [t0 + dur + 200, yC]],
        rotacion: [[0, 0, "mantener"], [t0, 0], [t0 + dur, giro * 260]],
        rot_x: [[0, 0, "mantener"], [t0, 0], [t0 + dur, 80 + (k % 3) * 5]],          // termina acostado sobre la arena
        rot_y: [[0, 0, "mantener"], [t0, 0], [t0 + dur, giro * 140]],
        opacidad: [[0, 0, "mantener"], [t0, 1, "mantener"]]}};
}

// ================================================================== 4. LA EXPLOSION (16,219 s)
// A (0-7,3 s): en las dunas, el publico "a 400 m, seguros"; la ballena muy lejos. BUM (2,56 s): una columna de humo
// a lo lejos (paralaje real). El publico se espanta y mira arriba; la camara mira al cielo: llueven trozos alrededor
// (con sombras que crecen al caer) y la gente corre o se cubre; el reportero sigue sacando fotos.
// B (7,3-12 s): el estacionamiento: el auto nuevo brilla; cae el trozo enorme y lo aplasta (temblor).
// C (12-16,2 s): de cerca, la calcomania "¡UNA OFERTA DEL TAMAÑO DE UNA BALLENA!".
const E4 = "4. La explosión", FIN4 = V2D[E4].duracion, T_BUM = 2560, T_LLUVIA = 5190, T_CORTE = 7281, T_GOLPE = 8701, T_CERCA = 12011;
// la ballena a lo lejos, A LA DERECHA: los personajes planos de la version 2D miran a la derecha, hacia ella
const LEJOS = {x: CX + 2700, z: 9000};
const PB = CX + LUGAR, ZA = 650;                                      // el estacionamiento y el auto
const GOLPE_Y = PISO - 116;                                            // el techo del sedan
// el publico, del lado izquierdo del cuadro (mirando a la derecha, a la ballena); los que corren se alejan hacia la izquierda
const publico = [
    ["Público 1", "pub1", CX - 330, 620, [[0, "Quieto"], [T_BUM + 150, "Espanto", false], [T_BUM + 1100, "Mirar arriba"], [T_LLUVIA + 400, "Correr"]], [[T_LLUVIA + 400, CX - 330, "entrar"], [T_CORTE, CX - 1000]]],
    ["Público 2", "pub2", CX - 170, 760, [[0, "Quieto"], [T_BUM + 250, "Espanto", false], [T_BUM + 1200, "Mirar arriba"], [T_LLUVIA + 300, "Cubrirse"]], null],
    ["Público 3", "pub3", CX - 10, 560, [[0, "Quieto"], [T_BUM + 100, "Espanto", false], [T_BUM + 1000, "Mirar arriba"], [T_LLUVIA + 600, "Correr"]], [[T_LLUVIA + 600, CX - 10, "entrar"], [T_CORTE, CX - 700]]],
    ["Público 4", "pub4", CX + 140, 820, [[0, "Quieto"], [T_BUM + 300, "Espanto", false], [T_BUM + 1300, "Mirar arriba"], [T_LLUVIA + 500, "Cubrirse"]], null],
    ["Reportero con cámara", "reportero", CX - 120, 480, [[0, "Foto"]], null],
];
const lluvia = Array.from({length: 22}, (_, k) => {
    const x = CX - 700 + azar() * 1400, z = 300 + azar() * 1500, t0 = T_LLUVIA - 300 + azar() * 1800;
    return cae(`lluvia${k}`, k, r(x), r(z), r(t0), r(700 + azar() * 400), r(34 + azar() * 46));
});
const camara4 = {
    tamano: [720, 1280], centro: [CX, PISO - 240], mira: "objetivo",
    claves: {
        x: [[0, CX - 150, "suave"], [T_CORTE - 1, CX - 200, "mantener"], [T_CORTE, PB - 260, "suave"], [T_CERCA - 1, PB - 160, "mantener"], [T_CERCA, PB - 30, "suave"], [FIN4, PB - 50]],
        y: [[0, PISO - 230, "suave"], [T_BUM, PISO - 230, "suave"], [T_LLUVIA, PISO - 170, "suave"], [T_CORTE - 1, PISO - 220, "mantener"], [T_CORTE, PISO - 230, "suave"], [T_CERCA - 1, PISO - 240, "mantener"], [T_CERCA, PISO - 40, "suave"], [FIN4, PISO - 40]],
        z: [[0, camZ(-380), "suave"], [T_CORTE - 1, camZ(-240), "mantener"], [T_CORTE, camZ(ZA - 820), "suave"], [T_CERCA - 1, camZ(ZA - 720), "mantener"], [T_CERCA, camZ(ZA - 330), "suave"], [FIN4, camZ(ZA - 290)]],
    },
};
temblor(camara4, T_GOLPE, 520, 22);
const escena4 = {
    tipo: "escena", nombre: "4. La explosión (3D)", duracion: FIN4, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva",
    tres_d: {cerca: 8, luz: LUZ}, camara: camara4,          // (cerca chico: en el primer plano el piso llega hasta la camara)
    objetos: [
        ...playa(),
        // la ballena muy lejos y su columna de humo
        ballena({en: [LEJOS.x, PISO], z: LEJOS.z}),
        ...[0, 1, 2, 3, 4].map((k) => ({nombre: `columna${k}`, en: [LEJOS.x + (k - 2) * 260, PISO - k * 380], z: LEJOS.z + (k % 2) * 200,
            solido: {tipo: "esfera", radio: 420 - k * 30, divisiones: 8}, color: k % 2 ? "#e6d8bc" : C.humo,
            claves: {escala_x: [[0, 0.05, "mantener"], [T_BUM + k * 90, 0.05, "salir"], [T_BUM + 900 + k * 150, 1.4 - k * 0.08], [T_CORTE, 1.6]],
                escala_y: [[0, 0.05, "mantener"], [T_BUM + k * 90, 0.05, "salir"], [T_BUM + 900 + k * 150, 1.4 - k * 0.08], [T_CORTE, 1.6]], opacidad: [[0, 0, "mantener"], [T_BUM, 0.92, "mantener"]]}})),
        // el publico en las dunas
        ...publico.map(([asset, nombre, x, z, acciones, corre]) => o(asset, nombre, x, z, {acciones, ...(corre ? {claves: {x: [[0, x, "mantener"], ...corre]}} : {})})),
        ...lluvia,
        objetivo({
            x: [[0, CX + 220, "suave"], [T_BUM + 600, CX + 1500, "suave"], [T_LLUVIA - 600, CX - 60, "suave"], [T_CORTE - 1, CX, "mantener"], [T_CORTE, PB, "suave"], [T_CERCA - 1, PB, "mantener"], [T_CERCA, PB - 22, "suave"], [FIN4, PB - 22]],
            // (se apunta por debajo del tema: la accion queda por encima de la franja del narrador). En la lluvia se mira al cielo.
            y: [[0, PISO + 900, "suave"], [T_BUM + 600, PISO - 200, "suave"], [T_LLUVIA - 600, PISO - 1500, "suave"], [T_LLUVIA + 900, PISO - 1300, "suave"], [T_LLUVIA + 1700, PISO + 60, "suave"],
                [T_CORTE - 1, PISO + 60, "mantener"], [T_CORTE, PISO + 120, "suave"], [T_CERCA - 1, PISO + 120, "mantener"], [T_CERCA, PISO + 30, "suave"], [FIN4, PISO + 30]],
            z: [[0, LEJOS.z, "suave"], [T_BUM + 600, 5000, "suave"], [T_LLUVIA - 600, 1300, "suave"], [T_CORTE - 1, 900, "mantener"], [T_CORTE, ZA, "mantener"], [T_CERCA - 1, ZA, "mantener"], [T_CERCA, ZA - 78], [FIN4, ZA - 78]]}),
        // B: el estacionamiento (asfalto, lineas), el auto nuevo con su calcomania y su dueno; el trozo enorme
        {nombre: "asfalto", en: [PB, PISO - 1], z: -1500, solido: {tipo: "suelo", ancho: 5000, fondo: 5000}, color: "#7c8087"},
        ...[-1, 0, 1, 2].map((k) => ({nombre: `raya${k + 1}`, en: [PB + k * 440 - 220, PISO - 1], z: ZA + 40, solido: {tipo: "caja", ancho: 10, alto: 2, fondo: 420}, color: "#f4f4f0"})),
        // el sedan nuevo (se aplasta con la escala, desde el piso); la calcomania va pegada a la ventanilla
        sedan("auto", PB, ZA, {claves: {escala_y: [[0, 1, "mantener"], [T_GOLPE, 1, "salir"], [T_GOLPE + 110, 0.5, "suave"], [T_GOLPE + 260, 0.56]]}}),
        // (no cuelga del auto: asi no se aplasta y se sigue leyendo; baja con la ventanilla)
        {...estrella("calcomania", PB - 22, PISO - 93, ZA - 79, 40), claves: {y: [[0, PISO - 93, "mantener"], [T_GOLPE, PISO - 93, "salir"], [T_GOLPE + 110, PISO - 54, "suave"], [T_GOLPE + 260, PISO - 58]]}},
        {nombre: "brillo", en: [PB + 60, PISO - 70], z: ZA - 80, poligono: [[0, -26], [6, -6], [26, 0], [6, 6], [0, 26], [-6, 6], [-26, 0], [-6, -6]], ...lleno("#ffffff"), mezcla: "suma",
            claves: {opacidad: [[0, 0], [7500, 0], [7700, 1], [7900, 0], [8100, 1], [8300, 0]], escala_x: [[0, 0.6], [7700, 1.2], [8100, 0.8]], escala_y: [[0, 0.6], [7700, 1.2], [8100, 0.8]]}},
        o("Público 2", "dueno", PB + 300, ZA - 120, {acciones: [[0, "Saludar"], [T_GOLPE + 80, "Espanto", false]]}),
        // el trozo enorme: un pedazo irregular (centrado: se apoya con el centro ~70 px sobre el techo, que baja al aplastarse)
        {nombre: "trozo_enorme", en: [PB - 20, GOLPE_Y - 2600], z: ZA - 10, ...trozoSolido(77, 165, 12), color: C.grasa, sombra3d: {opacidad: 0.4, piso: PISO},
            claves: {y: [[0, GOLPE_Y - 2600, "mantener"], [T_GOLPE - 520, GOLPE_Y - 2600, "entrar"], [T_GOLPE, GOLPE_Y - 70], [T_GOLPE + 110, GOLPE_Y - 12, "suave"], [T_GOLPE + 260, GOLPE_Y - 18]],
                rotacion: [[0, 0, "mantener"], [T_GOLPE - 520, -30], [T_GOLPE, 10]], rot_x: [[0, 30, "mantener"], [T_GOLPE - 520, 30], [T_GOLPE, 18]],
                opacidad: [[0, 0, "mantener"], [T_GOLPE - 520, 1, "mantener"]]}},
    ],
    efectos: [
        // humo de la explosion lejana (grande, a la profundidad de la ballena)
        {tipo: "particulas", nombre: "humo_lejos", en: [LEJOS.x, PISO - 300], z: LEJOS.z, inicio: T_BUM, fin: T_BUM + 1400, tasa: 40, vida: 3000, velocidad: 700,
            angulo: -90, dispersion: 40, gravedad: -60, tam_ini: 300, tam_fin: 1100, color_ini: "#f4efe6", color_fin: "#d9d2c4", suave: "si", opacidad: 0.6, sonido: "no_lleva"},
        // polvo del golpe sobre el auto
        {tipo: "particulas", nombre: "polvo_golpe", en: [PB, PISO - 60], z: ZA - 10, inicio: T_GOLPE, fin: T_GOLPE + 250, tasa: 90, vida: 900, velocidad: 260,
            angulo: -90, dispersion: 85, gravedad: 300, tam_ini: 18, tam_fin: 46, color_ini: "#d9cbb4", color_fin: "#efe6d6", suave: "si", opacidad: 0.7, sonido: "no_lleva"},
    ],
    dialogos: [
        ...dialogos2d(E4),
        texto("¡BUM!", T_BUM + 40, T_BUM + 1040, {cuadro: [0.62, 0.3]}, 64, "#f2d86a", {fuente: "serif", entrada: 80}),
        texto("¡OFERTA", 7131, 8731, [0, -10], 18, "#b8302a", {quien: "calcomania", alinear: "centro"}),
        texto("BALLENA!", 7131, 8731, [0, 12], 18, "#b8302a", {quien: "calcomania", alinear: "centro"}),
        // (sobre la estrella: rojo sobre el trozo rosado no se leia)
        texto("¡UNA OFERTA", T_CERCA, 15931, [0, -32], 25, "#b8302a", {quien: "calcomania", alinear: "centro", entrada: 150}),
        texto("DEL TAMAÑO DE", T_CERCA + 250, 15931, [0, 0], 25, "#b8302a", {quien: "calcomania", alinear: "centro", entrada: 150}),
        texto("UNA BALLENA!", T_CERCA + 500, 15931, [0, 32], 25, "#b8302a", {quien: "calcomania", alinear: "centro", entrada: 150}),
    ],
};

// ================================================================== 5. EL FINAL (14,953 s)
// A (0-5,6 s): se despeja el humo; la ballena casi entera sigue ahi; las gaviotas se van volando hacia el fondo.
// "PLAN: FALLIDO" y la cota "TODAVIA CASI 14 METROS". B (5,6-8,7 s): dos trabajadores con pala; la arena tapa la
// ballena (un monticulo que crece) y el olor sigue saliendo. C (8,7-15 s): el parque de hoy, al atardecer: el cartel,
// un turista que saca una foto y la gaviota con servilleta que llega volando a comer arriba del cartel.
const E5 = "5. El final", FIN5 = V2D[E5].duracion, T_GAV = 1300, T_PALAS = 5600, T_PARQUE = 8700;
const PQ = CX - LUGAR, ZC = 900;                                      // el parque y su cartel
const restos = Array.from({length: 14}, (_, k) => {
    const x = BALLENA.x - 900 + azar() * 1800, z = 700 + azar() * 1700, rad = r(22 + azar() * 34);
    // pedazos irregulares acostados en la arena
    return {nombre: `resto${k}`, en: [r(x), PISO - r(rad * 0.4)], z: r(z), ...trozoSolido(k + 80, rad), rot_x: 82, rotacion: r(azar() * 180),
        sombra3d: {opacidad: 0.3, desenfoque: 3}};
});
const gaviotas = [[0.3, 0], [0.55, 10], [0.8, 5]].map(([u, alto], k) => {
    const p = lomo(u, alto);
    return o("Gaviota", `gaviota${k}`, r(p.x), r(p.z), {en: [r(p.x), r(p.y)], acciones: [[0, "Picotear"], [T_GAV + k * 150, "Volar"]], sombra3d: undefined, claves: {
        y: [[0, r(p.y), "mantener"], [T_GAV + k * 150, r(p.y), "entrar"], [T_GAV + 2600 + k * 200, r(p.y) - 1400]],
        z: [[0, r(p.z), "mantener"], [T_GAV + k * 150, r(p.z), "entrar"], [T_GAV + 2600 + k * 200, r(p.z) + 2600]],
        x: [[0, r(p.x), "mantener"], [T_GAV + k * 150, r(p.x), "entrar"], [T_GAV + 2600 + k * 200, r(p.x) + (k - 1) * 600]]}});
});
const SOL_TARDE = {...LUZ, claves: {direccion: [[0, LUZ.direccion], [T_PARQUE - 1, LUZ.direccion, "mantener"], [T_PARQUE, [0.9, 0.45, 0.6]]],
    intensidad: [[0, 0.7], [T_PARQUE - 1, 0.7, "mantener"], [T_PARQUE, 0.8]], ambiente: [[0, 0.45], [T_PARQUE - 1, 0.45, "mantener"], [T_PARQUE, 0.4]]}};
const camara5 = {
    tamano: [720, 1280], centro: [CX, PISO - 300], mira: "objetivo",
    claves: {
        x: [[0, CX - 200, "suave"], [T_PALAS, CX - 60, "suave"], [T_PARQUE - 1, CX + 120, "mantener"], [T_PARQUE, PQ - 420, "suave"], [FIN5, PQ + 260]],
        y: [[0, PISO - 300, "suave"], [T_PALAS, PISO - 260, "suave"], [T_PARQUE - 1, PISO - 240, "mantener"], [T_PARQUE, PISO - 210, "suave"], [FIN5, PISO - 260]],
        z: [[0, camZ(-900), "suave"], [T_PALAS, camZ(-600), "suave"], [T_PARQUE - 1, camZ(-300), "mantener"], [T_PARQUE, camZ(ZC - 1150), "suave"], [FIN5, camZ(ZC - 1000)]],
    },
};
const escena5 = {
    tipo: "escena", nombre: "5. El final (3D)", duracion: FIN5, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva",
    tres_d: {cerca: 40, luz: SOL_TARDE}, camara: camara5,
    objetos: [
        ...playa(),
        ballena(),
        ...restos,
        // lo que queda de la nube: se despeja
        ...nube("nube", (n) => [[0, n.max * 1.1], [2600, n.max * 1.5]], () => [[0, 0.85, "suave"], [2600, 0]]),
        ...gaviotas,
        // la cota otra vez: "todavia casi 14 metros"
        {nombre: "cota", en: [BALLENA.x, PISO], z: BALLENA.z, rot_y: BALLENA.rot_y, partes: [
            {nombre: "cota_linea", en: [-70, -430], solido: {tipo: "caja", ancho: 2120, alto: 6, fondo: 6}, color: "#2a2a3a"},
            {nombre: "cota_ext1", en: [-1130, -410], solido: {tipo: "caja", ancho: 6, alto: 46, fondo: 6}, color: "#2a2a3a"},
            {nombre: "cota_ext2", en: [990, -410], solido: {tipo: "caja", ancho: 6, alto: 46, fondo: 6}, color: "#2a2a3a"}],
            claves: {escala_x: [[0, 0.01, "mantener"], [3300, 0.01, "suave"], [3800, 1]], opacidad: [[0, 0, "mantener"], [3300, 1, "mantener"], [5400, 1, "suave"], [5700, 0]]}},
        // B: los trabajadores con pala y el monticulo de arena que tapa la ballena
        o("Trabajador con pala", "pala1", BALLENA.x - 420, BALLENA.z - 620, {acciones: [[0, "Palear"]], claves: {opacidad: ver(T_PALAS)}}),
        o("Trabajador con pala 2", "pala2", BALLENA.x + 260, BALLENA.z - 700, {acciones: [[0, "Palear"]], claves: {opacidad: ver(T_PALAS)}}),
        {nombre: "monticulo", en: [BALLENA.x, PISO], z: BALLENA.z, rot_y: BALLENA.rot_y, sombra3d: {opacidad: 0.25},
            solido: {tipo: "extruir", forma: [[-1250, 0], [-1000, -220], [-500, -420], [0, -470], [500, -440], [950, -280], [1200, 0]], fondo: 560}, color: C.duna,
            claves: {escala_y: [[0, 0.01, "mantener"], [T_PALAS + 200, 0.01, "suave"], [T_PARQUE - 400, 1]], opacidad: [[0, 0, "mantener"], [T_PALAS + 200, 1, "mantener"]]}},
        // C: el parque de hoy
        {nombre: "pasto", en: [PQ, PISO - 1], z: -1500, solido: {tipo: "suelo", ancho: 5000, fondo: 6000}, color: "#7cb35a"},
        {nombre: "sendero", en: [PQ, PISO - 2], z: ZC - 700, solido: {tipo: "caja", ancho: 240, alto: 2, fondo: 1200}, color: "#d9c79c"},
        o("Cartel del parque", "cartel_parque", PQ, ZC),
        o("Turista con cámara", "turista", PQ - 320, ZC - 360, {acciones: [[0, "Foto"]]}),
        o("Gaviota", "gaviota_parque", PQ + 120, ZC - 4, {en: [PQ + 120, PISO - 446], sombra3d: undefined, acciones: [[0, "Volar"], [11900, "Comer con servilleta"]], claves: {
            x: [[0, PQ + 900, "mantener"], [10200, PQ + 900, "salir"], [11900, PQ + 120]], y: [[0, PISO - 1300, "mantener"], [10200, PISO - 1300, "salir"], [11900, PISO - 446]],
            opacidad: [[0, 0, "mantener"], [10200, 1, "mantener"]]}}),
        objetivo({
            x: [[0, BALLENA.x, "suave"], [T_PALAS, BALLENA.x - 60, "suave"], [T_PARQUE - 1, BALLENA.x, "mantener"], [T_PARQUE, PQ, "suave"], [FIN5, PQ]],
            y: [[0, PISO + 120, "suave"], [T_PALAS, PISO + 160, "suave"], [T_PARQUE - 1, PISO + 160, "mantener"], [T_PARQUE, PISO - 20, "suave"], [FIN5, PISO - 60]],
            z: [[0, BALLENA.z, "suave"], [T_PALAS, BALLENA.z - 300, "suave"], [T_PARQUE - 1, BALLENA.z - 300, "mantener"], [T_PARQUE, ZC], [FIN5, ZC]]}),
    ],
    efectos: [
        // el olor sigue saliendo de la arena
        {tipo: "particulas", nombre: "olor_monticulo", en: [BALLENA.x, PISO - 420], z: BALLENA.z - 150, inicio: 6600, fin: T_PARQUE, tasa: 6, vida: 2400, velocidad: 60,
            angulo: -90, dispersion: 40, gravedad: -8, tam_ini: 40, tam_fin: 150, color_ini: "#9cc76a", color_fin: "#dfe9c4", opacidad: 0.6, suave: "si", sonido: "no_lleva"},
    ],
    dialogos: [
        ...dialogos2d(E5),
        texto("TODAVÍA CASI 14 METROS", 3500, 5600, {cuadro: [0.5, 0.3]}, 44, "#2a2a3a"),
        texto("PARQUE MEMORIAL DE LA", 8553, 14953, [0, -124], 26, "#f4f4f0", {quien: "cartel_parque", alinear: "centro"}),
        texto("BALLENA EXPLOSIVA", 8553, 14953, [0, -92], 26, "#f4f4f0", {quien: "cartel_parque", alinear: "centro"}),
    ],
};

guardar("escena_4.json", escena4);
guardar("escena_5.json", escena5);
console.log(`escena_4 (${FIN4} ms), escena_5 (${FIN5} ms)`);
