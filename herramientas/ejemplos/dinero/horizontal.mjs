// Version HORIZONTAL 16:9 (YouTube) de "¿Que es el dinero?", DESPUES de las voces y el sonido (voces.mjs --reubicar y
// sonido.mjs): lee escena_N.voces.json y escribe escena_N.horizontal.json con la misma animacion, voces, musica y efectos,
// y otra camara: 1280 x 720, el mismo centro y un zoom menor (FAC) para que entre mas a los lados. AJUSTES corrige a mano
// las escenas que lo necesitan (por tramo de tiempo: [desde, hasta, {dx, dy, zoom}]).
//   node herramientas/ejemplos/dinero/horizontal.mjs
// (No se usa "formatos" dentro de la escena porque voces.mjs --reubicar corre los tiempos de la escena base y no los del
// parche; aqui la camara horizontal sale de la vertical ya corrida.)
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const FAC = 0.72, ZMIN = 0.8;   // ZMIN: que no se aleje tanto que se vea el borde de los fondos (2200 de ancho)
const AJUSTES = {};      // n -> [[desde, hasta, {dx, dy, zoom}]]
// cambios de composicion solo para 16:9 (n -> funcion que recibe la escena horizontal y la modifica)
const COMPOSICION = {
    // cierre: en vertical todo se apila al centro; en horizontal se abre a los lados (pedido del usuario: "parece vacio
    // los laterales"): orbita mas ancha, el papa y el nino mas afuera y mas grandes, confeti en todo el ancho, y a cada
    // lado una pila de lingotes / saco en el suelo y billetes que suben flotando.
    9: (h) => {
        const O = (n) => h.objetos.find((o) => o.nombre === n), luz = O("cierre_luz"), cx = luz.en[0], t0 = luz.claves.opacidad[1][0];
        const abrir = (o, f) => { o.en[0] = Math.round(cx + (o.en[0] - cx) * f); if (o.claves && o.claves.x) o.claves.x = o.claves.x.map(([t, v, i]) => [t, Math.round(cx + (v - cx) * f), ...(i ? [i] : [])]); };
        luz.circulo.r = luz.degradado.radio = 720;
        h.objetos.filter((o) => /^orbita/.test(o.nombre)).forEach((o) => { abrir(o, 1.75); o.claves.y = o.claves.y.map(([t, v, i]) => [t, t > t0 ? Math.round(590 + (v - 560) * 0.75) : v, ...(i ? [i] : [])]); });
        for (const [n, x] of [["papa_fin", -470], ["nino_fin", 470]]) { const o = O(n); o.en[0] = cx + x; o.escala = +(o.escala * 1.2).toFixed(3); }
        const conf = h.objetos.filter((o) => /^confeti/.test(o.nombre));
        conf.forEach((o) => abrir(o, 2.1));
        const i0 = h.objetos.indexOf(conf[0]);
        h.objetos.splice(i0, 0, ...conf.map((o, k) => { const c = JSON.parse(JSON.stringify(o)), d = 700 + (k % 3) * 233;
            c.nombre = o.nombre + "_h"; c.en[0] = Math.round(cx + ((o.en[0] - cx + 9999 * 2 + 345) % 1380) - 690);
            c.claves.y = o.claves.y.map(([t, v, i]) => [t > 0 ? t + d : t, v, ...(i ? [i] : [])]); c.claves.opacidad = o.claves.opacidad.map(([t, v, i]) => [t > 0 ? t + d : t, v, ...(i ? [i] : [])]); return c; }));
        const ap = (t) => ({opacidad: [[0, 0, "mantener"], [t, 0, "suave"], [t + 500, 1]]});
        const lados = [];
        for (const sg of [-1, 1]) {
            lados.push({instancia: "Pila de lingotes (plano)", nombre: `lado_lingotes${sg}`, en: [cx + sg * 575, 860], escala: 1.0, plano: 2, claves: ap(t0 + 500)});
            lados.push({instancia: "Saco de monedas (plano)", nombre: `lado_saco${sg}`, en: [cx + sg * 300, 870], escala: 1.0, plano: 2, claves: ap(t0 + 700)});
            ["A", "B", "C", "A"].forEach((p, k) => { const x = cx + sg * (560 + (k % 2) * 110), ts = t0 + 300 + k * 1400 + (sg > 0 ? 700 : 0);
                lados.push({instancia: `Billete detallado país ${p} (plano)`, nombre: `lado_billete${sg}_${k}`, en: [x, 900], escala: 0.28, plano: 1,
                    claves: {opacidad: [[0, 0, "mantener"], [ts, 0, "suave"], [ts + 600, 0.85, "suave"], [ts + 4800, 0.85, "suave"], [ts + 5600, 0]],
                        y: [[0, 900, "mantener"], [ts, 900], [ts + 5600, 300]], x: [[0, x, "mantener"], [ts, x, "suave"], [ts + 2800, x + sg * 40, "suave"], [ts + 5600, x]],
                        rotacion: [[0, sg * 10, "mantener"], [ts, sg * 10, "suave"], [ts + 2800, -sg * 10, "suave"], [ts + 5600, sg * 10]]}}); });
        }
        h.objetos.splice(h.objetos.indexOf(luz) + 1, 0, ...lados);
    },
};
for (let n = 1; n <= 9; n++) {
    const e = JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
    const aj = (t) => (AJUSTES[n] || []).find(([a, b]) => t >= a && t <= b)?.[2] || {};
    const K = e.camara.claves;
    // el zoom horizontal en el instante t (las claves de la camara por planos comparten los tiempos)
    const zoomEn = (t) => { const k = K.zoom.find((z) => z[0] === t) || K.zoom.reduce((a, z) => z[0] <= t ? z : a, K.zoom[0]); return Math.max(ZMIN, k[1] * FAC * (aj(t).zoom || 1)); };
    const h = {...e, nombre: `${e.nombre} (horizontal)`, zona_segura: undefined,
        camara: {tamano: [1280, 720], centro: [640, 360], claves: {
            x: K.x.map(([t, v, i]) => [t, v + (aj(t).dx || 0), ...(i ? [i] : [])]),
            // en los planos a nivel del suelo (y > 700), los pies (SUELO = 1000) quedan por encima de la franja del narrador
            // (el 22 % de abajo del cuadro): y >= 1000 - 0,28 * 720 / zoom + 15
            y: K.y.map(([t, v, i]) => { const z = zoomEn(t), y = v + (aj(t).dy || 0); return [t, Math.round(v > 700 ? Math.max(y, 1000 - 0.28 * 720 / z + 15) : y), ...(i ? [i] : [])]; }),
            zoom: K.zoom.map(([t, v, i]) => [t, +Math.max(ZMIN, v * FAC * (aj(t).zoom || 1)).toFixed(3), ...(i ? [i] : [])])}}};
    delete h.zona_segura;
    if (COMPOSICION[n]) COMPOSICION[n](h);
    fs.writeFileSync(path.join(DIR, `escena_${n}.horizontal.json`), JSON.stringify(h, null, 1));
}
console.log("escenas horizontales escritas en", DIR);
