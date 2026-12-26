// «Sin remitente»: personajes con el diseño de "El tornillo" (perfil() de rey/personajes.mjs, papel recortado) — regla 57.
//   gente(clave, n, extra, anim)  -> figura de perfil (mira a la derecha) del reparto
//   cara(fig, d, [[t, gesto], ...]) -> cambia la cara con el tiempo: "neutra" | "alegre" | "risa" | "triste" | "sorpresa" | "ilusion" | "duda"
//   frente(n, o)                  -> la misma gente DE FRENTE (regla 60), con la mirada corrida hacia un lado (o.mira: -1..1)
//   ponP(fig, x, y, {e, espejo})  -> la pone en el mundo con sombra de papel (pon de tornillo)
import {r1} from "../enfield/base.mjs";
import {curva, tinta} from "../anime/dibujo.mjs";
import {perfil, mezcla} from "../rey/personajes.mjs";
import {pon, agrega} from "../tornillo/personajes.mjs";
import {R, C, P, G} from "../tornillo/base.mjs";
import {pista} from "../vuelo143/mundo.mjs";
import {bicicleta} from "./mundo.mjs";
import {pierna} from "./personajes.mjs";
export {agrega};

// reparto ACTUAL y de verano (2026-12-24): la técnica es la de "El tornillo" (papel recortado), los personajes son de hoy
//   manga: "corta" (antebrazo con piel) · short: bermuda/short (piel debajo de la rodilla) · zapatilla: color del calzado
//   cola: colita de pelo atrás · estampa: color de un dibujo en la remera
export const REPARTO = {
    quien: {alto: 1.74, piel: "#e2a882", pelo: "#4a3020", pelo_f: "corto", saco: "#5a9ad8", pantalon: "#2e4a78", falda: 0.05, manga: "corta", zapatilla: "#f2f0ea"},
    otra: {alto: 1.64, piel: "#d49a6c", pelo: "#3a2418", pelo_f: "largo", saco: "#e8705a", pantalon: "#3a5a8a", falda: 0.05, manga: "corta", zapatilla: "#f2f0ea"},
    tercera: {alto: 1.7, piel: "#8a5a3a", pelo: "#1e1a18", pelo_f: "corto", saco: "#4aa070", pantalon: "#c8b890", falda: 0.05, manga: "corta", short: true, zapatilla: "#3a3a44", estampa: "#f0f0e0"},
    compra: {alto: 1.68, piel: "#e8b896", pelo: "#c8c4bc", pelo_f: "corto", ojo: "lentes", saco: "#8a9aa8", pantalon: "#4a4a54", falda: 0.1, manga: "corta", zapatilla: "#4a3a2a"},
    mira: {alto: 1.72, piel: "#c88a62", pelo: "#2a1e16", pelo_f: "corto", saco: "#f0ece2", pantalon: "#3a5070", falda: 0.1, manga: "corta", zapatilla: "#f2f0ea"},
    madre: {alto: 1.62, piel: "#f0c4a0", pelo: "#8a5a2a", pelo_f: "corto", cola: true, saco: "#f0c040", pantalon: "#f0c4a0", falda: 0.55, manga: "corta", zapatilla: "#c8804a"},
    nena: {alto: 1.12, piel: "#f0c4a0", pelo: "#8a5a2a", pelo_f: "corto", cola: true, saco: "#f07aa8", pantalon: "#e8e2d4", falda: 0.05, manga: "corta", short: true, zapatilla: "#ffffff", estampa: "#ffe070"},
    almacenero: {alto: 1.72, piel: "#e0a880", pelo: "#6a6460", pelo_f: "corto", sombrero: "gorra", saco: "#3a7a5a", pantalon: "#3a3440", falda: 0.1, panza: 10, manga: "corta", zapatilla: "#2a2a30"},
    nino: {alto: 1.2, piel: "#e2a882", pelo: "#3a2418", pelo_f: "corto", saco: "#f0b02a", pantalon: "#3a5a9a", falda: 0.05, manga: "corta", short: true, zapatilla: "#f4f0e8"},
};
// lo actual encima de perfil(): mangas cortas, bermudas, zapatillas, colita, estampa
const pinta = (fig, nombre, f) => { const v = (p) => (p.nombre === nombre ? f(p) : p.partes ? {...p, partes: p.partes.map(v)} : p); return v(fig); };
function moderniza(f, n, r) {
    const piel_s = mezcla(r.piel, "#6a3a20", 0.3);
    if (r.manga === "corta") for (const k of [0, 1]) f = agrega(f, `${n}_brazo${k}`, [P(`${n}_ante${k}`, curva([[-6.4, -160], [8.8, -160], [10, -108], [-1, -104], [-5.4, -150]], 3), k ? r.piel : piel_s)]);
    if (r.short) for (const k of [0, 1]) f = agrega(f, `${n}_pierna${k}`, [P(`${n}_rod${k}`, curva([[-8.6, -64], [8.6, -64], [7, -12], [-6, -12]], 3), k ? r.piel : piel_s)]);
    if (r.zapatilla) for (const k of [0, 1]) f = pinta(f, `${n}_za${k}`, (z) => ({...z, color: k ? r.zapatilla : mezcla(r.zapatilla, "#000000", 0.2)}));
    if (r.estampa) f = agrega(f, `${n}_sup`, [C(`${n}_estampa`, 6, -162, 7, r.estampa, 12)]);
    if (r.cola) f = pinta(f, `${n}_sup`, (s) => ({...s, partes: [P(`${n}_cola`, curva([[-10, -248], [-26, -240], [-32, -212], [-24, -200], [-18, -222]], 4), r.pelo), ...s.partes]}));
    return f;
}
// las dos piernas van DETRAS del tronco y de la falda o vestido (regla 62): perfil() dibuja la de adelante encima del torso
const piernasAtras = (f, n) => { const p1 = f.partes.find((p) => p.nombre === `${n}_pierna1`); if (!p1) return f;
    const resto = f.partes.filter((p) => p !== p1), i = resto.findIndex((p) => p.nombre === `${n}_pierna0`);
    return {...f, partes: [...resto.slice(0, i + 1), p1, ...resto.slice(i + 1)]}; };
export const gente = (clave, n, extra = {}, anim = {}) => { const r = {...REPARTO[clave], ...extra}; return moderniza(piernasAtras(perfil(n, r, anim), n), n, r); };

// ---------------------------------------------------------------- caras (de perfil: ojo en [13,-238], boca en [15,-218], ceja en y -246)
const OSCURO = "#1c1a1e", BOCA = "#6a2a24";
const GESTOS = {
    neutra: (n, c) => [C(`${n}_oj`, 13, -238, 2.2, OSCURO, 8), tinta(`${n}_ce`, [[7, -246], [18, -247]], 2.2, c.ceja), tinta(`${n}_bo`, [[10, -218], [16, -216], [20, -220]], 2, BOCA)],
    alegre: (n, c) => [C(`${n}_oj`, 13, -238, 2.4, OSCURO, 8), C(`${n}_bri`, 14, -239, 0.8, "#ffffff", 6), tinta(`${n}_ce`, [[7, -248], [12, -250], [18, -249]], 2.2, c.ceja),
        P(`${n}_bo`, curva([[9, -221], [21, -223], [18, -214], [12, -214]], 3), BOCA), P(`${n}_di`, [[11, -221], [20, -222], [19, -219], [12, -219]], "#ffffff"), C(`${n}_mej`, 8, -226, 4, "#e87a6a", 10)],
    risa: (n, c) => [tinta(`${n}_oj`, [[9, -237], [13, -240.5], [17, -237]], 2.4, OSCURO), tinta(`${n}_ce`, [[7, -249], [12, -252], [18, -250]], 2.2, c.ceja),
        P(`${n}_bo`, curva([[8, -222], [22, -224], [19, -211], [11, -212]], 3), BOCA), P(`${n}_di`, [[10, -222], [21, -223], [20, -219], [11, -219]], "#ffffff"), C(`${n}_mej`, 8, -227, 4.5, "#e87a6a", 10)],
    triste: (n, c) => [C(`${n}_oj`, 13, -237, 2, OSCURO, 8), tinta(`${n}_ce`, [[6, -244], [18, -250]], 2.2, c.ceja), tinta(`${n}_bo`, [[10, -215], [15, -218.5], [20, -216]], 2, BOCA)],
    sorpresa: (n, c) => [C(`${n}_oj`, 13, -238, 3, OSCURO, 10), C(`${n}_bri`, 14, -239.5, 0.9, "#ffffff", 6), tinta(`${n}_ce`, [[7, -251], [12, -254], [18, -252]], 2.2, c.ceja),
        C(`${n}_bo`, 16, -217, 3.4, BOCA, 10)],
    ilusion: (n, c) => [C(`${n}_oj`, 13, -238, 2.8, OSCURO, 10), C(`${n}_bri`, 14.2, -239.4, 1, "#ffffff", 6), tinta(`${n}_ce`, [[7, -249], [12, -251], [18, -250]], 2.2, c.ceja),
        tinta(`${n}_bo`, [[9, -219], [15, -214.5], [21, -220]], 2.4, BOCA), C(`${n}_mej`, 8, -226, 4, "#e87a6a", 10)],
    duda: (n, c) => [C(`${n}_oj`, 13, -238, 2.2, OSCURO, 8), tinta(`${n}_ce`, [[7, -250], [12, -247], [18, -246]], 2.2, c.ceja), tinta(`${n}_bo`, [[11, -217], [16, -218], [20, -216]], 2, BOCA)],
};
const quitaCara = (fig, n) => { const fuera = new Set([`${n}_oj`, `${n}_ce`, `${n}_bo`]);
    const v = (p) => (p.partes ? {...p, partes: p.partes.filter((q) => !fuera.has(q.nombre)).map(v)} : p); return v(fig); };
// cara(fig, d, [[0, "neutra"], [2400, "alegre"]]): todas las caras pedidas, cada una visible en su tramo
export function cara(fig, d, tramos, ceja = null) {
    const n = fig.nombre, c = {ceja: ceja || "#3a2418"};
    const lista = typeof tramos === "string" ? [[0, tramos]] : tramos;
    const usados = [...new Set(lista.map(([, g]) => g))];
    const grupos = usados.map((g) => G(`${n}_cara_${g}`, [0, 0], GESTOS[g](`${n}_${g}`, c), lista.length > 1 ? {claves: {opacidad: pista(d, (t) => {
        let actual = lista[0][1]; for (const [t0, gg] of lista) if (t >= t0) actual = gg; return actual === g ? 1 : 0; }, 40)}} : {}));
    return agrega(quitaCara(fig, n), `${n}_sup`, grupos);
}

// ---------------------------------------------------------------- de frente (mismo tamaño y paleta que perfil: pies en 0, cabeza en -232)
// o: clave del reparto + {bolsillos, mira (-1..1: hacia donde miran los ojos), gesto: "alegre"|"paz"|"neutra", brazo_d (grados)}
export function frente(n, clave, o = {}) {
    const r = {...REPARTO[clave], ...o}, {bolsillos = false, mira = 0, gesto = "paz"} = o, E = (r.alto || 1.7) / 1.7;
    const piel = r.piel, piel_s = mezcla(piel, "#6a3a20", 0.3), ropa = r.saco || r.vestido, ropa_s = mezcla(ropa, "#000000", 0.25), pelo = r.pelo;
    const px = 1.6 * mira;
    const brazo = (s) => bolsillos
        ? P(`${n}_br${s > 0 ? "d" : "i"}`, curva([[s * 20, -198], [s * 28, -190], [s * 30, -140], [s * 20, -116], [s * 14, -120], [s * 18, -150]], 3), s > 0 ? ropa_s : ropa)
        : G(`${n}_brazo${s > 0 ? "d" : "i"}`, [s * 22, -194], [P(`${n}_br${s > 0 ? "d" : "i"}_t`, curva([[-6, 0], [6, 0], [8, 50], [6, 86], [-4, 86], [-7, 50]], 3), s > 0 ? ropa_s : ropa),
            C(`${n}_mn${s > 0 ? "d" : "i"}`, 1, 92, 7, piel, 10)], {pivote: [0, 0], rotacion: s * 6});
    const boca = gesto === "alegre" ? [P(`${n}_bo`, curva([[-8, -220], [8, -220], [5, -213], [-5, -213]], 3), BOCA), P(`${n}_di`, [[-6, -220], [6, -220], [5, -218], [-5, -218]], "#ffffff")]
        : gesto === "paz" ? [tinta(`${n}_bo`, [[-7, -219], [0, -215], [7, -219]], 2.2, BOCA)] : [tinta(`${n}_bo`, [[-5, -217], [5, -217]], 2, BOCA)];
    const ojos = gesto === "paz" ? [-7, 7].map((x, k) => tinta(`${n}_oj${k}`, [[x - 3.5, -234], [x + px, -236.5], [x + 3.5, -234]], 2.2, OSCURO))   // ojos entrecerrados de ternura
        : [-7, 7].map((x, k) => C(`${n}_oj${k}`, x + px, -235, 2.3, OSCURO, 8));
    const peloP = r.pelo_f === "largo" ? [P(`${n}_pe`, curva([[-20, -200], [-21, -244], [0, -258], [21, -244], [20, -200], [14, -206], [14, -240], [-14, -240], [-14, -206]], 4), pelo)]
        : r.pelo_f === "calvo" ? [P(`${n}_pe`, curva([[-19, -226], [-18, -240], [-14, -232]], 3), pelo), P(`${n}_pe2`, curva([[19, -226], [18, -240], [14, -232]], 3), pelo)]
        : [P(`${n}_pe`, curva([[-19, -228], [-18, -248], [0, -257], [18, -248], [19, -228], [12, -242], [-4, -244], [-14, -240]], 4), pelo)];
    const abajo = r.vestido ? [P(`${n}_fa`, curva([[-36, 0], [-24, -110], [24, -110], [36, 0]], 3), ropa), ...[-8, 8].map((x, k) => R(`${n}_za${k}`, x - 6, -6, x + 6, 0, "#2a2024"))]
        : [P(`${n}_pi0`, curva([[-15, -112], [-1, -112], [-2, -10], [-14, -10]], 3), r.pantalon), P(`${n}_pi1`, curva([[1, -112], [15, -112], [14, -10], [2, -10]], 3), mezcla(r.pantalon, "#000000", 0.2)),
            P(`${n}_za0`, curva([[-16, -12], [-1, -12], [-1, 0], [-18, 0]], 3), "#1c1a1e"), P(`${n}_za1`, curva([[1, -12], [16, -12], [18, 0], [1, 0]], 3), "#1c1a1e")];
    return {nombre: n, en: [0, 0], escala: r1(E * 100) / 100, partes: [...abajo,
        brazo(-1), brazo(1),
        P(`${n}_to`, curva([[-24, -108], [-26, -150], [-22, -196], [-8, -206], [8, -206], [22, -196], [26, -150], [24, -108]], 3), ropa),
        P(`${n}_tos`, curva([[8, -206], [22, -196], [26, -150], [24, -108], [12, -108], [14, -160]], 3), ropa_s),
        P(`${n}_cue`, [[-6, -212], [6, -212], [6, -202], [-6, -202]], piel_s),
        C(`${n}_orei`, -18, -232, 4.5, piel_s, 10), C(`${n}_ored`, 18, -232, 4.5, piel_s, 10),
        P(`${n}_ca`, curva([[-17, -212], [-19, -236], [-13, -252], [13, -252], [19, -236], [17, -212], [8, -205], [-8, -205]], 4), piel),
        ...peloP, ...ojos,
        ...[-7, 7].map((x, k) => tinta(`${n}_ce${k}`, [[x - 5, -242 - (gesto === "neutra" ? 0 : 1)], [x + 5, -242 - (gesto === "neutra" ? 0 : 1) - k * 0]], 2, mezcla(pelo, "#000000", 0.2))),
        tinta(`${n}_na`, [[0, -232], [2, -225], [-1, -224]], 1.8, piel_s),
        C(`${n}_mi`, -11, -224, 3.5, "#e87a6a", 10), C(`${n}_md`, 11, -224, 3.5, "#e87a6a", 10), ...boca]};
}
export const ponP = (fig, x, y, {e = 1.75, espejo = false, sombra = true} = {}) => pon(fig, x, y, {e, espejo, sombra});

// ---------------------------------------------------------------- poner gente en una escena
// persP(clave, n, d, x, y, o) -> [sombra, figura]. o: {espejo, e, brazo_d, brazo_i (grados o funcion del tiempo; -70 adelante), cara (gesto o tramos),
//   camina (balancea piernas y brazos), per, mueve (t) => dx, visible (t) => bool, bolsillos (sin manos, brazos quietos), extra (opciones de perfil)}
const fn = (v) => (typeof v === "function" ? v : null);
export function persP(clave, n, d, x, y, o = {}) {
    const {espejo = false, e = 1.75, brazo_d = 0, brazo_i = 0, cara: gesto = "neutra", camina = false, per = 1000, mueve = null, visible = null, bolsillos = false, extra = {}} = o;
    const brazos = {}, codos = {};
    if (bolsillos) { brazos.d = pista(d, () => 5); brazos.i = pista(d, () => -3); }
    else { if (fn(brazo_d)) brazos.d = pista(d, (t) => r1(brazo_d(t))); if (fn(brazo_i)) brazos.i = pista(d, (t) => r1(brazo_i(t))); }
    // o.alcanza_d / o.alcanza_i: (t) => [x, y] del mundo donde va la mano; el brazo dobla el codo para llegar (regla 63)
    for (const lado of ["d", "i"]) { const obj = o["alcanza_" + lado]; if (!obj) continue;
        const ang = (t) => alcanza(clave, x + (mueve ? mueve(t) : 0), y, obj(t), {e, espejo});
        brazos[lado] = pista(d, (t) => r1(ang(t).hombro)); codos[lado] = pista(d, (t) => r1(ang(t).codo)); }
    let f = gente(clave, n, {...extra, ...(fn(brazo_d) || o.alcanza_d ? {} : {brazo_d}), ...(fn(brazo_i) || o.alcanza_i ? {} : {brazo_i})}, {dur: d, per, camina, brazos});
    for (const [lado, k] of [["d", 1], ["i", 0]]) if (codos[lado]) f = conCodo(f, n, k, codos[lado], REPARTO[clave]);
    if (bolsillos) { const fuera = new Set([`${n}_mn0`, `${n}_mn1`]); const v = (p) => (p.partes ? {...p, partes: p.partes.filter((q) => !fuera.has(q.nombre)).map(v)} : p); f = v(f); }
    f = cara(f, d, gesto, REPARTO[clave].pelo);
    const claves = {...(f.claves || {}), ...(mueve ? {x: pista(d, (t) => r1(mueve(t)))} : {}), ...(visible ? {opacidad: pista(d, (t) => (visible(t) ? 1 : 0))} : {})};
    if (Object.keys(claves).length) f = {...f, claves};
    return ponP(f, x, y, {e, espejo, sombra: o.sombra ?? e >= 1.2});
}
// ---------------------------------------------------------------- brazo con CODO (regla 63: pasar algo de mano en mano, sin estirar el brazo entero)
// el brazo de perfil() es una pieza rigida: conCodo lo parte en brazo (hombro -> codo) y antebrazo (codo -> mano), que gira en el codo
const HOMBRO = [0, -194], CODO = [1.6, -150], MANO = [4, -100];
const L1 = Math.hypot(CODO[0] - HOMBRO[0], CODO[1] - HOMBRO[1]), L2 = Math.hypot(MANO[0] - CODO[0], MANO[1] - CODO[1]);
const gira = ([px, py], a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return [px * c - py * s, px * s + py * c]; };
function conCodo(f, n, k, codo, r) {
    const piel = k ? r.piel : mezcla(r.piel, "#6a3a20", 0.3), tela = k ? r.saco : mezcla(r.saco, "#000000", 0.25);
    const va = (p) => {
        if (p.nombre !== `${n}_brazo${k}`) return p.partes ? {...p, partes: p.partes.map(va)} : p;
        const mano = p.partes.find((q) => q.nombre === `${n}_mn${k}`), otras = p.partes.filter((q) => ![`${n}_br${k}`, `${n}_mn${k}`, `${n}_ante${k}`].includes(q.nombre));
        const corta = r.manga === "corta";
        const ante = G(`${n}_antebrazo${k}`, [0, 0], [P(`${n}_ante${k}`, curva([[-5.8, -153], [9, -153], [10, -108], [-1, -104], [-5, -130]], 3), corta ? piel : tela), ...(mano ? [mano] : [])],
            {pivote: CODO, ...(typeof codo === "number" ? {rotacion: codo} : {claves: {rotacion: codo}})});
        return {...p, partes: [P(`${n}_br${k}`, curva([[-8, -196], [8, -196], [8.8, -150], [-6.4, -150]], 3), tela),
            ...(corta ? [P(`${n}_anteA${k}`, curva([[-6.4, -161], [8.8, -161], [9.2, -147], [-5.8, -147]], 3), piel)] : []),
            C(`${n}_codo${k}`, CODO[0], CODO[1], 7.4, corta ? piel : tela, 12), ante, ...otras]};
    };
    return va(f);
}
// mano (centro) con el hombro a th grados y el codo a co grados (0, 0: colgando)
export const manoCodo = (clave, x, y, th, co, {e = 1.75, espejo = false} = {}) => { const s = e * (REPARTO[clave].alto || 1.7) / 1.7;
    const [ax, ay] = gira([CODO[0] - HOMBRO[0], CODO[1] - HOMBRO[1]], th), [bx, by] = gira([MANO[0] - CODO[0], MANO[1] - CODO[1]], th + co);
    return [x + (espejo ? -1 : 1) * (HOMBRO[0] + ax + bx) * s, y + (HOMBRO[1] + ay + by) * s]; };
// angulos para que la mano llegue al punto [tx, ty] del mundo; el codo dobla hacia abajo (regla 46)
export function alcanza(clave, x, y, [tx, ty], {e = 1.75, espejo = false} = {}) {
    const s = e * (REPARTO[clave].alto || 1.7) / 1.7, m = espejo ? -1 : 1;
    let obj = [(tx - x) / s * m, (ty - y) / s], th = 0, co = 0;
    for (let it = 0; it < 3; it++) {
        const vx = obj[0] - HOMBRO[0], vy = obj[1] - HOMBRO[1], dd = Math.min(L1 + L2 - 0.3, Math.max(Math.abs(L1 - L2) + 0.5, Math.hypot(vx, vy)));
        const fi = Math.atan2(-vx, vy) * 180 / Math.PI, al = Math.acos((L1 * L1 + dd * dd - L2 * L2) / (2 * L1 * dd)) * 180 / Math.PI, be = Math.acos((L2 * L2 + dd * dd - L1 * L1) / (2 * L2 * dd)) * 180 / Math.PI;
        th = fi + al; co = -(al + be);
        // corrige el corrimiento de la mano y del codo respecto de la linea del brazo
        const [hx, hy] = manoCodo(clave, 0, 0, th, co, {e: 1.7 / (REPARTO[clave].alto || 1.7)});
        obj = [obj[0] + ((tx - x) / s * m - hx), obj[1] + ((ty - y) / s - hy)];
    }
    return {hombro: th, codo: co};
}
// la mano que cuelga al costado, un poco doblada
export const reposo = (clave, x, y, o = {}) => manoCodo(clave, x, y, -6, -14, o);

// centro de la mano (de adelante o de atras: tienen el mismo hombro) con el brazo a rot grados
export const manoP =(clave, x, y, rot, {e = 1.75, espejo = false} = {}) => { const s = e * (REPARTO[clave].alto || 1.7) / 1.7, a = rot * Math.PI / 180;
    const hx = 4 * Math.cos(a) - 94 * Math.sin(a), hy = -194 + 4 * Math.sin(a) + 94 * Math.cos(a); return [x + (espejo ? -1 : 1) * hx * s, y + hy * s]; };

// el niño en su primera bicicleta, de papel: torso y cabeza de perfil (riendo) inclinados, manos en el manubrio, piernas que siguen a los pedales
export function ciclistaP(n, d, x, y, e = 1.2, vel = 0.55, gesto = "risa") {
    const r = REPARTO.nino, E = r.alto / 1.7, giro = (t) => t * vel, px = typeof x === "function" ? x : () => x;
    let nino = gente("nino", n + "_cuerpo", {inclina: 22, brazo_d: -72, brazo_i: -68});
    nino = {...nino, partes: nino.partes.filter((p) => !/_pierna[01]$/.test(p.nombre))};
    nino = cara(nino, d, gesto, r.pelo);
    const osc = mezcla(r.pantalon, "#000000", 0.25);
    return [G(n, [0, y], [sombraP(n + "_sombra"), pierna(n + "_pierna_tras", d, [-24, -108], null, osc, "#c8c4bc", giro, 180), bicicleta(n + "_bici", d, 0, 0, 1, giro),
        {...nino, en: [-24, r1(-104 + 110 * E)]}, pierna(n + "_pierna", d, [-24, -108], null, r.pantalon, "#f4f0e8", giro, 0)],
        {escala: e, claves: {x: pista(d, (t) => r1(px(t)), 40), y: pista(d, (t) => r1(y - 2.5 * Math.abs(Math.sin(t / 300))), 40)}})];
}
const sombraP = (n) => ({nombre: n, en: [0, 0], elipse: [110, 9], color: "rgba(20,30,10,0.28)", borde: "rgba(0,0,0,0)"});
