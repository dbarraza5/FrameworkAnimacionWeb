// Fase 2 de planeacion_3d.md: prueba de GIRO 3D DE LOS OBJETOS.
// Una placita con una pared al fondo:
//   - una PUERTA que se abre hacia la camara sobre su bisagra (rot_y de la hoja, con pivote);
//     el picaporte es hijo de la hoja y gira con ella; adentro hay luz;
//   - una CARTA que da vuelta: frente (cara: "frente") y reverso (cara: "atras");
//   - un CARTEL con forma de flecha que gira sin parar sobre su poste (de espaldas se ve espejado);
//   - un LETRERO colgante que se mece adelante y atras (rot_x sobre su borde de arriba).
// La camara se desplaza de lado a lado apuntando siempre al centro (mira).
//   node herramientas/ejemplos/tres_d/giros/generar.mjs   -> escena.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 10000, PISO = 620, Z_PARED = 500;
const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});
const lleno = (color) => ({color, borde: color});
const rombo = (cx, cy, w, h) => [[cx, cy - h], [cx + w, cy], [cx, cy + h], [cx - w, cy]];

const objetos = [];
// cielo y pared del fondo
objetos.push({nombre: "cielo", en: [640, PISO], z: 6000, rect: [-20000, -20000, 20000, 0], degradado: lineal([0, -6000], [0, 0], [[0, "#7fb6de"], [1, "#e9dcc4"]])});
objetos.push({nombre: "pared", en: [640, PISO], z: Z_PARED, rect: [-2600, -560, 2600, 0], degradado: lineal([0, -560], [0, 0], [[0, "#d8c3a0"], [1, "#b99b74"]])});
objetos.push({nombre: "zocalo", en: [640, PISO], z: Z_PARED - 1, rect: [-2600, -40, 2600, 0], ...lleno("#8d6d4c")});
// piso de baldosas: franjas a distintas z (de lejos a cerca)
for (let i = 0, z = Z_PARED; z > -800; i++, z -= 110) {
    const c = i % 2 ? "#a8a29a" : "#9a948b";
    objetos.push({nombre: `baldosa_${i}`, en: [640, PISO], z, rect: [-6000, 0, 6000, 3000], ...lleno(c)});
}

// PUERTA en la pared (un poco delante): marco, luz de adentro y la hoja con picaporte
objetos.push({nombre: "puerta", en: [260, PISO], z: Z_PARED - 4, partes: [
    {nombre: "marco", rect: [-112, -262, 112, 0], ...lleno("#5b3b24")},
    {nombre: "adentro", rect: [-96, -246, 96, 0], degradado: lineal([0, -246], [0, 0], [[0, "#ffe9a8"], [1, "#ffbe55"]])},
    {nombre: "hoja", rect: [-96, -246, 96, 0], degradado: lineal([-96, 0], [96, 0], [[0, "#8a5a36"], [1, "#a8723f"]]), pivote: [-96, 0],
        claves: {rot_y: [[0, 0], [1500, 0, "suave"], [3500, -105, "salir"], [7000, -105, "suave"], [9000, 0]]},
        partes: [
            {nombre: "tablero_a", rect: [-76, -226, 76, -140], ...lleno("#7a4c2c")},
            {nombre: "tablero_b", rect: [-76, -120, 76, -20], ...lleno("#7a4c2c")},
            // el picaporte sobresale hacia la camara (z negativa) y gira con la hoja
            {nombre: "picaporte", en: [70, -118], circulo: {r: 9, lados: 16}, ...lleno("#e2b648"), z: -8},
        ]},
]});

// CARTA que da vuelta (frente y reverso)
objetos.push({nombre: "carta", en: [640, 560], z: 200, partes: [
    {nombre: "frente", rect: [-110, -320, 110, 0], ...lleno("#fbf8f0"), cara: "frente", partes: [
        {nombre: "rombo", poligono: rombo(0, -160, 60, 90), ...lleno("#d1342f")},
        {nombre: "rombo_chico_a", poligono: rombo(-80, -290, 14, 20), ...lleno("#d1342f")},
        {nombre: "rombo_chico_b", poligono: rombo(80, -30, 14, 20), ...lleno("#d1342f")},
    ]},
    {nombre: "reverso", rect: [-110, -320, 110, 0], ...lleno("#2b4e9a"), cara: "atras", partes: [
        {nombre: "guarda", rect: [-96, -306, 96, -14], ...lleno("#3d66bd")},
        {nombre: "dibujo", poligono: rombo(0, -160, 70, 120), ...lleno("#2b4e9a")},
        // marca arriba a la izquierda: se lee bien de espaldas (no queda espejada)
        {nombre: "marca", en: [-70, -275], circulo: {r: 14, lados: 16}, ...lleno("#f2c94c")},
    ]},
], claves: {rot_y: [[0, 0], [1800, 0, "suave"], [3000, 180, "suave"], [5200, 180, "suave"], [6400, 360, "suave"], [8000, 360, "suave"], [9200, 540]]}});

// CARTEL con forma de flecha que gira sobre su poste
objetos.push({nombre: "cartel", en: [1040, PISO], z: 120, partes: [
    {nombre: "poste", rect: [-7, -330, 7, 0], ...lleno("#4a4a52")},
    {nombre: "flecha", poligono: [[0, -330], [120, -330], [120, -350], [170, -300], [120, -250], [120, -270], [0, -270]], ...lleno("#e8743b"),
        pivote: [0, -300], claves: {rot_y: [[0, 0], [4000, 360]]}, bucle: "repetir"},
]});

// LETRERO colgante que se mece (rot_x sobre su borde de arriba)
objetos.push({nombre: "letrero", en: [900, 240], z: Z_PARED - 60, partes: [
    {nombre: "barra", rect: [-80, -6, 80, 0], ...lleno("#3a3a40")},
    {nombre: "tabla", rect: [-60, 0, 60, 70], ...lleno("#2f7d5b"), pivote: [0, 0],
        claves: {rot_x: [[0, -28, "suave"], [1300, 28, "suave"]]}, bucle: "ida_vuelta",
        partes: [{nombre: "franja", rect: [-44, 26, 44, 44], ...lleno("#f4efe2")}]},
]});

const escena = {
    tipo: "escena", nombre: "Giros (3D)", duracion: DUR, sonido: "no_lleva",
    tres_d: true,
    camara: {
        centro: [640, 380],
        // de lado a lado, acercandose un poco, siempre mirando al centro de la placita
        mira: [640, 440, 260],
        claves: {
            x: [[0, 420, "suave"], [5000, 860, "suave"], [DUR, 420]],
            z: [[0, -150, "suave"], [5000, 120, "suave"], [DUR, -150]],
        },
    },
    objetos,
};

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${objetos.length} objetos`);
