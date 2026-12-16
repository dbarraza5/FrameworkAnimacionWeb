// Un salto de altura completo en tiempo real (ms): carrera, apoyo, vuelo con poses clave y caida. Sirve para cualquier
// tecnica (Flop, tijera, rodillo ventral, o algo intermedio): la tecnica da las poses de apoyo, despegue y vuelo.
import {mezclaPose, corre, caderaCarrera, bajoCuerpo, CADERA, PX} from "./cuerpo.mjs";
import {GY} from "./mundo.mjs";

// tecnica: {apoyo, despega, vuelo: (cumbre, caida) => [[ms desde el despegue, pose]...], cadera: altura de la cadera al caer}
// bx: donde la cadera pasa la barra (en la cumbre); h: altura de la barra (px); sobra: px de la cadera por encima de la barra
// suelo: y de la superficie donde cae (colchoneta o arena); V/VX: velocidad de carrera y en el aire (px/ms)
export function crearSalto({tecnica, bx, h, sobra = 48, suelo = GY - 110, V = 0.75, VX = 0.39, PER = 600, TP = 2400, apoyo = 180, deriva = 30, fin = 8000}) {
    const G = 9.8 * PX / 1e6, TK = TP + apoyo, YK = GY - CADERA - 4, YAPOYO = GY - CADERA + 10, YCUMBRE = GY - h - sobra;
    const VY = Math.sqrt(2 * G * (YK - YCUMBRE)), APEX = TK + Math.round(VY / G);
    const vel = (r) => r < TP ? V : r < TK ? V + (VX - V) * (r - TP) / (TK - TP) : VX;
    const XS = [0]; for (let r = 1; r <= fin; r++) XS.push(XS[r - 1] + vel(r));
    const X0 = bx - XS[APEX];
    const CAIDA = APEX - TK + Math.round(Math.sqrt(2 * Math.max(1, (suelo - tecnica.cadera) - YCUMBRE) / G)), TL = TK + CAIDA;
    const vuela = tecnica.vuelo(APEX - TK, CAIDA);
    const pose = (r) => {
        r = Math.max(0, Math.min(fin, r));
        const x = X0 + XS[Math.round(r)], corrida = {f: 1, b: 0, a: corre(r / PER)};
        if (r < TP - 140) return {...corrida, cad: [x, GY - caderaCarrera(r / PER)]};
        if (r < TP) { const p = mezclaPose({...corrida, cad: [x, GY - caderaCarrera(r / PER)]}, {...tecnica.apoyo, cad: [x, YAPOYO]}, (r - TP + 140) / 140); return {...p, cad: [x, p.cad[1]]}; }
        if (r < TK) { const u = (r - TP) / (TK - TP); return {...mezclaPose({...tecnica.apoyo, cad: [0, 0]}, {...tecnica.despega, cad: [0, 0]}, u), cad: [x, YAPOYO + (YK - YAPOYO) * u]}; }
        const d = r - TK, y = r < TL ? YK - (VY * d - G * d * d / 2) : suelo;
        let i = 0; while (i < vuela.length - 2 && d > vuela[i + 1][0]) i++;
        const [ta, A] = vuela[i], [tb, B] = vuela[i + 1], p = mezclaPose({...A, cad: [0, 0]}, {...B, cad: [0, 0]}, (d - ta) / (tb - ta));
        // en el suelo de caida se apoya el punto mas bajo del cuerpo (hombros, pies o costado), no la cadera
        const tope = suelo - bajoCuerpo(p);
        return {...p, cad: [r < TL ? x : X0 + XS[TL] + deriva * Math.min(1, (r - TL) / 400), Math.min(y, tope)]};
    };
    return {pose, TP, TK, APEX, TL, X0};
}
export const muestras = (fin, paso = 40, desde = 0) => { const l = []; for (let t = desde; t <= fin; t += paso) l.push(t); if (l[l.length - 1] !== fin) l.push(fin); return l; };
