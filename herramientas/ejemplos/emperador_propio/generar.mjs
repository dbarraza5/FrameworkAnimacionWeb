// Generador de assets y galeria para "El rey desnudo (version propia)".
// Uso dentro de frontend_container:
//   node herramientas/ejemplos/emperador_propio/generar.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {SUELO, LUGAR, ZONA, camaraPlanos, fondoEn, fig, sombra, vineta} from "../comun/papel.mjs";
import {
    assetEmperadorGala, assetEmperadorDesfile,
    assetForasteroAlto, assetForasteroBajo,
    assetMinistro, assetChambelan, assetDamaCorte,
    assetPueblo1, assetPueblo2, assetPadreYNino,
    assetTelarVacio, assetEspejoReal,
} from "./personajes.mjs";
import {fondoRopero, fondoTrono, fondoTaller, fondoCalle, fondoCiudadArriba} from "./lugares.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const L = (k) => 360 + k * LUGAR;

// 1. Lista ordenada de assets (nuevos assets siempre al final para no alterar numeracion)
const personajes = [
    assetEmperadorGala(),
    assetEmperadorDesfile(),
    assetForasteroAlto(),
    assetForasteroBajo(),
    assetMinistro(),
    assetChambelan(),
    assetDamaCorte(),
    assetPueblo1(),
    assetPueblo2(),
    assetPadreYNino(),
];
const sombras = personajes.map((p) => sombra(p, "rgba(24,18,14,0.32)"));
const utileria = [assetTelarVacio(), assetEspejoReal()];
const fondos = [fondoRopero(), fondoTrono(), fondoTaller(), fondoCalle(), fondoCiudadArriba()];

const todosAssets = [...personajes, ...sombras, ...utileria, ...fondos];

todosAssets.forEach((a, i) => {
    const nombreArch = `asset_${String(i + 1).padStart(2, "0")}.json`;
    fs.writeFileSync(path.join(DIR, nombreArch), JSON.stringify(a));
});

// 2. Escena "0. Galeria de personajes y lugares" (7 planos x 5 s = 35 s)
const etiqueta = (texto, desde, hasta, oscuro = false) => ({
    estilo: "texto",
    texto,
    desde,
    hasta,
    en: {cuadro: "arriba-centro", desplazar: [0, 18]},
    tamano: 30,
    color: oscuro ? "#fff6e0" : "#2c1d14",
    fuente: "serif",
    alinear: "centro",
    velocidad: 0,
    entrada: 200,
    salida: 200,
});

const duracion = 35000;
const escenaGaleria = {
    tipo: "escena",
    nombre: "0. Galería de personajes y lugares",
    duracion,
    profundidad: true,
    precision: "decimal",
    zona_segura: ZONA,
    estilo: {papel: {intensidad: 0.08, fibras: 0.4, escala: 1}},
    camara: camaraPlanos([
        {t: 0,     de: [L(0), 640, 1.0],  a: [L(0), 640, 1.03]},     // 1. Ropero + Emperador gala + espejo
        {t: 5000,  de: [L(1), 640, 1.0],  a: [L(1), 640, 1.03]},     // 2. Trono + Forasteros + Ministro
        {t: 10000, de: [L(2), 640, 1.0],  a: [L(2), 640, 1.04]},     // 3. Taller de noche + Telar vacio + Forasteros
        {t: 15000, de: [L(3), 640, 1.0],  a: [L(3), 640, 1.03]},     // 4. Calle + Emperador desfile + Chambelanes
        {t: 20000, de: [L(4), 640, 1.0],  a: [L(4), 640, 1.03]},     // 5. Calle + Corte y Pueblo
        {t: 25000, de: [L(5), 760, 1.55], a: [L(5), 740, 1.62]},     // 6. Primer plano Padre y Nino (Regla 42)
        {t: 30000, de: [L(6), 640, 1.0],  a: [L(6), 620, 1.08]},     // 7. Ciudad desde arriba
    ], duracion),
    objetos: [
        // --- Lugar 0: Ropero Real ---
        fondoEn("Fondo: ropero", L(0)),
        vineta(L(0), 640, 0.35),
        {instancia: "Espejo real", nombre: "espejo_0", en: [L(0) + 175, SUELO + 18], escala: 1.25, plano: 0},
        ...fig("Emperador (gala)", "emp_gala_0", L(0) - 65, [[0, "Admirar"]], {escala: 1.48, plano: 1}),

        // --- Lugar 1: Salon del Trono ---
        fondoEn("Fondo: trono", L(1)),
        vineta(L(1), 640, 0.32),
        ...fig("Forastero alto", "for_alto_1", L(1) - 180, [[5000, "Reverencia"]], {escala: 1.38, plano: 1}),
        ...fig("Forastero bajo", "for_bajo_1", L(1) - 40, [[5000, "Reverencia"]], {escala: 1.38, plano: 1}),
        ...fig("Ministro sabio", "ministro_1", L(1) + 175, [[5000, "Asombro"]], {escala: 1.42, espejo: true, plano: 1}),

        // --- Lugar 2: Taller de Noche ---
        fondoEn("Fondo: taller", L(2)),
        vineta(L(2), 640, 0.48),
        {instancia: "Telar vacio", nombre: "telar_2", en: [L(2) - 10, SUELO + 12], escala: 1.32, plano: 0},
        ...fig("Forastero alto", "for_alto_2", L(2) - 205, [[10000, "Tejer"]], {escala: 1.35, plano: 1}),
        ...fig("Forastero bajo", "for_bajo_2", L(2) + 190, [[10000, "Tejer"]], {escala: 1.35, espejo: true, plano: 1}),

        // --- Lugar 3: Calle del Desfile (Cortejo real) ---
        fondoEn("Fondo: calle", L(3)),
        vineta(L(3), 640, 0.25),
        ...fig("Emperador (ropa interior)", "emp_desf_3", L(3) + 125, [[15000, "Orgulloso"]], {escala: 1.44, plano: 2}, {y: SUELO + 45}),
        ...fig("Chambelan", "chamb_a_3", L(3) - 65, [[15000, "SostenerCola"]], {escala: 1.36, plano: 1}, {y: SUELO + 35}),
        ...fig("Chambelan", "chamb_b_3", L(3) - 195, [[15000, "SostenerCola"]], {escala: 1.36, plano: 1}, {y: SUELO + 42}),

        // --- Lugar 4: Calle del Desfile (Corte y Pueblo) ---
        fondoEn("Fondo: calle", L(4)),
        vineta(L(4), 640, 0.25),
        ...fig("Dama de la corte", "dama_4", L(4) - 180, [[20000, "Aplaudir"]], {escala: 1.38, plano: 1}, {y: SUELO + 25}),
        ...fig("Pueblo 1", "pueblo1_4", L(4) + 10, [[20000, "Aplaudir"]], {escala: 1.38, plano: 1}, {y: SUELO + 32}),
        ...fig("Pueblo 2", "pueblo2_4", L(4) + 190, [[20000, "Aplaudir"]], {escala: 1.38, espejo: true, plano: 1}, {y: SUELO + 28}),

        // --- Lugar 5: Primer plano Padre y Nino en hombros ---
        fondoEn("Fondo: calle", L(5)),
        vineta(L(5), 640, 0.28),
        ...fig("Padre y nino", "padre_nino_5", L(5) - 10, [[25000, "Senalar"]], {escala: 1.38, plano: 2}, {y: SUELO + 30}),

        // --- Lugar 6: La Ciudad desde Arriba ---
        fondoEn("Fondo: ciudad", L(6)),
        vineta(L(6), 640, 0.30),
    ],
    dialogos: [
        etiqueta("1. El ropero real y el emperador", 0, 4800),
        etiqueta("2. Salón del trono: forasteros y ministro", 5000, 9800),
        etiqueta("3. El taller de noche y el telar vacío", 10000, 14800, true),
        etiqueta("4. La calle: cortejo real", 15000, 19800),
        etiqueta("5. La corte y el pueblo", 20000, 24800),
        etiqueta("6. Padre con niño en hombros", 25000, 29800),
        etiqueta("7. La ciudad desde arriba", 30000, 34800),
    ],
};

fs.writeFileSync(path.join(DIR, "escena_galeria.json"), JSON.stringify(escenaGaleria));
console.log(`Generados ${todosAssets.length} assets y escena_galeria.json en ${DIR}`);
