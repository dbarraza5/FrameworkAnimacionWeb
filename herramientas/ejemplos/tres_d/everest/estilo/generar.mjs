// "La otra mitad del camino" (Everest 1996) en 3D (documento/planeacion_everest.md), fase 2: PRUEBA DE ESTILO.
// Vertical 9:16. La cresta de la cumbre como TERRENO (solido nuevo: malla de alturas con luz por cara),
// un mar de nubes que tapa las laderas bajas, picos lejanos mas palidos, banderas de oracion en la
// cima y dos alpinistas de CARTON (Hall en rojo, Hansen en azul) que suben por la cresta. Nieve que
// vuela de la cumbre (penacho) y copos cerca de la camara. Rotulos pegados a la pantalla.
//   node herramientas/ejemplos/tres_d/everest/estilo/generar.mjs   -> asset_01.json, asset_02.json, escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {cargarMotor} from "../../../../lib/motor.mjs";
import {alpinista} from "../mundo.mjs";

const {alturaTerreno} = (await cargarMotor()).Solidos;

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 6000;
const r1 = (v) => Math.round(v * 10) / 10;
// escala: un alpinista mide ~235 px = 1,75 m -> 1 m ~ 134 px

// paleta fria: azules, blancos y la roca gris azulada; los trajes, colores fuertes
const C = {cieloAlto: "#16294a", cieloMedio: "#3b5f8e", horizonte: "#b7cde3", nieve: "#e4ecf5", roca: "#3a4558",
    nube: "#eef3f9", lejos: "#bccbdd", rocaLejos: "#8394ad", hall: "#d8312b", hansen: "#2d6fd1"};

// ---- la cresta: tabla de alturas calculada aqui (una V que sube hacia la cumbre, sobre las nubes) ----
const NUBES = 2900;                       // altura del mar de nubes (todo lo de abajo queda plano y blanco)
const ANCHO = 12000, FONDO = 8000, N = 48;
const zCresta = (x) => 4000 + 300 * Math.sin(x / 2500);
const alturaCresta = (x) => {               // sube suave hasta la cumbre (x = 3500) y cae despues
    if (x <= 3500) return 3600 + 800 * Math.pow((x + 6000) / 9500, 1.6);
    return 4400 - 600 * Math.pow((x - 3500) / 2500, 1.3);
};
// costillas de roca que bajan por la ladera (donde la pendiente pasa de 51 grados, la cara es roca)
const ondula = (x, z) => 150 * Math.pow(Math.abs(Math.sin(x / 520 + z / 1900)), 3) + 70 * Math.sin(x / 290 - z / 410);
function alturaCrestaEn(x, z) {
    const d = z - zCresta(x), pend = d < 0 ? 1.05 : 1.6;      // cara sur (hacia la camara) menos empinada
    const h = alturaCresta(x) - pend * Math.abs(d);
    // rugosidad solo en la roca y la nieve (el mar de nubes queda liso)
    return h <= NUBES ? NUBES : Math.max(NUBES, h + (Math.abs(d) > 120 ? ondula(x, z) : 0) * Math.min(1, (h - NUBES) / 300));
}
const tabla = (ancho, fondo, n, f) => Array.from({length: n + 1}, (_, j) => Array.from({length: n + 1}, (_, i) => r1(f(-ancho / 2 + ancho * i / n, fondo * j / n))));
const CRESTA = {tipo: "terreno", ancho: ANCHO, fondo: FONDO, cuadros: N, alturas: tabla(ANCHO, FONDO, N, alturaCrestaEn),
    bandas: [[0, C.nube], [NUBES + 20, C.nieve]], roca: {color: C.roca, pendiente: 51}};

// ---- picos lejanos, al norte, detras de la cresta (mas bajos: asoman sobre las nubes) ----
// el terreno va en x = LEJOS_X (centro) y z = LEJOS_Z (borde cercano); los picos, en coordenadas locales
const LEJOS_X = 4000, LEJOS_Z = 8000, LANCHO = 60000, LFONDO = 40000, LN = 56;
const PICOS_LEJOS = [[-3500, 2600, 1480, 2700], [-15000, 9000, 1350, 2600], [-6500, 5000, 950, 1900], [2500, 14000, 1500, 3000], [10500, 6500, 1100, 2200], [-9000, 24000, 1450, 3200], [16000, 21000, 1500, 3000], [23000, 11000, 1150, 2400], [6000, 30000, 1300, 3400]];
function alturaLejos(x, z) {
    let h = 0;
    for (const [px, pz, alto, radio] of PICOS_LEJOS) {
        const d = Math.hypot(x - px, (z - pz) * 1.2) / radio;
        if (d < 1) h = Math.max(h, alto * (1 - d) * (1 - 0.25 * d));
    }
    return h > 0 ? NUBES + h + 60 * Math.sin(x / 700) * Math.sin(z / 600) * Math.min(1, h / 200) : NUBES;
}
const MONTES = {tipo: "terreno", ancho: LANCHO, fondo: LFONDO, cuadros: LN, alturas: tabla(LANCHO, LFONDO, LN, alturaLejos),
    bandas: [[0, C.nube], [NUBES + 20, C.lejos]], roca: {color: C.rocaLejos, pendiente: 50}};

// un punto sobre la superficie de la cresta (el terreno esta en el origen: local = mundo)
const sobre = (x, z) => [x, -alturaTerreno(CRESTA, x, z), z];

// ---- alpinistas: caminan por la cresta (claves x, y, z cada 200 ms siguiendo la superficie) ----
function recorrido(x0, x1, dz) {
    const K = {x: [], y: [], z: []};
    for (let t = 0; t <= DUR; t += 200) {
        const x = x0 + (x1 - x0) * t / DUR, z = zCresta(x) + dz, [, y] = sobre(x, z);
        K.x.push([t, r1(x)]); K.y.push([t, r1(y)]); K.z.push([t, r1(z)]);
    }
    return K;
}
const HALL = recorrido(2850, 3010, -60), HANSEN = recorrido(2380, 2480, -60);
const inicio = (K) => [K.x[0][1], K.y[0][1]];

// ---- cumbre: banderas de oracion (carton) entre dos postes ----
const CIMA = sobre(3500, zCresta(3500) - 30);
const COLORES_BANDERA = ["#2f6fd6", "#f2f2ee", "#d6332b", "#2f9a4e", "#f2c230"];
const banderas = {nombre: "banderas", en: [CIMA[0], CIMA[1]], z: CIMA[2], partes: [
    {nombre: "poste_a", rect: [-120, -150, -114, 0], color: "#5b4a3a", borde: "rgba(0,0,0,0)"},
    {nombre: "poste_b", rect: [114, -110, 120, 0], color: "#5b4a3a", borde: "rgba(0,0,0,0)"},
    {nombre: "cuerda", poligono: [[-117, -148], [0, -118], [117, -108], [117, -106], [0, -116], [-117, -146]], color: "#2b2b2b", borde: "rgba(0,0,0,0)"},
    ...Array.from({length: 9}, (_, k) => {
        const x = -100 + k * 25, y = -146 + (k < 5 ? k * 6.5 : 26 + (k - 4) * 2.2);
        return {nombre: `bandera_${k}`, en: [x, y], pivote: [0, 0], poligono: [[-9, 0], [9, 0], [10, 20], [-8, 21]], color: COLORES_BANDERA[k % 5], borde: "rgba(0,0,0,0)",
            bucle: "repetir", claves: {rotacion: [[0, -6, "suave"], [600 + k * 23, 7, "suave"], [1400, -6]]}};
    }),
]};

const objetos = [
    // cielo frio: carton enorme al fondo. Tiene que quedar MAS LEJOS que el punto mas lejano de los
    // terrenos (se ordenan por su borde lejano); si no, el cielo se dibuja despues y los tapa
    {nombre: "cielo", en: [0, -2000], z: 150000, rect: [-240000, -240000, 240000, 40000],
        degradado: {tipo: "lineal", de: [0, -75000], a: [0, -5000], colores: [[0, C.cieloAlto], [0.55, C.cieloMedio], [1, C.horizonte]]}},
    {nombre: "montes_lejanos", en: [LEJOS_X, 0], z: LEJOS_Z, solido: MONTES, color: C.lejos},
    {nombre: "cresta", en: [0, 0], z: 0, solido: CRESTA, color: C.nieve},
    banderas,
    {instancia: "Alpinista rojo (estilo)", nombre: "hall", en: inicio(HALL), z: HALL.z[0][1], acciones: [[0, "Subir"]], claves: HALL},
    {instancia: "Alpinista azul (estilo)", nombre: "hansen", en: inicio(HANSEN), z: HANSEN.z[0][1], acciones: [[0, "Subir"]], claves: HANSEN},
    // franja del rotulo, pegada a la pantalla (px del cuadro 720 x 1280)
    {nombre: "franja_rotulo", en: [360, 170], pantalla: true, rect: [-310, -58, 310, 58], color: "rgba(10, 20, 38, 0.72)", borde: "rgba(0,0,0,0)"},
];

// nieve que vuela: el penacho de la cumbre (suave, pocas) y rafagas a ras de la cresta
const penacho = {tipo: "particulas", nombre: "penacho", en: [CIMA[0] + 60, CIMA[1] - 60], z: CIMA[2] + 40, inicio: -3000, fin: DUR, tasa: 9, vida: 3800,
    velocidad: 520, angulo: -4, dispersion: 14, gravedad: -10, tam_ini: 60, tam_fin: 420, color_ini: "#ffffff", color_fin: "#dbe6f2", suave: "si", opacidad: 0.4, sonido: "no_lleva"};
const rafaga = (n, x, dz, k) => {
    const [px, py, pz] = sobre(x, zCresta(x) + dz);
    return {tipo: "particulas", nombre: n, en: [r1(px), r1(py - 20)], z: r1(pz), inicio: -2500, fin: DUR, tasa: 40, vida: 2200,
        velocidad: 300 + 40 * k, angulo: -3, dispersion: 18, gravedad: 20, tam_ini: 3, tam_fin: 2, color_ini: "#ffffff", color_fin: "#e2ecf6", opacidad: 0.85, sonido: "no_lleva"};
};
const efectos = [penacho, rafaga("rafaga_1", 1900, -200, 0), rafaga("rafaga_2", 2400, -350, 1), rafaga("rafaga_3", 2100, -40, 2), rafaga("rafaga_4", 2700, -120, 3)];

// camara: a la altura de la cresta, del lado sur, un poco abajo de los alpinistas; avanza y gira apenas
const H0 = HALL.y[0][1];
const escena = {
    tipo: "escena", nombre: "Everest 3D: estilo", duracion: DUR, sonido: "no_lleva",
    tres_d: {cerca: 40, lejos: 200000, luz: {direccion: [-0.45, 0.85, 0.3], color: "#eef4ff", intensidad: 0.62, ambiente: 0.4, cartones: true}},
    // camara arriba y al sur de los alpinistas, mirando hacia abajo: debajo de ellos, la caida al mar de
    // nubes; detras de la cresta, las nubes del norte con los picos lejanos (mas bajos que la cumbre)
    camara: {tamano: [720, 1280], centro: [1650, H0 - 650], z: r1(zCresta(1650) - 1150), fov: 36, mira: [2950, H0 + 40, zCresta(2950) + 250],
        claves: {x: [[0, 1650, "suave"], [DUR, 2050]], z: [[0, r1(zCresta(1650) - 1150), "suave"], [DUR, r1(zCresta(2050) - 1000)]]}},
    objetos, efectos,
    dialogos: [
        {estilo: "texto", texto: "EVEREST · 10 DE MAYO DE 1996", desde: 0, hasta: DUR, en: {cuadro: [0.5, 0.115]}, tamano: 30, color: "#ffffff", alinear: "centro", velocidad: 0, entrada: 0},
        {estilo: "texto", texto: "8.849 m · 14:00", desde: 0, hasta: DUR, en: {cuadro: [0.5, 0.16]}, tamano: 40, color: "#ffd166", alinear: "centro", velocidad: 0, entrada: 0},
    ],
};

fs.writeFileSync(path.join(DIR, "asset_01.json"), JSON.stringify(alpinista("Alpinista rojo (estilo)", C.hall), null, 1));
fs.writeFileSync(path.join(DIR, "asset_02.json"), JSON.stringify(alpinista("Alpinista azul (estilo)", C.hansen), null, 1));
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${objetos.length} objetos, ${efectos.length} efectos; cima en ${CIMA.map(Math.round)}`);
