// «Sin remitente», prueba de personajes con el diseño de "El tornillo" (regla 57). Genera prueba_personajes.json (4 planos de 1 s):
//   1. A: papel tal cual en la terraza de noche     2. B: papel con la luz de la noche (velo azul + luz cálida en las caras)
//   3. las caras: neutra, ilusión, alegre, risa, sorpresa, duda, triste    4. de frente (regla 60): quien mira, ella y la nena
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {montar} from "../cueva/montar.mjs";
import {R, ESTILO_ESCENA} from "../vuelo143/mundo.mjs";
import {resplandor, vineta} from "../comun/luz.mjs";
import {PISO, V, terraza, plaza, fondoBalanza, caja} from "./mundo.mjs";
import {gente, cara, frente, ponP} from "./papel.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const E = 1.75;
// mano de adelante de perfil con el brazo a rot grados (pivote del hombro en [0,-194], mano a [4,-100] del pivote... en el brazo)
const manoP = (x, y, rot, e = E, espejo = false) => { const a = rot * Math.PI / 180, dx = 4, dy = 94;
    const hx = dx * Math.cos(a) - dy * Math.sin(a), hy = -194 + dx * Math.sin(a) + dy * Math.cos(a); return [x + (espejo ? -1 : 1) * hx * e, y + hy * e]; };

const pareja = (d, luz) => { const XQ = 210, XO = 520, [mx, my] = manoP(XQ, PISO, -72), [ox, oy] = manoP(XO, PISO, -66, E, true);
    const quien = cara(gente("quien", "quien", {brazo_d: -72}), d, "ilusion");
    const otra = cara(gente("otra", "otra", {brazo_d: -66, brazo_i: -60}), d, "sorpresa");
    return [...terraza(d), caja("caja", d, [(mx + ox) / 2, (my + oy) / 2 - 6], luz ? {brillo: () => 0.6} : {}), ...ponP(quien, XQ, PISO), ...ponP(otra, XO, PISO, {espejo: true}),
        ...(luz ? [R("noche", -400, -400, 1120, 1700, "#34467a", {mezcla: "multiplicar", opacidad: 0.55}),
            resplandor("luz_q", XQ + 20, PISO - 400, 160, V.calido, 0.35), resplandor("luz_o", XO - 20, PISO - 380, 160, V.calido, 0.35),
            resplandor("luz_caja", (mx + ox) / 2, my, 200, V.calido, 0.4)] : []), vineta("vin_e", 0.5, [360, 760])]; };

const caras = (d) => { const lista = ["neutra", "ilusion", "alegre", "risa", "sorpresa", "duda", "triste"];
    return [...fondoBalanza(d), ...lista.flatMap((g, k) => ponP(cara(gente(k % 2 ? "otra" : "quien", `c${k}`), d, g), k < 4 ? 105 + k * 170 : 190 + (k - 4) * 170, k < 4 ? 1320 : 1680, {e: 2.6, sombra: false}))]; };

const deFrente = (d) => [...plaza(d), ...ponP(frente("f_mira", "mira", {bolsillos: true, mira: 1, gesto: "paz"}), 170, 1060),
    ...ponP(frente("f_otra", "otra", {gesto: "alegre"}), 380, 1060), ...ponP(frente("f_nena", "nena", {gesto: "alegre", mira: -1}), 560, 1060)];

const planos = [{dur: 1000, objs: (d) => pareja(d, false), de: [360, 760, 1.15], a: [360, 760, 1.15]},
    {dur: 1000, objs: (d) => pareja(d, true), de: [360, 760, 1.15], a: [360, 760, 1.15]},
    {dur: 1000, objs: caras, de: [360, 880, 1.0], a: [360, 880, 1.0]},
    {dur: 1000, objs: deFrente, de: [360, 820, 1.2], a: [360, 820, 1.2]}];
const e = montar("Prueba de personajes (papel)", planos, {estilo: ESTILO_ESCENA}).escena;
fs.writeFileSync(path.join(DIR, "prueba_personajes.json"), JSON.stringify(e)); console.log("prueba_personajes.json", e.objetos.length, "objetos");
