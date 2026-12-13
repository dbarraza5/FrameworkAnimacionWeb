// "Desplegable" (documento/planeacion_desplegable.md): piezas del escritorio y del libro pop-up,
// con una paleta. Las usan la prueba de estilo (fase 2) y la animacion (fase 3).
// Coordenadas: la mesa en y = PISO; el libro centrado en (LIBRO.x, LIBRO.z); la cara de las
// paginas en y = PAGINA. Todo lo de papel lleva el borde del mismo color (siluetas limpias).

export const PISO = 560;
export const LIBRO = {x: 640, z: 420, ancho: 300, fondo: 230, alto: 14};
export const PAGINA = PISO - LIBRO.alto - 4;     // cara de arriba de las hojas (la tapa mide 4)

export const PALETAS = {
    calido: {
        pared: ["#1d1a22", "#2b2530"], madera: ["#6b4a32", "#634430"], lampara: "#c9a24a", foco: "#fff2c4",
        tapa: "#8a3b2e", hojas: "#f4ead5", lomo: "#6e2c22",
        arbol: ["#5f9e5a", "#4f8c4c"], tronco: "#7a5132", casa: "#f2d7a6", techo: "#d65f4a", ventana: "#3b3145",
        cartel: "#e8c35a", poste: "#7a5132", luz: "#ffe7c2",
    },
    azul: {
        pared: ["#111827", "#1b2436"], madera: ["#4a3a33", "#43342e"], lampara: "#8fa3c4", foco: "#e6f0ff",
        tapa: "#2f4f86", hojas: "#e8ecf4", lomo: "#22396a",
        arbol: ["#3f8f7a", "#357a69"], tronco: "#5a4a40", casa: "#c4d6ef", techo: "#3f5f9a", ventana: "#26304a",
        cartel: "#f0d48a", poste: "#5a4a40", luz: "#dfe9ff",
    },
};

const lleno = (color) => ({color, borde: color});
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});

export function fondo(P) {
    return [
        {nombre: "pared", en: [640, PISO], z: 2600, rect: [-6000, -6000, 6000, 200], degradado: lineal([0, -2500], [0, 0], [[0, P.pared[0]], [1, P.pared[1]]])},
        {nombre: "mesa", en: [640, PISO], z: -900, solido: {tipo: "suelo", ancho: 3400, fondo: 3200}, color: P.madera[0]},
    ];
}

// lampara de escritorio (base, poste, pantalla y foco que brilla con "suma")
export function lampara(P, x = 200, z = 300) {
    return {nombre: "lampara", en: [x, PISO], z, partes: [          // (sin sombra: es la luz)
        {nombre: "lampara_base", solido: {tipo: "cilindro", radio: 46, alto: 12, lados: 20}, color: P.lampara},
        {nombre: "lampara_poste", en: [0, -12], solido: {tipo: "caja", ancho: 10, alto: 250, fondo: 10}, color: P.lampara},
        {nombre: "lampara_brazo", en: [36, -262], solido: {tipo: "caja", ancho: 82, alto: 10, fondo: 10}, color: P.lampara},
        {nombre: "lampara_pantalla", en: [70, -212], solido: {tipo: "cilindro", radio: 42, alto: 46, lados: 20, caras: {abajo: P.foco}}, color: P.lampara},
        {nombre: "foco", en: [70, -200], circulo: {r: 26, lados: 20}, ...lleno(P.foco), mezcla: "suma", opacidad: 0.9},
    ]};
}

// el libro abierto (tapas, hojas y lomo); piso: true -> se ordena detras de lo que tiene encima
export function libro(P) {
    const {ancho, fondo, alto} = LIBRO;
    return {nombre: "libro", en: [LIBRO.x, PISO], z: LIBRO.z, piso: true, partes: [
        {nombre: "tapa_izq", en: [-ancho / 2 - 2, 0], solido: {tipo: "caja", ancho: ancho + 8, alto: 4, fondo: fondo + 12}, color: P.tapa},
        {nombre: "tapa_der", en: [ancho / 2 + 2, 0], solido: {tipo: "caja", ancho: ancho + 8, alto: 4, fondo: fondo + 12}, color: P.tapa},
        {nombre: "hojas_izq", en: [-ancho / 2, -4], solido: {tipo: "caja", ancho, alto, fondo}, color: P.hojas},
        {nombre: "hojas_der", en: [ancho / 2, -4], solido: {tipo: "caja", ancho, alto, fondo}, color: P.hojas},
        {nombre: "lomo", en: [0, -2], solido: {tipo: "caja", ancho: 10, alto: alto + 2, fondo: fondo + 12}, color: P.lomo},
    ]};
}

// figuras de papel paradas sobre la pagina (cartones)
export function arbol(P, nombre, x, z, alto = 110, extra = {}) {
    const a = alto, c = P.arbol[nombre.length % 2];
    return {nombre, en: [x, PAGINA], z, sombra3d: {opacidad: 0.3, desenfoque: 2}, ...extra, partes: [
        {nombre: `${nombre}_tronco`, rect: [-a * 0.05, -a * 0.25, a * 0.05, 0], ...lleno(P.tronco)},
        {nombre: `${nombre}_copa`, poligono: [[-a * 0.32, -a * 0.2], [a * 0.32, -a * 0.2], [a * 0.16, -a * 0.55], [a * 0.26, -a * 0.55], [0, -a], [-a * 0.26, -a * 0.55], [-a * 0.16, -a * 0.55]], ...lleno(c)},
    ]};
}

export function cartel(P, nombre, x, z, extra = {}) {
    return {nombre, en: [x, PAGINA], z, sombra3d: {opacidad: 0.3, desenfoque: 2}, ...extra, partes: [
        {nombre: `${nombre}_poste`, rect: [-3, -70, 3, 0], ...lleno(P.poste)},
        {nombre: `${nombre}_tabla`, rect: [-34, -92, 34, -58], ...lleno(P.cartel)},
        {nombre: `${nombre}_flecha`, poligono: [[-20, -78], [8, -78], [8, -84], [20, -75], [8, -66], [8, -72], [-20, -72]], ...lleno(P.poste)},
    ]};
}

// casita de papel: pentagono extruido (techo a dos aguas) con ventana y puerta de carton en el frente
export function casita(P, nombre, x, z, extra = {}, tam = 1) {
    const w = 46 * tam, h = 48 * tam, t = 80 * tam, f = 70 * tam;
    return {nombre, en: [x, PAGINA], z, sombra3d: {opacidad: 0.35, desenfoque: 2}, ...extra, partes: [
        {nombre: `${nombre}_cuerpo`, solido: {tipo: "extruir", forma: [[-w, 0], [w, 0], [w, -h], [0, -t], [-w, -h]], fondo: f, caras: {costado: P.techo}}, color: P.casa},
        {nombre: `${nombre}_ventana`, en: [-w * 0.45, -h * 0.62], z: -f / 2 - 1, rect: [-9 * tam, -9 * tam, 9 * tam, 9 * tam], ...lleno(P.ventana)},
        {nombre: `${nombre}_puerta`, en: [w * 0.4, 0], z: -f / 2 - 1, rect: [-8 * tam, -24 * tam, 8 * tam, 0], ...lleno(P.techo)},
    ]};
}
