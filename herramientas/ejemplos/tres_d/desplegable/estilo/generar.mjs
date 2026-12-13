// Fase 2 de planeacion_desplegable.md: PRUEBA DE ESTILO. El libro abierto sobre el escritorio, con
// dos arboles, un cartel y una casita, en dos paletas (calido y azul). La camara gira un poco
// alrededor para ver volumen y sombras.
//   node herramientas/ejemplos/tres_d/desplegable/estilo/generar.mjs   -> escena_calido.json, escena_azul.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {PALETAS, PISO, LIBRO, fondo, lampara, libro, arbol, cartel, casita} from "../mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));

for (const [clave, P] of Object.entries(PALETAS)) {
    const objetos = [
        ...fondo(P),
        lampara(P, LIBRO.x - 330, LIBRO.z + 160),
        libro(P),
        casita(P, "casita", LIBRO.x - 150, LIBRO.z + 10, {rot_y: 18}),
        arbol(P, "arbol_a", LIBRO.x + 90, LIBRO.z + 50, 120),
        arbol(P, "arbol_b", LIBRO.x + 190, LIBRO.z - 20, 95),
        cartel(P, "cartel", LIBRO.x + 120, LIBRO.z - 70),
    ];
    const escena = {
        tipo: "escena", nombre: `Desplegable: estilo ${clave}`, duracion: 4000, sonido: "no_lleva",
        tres_d: {cerca: 60, luz: {direccion: [0.5, 1, 0.9], color: P.luz, intensidad: 0.7, ambiente: 0.45}},
        camara: {centro: [640, 180], z: 1100, mira: [LIBRO.x, PISO - 40, LIBRO.z], claves: {x: [[0, 520, "suave"], [4000, 760]]}},
        objetos,
    };
    fs.writeFileSync(path.join(DIR, `escena_${clave}.json`), JSON.stringify(escena, null, 1));
}
console.log("escena_calido.json, escena_azul.json");
