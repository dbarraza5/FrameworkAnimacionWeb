// Fase F de mejoras v2: poner un gesto del catalogo (herramientas/movimiento/gestos/<nombre>.json) en un personaje
// de un generador. Trabaja sobre el formato simple: agrega claves de rotacion a sus partes y de x / y al objeto.
//
//   import {aplicarGesto, cargarGesto} from "../../movimiento/usar.mjs";
//   const lia2 = aplicarGesto(lia, cargarGesto("saludar"), {desde: 2000, lado: "otro", intensidad: 1.2, alto: 260});
//
// opciones:
//   desde (ms, obligatorio), velocidad (1; 2 = el doble de rapido), intensidad (1; exagera o suaviza respecto de la
//   pose del primer cuadro del gesto), lado ("mismo" | "otro": con la otra mano; de frente tambien lo refleja),
//   mezcla (ms, 200: entra desde la pose que tenga el personaje y vuelve a ella), partes ({"<parte del gesto>":
//   "<parte del personaje>"}: si se llaman distinto; null = no la usa), alto (px del personaje: escala el movimiento
//   de la cadera; sin alto, la cadera no se mueve), mirar ("derecha" | "izquierda": de perfil, si el personaje mira a
//   la izquierda el avance de la cadera se invierte), raizEn ("<parte>": la cadera mueve esa parte, la pelvis, y no el
//   objeto entero; asi las piernas, que cuelgan de ella, dejan los pies en el piso), prefijo (el de las partes del
//   personaje: "teo_" busca "teo_hombro_i").
// Devuelve una copia del objeto. Las claves de esas partes dentro del tramo del gesto se reemplazan.

import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {reducir} from "./convertir.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
export const cargarGesto = (nombre) => JSON.parse(fs.readFileSync(path.join(DIR, "gestos", `${nombre}.json`), "utf8"));

const r1 = (v) => Math.round(v * 10) / 10;
const suave = (u) => u * u * (3 - 2 * u);

// valor de una lista de claves [t, v, interp?] en t (lineal, suave o mantener; el resto como lineal)
export function valorClaves(l, t, defecto) {
    if (!Array.isArray(l) || !l.length) return defecto;
    const k = [...l].sort((a, b) => a[0] - b[0]);
    if (t <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
        const [t0, v0, it] = k[i - 1], [t1, v1] = k[i], u = (t - t0) / (t1 - t0 || 1);
        return it === "mantener" ? v0 : v0 + (v1 - v0) * (it === "suave" ? suave(u) : u);
    }
    return k[k.length - 1][1];
}

const otroLado = (n) => (/_i$/.test(n) ? n.replace(/_i$/, "_d") : /_d$/.test(n) ? n.replace(/_d$/, "_i") : n);

// pista del gesto ya ajustada (lado, intensidad, velocidad), en tiempo relativo
export function prepararGesto(g, op = {}) {
    const vel = op.velocidad ?? 1, k = op.intensidad ?? 1, otro = op.lado === "otro", frente = g.vista === "frente";
    const pistas = {};
    for (const [n, l] of Object.entries(g.pistas)) {
        const nombre = otro ? otroLado(n) : n, v0 = l[0][1];
        pistas[nombre] = l.map(([t, v]) => {
            let w = v0 + (v - v0) * k;
            if (otro && frente) w = -w;
            return [Math.round(t / vel), r1(w)];
        });
    }
    const sx = (otro && frente ? -1 : 1) * (op.mirar === "izquierda" ? -1 : 1);
    const raiz = {x: g.raiz.x.map(([t, v]) => [Math.round(t / vel), r1(v * sx * k)]), y: g.raiz.y.map(([t, v]) => [Math.round(t / vel), r1(v * k)])};
    const apoyos = {};
    for (const [l, tr] of Object.entries(g.apoyos || {})) apoyos[otro ? (l === "i" ? "d" : "i") : l] = tr.map(([a, b]) => [Math.round(a / vel), Math.round(b / vel)]);
    return {pistas, raiz, apoyos, duracion: Math.round(g.duracion / vel)};
}

// reemplaza en la lista las claves de [t0, t1] por las del gesto (desplazadas por base), con entrada y salida suaves
function mezclar(lista, desde, pista, mezcla, base) {
    const dur = pista[pista.length - 1][0], fin = desde + dur;
    const antes = valorClaves(lista, desde, base), despues = valorClaves(lista, fin + mezcla, base);
    const g0 = pista[0][1], dif = antes - g0;
    const nuevas = pista.map(([t, v]) => {
        const f = mezcla > 0 && t < mezcla ? 1 - suave(t / mezcla) : 0;   // la diferencia con la pose de antes se va apagando
        return [desde + t, r1(v + dif * f)];
    });
    if (mezcla > 0 && !pista.some(([t]) => t === mezcla) && mezcla < dur) nuevas.push([desde + mezcla, r1(valorClaves(pista, mezcla, g0))]);
    const fuera = (lista || []).filter(([t]) => t < desde || t > fin + mezcla);
    const r = [...fuera, ...nuevas.map(([t, v]) => [t, v]), ...(mezcla > 0 ? [[fin + mezcla, r1(despues)]] : [])].sort((a, b) => a[0] - b[0]);
    // la ultima clave del gesto va "suave" hacia la pose de despues
    const iFin = r.findIndex(([t]) => t === fin);
    if (iFin >= 0 && mezcla > 0) r[iFin] = [r[iFin][0], r[iFin][1], "suave"];
    return r.filter((c, j, l) => j === 0 || c[0] !== l[j - 1][0]);
}

function buscarParte(o, nombre) {
    if (o.nombre === nombre) return o;
    for (const p of o.partes || []) { const r = buscarParte(p, nombre); if (r) return r; }
    return null;
}

export function aplicarGesto(objeto, gesto, op = {}) {
    if (!Number.isFinite(op.desde)) throw new Error("aplicarGesto: falta desde (ms)");
    const o = JSON.parse(JSON.stringify(objeto)), mezcla = op.mezcla ?? 200, ren = op.partes || {};
    const {pistas, raiz, apoyos, duracion} = prepararGesto(gesto, op);
    const usadas = [], faltan = [];
    for (const [n, pista] of Object.entries(pistas)) {
        const destino = n in ren ? ren[n] : (op.prefijo || "") + n;
        if (destino === null) continue;
        const p = buscarParte(o, destino);
        if (!p) { faltan.push(destino); continue; }
        p.claves = p.claves || {};
        p.claves.rotacion = mezclar(p.claves.rotacion, op.desde, pista, mezcla, Number.isFinite(p.rotacion) ? p.rotacion : 0);
        if (!p.pivote) p.pivote = [0, 0];
        usadas.push(destino);
    }
    if (op.alto) {
        const f = op.alto / (gesto.alto || 300);
        // la cadera: el objeto entero o una parte (raizEn: la pelvis, asi los pies quedan en el piso)
        const q = op.raizEn ? buscarParte(o, (op.prefijo || "") + op.raizEn) : o;
        if (!q) throw new Error(`aplicarGesto: no existe la parte "${op.raizEn}" (raizEn)`);
        q.claves = q.claves || {};
        for (const eje of ["x", "y"]) {
            const base = q.en ? q.en[eje === "x" ? 0 : 1] : 0, l = q.claves[eje];
            // sin claves: la base es la posicion del objeto
            let absoluta = raiz[eje].map(([t, v]) => [t, valorClaves(l, op.desde + t, base) + v * f]);
            if (eje === "y" && op.pies && op.raizEn) absoluta = apoyarPies(absoluta, pistas, apoyos, duracion, op.pies, gesto.reposo || {});
            const rel = absoluta.map(([t, v]) => [t, v]);
            q.claves[eje] = mezclar(l && l.length ? l : [[0, base]], op.desde, rel, mezcla, base);
        }
    }
    Object.defineProperty(o, "_gesto", {value: {usadas, faltan}, enumerable: false});
    return o;
}

// Pies en el piso (fase F): el personaje no tiene las proporciones del actor, asi que con los angulos copiados los pies
// quedan en el aire o se hunden. Mientras la grabacion dice que un pie esta apoyado, la cadera (y de la pelvis, que es
// de donde cuelgan las piernas) se pone a la altura justa para que ese pie toque el piso; en el aire se corrige con
// la mezcla de las correcciones de antes y de despues (el salto conserva su arco).
//   pies: {muslo, pierna, tobillo?: px del tobillo a la suela, suelo?: y del piso en las coordenadas de la pelvis (0)}
export function apoyarPies(pista, pistas, apoyos, duracion, pies, reposo) {
    const {muslo, pierna, tobillo = 0, suelo = 0} = pies;
    if (!(muslo > 0 && pierna > 0)) throw new Error("aplicarGesto: pies es {muslo, pierna, tobillo?, suelo?} en px");
    const rad = Math.PI / 180;
    // y del pie respecto de la cadera, con los angulos del gesto
    const caida = (l, t) => {
        const a1 = (reposo[`cadera_${l}`] ?? 90) + valorClaves(pistas[`cadera_${l}`], t, 0);
        const a2 = a1 + valorClaves(pistas[`rodilla_${l}`], t, 0);
        return muslo * Math.sin(a1 * rad) + pierna * Math.sin(a2 * rad) + tobillo;
    };
    const apoyado = (l, t) => (apoyos[l] || []).some(([a, b]) => t >= a && t <= b);
    // muestras cada 33 ms, mas los instantes de las claves de la cadera (asi no se pierde el pico de un salto)
    const paso = 33, set = new Set([duracion, ...pista.map((k) => k[0]).filter((t) => t >= 0 && t <= duracion)]);
    for (let t = 0; t < duracion; t += paso) set.add(t);
    const ts = [...set].sort((x, y) => x - y);
    // correccion en los instantes con algun pie apoyado (el mas bajo manda)
    const corr = ts.map((t) => {
        const ls = ["i", "d"].filter((l) => apoyado(l, t) && pistas[`cadera_${l}`]);
        if (!ls.length) return null;
        const y = valorClaves(pista, t), pieMasBajo = Math.max(...ls.map((l) => y + caida(l, t)));
        return suelo - pieMasBajo;
    });
    // en el aire: interpolacion entre la correccion de antes y la de despues
    const conocidos = corr.map((c, j) => (c === null ? null : j)).filter((j) => j !== null);
    if (!conocidos.length) return pista;
    const c2 = corr.map((c, j) => {
        if (c !== null) return c;
        const a = [...conocidos].reverse().find((k) => k < j), b = conocidos.find((k) => k > j);
        if (a === undefined) return corr[b];
        if (b === undefined) return corr[a];
        return corr[a] + (corr[b] - corr[a]) * (j - a) / (b - a);
    });
    const r = ts.map((t, j) => [t, valorClaves(pista, t) + c2[j]]);
    return reducir(r, 0.8).map(([t, v]) => [t, r1(v)]);
}
