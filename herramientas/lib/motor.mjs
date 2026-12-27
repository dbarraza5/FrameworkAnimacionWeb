// Carga el motor REAL del editor (src/Clases) en Node. Los fuentes usan imports sin
// extension (estilo Create React App), asi que se empaquetan con esbuild en un solo
// modulo ESM, que se guarda en node_modules/.cache/autoria y se rehace solo cuando
// cambia algun fuente.
import {build} from "esbuild";
import fs from "fs";
import path from "path";
import {fileURLToPath, pathToFileURL} from "url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "../..");
const CACHE = path.join(RAIZ, "node_modules/.cache/autoria");

const ENTRADA = `
export {GestionEvento, estadisticasCacheSprites} from "./src/Clases/EditorEvento/GestionEvento.js";
export {estadisticasPoolLienzos} from "./src/Clases/EditorAnimacion/ImprimirAnimacion.js";
export * as Fisica from "./src/Clases/EditorEvento/Fisica.js";
export * as Claves from "./src/Clases/EditorEvento/Claves.js";
export * as Ik from "./src/Clases/EditorEvento/Ik.js";
export * as Agarre from "./src/Clases/EditorEvento/Agarre.js";
export * as Organico from "./src/Clases/EditorEvento/Organico.js";
export * as Ambiente from "./src/Clases/EditorEvento/Ambiente.js";
export * as Compilador from "./src/Clases/Autoria/Compilador.js";
export * as Render from "./src/Clases/Autoria/Render.js";
export * as Dialogos from "./src/Clases/EditorEvento/Dialogos.js";
export * as Estilo from "./src/Clases/EditorEvento/Estilo.js";
export * as Facetas from "./src/Clases/Autoria/Facetas.js";
export * as Capitulo from "./src/Clases/Autoria/Capitulo.js";
export * as Notas from "./src/Clases/EditorEvento/Notas.js";
export * as Estimador from "./src/Clases/Autoria/Estimador.js";
export * as Generadores from "./src/Clases/Autoria/Generadores.js";
export * as Descompilador from "./src/Clases/Autoria/Descompilador.js";
export * as Pista from "./src/Clases/Sonido/Pista.js";
export * as Seguimiento from "./src/Clases/Sonido/Seguimiento.js";
export * as Onda from "./src/Clases/Sonido/Onda.js";
export * as Guias from "./src/Clases/EditorEvento/Guias.js";
export * as Tres from "./src/Clases/Tres/Proyeccion.js";
export * as Solidos from "./src/Clases/Tres/Solidos.js";
export * as Rasterizador from "./src/Clases/Tres/Rasterizador.js";
export * as Mat4 from "./src/Clases/Tres/Mat4.js";
export {default as ControlObjetosLienzo} from "./src/Clases/EditorEvento/ControlObjetosLienzo.js";
`;

function ultimaModificacion(dir) {
    let t = 0;
    for (const e of fs.readdirSync(dir, {withFileTypes: true})) {
        const p = path.join(dir, e.name);
        t = Math.max(t, e.isDirectory() ? ultimaModificacion(p) : fs.statSync(p).mtimeMs);
    }
    return t;
}

let cargado = null;

export async function cargarMotor() {
    if (cargado) return cargado;
    fs.mkdirSync(CACHE, {recursive: true});
    const salida = path.join(CACHE, "motor.mjs");
    const fuentes = ultimaModificacion(path.join(RAIZ, "src/Clases"));
    if (!fs.existsSync(salida) || fs.statSync(salida).mtimeMs < fuentes) {
        const temporal = path.join(CACHE, `motor.${process.pid}.${Date.now()}.tmp.mjs`);
        await build({
            stdin: {contents: ENTRADA, resolveDir: RAIZ, loader: "js"},
            bundle: true, platform: "node", format: "esm", outfile: temporal, logLevel: "error",
            // el motor no necesita React ni el DOM; si algun modulo los importa, que falle claro
            external: ["react", "react-dom"],
        });
        // atomico: varias herramientas (o archivos de prueba en paralelo) pueden rehacerlo a la vez
        fs.renameSync(temporal, salida);
    }
    // el motor escribe mucho por console.log: silenciarlo salvo con DEBUG=1
    if (!process.env.DEBUG) console.log = () => {};
    cargado = await import(pathToFileURL(salida).href + `?v=${fs.statSync(salida).mtimeMs}`);
    return cargado;
}
