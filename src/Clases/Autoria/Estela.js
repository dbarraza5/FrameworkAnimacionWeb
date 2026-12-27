// Fase E2 de mejoras v2: estela (desenfoque de movimiento) de un objeto de la escena.
//
//   estela: true | {copias?: 1..6 (3), paso?: ms (18), opacidad?: 0..1 (0.45), desenfoque?: px (0)}
//
// Se resuelve al compilar: antes del objeto se ponen `copias` copias suyas (con sus partes) cuyas claves van
// atrasadas k * paso ms y cada vez mas transparentes. Quieto, las copias quedan debajo del objeto y no se ven;
// cuando se mueve rapido dejan un rastro, como el desenfoque de una camara de cine. Sirve para golpes, una
// pelota, un avion, una trompa que barre. En una instancia se atrasan solo sus claves (no sus acciones).
// Las copias llevan estela_de: "<objeto>" (el descompilador las saca y deja solo estela en el original).

export const CAMPOS_ESTELA = ["copias", "paso", "opacidad", "desenfoque"];
const QUITAR = ["estela", "sonidos", "sonido", "reacciones", "fisica", "mirar_a", "mirar_ojos", "mirar_mezcla", "agarre", "agarre_gira", "agarre_mezcla", "sombra"];
const num = (v) => typeof v === "number" && Number.isFinite(v);

export function normalizarEstela(e) {
    if (e === true) e = {};
    if (!e || typeof e !== "object" || Array.isArray(e)) return {error: "estela es true o {copias?: 1..6, paso?: ms, opacidad?: 0..1, desenfoque?: px}"};
    const malos = Object.keys(e).filter((k) => !CAMPOS_ESTELA.includes(k));
    if (malos.length) return {error: `estela: campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS_ESTELA.join(", ")})`};
    const r = {copias: e.copias ?? 3, paso: e.paso ?? 18, opacidad: e.opacidad ?? 0.45, desenfoque: e.desenfoque ?? 0};
    if (!(Number.isInteger(r.copias) && r.copias >= 1 && r.copias <= 6)) return {error: "estela.copias: un entero de 1 a 6"};
    if (!(num(r.paso) && r.paso > 0 && r.paso <= 200)) return {error: "estela.paso: ms entre una copia y la siguiente (mayor que 0, hasta 200)"};
    if (!(num(r.opacidad) && r.opacidad > 0 && r.opacidad <= 1)) return {error: "estela.opacidad: de 0 a 1 (la de la primera copia)"};
    if (!(num(r.desenfoque) && r.desenfoque >= 0 && r.desenfoque <= 30)) return {error: "estela.desenfoque: px de 0 a 30"};
    return {estela: r};
}

function nombresDe(o, set) {
    if (o && typeof o.nombre === "string") set.add(o.nombre);
    for (const p of (o && o.partes) || []) nombresDe(p, set);
    return set;
}

// copia profunda que cambia los nombres del objeto (y las referencias a ellos: puntos de una cinta, formas)
function renombrar(v, mapa) {
    if (typeof v === "string") return mapa.has(v) ? mapa.get(v) : v;
    if (Array.isArray(v)) return v.map((x) => renombrar(x, mapa));
    if (v && typeof v === "object") {
        const r = {};
        for (const [k, x] of Object.entries(v)) {
            if (k === "mirar_ojos" && x && typeof x === "object") { r[k] = Object.fromEntries(Object.entries(x).map(([a, b]) => [mapa.get(a) || a, b])); continue; }
            r[k] = renombrar(x, mapa);
        }
        return r;
    }
    return v;
}

// atrasa el tiempo de todo lo animado de un nodo y de sus partes
function atrasar(o, s) {
    if (!o || typeof o !== "object") return;
    if (o.claves && typeof o.claves === "object") {
        for (const prop of Object.keys(o.claves)) {
            const l = o.claves[prop];
            if (Array.isArray(l)) o.claves[prop] = l.map((k) => (Array.isArray(k) && num(k[0]) ? [k[0] + s, ...k.slice(1)] : k));
        }
    }
    if (Array.isArray(o.expresion)) o.expresion = o.expresion.map((k) => (Array.isArray(k) && num(k[0]) ? [k[0] + s, ...k.slice(1)] : k));
    if (Array.isArray(o.relampago)) o.relampago = o.relampago.map((k) => (Array.isArray(k) && num(k[0]) ? [k[0] + s, ...k.slice(1)] : num(k) ? k + s : k));
    if (o.gestos) o.gestos = (Array.isArray(o.gestos) ? o.gestos : [o.gestos]).map((g) => (g && num(g.t) ? {...g, t: g.t + s} : g));
    if (Array.isArray(o.acciones)) o.acciones = o.acciones.map((k) => (Array.isArray(k) && num(k[0]) ? [k[0] + s, ...k.slice(1)] : k));
    for (const p of o.partes || []) atrasar(p, s);
}

// def.objetos -> objetos con las copias de las estelas. Devuelve {objetos, copias: Map(copia -> original), estelas: Map(objeto -> estela), errores}
export function expandirEstelas(objetos) {
    const errores = [], copias = new Map(), estelas = new Map(), r = [];
    if (!Array.isArray(objetos)) return {objetos, copias, estelas, errores};
    for (const o of objetos) {
        if (!o || typeof o !== "object" || o.estela === undefined || o.estela === false) { r.push(o); continue; }
        const {estela, error} = normalizarEstela(o.estela);
        const nombre = o.nombre || null;
        if (error) { errores.push(`objeto ${nombre || o.instancia || "?"}: ${error}`); r.push(o); continue; }
        if (!nombre) { errores.push(`objeto ${o.instancia || "?"}: la estela necesita que el objeto tenga nombre`); r.push(o); continue; }
        if (o.padre !== undefined) { errores.push(`objeto ${nombre}: estela es de objetos sin padre (el colgado se mueve con su padre)`); r.push(o); continue; }
        const propios = nombresDe(o, new Set());
        for (let k = estela.copias; k >= 1; k--) {
            const sufijo = `__estela${k}`;
            const mapa = new Map([...propios].map((n) => [n, n + sufijo]));
            const c = renombrar(o, mapa);
            for (const q of QUITAR) delete c[q];
            atrasar(c, Math.round(k * estela.paso));
            c.opacidad = Math.round((num(o.opacidad) ? o.opacidad : 1) * estela.opacidad * (1 - (k - 1) / estela.copias) * 1000) / 1000;
            if (estela.desenfoque) c.desenfoque = (num(o.desenfoque) ? o.desenfoque : 0) + estela.desenfoque;
            if (num(o.capa)) c.capa = Math.round((o.capa - 0.01 * k) * 1000) / 1000;
            if (o.instancia && num(o.desfase)) c.desfase = o.desfase;
            copias.set(c.nombre, nombre);
            r.push(c);
        }
        const orig = {...o};
        delete orig.estela;
        estelas.set(nombre, estela);
        r.push(orig);
    }
    return {objetos: r, copias, estelas, errores};
}
