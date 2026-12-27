// Fase F de mejoras v2: arma el catalogo de gestos (herramientas/movimiento/gestos/<nombre>.json) desde las grabaciones
// descargadas en herramientas/movimiento/fuentes/ (fuera del repositorio).
//   node herramientas/movimiento/catalogo.mjs            -> convierte todos los de GESTOS
//   node herramientas/movimiento/catalogo.mjs saludar    -> solo ese
// Para agregar un gesto: buscarlo en el indice de la base (cmu-mocap-index-text.txt), pedir permiso para descargarlo,
// mirarlo con revisar.mjs (tramo y vista) y sumarlo aca.
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {leerBvh} from "./bvh.mjs";
import {convertir} from "./convertir.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const CMU = (sujeto, toma, descripcion) => ({
    archivo: `${sujeto}_${toma}.bvh`,
    fuente: `CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), toma ${sujeto}_${toma} "${descripcion}"; conversion a BVH de Bruce Hahne (cgspeed), copia en github.com/una-dinosauria/cmu-mocap`,
    licencia: "Uso libre en investigacion y en productos comerciales; no se pueden revender los datos tal cual. Agradecimiento pedido: \"The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.\"",
});

export const GESTOS = {
    saludar: {...CMU("141", "16", "Wave Hello"), vista: "frente", desde: 0.1, hasta: 2.45, error: 2},
    sentarse: {...CMU("143", "18", "Sit Down And Get Up"), vista: "perfil", desde: 0.3, hasta: 3.2, error: 1.5},
    saltar: {...CMU("13", "39", "jump"), vista: "perfil", desde: 0.1, hasta: 2.7, error: 1.5},
};

const pedidos = process.argv.slice(2);
fs.mkdirSync(path.join(DIR, "gestos"), {recursive: true});
for (const [nombre, g] of Object.entries(GESTOS)) {
    if (pedidos.length && !pedidos.includes(nombre)) continue;
    const ruta = path.join(DIR, "fuentes", g.archivo);
    if (!fs.existsSync(ruta)) { console.log(`${nombre}: falta ${ruta} (descargarlo con permiso del usuario)`); continue; }
    const b = leerBvh(fs.readFileSync(ruta, "utf8"));
    const r = convertir(b, {nombre, vista: g.vista, desde: g.desde, hasta: g.hasta, error: g.error, fuente: g.fuente, licencia: g.licencia});
    fs.writeFileSync(path.join(DIR, "gestos", `${nombre}.json`), JSON.stringify(r, null, 1));
    const n = Object.values(r.pistas).reduce((s, l) => s + l.length, 0) + r.raiz.x.length + r.raiz.y.length;
    console.log(`${nombre}: ${r.vista}, ${r.duracion} ms, ${Object.keys(r.pistas).length} partes, ${n} claves (de ${Math.round((g.hasta - g.desde) * 30) * (Object.keys(r.pistas).length + 2)} muestras)`);
}
