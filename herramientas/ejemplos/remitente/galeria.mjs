// «Sin remitente», fase 3: galeria de lugares y objetos (un plano de 2,5 s por lugar) y galeria de personajes.
//   node herramientas/ejemplos/remitente/galeria.mjs  ->  galeria_lugares.json, galeria_personajes.json
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {texto} from "../enfield/base.mjs";
import {montar} from "../cueva/montar.mjs";
import {G, R, pista, r1, ESTILO_ESCENA} from "../vuelo143/mundo.mjs";
import {vineta} from "../comun/luz.mjs";
import {PISO, ent, terraza, living, esquina, fondoBalanza, plaza, vereda, caja, balanza, espejo, frasco, tacho, mesa, bicicleta} from "./mundo.mjs";
import {PERSONAS, persona, ciclista} from "./personajes.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const D = 2500;
const ROT = {fuente: "sans", sombra: "rgba(0,0,0,0.85)", resplandor: 8, entrada: 200, vertical: "centro", color: "#ffffff"};
const rotulo = (s, a, b) => texto(s, a, b, 0.06, 30, ROT);
const fijo = {de: [360, 640, 1], a: [360, 640, 1]};

const lugares = [
    ["Terraza (escena 1)", (d) => terraza(d)],
    ["Living (escena 2)", (d) => [...living(d), caja("caja", d, [300, 960])]],
    ["Esquina con el tacho (escena 5)", (d) => [...esquina(d), caja("caja_tacho", d, [292, 846], {e: 0.8, brillo: (t) => 1 - ent(t, 600, 2000)})]],
    ["La balanza (escena 4)", (d) => [...fondoBalanza(d), balanza("bal", d, 360, 560, (t) => 8 * Math.sin(t / 700), {izq: [caja("bal_caja", d, [0, -32], {e: 0.9})], der: [espejo("bal_espejo", d, 0, -56, 0.9)]})]],
    ["Plaza (escena 6)", (d) => [...plaza(d), bicicleta("bici", d, 360, 1040, 1.1, (t) => t * 0.3)]],
    ["Vereda y puerta (escena 7)", (d) => [...vereda(d, {puerta: (t) => ent(t, 800, 2000)}), caja("caja_umbral", d, [440, 966], {brillo: () => 0.6})]],
    ["Objetos: frasco, mesa, caja con luz propia", (d) => [...fondoBalanza(d), frasco("frasco", d, 200, 470, (t) => 0.2 + 0.8 * ent(t, 200, 2200)), caja("caja_luz", d, [520, 480], {e: 1.4, brillo: () => 1}), mesa("mesa", d, 360, 1010, 1.2)]]];
const gl = montar("Sin remitente · Galería de lugares", lugares.map(([, f]) => ({dur: D, objs: f, ...fijo})),
    {dialogos: (p, t, k) => [rotulo(lugares[k][0], t + 100, t + D - 100)], estilo: ESTILO_ESCENA}).escena;

// personajes: de a dos o tres por plano, sobre la terraza oscurecida
const grupos = [
    ["Quien regala · la que recibe", (d) => [persona("quien", d, 200, PISO, {}), persona("otra", d, 520, PISO, {espejo: true})]],
    ["La tercera persona · quien compra", (d) => [persona("tercera", d, 200, PISO, {}), persona("compra", d, 520, PISO, {espejo: true})]],
    ["Quien mira de lejos · familia", (d) => [persona("mira", d, 170, PISO, {bolsillos: true}), persona("madre", d, 470, PISO, {espejo: true, e: 1.3}), persona("nena", d, 600, PISO, {espejo: true, e: 0.8})]],
    ["El niño en su primera bicicleta", (d) => [ciclista("nino", d, (t) => 200 + t * 0.1, PISO, 1.8)]]];
const gp = montar("Sin remitente · Galería de personajes", grupos.map(([, f]) => ({dur: 3000, objs: (d) => [...terraza(d), R("velo", -400, -400, 1120, 1700, "#000000", {opacidad: 0.35}), ...f(d).flat(), vineta("vin2", 0.3)], ...fijo})),
    {dialogos: (p, t, k) => [rotulo(grupos[k][0], t + 100, t + 2900)], estilo: ESTILO_ESCENA}).escena;

for (const [f, e] of [["galeria_lugares.json", gl], ["galeria_personajes.json", gp]]) { fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.duracion, "ms,", e.objetos.length, "objetos"); }
