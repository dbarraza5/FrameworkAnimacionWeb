// «Sin remitente»: prueba del reparto ACTUAL en la técnica de papel recortado de "El tornillo" (2026-12-24).
//   prueba_moderno_A.json: sobre los lugares V3 con su luz (como está ahora)
//   prueba_moderno_B.json: lo mismo con la textura de papel en toda la imagen (como en El tornillo)
// Planos de 1 s: 1) todo el reparto en la plaza de día  2) la entrega en la terraza  3) el almacén  4) caras de cerca
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {montar} from "../cueva/montar.mjs";
import {ESTILO_ESCENA} from "../vuelo143/mundo.mjs";
import {vineta} from "../comun/luz.mjs";
import {PISO, terraza, plazaDia, almacenDentro, mostrador, compras, caja, fondoBalanza} from "./mundo.mjs";
import {persP, manoP, ponP, frente, gente, cara} from "./papel.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

const reparto = (d) => [...plazaDia(d), ...[["quien", 70, "alegre"], ["otra", 160, "risa"], ["tercera", 250, "alegre"], ["compra", 340, "neutra"], ["almacenero", 430, "alegre"],
    ["madre", 520, "alegre"], ["nena", 590, "risa"], ["nino", 650, "risa"]].flatMap(([c, x, g]) => persP(c, "r_" + c, d, x, 1080, {e: 1.25, cara: g})),
    ...ponP(frente("r_mira", "mira", {bolsillos: true, gesto: "paz"}), 360, 1240, {e: 1.25})];
const pareja = (d) => { const [qx, qy] = manoP("quien", 200, PISO, -72), [ox, oy] = manoP("otra", 530, PISO, -66, {espejo: true});
    return [...terraza(d), caja("caja", d, [(qx + ox) / 2, (qy + oy) / 2 - 6]), ...persP("otra", "otra", d, 530, PISO, {espejo: true, brazo_d: -66, brazo_i: -58, cara: "sorpresa"}),
        ...persP("quien", "quien", d, 200, PISO, {brazo_d: -72, cara: "ilusion"}), vineta("vin_e", 0.5, [360, 760])]; };
const almacen = (d) => [...almacenDentro(d), ...persP("nena", "nena", d, 40, PISO, {cara: "ilusion"}), ...persP("madre", "madre", d, 120, PISO, {brazo_d: -42, cara: "duda"}),
    ...persP("quien", "quien", d, 250, PISO, {brazo_d: -70, cara: "alegre"}), ...persP("almacenero", "almacenero", d, 600, PISO, {espejo: true, brazo_d: -66, cara: "alegre"}),
    ...mostrador(), ...compras(), vineta("vin_e", 0.45, [360, 800])];
const caras = (d) => [...fondoBalanza(d), ...[["madre", "alegre"], ["tercera", "risa"], ["nena", "sorpresa"], ["almacenero", "duda"]].flatMap(([c, g], k) =>
    ponP(cara(gente(c, "c_" + c), d, g), 120 + k * 160, c === "nena" ? 1300 : 1500, {e: c === "nena" ? 3.4 : 2.4, sombra: false}))];
const planos = [{dur: 1000, objs: reparto, de: [360, 900, 1.0], a: [360, 900, 1.0]}, {dur: 1000, objs: pareja, de: [360, 760, 1.15], a: [360, 760, 1.15]},
    {dur: 1000, objs: almacen, de: [360, 790, 1.0], a: [360, 790, 1.0]}, {dur: 1000, objs: caras, de: [360, 980, 1.0], a: [360, 980, 1.0]}];
const PAPEL = {papel: {intensidad: 0.14, fibras: 0.6, escala: 1}};
for (const [f, estilo] of [["prueba_moderno_A.json", ESTILO_ESCENA], ["prueba_moderno_B.json", PAPEL]]) {
    const e = montar("Prueba reparto actual", planos, {estilo}).escena; fs.writeFileSync(path.join(DIR, f), JSON.stringify(e)); console.log(f, e.objetos.length); }
