// "27 horas": prueba de tipos de arte. Toma el gancho en papel (escena_gpapel.json, correr antes gancho_papel.mjs)
// y le cambia el estilo de imagen. Escribe escena_arte_<clave>.json (capitulo "Prueba de arte").
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const base = JSON.parse(fs.readFileSync(path.join(DIR, "escena_gpapel.json"), "utf8"));
const ESTILOS = [
    ["acuarela", "A1. Acuarela", {acuarela: {desplazar: 3, escala: 18, velocidad: 0.3, lavado: 1.5, borde: 0.5, transparencia: 0.12}, papel: {intensidad: 0.1, fibras: 0.5, escala: 1}}],
    ["comic", "A2. Cómic (semitono y tinta)", {tramado: "semitono", semitono: {celda: 5, angulo: 20, tinta: "#140c08", claro: 0.8, color: 0.96}, contorno: {grosor: 1.6, color: "#120a06", umbral: 60}}],
    ["grabado", "A3. Grabado (líneas)", {paleta: ["#120c08", "#efe2c8"], tramado: "lineas", lineas: {celda: 5, angulo: 40, cruzado: true}, contraste: 1.4, brillo: 0.2}],
    ["serigrafia", "A4. Tintas planas (serigrafía)", {paleta: ["#0c0806", "#3a2416", "#7a4a2a", "#c08a52", "#f2dcb0"], tramado: "ninguno", pixel: 1, contraste: 1.6, brillo: 0.22, contorno: {grosor: 1.4, color: "#0c0806", umbral: 50}, papel: {intensidad: 0.12, fibras: 0.6, escala: 1}}],
    ["pixel", "A5. Pixel art", {paleta: ["#0a0710", "#2a1a1a", "#5a3626", "#8e5c3a", "#d09a5c", "#f6e2b4"], tramado: "bayer4", pixel: 4, contraste: 1.25, brillo: 0.04}],
    ["ambar", "A6. Duotono ámbar", {paleta: ["#0a0604", "#6a3410", "#ffc070"], tramado: "bayer4", pixel: 2, contraste: 1.3, brillo: 0.06}],
    ["pelicula", "A7. Película vieja (documental)", {papel: {intensidad: 0.08, fibras: 0.3, escala: 1}, pantalla: {barrido: 0, curvatura: 0.03, aberracion: 1.2, ruido: 0.07, vineta: 0.5, parpadeo: 0.035}, contraste: 1.1}]];
for (const [k, nombre, estilo] of ESTILOS) {
    const e = {...base, nombre, estilo};
    fs.writeFileSync(path.join(DIR, `escena_arte_${k}.json`), JSON.stringify(e));
}
console.log(ESTILOS.map(([k]) => `escena_arte_${k}.json`).join(" "));
