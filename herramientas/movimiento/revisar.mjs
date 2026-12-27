// Fase F de mejoras v2: mirar una grabacion BVH como monigote para elegir el tramo y la vista.
//   node herramientas/movimiento/revisar.mjs <archivo.bvh> [--vista perfil|frente] [--cada 0.5] [--desde s] [--hasta s] --hoja /tmp/x.png
// Dibuja un monigote por instante (de perfil o de frente, como lo vera el conversor) con su tiempo en segundos.
import fs from "fs";
import {createCanvas} from "canvas";
import {leerBvh, posiciones, posicionesFin} from "./bvh.mjs";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const archivo = args.find((a) => !a.startsWith("--") && !args[args.indexOf(a) - 1]?.startsWith("--"));
const b = leerBvh(fs.readFileSync(archivo, "utf8"));
const vista = opt("vista", "perfil"), cada = Number(opt("cada", 0.5)), dur = (b.cuadros - 1) * b.dt;
const desde = Number(opt("desde", 0.05)), hasta = Number(opt("hasta", dur)), hoja = opt("hoja", "/tmp/bvh.png");
// el cuadro 0 de las grabaciones de CMU es una pose de calibracion (T): la referencia es el primero del tramo
const P0 = posiciones(b, Math.max(1, Math.round(desde / b.dt)));
const iz = b.indice.LeftUpLeg, de = b.indice.RightUpLeg;
let izq = [P0[iz][0] - P0[de][0], 0, P0[iz][2] - P0[de][2]]; const l = Math.hypot(...izq); izq = izq.map((v) => v / l);
const adelante = [izq[1] * 0 - izq[2] * 1, izq[2] * 0 - izq[0] * 0, izq[0] * 1 - izq[1] * 0];
const pant = vista === "frente" ? (p) => [p[0] * izq[0] + p[2] * izq[2], -p[1]] : (p) => [p[0] * adelante[0] + p[2] * adelante[2], -p[1]];
const ts = []; for (let t = desde; t <= hasta + 1e-9; t += cada) ts.push(t);
const W = 160, H = 260, cols = Math.min(10, ts.length), filas = Math.ceil(ts.length / cols);
const cv = createCanvas(cols * W, filas * H), ctx = cv.getContext("2d");
ctx.fillStyle = "#f4f1ea"; ctx.fillRect(0, 0, cv.width, cv.height);
// escala comun: alto del primer cuadro
const ys = P0.map((p) => p[1]), esc = 190 / ((Math.max(...ys) - Math.min(...ys)) * 1.15 || 1);
const c0 = pant(P0[0]);
ts.forEach((t, k) => {
    const f = Math.min(b.cuadros - 1, Math.round(t / b.dt)), P = posiciones(b, f), F = posicionesFin(b, f);
    const ox = (k % cols) * W + W / 2, oy = Math.floor(k / cols) * H + 150;
    const xy = (p) => { const [x, y] = pant(p); return [ox + (x - c0[0]) * esc * 0.5, oy + (y - c0[1]) * esc]; };
    ctx.strokeStyle = "#ccc"; ctx.beginPath(); ctx.moveTo(ox - 70, oy + 0.5 + (Math.max(...P0.map((p) => -p[1])) - c0[1]) * esc); ctx.lineTo(ox + 70, oy + 0.5 + (Math.max(...P0.map((p) => -p[1])) - c0[1]) * esc); ctx.stroke();
    b.huesos.forEach((h, i) => {
        if (h.padre < 0) return;
        const izqd = /^(Left|L[A-Z])/.test(h.nombre) ? "#c0392b" : /^(Right|R[A-Z])/.test(h.nombre) ? "#2471a3" : "#333";
        ctx.strokeStyle = izqd; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...xy(P[h.padre])); ctx.lineTo(...xy(P[i])); ctx.stroke();
        if (F[i]) { ctx.beginPath(); ctx.moveTo(...xy(P[i])); ctx.lineTo(...xy(F[i])); ctx.stroke(); }
    });
    ctx.fillStyle = "#222"; ctx.font = "14px sans-serif"; ctx.fillText(`${t.toFixed(2)} s`, ox - 70, Math.floor(k / cols) * H + 18);
});
fs.writeFileSync(hoja, cv.toBuffer("image/png"));
console.log(`${archivo}: ${b.cuadros} cuadros a ${Math.round(1 / b.dt)} por s (${dur.toFixed(2)} s) -> ${hoja}  (rojo: izquierda del actor; azul: derecha)`);
