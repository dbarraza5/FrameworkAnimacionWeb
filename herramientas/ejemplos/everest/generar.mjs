// "La otra mitad del camino" (Everest 1996), fase 3: mundo y personajes en PAPEL RECORTADO FRIO (2D),
// el estilo elegido por el usuario (documento/planeacion_everest.md). Escribe los assets y dos galerias:
//   "0. Galeria de personajes" (todos en fila, las acciones de Hall una por una y los objetos)
//   "0. Galeria de lugares" (los 10 fondos, uno tras otro)
//   node herramientas/ejemplos/everest/generar.mjs   -> asset_NN.json + galeria_*.json
// Las piezas estan en mundo.mjs; la prueba de estilos de la fase 2, en estilos/.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {T0, LUGAR, ZONA, camaraPlanos} from "../comun/papel.mjs";
import {estilos} from "../comun/estilos.mjs";
import {alpinista, operador, reloj, radioGrande, botella, carpa, helicoptero, nubesTormenta, FONDOS, CAPAS_FONDO, TRAJES, RASGOS, capasFondo, LINEAS, enLinea, ACCIONES, SENTADO_DY} from "./mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const E = estilos({fondo: CAPAS_FONDO});
const papel = (partes) => E.papel.partes(partes);
// papel recortado: cada capa de un fondo lleva debajo su sombra (la misma forma, corrida y oscura).
// No la llevan el cielo, las capas grandes, las formas chicas con "en" (estrellas, banderas) ni las luces.
function sombraPapel(partes) {
    return partes.flatMap((p) => !p.poligono || p.en || p.mezcla || CAPAS_FONDO.test(p.nombre) || /cielo/.test(p.nombre) ? [p] : [
        {nombre: `${p.nombre}_sombra_papel`, poligono: p.poligono.map(([x, y]) => [x + 5, y + 7]), color: "rgba(8, 16, 34, 0.26)", borde: T0}, p]);
}
const vestir = (a) => ({...a, partes: papel(a.partes)});
const fondoAsset = (nombre, partes) => ({tipo: "asset", nombre, partes: [{nombre: nombre.toLowerCase().replace(/[^a-z]+/g, "_"), partes: papel(sombraPapel(partes))}]});

// ================================================================== ASSETS
const ASSETS = [
    ...Object.entries(TRAJES).map(([n, c]) => vestir(alpinista(`Alpinista ${n}`, c))),
    vestir(operador("Operador de radio")),
    vestir(reloj()), vestir(radioGrande()), vestir(botella()),
    vestir(carpa("Carpa amarilla", "#e8b52a")), vestir(carpa("Carpa naranja", "#d9822b")), vestir(carpa("Carpa azul", "#3b6fb6")),
    vestir(carpa("Carpa con luz", "#d9822b", {luz: true})),
    vestir(helicoptero()), vestir(nubesTormenta()),
    ...FONDOS.map((f) => fondoAsset(f.nombre, capasFondo(f).cerca)),
    // mejoras de la fase 4 (al final, para no cambiar la numeracion): en el campamento base, a cara descubierta
    ...Object.entries(TRAJES).map(([n, c]) => vestir(alpinista(`Alpinista ${n} (campamento)`, c, RASGOS[n]))),
    // paralaje: la capa lejana de cada fondo (cielo y montanas del fondo), aparte
    ...FONDOS.filter((f) => f.corte).map((f) => fondoAsset(`${f.nombre} (lejos)`, capasFondo(f).lejos)),
    // fase 5: los tres clientes que trajo Boukreev (Pittman, Fox y Madsen), sin nombre en pantalla
    ...[["Cliente 1", "#3aa3a0"], ["Cliente 2", "#c4507a"], ["Cliente 3", "#7a8794"]].map(([n, c]) => vestir(alpinista(`Alpinista ${n}`, c))),
];
for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ================================================================== GALERIAS
const L = (k) => 360 + k * LUGAR;
// un fondo con su capa lejana detras (paralaje 0,6; se ve tal como esta dibujada con la camara en el centro del lugar)
const fondo = (nombre, k) => [
    ...(FONDOS.find((f) => f.nombre === nombre).corte ? [{instancia: `${nombre} (lejos)`, nombre: `fondo_${k}_lejos`, en: [L(k) - 360, 0], plano: -11, paralaje: {factor: 0.6, centro: [L(k), 640]}}] : []),
    {instancia: nombre, nombre: `fondo_${k}`, en: [L(k) - 360, 0], plano: -10}];
const etiqueta = (texto, desde, hasta, en, tamano = 18) => ({estilo: "texto", texto, desde, hasta, en, tamano, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 0, salida: 0, fuente: "sans"});
const enCuadro = (texto, desde, hasta, fy = 0.13, tamano = 30) => ({estilo: "texto", texto, desde, hasta, en: {cuadro: [0.5, fy]}, tamano, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 0, salida: 0, fuente: "sans"});

// --- personajes ---
const NOMBRES = [...Object.keys(TRAJES), "Operador"];
const T1 = 4000, PASO_ACC = 2200;
// las acciones de Hall, en orden (las de una sola vez con false)
const DEMO = [["Quieto"], ["Caminar"], ["Subir"], ["Cuerda"], ["Caer", false], ["Tendido"], ["Levantarse", false], ["Tambalearse"], ["Sentado"], ["Radio sentado"]];
const T2 = T1 + DEMO.length * PASO_ACC, T3 = T2 + 5000, T4 = T3 + 4000;
function galeriaPersonajes() {
    const piso = (k, x) => enLinea(LINEAS.collado, x);
    const fila = NOMBRES.map((n, i) => {
        const x = 50 + i * 68, y = piso(0, x);
        return n === "Operador"
            ? {instancia: "Operador de radio", nombre: "operador", en: [L(0) - 360 + x, y], escala: 0.62, acciones: [[0, "Radio"]]}
            : {instancia: `Alpinista ${n}`, nombre: `fila_${i}`, en: [L(0) - 360 + x, y], escala: 0.62, acciones: [[0, i % 2 ? "Quieto" : "Subir"]]};
    });
    const xHall = 300, yHall = piso(1, xHall);
    // Hall: una accion tras otra; las sentadas bajan la instancia (la cadera al piso)
    const accHall = DEMO.map(([a, rep], j) => rep === false ? [T1 + j * PASO_ACC, a, false] : [T1 + j * PASO_ACC, a]);
    const sentado = (a) => a === "Sentado" || a === "Radio sentado";
    const yHallK = DEMO.map(([a], j) => [T1 + j * PASO_ACC, Math.round(yHall + (sentado(a) ? SENTADO_DY * 1.5 : 0)), "mantener"]);
    return {
        tipo: "escena", nombre: "0. Galería de personajes", duracion: T4, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva",
        camara: camaraPlanos([
            {t: 0, de: [L(0), 760, 1]},
            {t: T1, de: [L(1), 760, 1]},
            {t: T2, de: [L(2), 760, 1]},
            {t: T3, de: [L(3), 640, 1]}], T4),
        objetos: [
            ...fondo("Fondo collado de día", 0), ...fila,
            ...fondo("Fondo collado de día", 1),
            {instancia: "Alpinista Hall", nombre: "hall_demo", en: [L(1) - 360 + xHall, yHall], escala: 1.5, acciones: accHall,
                claves: {y: [[0, yHall, "mantener"], ...yHallK]}, claves_partes: {haz: {opacidad: [[0, 0], [T1 + 5 * PASO_ACC, 0, "mantener"], [T1 + 6 * PASO_ACC, 1]]}}},
            ...fondo("Fondo valle", 2),
            {instancia: "Carpa amarilla", nombre: "carpa_1", en: [L(2) - 260, 1010], escala: 1},
            {instancia: "Carpa naranja", nombre: "carpa_2", en: [L(2) - 40, 1004]},
            {instancia: "Carpa azul", nombre: "carpa_3", en: [L(2) + 180, 1000], escala: 0.9},
            {instancia: "Carpa con luz", nombre: "carpa_4", en: [L(2) + 60, 1130], escala: 1.2},
            {instancia: "Botella de oxígeno", nombre: "botella", en: [L(2) - 200, 1150]},
            {instancia: "Radio en la nieve", nombre: "radio", en: [L(2) - 120, 1210], escala: 0.6, acciones: [[0, "Encendida"], [T2 + 2500, "Apagarse", false]]},
            {instancia: "Helicóptero", nombre: "heli", en: [L(2) - 500, 560], escala: 0.9, acciones: [[0, "Volar"]], claves: {x: [[0, L(2) - 500, "mantener"], [T2, L(2) - 500, "suave"], [T3, L(2) + 120]], y: [[T2, 560, "suave"], [T3, 640]]}},
            {instancia: "Nubes de tormenta", nombre: "nubes", en: [L(2) - 360, 1400], claves: {y: [[0, 1400, "mantener"], [T2, 1400, "suave"], [T3, 1250]]}},
            {nombre: "fondo_reloj", en: [L(3), 640], rect: [-500, -800, 500, 800], color: "#1b2236", borde: T0},
            {instancia: "Reloj", nombre: "reloj", en: [L(3) + 60, 660], escala: 1.6,
                claves_partes: {aguja_hora: {rotacion: [[T3, 60], [T4, 120]]}, aguja_min: {rotacion: [[T3, 0], [T4, 720]]}}},
        ],
        efectos: [],
        dialogos: [
            enCuadro("PERSONAJES", 0, T1, 0.12),
            ...NOMBRES.map((n, i) => etiqueta(n === "Operador" ? "Radio" : n.replace("Sherpa ", "Sh. "), 0, T1, [L(0) - 360 + 50 + i * 68, enLinea(LINEAS.collado, 50 + i * 68) - 175], 13)),
            ...DEMO.map(([a], j) => enCuadro(`Hall: ${a}`, T1 + j * PASO_ACC, T1 + (j + 1) * PASO_ACC, 0.13, 32)),
            enCuadro("OBJETOS", T2, T3, 0.12), enCuadro("RELOJ · 14:00 → 16:00", T3, T4, 0.12),
        ],
    };
}
// --- lugares ---
const PASO_L = 2400;
function galeriaLugares() {
    const TF = FONDOS.length * PASO_L;
    return {
        tipo: "escena", nombre: "0. Galería de lugares", duracion: TF, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva",
        camara: camaraPlanos(FONDOS.map((f, k) => ({t: k * PASO_L, de: [L(k), 640, 1], a: [L(k), 640, 1.04]})), TF),
        objetos: FONDOS.flatMap((f, k) => fondo(f.nombre, k)),
        efectos: [],
        dialogos: FONDOS.map((f, k) => enCuadro(f.titulo, k * PASO_L, (k + 1) * PASO_L, 0.12, 30)),
    };
}
guardar("galeria_personajes.json", galeriaPersonajes());
guardar("galeria_lugares.json", galeriaLugares());
console.log(`${ASSETS.length} assets; acciones del alpinista: ${ACCIONES.join(", ")}`);
