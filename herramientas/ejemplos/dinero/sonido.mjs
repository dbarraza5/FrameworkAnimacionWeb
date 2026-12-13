// Efectos y musica de "¿Que es el dinero?" (fase de audio), DESPUES de las voces (voces.mjs --reubicar corre los tiempos):
// lee cada escena_N.voces.json, saca los momentos reales (cortes, acciones, opacidades, textos) y pone los clips.
// Se puede volver a correr: reemplaza los clips que no son voces.
//   node herramientas/ejemplos/dinero/sonido.mjs
// Musica: "Wallpaper" (Kevin MacLeod, incompetech.com, CC BY 4.0: hay que darle credito), continua en todo el video. El tema
// dura 3:40 y el video ~4:30: al llegar al final, vuelve a empezar con un fundido cruzado (musica() reparte los tramos).
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (n) => JSON.parse(fs.readFileSync(path.join(DIR, `escena_${n}.voces.json`), "utf8"));
const obj = (e, n) => e.objetos.find((o) => o.nombre === n);
const clip = (sonido, t, volumen, extra = {}) => ({sonido, t: Math.max(0, Math.round(t)), volumen, ...extra});
// leccion: bucle + recorte repite hasta el final de la escena; un tramo en bucle va como copias SIN bucle
const LARGO = {"Ambiente de pizzería": 5200, "Mercado antiguo": 5200};
const tramo = (sonido, t0, t1, volumen, entrada = 400, salida = 500) => {
    const L = LARGO[sonido], r = [];
    for (let t = t0; t < t1 - 50; t += L) {
        const fin = Math.min(L, t1 - t), primero = t === t0, ultimo = t + L >= t1 - 50;
        r.push(clip(sonido, t, volumen, {recorte: [0, Math.round(fin)], fundido: {entrada: primero ? entrada : 0, salida: ultimo ? salida : 0}}));
    }
    return r;
};
const cortes = (e) => (e.camara.claves.x || []).filter((k, i, l) => i > 0 && l[i - 1][2] === "mantener" && l[i - 1][0] === k[0] - 1).map((k) => k[0]);
const accion = (o, nombre) => { const a = ((o && o.acciones) || []).find((x) => x[1] === nombre); return a ? a[0] : null; };
const llega = (o, v) => { const k = ((o && o.claves && o.claves.opacidad) || []).find((k) => k[0] > 0 && Math.abs(k[1] - v) < 0.01); return k ? k[0] : null; };
const texto = (e, t) => { const d = e.dialogos.find((d) => d.texto === t); return d ? d.desde : null; };

const efectos = {
    1: (e) => { const c = cortes(e), tB = c[1], tC = c[2];       // [acercamiento al papa, el billete, de vuelta a la mesa, sepia]
        return [...tramo("Ambiente de pizzería", 0, tB, 0.22, 600, 400), ...tramo("Ambiente de pizzería", tC, e.duracion, 0.18, 400, 1500)]; },
    2: (e) => { const [tB] = cortes(e); return [...tramo("Mercado antiguo", 0, tB, 0.3, 500, 500), ...tramo("Mercado antiguo", tB, e.duracion, 0.12, 400, 500)]; },
    3: (e) => tramo("Mercado antiguo", 0, e.duracion, 0.12, 400, 500),
    4: (e) => { const t = llega(obj(e, "plata_siclo"), 1); return t ? [clip("Monedas", t + 450, 0.55)] : []; },
    5: (e) => { const [tB] = cortes(e), g = tB;     // el herrero golpea desde que aparece el taller (su accion empieza en 0)
        return [...tramo("Mercado antiguo", 0, tB, 0.18, 400, 400), ...(g !== null ? [0, 1, 2].map((k) => clip("Martillo acuñando", g + 300 + k * 1500, 0.6)) : [])]; },
    6: (e) => { const s = obj(e, "saco_hierro"), y = s && s.claves.y, tCae = y ? y[y.length - 1][0] : null; return tCae ? [clip("Monedas", tCae - 100, 0.6)] : []; },
    7: (e) => { const t = texto(e, "✕"); return t !== null ? [clip("Zas", t - 80, 0.7)] : []; },
    8: (e) => { const t = llega(obj(e, "billete_pan"), 1); return t ? [clip("Caja registradora", t - 300, 0.5)] : []; },
    9: (e) => { const c = cortes(e), tB = c[1], tC = c[5], tarjeta = obj(e, "tarjeta"), xk = tarjeta && tarjeta.claves.x;
        return [...tramo("Ambiente de pizzería", 0, tB, 0.2, 400, 500), clip("Caja registradora", 1800, 0.45),
            ...(xk ? [clip("Pitido de tarjeta", xk[xk.length - 1][0] + 100, 0.6)] : []), ...(tC ? [clip("Pop de botón", tC + 650, 0.6)] : [])]; },
};

// musica continua de punta a punta; si el video pasa el largo del tema, vuelve a empezar con un fundido cruzado
const MUSICA = "Música: Wallpaper", LTEMA = 220000, VOL = 0.2, CRUCE = 1500;
function musica(enTema, dur, primera, ultima) {
    const r = []; let t = 0, pos = enTema % LTEMA;
    while (t < dur - 50) {
        const resto = LTEMA - pos, largo = Math.min(resto, dur - t), finTema = largo === resto && t + largo < dur - 50;
        r.push(clip(MUSICA, t, VOL, {recorte: [Math.round(pos), Math.round(pos + largo)], fundido: {entrada: primera && t === 0 ? 800 : (pos === 0 ? CRUCE : 60), salida: finTema ? CRUCE : (ultima && t + largo >= dur - 50 ? 3000 : 60)}}));
        t += largo - (finTema ? CRUCE : 0); pos = 0;
    }
    return r;
}
// volumen general de los efectos (pedido del usuario: "los efectos suenan muy alto"): se multiplica a todos
const EFECTOS = 0.5;
let enTema = 0;
for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    const e = leer(n);
    if (n === 9) {   // --reubicar corre los tiempos por tramos: los textos del cierre se re-atan al clic y al final
        const d = (t) => e.dialogos.find((x) => x.texto.startsWith(t)), clic = d("¡Suscrito").desde;
        d("Suscríbete").hasta = clic;
        for (const t of ["Cosas que crees", "Próximo episodio", "¿Por qué todo sube"]) d(t).hasta = e.duracion;
    }
    const voces = (e.sonidos || []).filter((c) => /^voz /.test(c.sonido));
    e.sonidos = [...voces, ...efectos[n](e).map((c) => ({...c, volumen: +(c.volumen * EFECTOS).toFixed(3)})), ...musica(enTema, e.duracion, n === 1, n === 9)];
    enTema += e.duracion;
    fs.writeFileSync(path.join(DIR, `escena_${n}.voces.json`), JSON.stringify(e, null, 1));
    console.log(`escena ${n} (${e.duracion} ms): ` + e.sonidos.filter((c) => !/^voz /.test(c.sonido)).map((c) => `${c.sonido}@${c.t}`).join(", "));
}
