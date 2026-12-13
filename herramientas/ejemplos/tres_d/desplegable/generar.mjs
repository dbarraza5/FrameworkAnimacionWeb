// "Desplegable" (documento/planeacion_desplegable.md, fase 3): la animacion completa, ~35 s.
//   1. El escritorio (0-5 s): se enciende la lampara; el libro cerrado; la camara se acerca.
//   2. Se abre (5-10 s): la tapa gira sobre el lomo; pasan dos hojas (frente y reverso de color).
//   3. Se despliega (10-18 s): se levantan arboles, cartel, casitas y un puente; la camara orbita.
//   4. Adentro del cuento (18-28 s): la camara baja entre las casitas; un avion de papel cruza con
//      estela; la vecina (de espaldas) se da vuelta y habla; la luz se vuelve de atardecer.
//   5. Buenas noches (28-35 s): se encienden las ventanas, luciernagas; todo se pliega, el libro
//      se cierra, la camara se aleja (zoom de lente) y se apaga la lampara.
//   node herramientas/ejemplos/tres_d/desplegable/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {PALETAS, PISO, LIBRO, PAGINA, fondo, lampara, arbol, cartel, casita} from "./mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const P = PALETAS.calido;
const DUR = 35000;
const D0 = 640 / Math.tan(22.5 * Math.PI / 180);
const lleno = (color) => ({color, borde: color});
const {ancho: AN, fondo: FO, alto: AL} = LIBRO;
const ARRIBA = -(AL + 4);                     // cara de arriba de las hojas, relativa a los pies del libro

// ---------------- tiempos ----------------
const T = {luz: 1200, abre: 5000, abierto: 6800, hoja1: 7000, hoja2: 7900, despliega: 10000, adentro: 18000,
    avion: 19500, vuelta: 22300, atardecer: 24000, noche: 28500, pliega: 30800, cierra: 32300, cerrado: 33900, apaga: 34300};

// ---------------- libro: tapa izquierda fija, mitad derecha que se abre y dos hojas que pasan ----------------
const hoja = (nombre, frente, reverso, claves) => ({nombre, en: [AN / 2 + 1, ARRIBA - 0.5 - (nombre === "hoja_1" ? 0 : 1)], pivote: [-(AN / 2 + 1), 0],
    solido: {tipo: "caja", ancho: AN - 6, alto: 1, fondo: FO - 8, caras: {arriba: frente, abajo: reverso}}, color: P.hojas, claves});
const libro = {nombre: "libro", en: [LIBRO.x, PISO], z: LIBRO.z, piso: true, partes: [
    {nombre: "tapa_izq", en: [-AN / 2 - 2, 0], solido: {tipo: "caja", ancho: AN + 8, alto: 4, fondo: FO + 12}, color: P.tapa},
    {nombre: "hojas_izq", en: [-AN / 2, -4], solido: {tipo: "caja", ancho: AN, alto: AL, fondo: FO}, color: P.hojas},
    {nombre: "lomo", en: [0, -2], solido: {tipo: "caja", ancho: 10, alto: AL + 2, fondo: FO + 12}, color: P.lomo},
    // mitad derecha: gira sobre el lomo (rotacion 2D = giro sobre el eje z, que corre a lo largo del lomo)
    {nombre: "mitad_der", partes: [
        {nombre: "tapa_der", en: [AN / 2 + 2, 0], solido: {tipo: "caja", ancho: AN + 8, alto: 4, fondo: FO + 12}, color: P.tapa},
        {nombre: "hojas_der", en: [AN / 2, -4], solido: {tipo: "caja", ancho: AN, alto: AL, fondo: FO}, color: P.hojas},
    ], pivote: [0, ARRIBA], claves: {rotacion: [[0, -180], [T.abre, -180, "suave"], [T.abierto, 0], [T.cierra, 0, "suave"], [T.cerrado, -180]]}},
    // dos hojas sueltas: se abren con la tapa y despues pasan de derecha a izquierda
    hoja("hoja_1", "#f7e3b0", "#bcd8e8", {rotacion: [[0, -180], [T.abre, -180, "suave"], [T.abierto, 0], [T.hoja1, 0, "suave"], [T.hoja1 + 1300, -180]]}),
    hoja("hoja_2", "#f2c9c0", "#c9e3c0", {rotacion: [[0, -180], [T.abre, -180, "suave"], [T.abierto, 0], [T.hoja2, 0, "suave"], [T.hoja2 + 1300, -180]]}),
]};

// ---------------- figuras que se despliegan ----------------
// acostadas (rot_x 90: la punta hacia el fondo) hasta su turno; se levantan; al final se vuelven a
// acostar y desaparecen antes de que se cierre el libro. Ocultas mientras el libro esta cerrado.
const VISIBLE = [[0, 0, "mantener"], [T.abierto - 200, 1, "mantener"], [T.pliega + 1100, 1, "mantener"], [T.pliega + 1200, 0]];
const desplegar = (t0, dur = 650) => ({
    rot_x: [[0, 90, "mantener"], [t0, 90, "salir"], [t0 + dur, 0], [T.pliega, 0, "entrar"], [T.pliega + 1000, 90]],
    opacidad: VISIBLE,
});
const conClaves = (o, claves) => ({...o, claves: {...(o.claves || {}), ...claves}});
// ventana encendida (suma) que aparece de noche
const conLuzDeNoche = (o) => {
    const v = o.partes.find((p) => p.nombre.endsWith("_ventana"));
    o.partes.push({...v, nombre: `${o.nombre}_ventana_luz`, ...lleno("#ffd36b"), mezcla: "suma",
        claves: {opacidad: [[0, 0], [T.noche, 0, "suave"], [T.noche + 1200, 0.95]]}});
    return o;
};
const L = LIBRO.x, Z = LIBRO.z;
const figuras = [
    conClaves(arbol(P, "arbol_1", L - 255, Z - 60, 90), desplegar(T.despliega)),
    conLuzDeNoche(conClaves(casita(P, "casita_1", L - 180, Z + 55, {rot_y: 15}), desplegar(T.despliega + 600, 800))),
    conLuzDeNoche(conClaves(casita(P, "casita_2", L - 75, Z - 35, {rot_y: -12}, 0.8), desplegar(T.despliega + 1300, 800))),
    conClaves(arbol(P, "arbol_2", L + 85, Z + 75, 120), desplegar(T.despliega + 2000)),
    conClaves(cartel(P, "cartel", L + 120, Z - 75), desplegar(T.despliega + 2600)),
    conLuzDeNoche(conClaves(casita(P, "casita_3", L + 225, Z + 55, {rot_y: -20}, 0.9), desplegar(T.despliega + 3200, 800))),
    conClaves(arbol(P, "arbol_3", L + 255, Z - 70, 85), desplegar(T.despliega + 3900)),
    // puente en arco sobre el lomo
    {nombre: "puente", en: [L, PAGINA], z: Z + 95, sombra3d: {opacidad: 0.3, desenfoque: 2}, solido: {tipo: "extruir", fondo: 36,
        forma: [...Array.from({length: 9}, (_, i) => { const a = Math.PI * i / 8; return [-62 * Math.cos(a), -40 * Math.sin(a) - 6]; }),
            [62, 0], [48, 0], ...Array.from({length: 9}, (_, i) => { const a = Math.PI * (8 - i) / 8; return [-46 * Math.cos(a), -26 * Math.sin(a)]; }), [-62, 0]]},
        color: P.cartel, claves: desplegar(T.despliega + 4600, 800)},
];

// vecina de papel: frente y reverso (cara); empieza de espaldas y se da vuelta cuando pasa el avion
const vecina = {nombre: "vecina", en: [L + 40, PAGINA], z: Z + 10, rot_y: 180, sombra3d: {opacidad: 0.3, desenfoque: 2},
    claves: {...desplegar(T.despliega + 4200), rot_y: [[0, 180], [T.vuelta, 180, "suave"], [T.vuelta + 700, 360]]}, partes: [
        {nombre: "vecina_frente", cara: "frente", partes: [
            {nombre: "vecina_piernas", poligono: [[-5, -24], [5, -24], [4, 0], [-4, 0]], ...lleno("#3b3550")},
            {nombre: "vecina_vestido", poligono: [[-12, -24], [12, -24], [7, -54], [-7, -54]], ...lleno("#2f8f8a")},
            {nombre: "cabeza", en: [0, -62], circulo: {r: 8, lados: 16}, ...lleno("#f0c39f")},
            {nombre: "vecina_pelo", poligono: [[-9, -63], [-7, -71], [0, -73], [7, -71], [9, -63], [10, -52], [6, -59], [-6, -59], [-10, -52]], ...lleno("#5a3424")},
        ]},
        {nombre: "vecina_reverso", cara: "atras", partes: [
            {nombre: "vecina_piernas_r", poligono: [[-5, -24], [5, -24], [4, 0], [-4, 0]], ...lleno("#3b3550")},
            {nombre: "vecina_vestido_r", poligono: [[-12, -24], [12, -24], [7, -54], [-7, -54]], ...lleno("#257873")},
            {nombre: "vecina_nuca", en: [0, -62], circulo: {r: 9, lados: 16}, ...lleno("#5a3424")},
            {nombre: "vecina_moño", en: [0, -70], circulo: {r: 4, lados: 12}, ...lleno("#4a2a1c")},
        ]},
    ]};

// avion de papel (triangulo extruido) que cruza a lo largo, a la altura de los techos
const Y_AVION = PAGINA - 62, Z_AVION = Z + 70;
const vueloX = [[0, L - 420, "mantener"], [T.avion, L - 420, "lineal"], [T.avion + 3600, L + 460]];
const avion = {nombre: "avion", en: [L - 420, Y_AVION], z: Z_AVION, solido: {tipo: "extruir", forma: [[-26, 0], [26, -4], [-26, -12], [-18, -4]], fondo: 22},
    color: "#fbfaf5", opacidad: 0, claves: {x: vueloX,
        y: [[0, Y_AVION], [T.avion + 1200, Y_AVION - 18, "suave"], [T.avion + 2400, Y_AVION + 6, "suave"], [T.avion + 3600, Y_AVION - 10]],
        rotacion: [[0, 0], [T.avion + 1200, -6, "suave"], [T.avion + 2400, 4, "suave"], [T.avion + 3600, -3]],
        opacidad: [[0, 0, "mantener"], [T.avion, 1, "mantener"], [T.avion + 3600, 1, "mantener"], [T.avion + 3700, 0]]}};

// objetivo invisible al que mira la camara (se mueve con claves: la camara "apunta" a distintos lugares)
const CENTRO = PAGINA - 30;
const objetivo = {nombre: "objetivo", en: [L, CENTRO], z: Z, partes: [], claves: {
    x: [[0, L], [T.adentro, L, "suave"], [T.avion + 1800, L + 10, "suave"], [T.vuelta, L + 40, "suave"], [T.noche, L, "suave"], [DUR, L]],
    y: [[0, PISO - 20, "suave"], [T.abre, CENTRO], [T.adentro, CENTRO, "suave"], [T.adentro + 3000, PAGINA - 45], [T.noche, PAGINA - 45, "suave"], [T.cierra, PISO - 30]],
    z: [[0, Z], [T.adentro, Z, "suave"], [T.adentro + 3000, Z + 30], [T.noche, Z + 30, "suave"], [T.cierra, Z]],
}};

// ---------------- camara: posicion (x, altura, z) y zoom de lente al final ----------------
const camZ = (zMundo) => Math.round(zMundo + D0);          // z de la camara = su posicion + D0
const camara = {
    centro: [L, 150], mira: "objetivo",
    claves: {
        x: [[0, L - 60, "suave"], [T.abre, L, "suave"], [T.despliega, L, "suave"], [T.despliega + 4000, L + 380, "suave"],
            [T.adentro, L + 120, "suave"], [T.adentro + 3000, L - 120, "suave"], [T.vuelta, L - 60, "suave"], [T.noche, L - 40, "suave"], [DUR, L - 40]],
        y: [[0, 150, "suave"], [T.abre, 110, "suave"], [T.despliega, 90, "suave"], [T.adentro, 170, "suave"], [T.adentro + 3000, PAGINA - 70, "suave"],
            [T.noche, PAGINA - 60, "suave"], [T.cierra, 120, "suave"], [DUR, 100]],
        z: [[0, camZ(-900), "suave"], [T.abre, camZ(-500), "suave"], [T.despliega, camZ(-420), "suave"], [T.despliega + 4000, camZ(-300), "suave"],
            [T.adentro, camZ(-250), "suave"], [T.adentro + 3000, camZ(Z - 300), "suave"], [T.noche, camZ(Z - 330), "suave"], [T.cierra, camZ(-450), "suave"], [DUR, camZ(-650)]],
        fov: [[0, 45], [T.noche, 45, "suave"], [DUR, 62]],
    },
};

// lampara: el foco se enciende y se apaga
const lamp = lampara(P, L - 330, Z + 160);
lamp.partes.find((p) => p.nombre === "foco").claves = {opacidad: [[0, 0, "mantener"], [T.luz, 0.9, "mantener"], [T.apaga, 0.9, "salir"], [T.apaga + 300, 0]]};

const escena = {
    tipo: "escena", nombre: "Desplegable", duracion: DUR, sonido: "no_lleva",
    tres_d: {cerca: 20, luz: {direccion: [0.5, 1, 0.9], color: P.luz, cartones: true, claves: {
        intensidad: [[0, 0, "mantener"], [T.luz, 0, "salir"], [T.luz + 300, 0.7], [T.atardecer, 0.7, "suave"], [T.atardecer + 3000, 0.6],
            [T.noche, 0.6, "suave"], [T.noche + 2000, 0.22], [T.apaga, 0.22, "salir"], [T.apaga + 300, 0]],
        ambiente: [[0, 0.05, "mantener"], [T.luz, 0.05, "salir"], [T.luz + 300, 0.45], [T.atardecer, 0.45, "suave"], [T.atardecer + 3000, 0.38],
            [T.noche, 0.38, "suave"], [T.noche + 2000, 0.16], [T.apaga, 0.16, "salir"], [T.apaga + 300, 0.03]],
        direccion: [[0, [0.5, 1, 0.9]], [T.atardecer, [0.5, 1, 0.9], "suave"], [T.atardecer + 3000, [0.95, 0.5, 0.55]]],
    }}},
    camara,
    objetos: [...fondo(P), lamp, libro, ...figuras, vecina, avion, objetivo],
    efectos: [
        // estela del avion (a su profundidad)
        {tipo: "particulas", nombre: "estela", en: [L - 446, Y_AVION - 4], z: Z_AVION, claves: {x: vueloX.map(([t, x, i]) => (i ? [t, x - 26, i] : [t, x - 26]))},
            inicio: T.avion, fin: T.avion + 3600, tasa: 30, vida: 700, velocidad: 8, angulo: 180, dispersion: 30, gravedad: 0,
            tam_ini: 3, tam_fin: 9, color_ini: "#ffffff", color_fin: "#f3e7d0", suave: "si", opacidad: 0.7},
        // luciernagas de noche
        {tipo: "particulas", nombre: "luciernagas", en: [L, PAGINA - 20], z: Z, inicio: T.noche, fin: T.cierra, tasa: 8, vida: 2600,
            velocidad: 10, angulo: -90, dispersion: 180, gravedad: -4, tam_ini: 4, tam_fin: 3, color_ini: "#fff3a0", color_fin: "#ffcf4a",
            modo: "remolino", radio: 240, alto: 90, suave: "si", mezcla: "suma", opacidad: 0.95},
    ],
    dialogos: [{quien: "vecina", texto: "¡Otra vez ese avión!", desde: T.vuelta + 700, hasta: T.vuelta + 3200}],
};

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${escena.objetos.length} objetos, ${DUR / 1000} s`);
