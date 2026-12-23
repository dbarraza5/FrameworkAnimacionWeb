// "El peor saltador" (Fosbury): lugares y objetos en estilo cartel deportivo de los 60 (tintas planas, pocas, y grano de papel).
// Plan: documento/planeacion_fosbury.md. Sin anillos, logos ni nombres reales: un estadio generico.
import {r2, S, C, PI, T0, pts2} from "../comun/papel.mjs";
import {curva, cinta} from "../anime/dibujo.mjs";
export const pz = (nombre, pts, color, extra = {}) => ({nombre, color, borde: T0, poligono: pts2(pts), ...extra});
export const rect = (n, x0, y0, x1, y1, color, extra = {}) => pz(n, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], color, extra);
export const disco = (r, cx = 0, cy = 0, n = 24) => Array.from({length: n}, (_, i) => [cx + r * C(i * 2 * PI / n), cy + r * S(i * 2 * PI / n)]);
export const vertical = (y0, y1, colores) => ({tipo: "lineal", de: [0, y0], a: [0, y1], colores});
export const azarDe = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const G_ = (nombre, partes, extra = {}) => ({nombre, en: [0, 0], partes, ...extra});

export const TINTA = {cielo: "#f2e3bf", cieloB: "#f7edd5", sol: "#f5c75a", grada: "#5f8a86", gradaS: "#46706d", gradaL: "#86a8a0", muro: "#2f4f57", linea: "#f6eedb",
    pista: "#c45a3c", pistaS: "#a8472e", campo: "#cf7550", campoS: "#b8603f", colchon: "#2f6f9a", colchonS: "#22557a", colchonL: "#4c8ab3", poste: "#f4efe2", negro: "#1f2326", oro: "#e2ac3f", oroS: "#b07c22", oroL: "#f6d27a"};

// ---------------------------------------------------------------- estadio (mundo: suelo del saltador en y = GY)
export const GY = 1000;
export function estadio(x0, x1) {
    const T = TINTA, z = azarDe(19), out = [];
    out.push(rect("cielo", x0, -400, x1, 420, T.cielo, {degradado: vertical(-400, 420, [[0, T.cieloB], [1, T.cielo]])}));
    // techo de la tribuna: una visera recta con sombra
    out.push(pz("visera", [[x0, 250], [x1, 250], [x1, 292], [x0, 300]], T.muro), pz("visera_l", [[x0, 292], [x1, 286], [x1, 292], [x0, 300]], T.gradaS));
    // la tribuna: filas de publico como bandas onduladas (cabezas) en dos tonos, de atras hacia adelante
    out.push(rect("grada", x0, 296, x1, 720, T.gradaS));
    for (let f = 0; f < 16; f++) {
        const y = 318 + f * 25, paso = 15 + f * 0.6, l = [];
        for (let x = x0; x <= x1; x += paso) l.push([x, y - 6 - z() * 7], [x + paso * 0.5, y + 1]);
        const tono = f % 3 === 0 ? T.gradaL : f % 3 === 1 ? T.grada : "#6f9893";
        out.push(pz("fila" + f, [...l, [x1, y + 26], [x0, y + 26]], tono));
    }
    // pasillos (escaleras) que cortan la tribuna
    for (let x = x0 + 300; x < x1; x += 760) out.push(pz("pasillo" + x, [[x, 296], [x + 26, 296], [x + 34, 720], [x - 8, 720]], T.gradaS));
    out.push(rect("muro", x0, 716, x1, 760, T.muro), rect("muro_l", x0, 716, x1, 722, T.linea));
    // pista del fondo (carriles) y el campo donde se salta
    out.push(rect("pista", x0, 760, x1, 840, T.pista), ...[0, 1, 2, 3].map((i) => rect("carril" + i, x0, 772 + i * 20, x1, 774 + i * 20, "rgba(246,238,219,0.55)")));
    out.push(rect("campo", x0, 840, x1, 1700, T.campo, {degradado: vertical(840, 1300, [[0, T.campoS], [0.4, T.campo], [1, T.campo]])}));
    out.push(rect("borde_campo", x0, 840, x1, 846, T.linea));
    return G_("estadio", out, {plano: -5});
}

// ---------------------------------------------------------------- la barra, los postes y la colchoneta
// Todo va DETRAS del saltador (correccion del usuario, 2026-12-16): con la barra en perspectiva y su mitad cercana delante,
// la barra parecia atravesarle el cuerpo. bx: donde pasa el saltador; h: altura de la barra en px.
// caida: "colchon" (espuma) | "arena" | "virutas" (foso de antes) | "ninguna"; madera: postes y barra de colegio
// Devuelve {atras: [objetos], delante: [objetos], colchon}: atras va antes del saltador y delante despues.
// cae: ms en que el saltador bota la barra. Las dos mitades desaparecen y cae UNA barra entera (correccion del usuario,
//   2026-12-16: al caer por separado, las mitades se descuadraban y la barra parecia partirse en dos).
// ventana: [desde, hasta] en que se ve todo (hasta null = hasta el final). colchonAparte: la colchoneta va en "colchon" (para moverla)
export function salto(bx, h, {caida = "colchon", madera = false, cae = null, ventana = [0, null], colchonAparte = false} = {}) {
    const T = TINTA, todo = [], col = [];
    let out = todo;
    if (caida === "arena" || caida === "virutas") out.push(...foso(bx - 110, bx + 520, caida));
    if (caida === "colchon") {
    out = colchonAparte ? col : todo;
    // colchoneta de espuma de los 60: bloque grueso con cara de frente, tapa en perspectiva, costuras y botones del forro
    const x0 = bx - 130, x1 = bx + 640, arriba = GY - 110, abajo = GY + 22, fondo = 46, r = 18;
    out.push(pz("col_sombra", disco(1, 0, 0, 32).map(([x, y]) => [(x0 + x1) / 2 + x * (x1 - x0) * 0.56, abajo + 4 + y * 16]), "rgba(60,25,15,0.28)"));
    // tapa: trapecio que se angosta hacia el fondo, sin salirse de los bordes del frente
    // ajuste del usuario en el editor (escena 1, 2026-12-21): tapa, frente y vivo mas angostos desde el centro; la tapa, 10 px mas abajo
    const cx = (x0 + x1) / 2;
    out.push(pz("col_tapa", curva([[x0 + 4, arriba + 4], [x0 + 26, arriba - fondo + 6], [x0 + 44, arriba - fondo, 1], [x1 - 44, arriba - fondo, 1], [x1 - 26, arriba - fondo + 6], [x1 - 4, arriba + 4]], 4), T.colchonL, {en: [1.31, 10.45], escala: [0.843, 1], pivote: [cx, arriba + 8]}));
    const frente = curva([[x0, arriba + r, 1], [x0 + r, arriba, 1], [x1 - r, arriba, 1], [x1, arriba + r, 1], [x1, abajo, 1], [x0, abajo, 1]], 3);
    out.push(pz("col_frente", frente, T.colchon, {degradado: vertical(arriba, abajo, [[0, T.colchonL], [0.12, T.colchon], [1, T.colchonS]]), escala: [0.95, 1], pivote: [cx, abajo]}));
    out.push(pz("col_vivo", cinta(curva([[x0 + 4, arriba + 10], [(x0 + x1) / 2, arriba + 7], [x1 - 4, arriba + 10]], 4, false), () => 2.2), "#1d4a6d", {escala: 0.959, pivote: [cx, arriba + 12]}));
    for (let k = 1; k < 6; k++) { const x = x0 + k * (x1 - x0) / 6; out.push(pz("col_c" + k, cinta(curva([[x, arriba + 12], [x + 3, (arriba + abajo) / 2], [x, abajo - 6]], 3, false), () => 1.8), "#1d4a6d"));
        out.push(pz("col_t" + k, cinta([[x + 4, arriba - fondo * 0.15], [x + fondo * 0.5, arriba - fondo * 0.85]], () => 1.4), "#3f7fa9")); }
    for (let k = 0; k < 6; k++) for (const v of [0.4, 0.75]) out.push(pz(`col_b${k}_${v}`, disco(3.2, x0 + (k + 0.5) * (x1 - x0) / 6, arriba + (abajo - arriba) * v, 8), "#1d4a6d"));
    }
    out = todo;
    const PO = madera ? {pie: "#5a3b22", tubo: ["#c99a62", "#b0824c", "#8a6238"], marca: "#5a3b22", barra: ["#d8c088", "#c2a466"]} : {pie: "#2b3136", tubo: ["#fbf8ee", "#e6dfcc", "#b9b19c"], marca: "#3a3f44", barra: [T.poste, "#c8402a"]};
    // postes: base de fierro, tubo claro con escala, y el gancho que sostiene la barra
    const poste = (n, x, base, e) => { const alto = h * e + 70, w = 7 * e, top = base - alto, p = [];
        p.push(pz(n + "_pie", [[x - 34 * e, base], [x + 34 * e, base], [x + 22 * e, base - 9 * e], [x - 22 * e, base - 9 * e]], PO.pie));
        p.push(rect(n, x - w, top, x + w, base - 8 * e, T.poste, {degradado: {tipo: "lineal", de: [x - w, 0], a: [x + w, 0], colores: [[0, PO.tubo[0]], [0.6, PO.tubo[1]], [1, PO.tubo[2]]]}}));
        for (let k = 1; k * 20 * e < alto - 20; k++) p.push(rect(`${n}_m${k}`, x - w, base - 8 * e - k * 20 * e, x + (k % 5 ? 0 : w), base - 8 * e - k * 20 * e + 1.6, PO.marca));
        p.push(rect(n + "_tapa", x - w - 1, top - 4, x + w + 1, top + 2, "#2b3136"));
        const yb = base - h * e;
        p.push(pz(n + "_gancho", [[x - w - 2, yb - 6], [x + w + 14 * e * Math.sign(bx - x), yb - 6], [x + w + 14 * e * Math.sign(bx - x), yb + 3], [x - w - 2, yb + 8]], "#2b3136"));
        return {partes: p, peg: [x + 10 * e * Math.sign(bx - x), yb - 7]}; };
    const A = poste("poste_i", bx - 380, GY - 14, 0.96), B = poste("poste_d", bx + 400, GY + 12, 1.04);
    // barra: pintada a franjas rojas y blancas, con su sombra y una leve comba al medio; pasa por GY - h en bx
    const comba = 5, mid = [(A.peg[0] + B.peg[0]) / 2, (A.peg[1] + B.peg[1]) / 2 + comba], ajuste = (GY - h) - mid[1];
    const P = [A.peg, mid, B.peg].map(([x, y], i) => [x, y + (i === 1 ? ajuste : ajuste * 0.6)]);
    const linea = curva(P, 10, false), largo = linea.length - 1;
    // la barra se parte donde pasa el saltador (correccion del usuario, 2026-12-16): la mitad del lado de la carrera va DETRAS
    // de el y la del lado de la colchoneta DELANTE. Al subir se ve delante de la barra y al bajar detras: parece que la paso por encima.
    const corte = linea.findIndex(([x]) => x >= bx), mitad = (l, n) => {
        const p = [pz(n + "_sombra", cinta(l.map(([x, y]) => [x, y + 5]), () => 4), "rgba(31,35,38,0.35)")], tramos = Math.max(1, Math.round((l.length - 1) / (largo / 10)));
        for (let k = 0; k < tramos; k++) { const a = Math.round(k * (l.length - 1) / tramos), b = Math.round((k + 1) * (l.length - 1) / tramos), x = (l[a][0] + l[b][0]) / 2;
            p.push(pz(`${n}_${k}`, cinta(l.slice(a, b + 1), () => 4.2), Math.floor((x - linea[0][0]) / ((linea[largo][0] - linea[0][0]) / 10)) % 2 ? PO.barra[0] : PO.barra[1])); }
        p.push(pz(n + "_brillo", cinta(l.map(([x, y]) => [x, y - 2.2]), () => 0.9), "rgba(255,255,255,0.55)"));
        return p; };
    const medio = [bx, linea[corte - 1][1] + (linea[corte][1] - linea[corte - 1][1]) * (bx - linea[corte - 1][0]) / (linea[corte][0] - linea[corte - 1][0])];
    const [va, vb] = ventana, op = (a, b) => [[0, a > 0 ? 0 : 1, "mantener"], ...(a > 0 ? [[a, 1, "mantener"]] : []), ...(b !== null && b !== undefined ? [[b, 0, "mantener"]] : [])];
    const conOp = (o, a = va, b = vb) => (a > 0 || (b !== null && b !== undefined)) ? {...o, claves: {...(o.claves || {}), opacidad: op(a, b)}} : o;
    const bi = mitad([...linea.slice(0, corte), medio], "barra_i"), bd = mitad([medio, ...linea.slice(corte)], "barra_d");
    out.push(...A.partes, ...B.partes);
    const colchon = col.length ? conOp(G_("colchon", col, {plano: -1})) : null;
    if (cae === null) return {atras: [conOp(G_("salto", [...out, ...bi], {plano: -1}))], delante: [conOp(G_("barra_delante", bd, {plano: 2}))], cruce: [bx, GY - h], colchon};
    // la barra que cae es un objeto suelto con su punto en el cruce (como los segmentos del saltador): baja acelerando,
    // rebota un poco y queda apenas inclinada en el suelo
    const ref = [bx, GY - h], rel = (l, pre = "") => l.map((p) => ({...p, nombre: pre + p.nombre, poligono: p.poligono.map(([x, y]) => [r2(x - ref[0]), r2(y - ref[1])])}));
    const suelta = (nombre, partes, plano, claves) => ({nombre, en: ref, pivote: [0, 0], plano, partes, claves});
    return {atras: [conOp(G_("salto", out, {plano: -1})), suelta("barra_i", rel(bi), -1, {opacidad: op(va, cae)})],
        delante: [suelta("barra_delante", rel(bd), 2, {opacidad: op(va, cae)}),
            suelta("barra_cae", rel([...bi, ...bd], "c_"), 2, {opacidad: op(cae, vb), y: [[0, ref[1], "mantener"], [cae, ref[1], "entrar"], [cae + 400, GY - 8, "salir"], [cae + 500, GY - 22, "entrar"], [cae + 600, GY - 8]],
                rotacion: [[0, 0, "mantener"], [cae, 0, "entrar"], [cae + 400, 3]]})], cruce: ref, colchon};
}

// ---------------------------------------------------------------- globo de burla (flota). Texto aparte, como dialogo "texto"
export function globo(n, x, y, w, h, t0, {cola = -1, fin = 99999} = {}) {
    const r = 26, pts = curva([[-w / 2 + r, -h / 2], [w / 2 - r, -h / 2], [w / 2, -h / 2 + r, 1], [w / 2, h / 2 - r, 1], [w / 2 - r, h / 2], [cola * 30 + 18, h / 2], [cola * 64, h / 2 + 38, 1], [cola * 30 - 18, h / 2], [-w / 2 + r, h / 2], [-w / 2, h / 2 - r, 1], [-w / 2, -h / 2 + r, 1]], 4);
    return {nombre: n, en: [x, y], pivote: [0, 0], plano: 3, claves: {escala_x: [[0, 0.01, "mantener"], [t0, 0.01, "salir"], [t0 + 260, 1.08, "suave"], [t0 + 400, 1]], escala_y: [[0, 0.01, "mantener"], [t0, 0.01, "salir"], [t0 + 260, 1.08, "suave"], [t0 + 400, 1]],
        y: [[0, y, "suave"], [t0 + 1400, y - 14, "suave"], [t0 + 2800, y + 4, "suave"], [fin, y - 10]], opacidad: [[0, 1, "mantener"], [fin, 0, "mantener"]]},
        partes: [pz(n + "_s", pts.map(([a, b]) => [a + 7, b + 9]), "rgba(31,35,38,0.35)"), pz(n + "_g", pts, "#fbf6ea"), pz(n + "_b", cinta([...pts, pts[0]], () => 2.2), TINTA.negro)]};
}

// ---------------------------------------------------------------- la medalla, con la silueta del salto adentro
export function medalla(cx, cy, r, figura) {
    const T = TINTA, rayos = [];
    for (let i = 0; i < 24; i++) { const a = i * PI / 12, b = a + PI / 24; rayos.push(pz("rayo" + i, [[cx, cy], [cx + 1800 * C(a), cy + 1800 * S(a)], [cx + 1800 * C(b), cy + 1800 * S(b)]], i % 2 ? "#26486f" : "#2d5582")); }
    return G_("medalla", [rect("med_fondo", cx - 1400, cy - 1800, cx + 1400, cy + 1800, "#26486f"), ...rayos,
        pz("cinta_i", [[cx - 150, cy - 1000], [cx - 40, cy - 1000], [cx + 40, cy - r + 30], [cx - 40, cy - r + 50]], "#c8402a"),
        pz("cinta_d", [[cx + 40, cy - 1000], [cx + 150, cy - 1000], [cx + 40, cy - r + 50], [cx - 40, cy - r + 30]], "#f3e6c8"),
        pz("med_s", disco(r, cx + 12, cy + 16, 48), "rgba(10,20,34,0.45)"), pz("med", disco(r, cx, cy, 48), T.oro, {degradado: {tipo: "lineal", de: [cx - r, cy - r], a: [cx + r, cy + r], colores: [[0, T.oroL], [0.45, T.oro], [1, T.oroS]]}}),
        pz("med_aro", cinta([...disco(r - 26, cx, cy, 48), [cx + r - 26, cy]], () => 3), T.oroS), ...figura]);
}

// ---------------------------------------------------------------- foso de antes: cajon de tablas lleno de arena o virutas (se cae a GY + 6)
export function foso(x0, x1, tipo = "arena") {
    const z = azarDe(tipo === "arena" ? 7 : 11), relleno = tipo === "arena" ? ["#e2c482", "#c9a862", "#f0dba2"] : ["#c08d55", "#9c6c3a", "#dcb07a"], out = [];
    out.push(pz(tipo + "_fondo", [[x0 + 30, GY - 34], [x1 - 30, GY - 34], [x1, GY + 6], [x0, GY + 6]], relleno[0], {degradado: vertical(GY - 34, GY + 6, [[0, relleno[1]], [1, relleno[0]]])}));
    // montoncitos y granos (arena: puntos; virutas: astillas)
    for (let i = 0; i < 70; i++) { const x = x0 + 20 + z() * (x1 - x0 - 40), y = GY - 30 + z() * 34, a = z() * PI;
        out.push(tipo === "arena" ? pz(`${tipo}_g${i}`, disco(1.6 + z() * 1.4, x, y, 6), z() < 0.5 ? relleno[1] : relleno[2])
            : pz(`${tipo}_g${i}`, [[x - 6 * C(a), y - 6 * S(a)], [x + 6 * C(a), y + 6 * S(a)], [x + 6 * C(a) + 2, y + 6 * S(a) + 2], [x - 6 * C(a) + 2, y - 6 * S(a) + 2]], z() < 0.5 ? relleno[1] : relleno[2])); }
    out.push(pz(tipo + "_tabla", [[x0 - 6, GY + 2], [x1 + 6, GY + 2], [x1 + 6, GY + 34], [x0 - 6, GY + 34]], "#8a5a32", {degradado: vertical(GY + 2, GY + 34, [[0, "#a06c3e"], [1, "#6e4626"]])}),
        ...[0, 1, 2, 3].map((k) => rect(`${tipo}_veta${k}`, x0 + k * (x1 - x0) / 4 + 30, GY + 12 + (k % 2) * 8, x0 + k * (x1 - x0) / 4 + 110, GY + 13.6 + (k % 2) * 8, "#5e3b1f")),
        rect(tipo + "_clavo1", x0 + 4, GY + 6, x0 + 10, GY + 30, "#5e3b1f"), rect(tipo + "_clavo2", x1 - 10, GY + 6, x1 - 4, GY + 30, "#5e3b1f"));
    return out;
}
// polvo al caer en el foso: nubecitas que crecen y se desvanecen desde t
export function polvo(n, x, y, t, color = "#e9d29a") {
    return {nombre: n, en: [x, y], partes: [-1, -0.4, 0.3, 1].map((d, i) => ({nombre: `${n}_${i}`, en: [d * 40, -6], pivote: [0, 0], color, borde: T0, poligono: disco(18, 0, 0, 12).map(([a, b]) => [r2(a), r2(b)]),
        claves: {escala_x: [[0, 0.01, "mantener"], [t, 0.3, "salir"], [t + 600, 1.6 + 0.3 * i]], escala_y: [[0, 0.01, "mantener"], [t, 0.3, "salir"], [t + 600, 1.2]],
            x: [[0, d * 40, "mantener"], [t, d * 40, "salir"], [t + 700, d * 110]], opacidad: [[0, 0, "mantener"], [t, 0.85, "lineal"], [t + 800, 0]]}}))};
}

// ---------------------------------------------------------------- el colegio (Oregon, 1963): edificio de ladrillo, arboles, reja y cancha
export function colegio(x0, x1) {
    const z = azarDe(31), out = [rect("c_cielo", x0, -400, x1, 700, "#dcebe6", {degradado: vertical(-400, 700, [[0, "#c9e0e0"], [1, "#eef0dc"]])})];
    // cerros y arboles del fondo
    out.push(pz("c_cerro", [[x0, 640], ...Array.from({length: 13}, (_, i) => [x0 + i * (x1 - x0) / 12, 560 + 50 * S(i * 1.3) + 20 * C(i * 2.1)]), [x1, 640], [x1, 760], [x0, 760]], "#9bb7a0"));
    for (let x = x0; x < x1; x += 70 + z() * 60) { const r = 34 + z() * 26, y = 640 - z() * 20; out.push(pz("c_arb" + Math.round(x), curva([[x - r, y], [x - r * 0.8, y - r], [x, y - r * 1.5], [x + r * 0.8, y - r], [x + r, y]], 4), z() < 0.5 ? "#4f7a56" : "#5d8a62"), rect("c_tronco" + Math.round(x), x - 4, y - 6, x + 4, y + 30, "#5a4030")); }
    // el colegio: cuerpo de ladrillo, techo, ventanas en dos filas, puerta y un mastil sin bandera
    const ex0 = x0 + (x1 - x0) * 0.42, ex1 = ex0 + 900, et = 470, eb = 760;
    out.push(pz("c_techo", [[ex0 - 20, et], [ex1 + 20, et], [ex1 - 10, et - 40], [ex0 + 10, et - 40]], "#5b4a48"), rect("c_muro", ex0, et, ex1, eb, "#a35a42", {degradado: vertical(et, eb, [[0, "#b0654a"], [1, "#8f4c37"]])}));
    for (let f = 0; f < 2; f++) for (let k = 0; k < 9; k++) { const wx = ex0 + 40 + k * 96, wy = et + 40 + f * 120;
        out.push(rect(`c_v${f}_${k}`, wx, wy, wx + 56, wy + 70, "#e9e2c8"), rect(`c_vi${f}_${k}`, wx + 5, wy + 5, wx + 51, wy + 65, "#6f8f95"), rect(`c_vm${f}_${k}`, wx + 26, wy + 5, wx + 30, wy + 65, "#e9e2c8")); }
    out.push(rect("c_puerta", ex0 + 420, eb - 110, ex0 + 480, eb, "#5b3a2a"), rect("c_mastil", ex1 + 60, et - 160, ex1 + 66, eb, "#d8d2c0"));
    // reja de alambre y la cancha de pasto
    out.push(rect("c_pasto_f", x0, 740, x1, 860, "#7da05a"));
    for (let x = x0; x < x1; x += 46) out.push(rect("c_reja" + Math.round(x), x, 700, x + 2.4, 780, "#6d7a7a"));
    out.push(rect("c_reja_a", x0, 698, x1, 702, "#6d7a7a"), rect("c_reja_b", x0, 742, x1, 745, "#6d7a7a"));
    out.push(rect("c_pasto", x0, 780, x1, 1700, "#86ab5f", {degradado: vertical(780, 1300, [[0, "#78a057"], [1, "#93b868"]])}));
    for (let i = 0; i < 90; i++) { const x = x0 + z() * (x1 - x0), y = 800 + z() * 500; out.push(pz("c_mata" + i, [[x - 5, y], [x - 1, y - 9], [x + 1, y - 2], [x + 4, y - 10], [x + 6, y]], "#6b934c")); }
    return G_("colegio", out, {plano: -5});
}

// ---------------------------------------------------------------- objetos
// contador de altura: placa de numeros abatibles (tipo marcador de los 60). texto: "1,50 m"; color: del numero
export function contador(n, x, y, texto, {color = "#fbf6ea", e = 1, t0 = 0} = {}) {
    const w = 250 * e, hh = 96 * e;
    return {nombre: n, en: [x, y], pivote: [0, 0], plano: 4, claves: {escala_y: [[0, 0.01, "mantener"], [t0, 0.01, "salir"], [t0 + 220, 1]]}, partes: [
        pz(n + "_s", [[-w / 2 + 6, -hh / 2 + 8], [w / 2 + 6, -hh / 2 + 8], [w / 2 + 6, hh / 2 + 8], [-w / 2 + 6, hh / 2 + 8]], "rgba(31,35,38,0.4)"),
        pz(n + "_c", [[-w / 2, -hh / 2], [w / 2, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2]], "#262b2e"),
        rect(n + "_l", -w / 2 + 8, -1, w / 2 - 8, 1.5, "#141719"), pz(n + "_b", cinta([[-w / 2, -hh / 2], [w / 2, -hh / 2], [w / 2, hh / 2], [-w / 2, hh / 2], [-w / 2, -hh / 2]], () => 2.5), "#f4c75a")]};
}
// recorte de diario generico (sin nombre de diario real): titular grande, foto y columnas de texto falso
export function recorte(n, x, y, {rot = -4, foto = null, e = 1} = {}) {
    const z = azarDe(n.length * 97), w = 330 * e, hh = 400 * e, out = [];
    const borde = []; for (let i = 0; i <= 20; i++) borde.push([-w / 2 + i * w / 20, -hh / 2 + (i % 2) * 4]); for (let i = 0; i <= 20; i++) borde.push([w / 2 - (i % 2) * 4, -hh / 2 + i * hh / 20]);
    for (let i = 0; i <= 20; i++) borde.push([w / 2 - i * w / 20, hh / 2 - (i % 2) * 4]); for (let i = 0; i <= 20; i++) borde.push([-w / 2 + (i % 2) * 4, hh / 2 - i * hh / 20]);
    out.push(pz(n + "_s", borde.map(([a, b]) => [a + 8, b + 10]), "rgba(31,35,38,0.35)"), pz(n + "_p", borde, "#efe6cf"));
    out.push(rect(n + "_foto", -w / 2 + 24, -hh / 2 + 116 * e, w / 2 - 24, -hh / 2 + 260 * e, "#b9b09a"), ...(foto || []));
    for (let k = 0; k < 7; k++) for (const c of [0, 1]) out.push(rect(`${n}_t${k}_${c}`, -w / 2 + 24 + c * (w / 2 - 14), -hh / 2 + 280 * e + k * 15 * e, -w / 2 + 24 + c * (w / 2 - 14) + (w / 2 - 44) * (0.7 + 0.3 * z()), -hh / 2 + 286 * e + k * 15 * e, "#8d8574"));
    return {nombre: n, en: [x, y], rotacion: rot, pivote: [0, 0], plano: 4, partes: out};
}
// el pez sacudiendose en un bote (dibujo de caricatura para el recorte)
export function pezBote(n, x, y, e = 1) {
    const q = (l) => l.map(([a, b]) => [x + a * e, y + b * e]);
    return [pz(n + "_bote", q(curva([[-90, -10, 1], [90, -10, 1], [70, 26, 1], [-70, 26, 1]], 3)), "#7a5a3a"), pz(n + "_borde", q([[-92, -14], [92, -14], [92, -8], [-92, -8]]), "#5a3e26"),
        pz(n + "_pez", q(curva([[-50, -30], [-20, -54], [20, -52], [44, -34], [20, -18], [-20, -16]], 4)), "#8fa3ad"), pz(n + "_cola", q([[-48, -32], [-76, -58], [-70, -30], [-80, -6]]), "#7a8f99"),
        pz(n + "_ojo", q(disco(4, 28, -38, 8)), "#1f2326"), pz(n + "_m1", cinta(q([[-96, -50], [-110, -62]]), () => 1.6), "#1f2326"), pz(n + "_m2", cinta(q([[80, -56], [96, -70]]), () => 1.6), "#1f2326"),
        pz(n + "_m3", cinta(q([[0, -70], [4, -88]]), () => 1.6), "#1f2326")];
}
// hoja de calendario: el ano se escribe aparte (texto)
export function calendario(n, x, y, e = 1) {
    const w = 200 * e, hh = 230 * e;
    return {nombre: n, en: [x, y], pivote: [0, 0], plano: 4, partes: [pz(n + "_s", [[-w / 2 + 7, -hh / 2 + 9], [w / 2 + 7, -hh / 2 + 9], [w / 2 + 7, hh / 2 + 9], [-w / 2 + 7, hh / 2 + 9]], "rgba(31,35,38,0.35)"),
        rect(n + "_h", -w / 2, -hh / 2, w / 2, hh / 2, "#fbf6ea"), rect(n + "_cab", -w / 2, -hh / 2, w / 2, -hh / 2 + 56 * e, "#c8402a"),
        ...[-0.3, 0.3].map((u, i) => rect(`${n}_anillo${i}`, u * w - 5, -hh / 2 - 14, u * w + 5, -hh / 2 + 12, "#3a3f44"))]};
}
// pizarra del entrenador con el salto "correcto" (rodillo ventral) en tiza
export function pizarra(n, x, y, e = 1) {
    const q = (l) => l.map(([a, b]) => [a * e, b * e]), tiza = "#eef0e6", out = [];
    out.push(rect(n + "_marco", -200 * e, -140 * e, 200 * e, 140 * e, "#7a5434"), rect(n + "_negro", -188 * e, -128 * e, 188 * e, 128 * e, "#2f4a3e"));
    out.push(pz(n + "_barra", cinta(q([[-150, 30], [150, 30]]), () => 2), tiza), pz(n + "_p1", cinta(q([[-140, 30], [-140, 110]]), () => 2), tiza), pz(n + "_p2", cinta(q([[140, 30], [140, 110]]), () => 2), tiza));
    // monito boca abajo sobre la barra y la flecha
    out.push(pz(n + "_cuerpo", cinta(q([[-70, 4], [50, 4]]), () => 3), tiza), pz(n + "_cab", q(disco(12, 66, 2, 12)), tiza), pz(n + "_pi", cinta(q([[-70, 4], [-110, 40]]), () => 3), tiza), pz(n + "_pd", cinta(q([[-70, 4], [-104, -36]]), () => 3), tiza),
        pz(n + "_fl", cinta(curva(q([[-160, 80], [-60, -70], [80, -80], [150, 60]]), 6, false), () => 2), tiza), pz(n + "_pt", q([[150, 72], [138, 44], [162, 48]]), tiza));
    return {nombre: n, en: [x, y], pivote: [0, 0], plano: 0, partes: out};
}
// vista desde los ojos de Dick: el suelo que corre, los postes y la barra que crecen; al girar, el cielo. (en coordenadas de cuadro)
const OJOS = {estadio: {cielo: ["#d7e6e6", "#f1e6c6"], fondo: "#5f8a86", piso: TINTA.campo, linea: "#e7a27d", poste: TINTA.poste, barra: "#c8402a"},
    colegio: {cielo: ["#c9e0e0", "#eef0dc"], fondo: "#9bb7a0", piso: "#86ab5f", linea: "#a6c77e", poste: "#c99a62", barra: "#8a6238"}};
export function ojos(n, {t0 = 0, gira = 2400, fin = 4000, lugar = "estadio"} = {}) {
    const K = OJOS[lugar], out = [], H0 = 640, crece = (k) => [[0, k, "mantener"], [t0, k, "entrar"], [gira, k * 3.4]];
    out.push(rect(n + "_cielo", -400, -400, 1120, H0, "#e9dcb8", {degradado: vertical(-400, H0, [[0, K.cielo[0]], [1, K.cielo[1]]])}), rect(n + "_grada", -400, 380, 1120, H0, K.fondo));
    out.push(rect(n + "_piso", -400, H0, 1120, 1700, K.piso));
    // lineas del suelo que se acercan
    for (let i = 0; i < 6; i++) out.push({nombre: `${n}_l${i}`, en: [360, H0], pivote: [0, 0], color: K.linea, borde: T0, poligono: [[-500, 40 + i * 120], [500, 40 + i * 120], [500, 48 + i * 120], [-500, 48 + i * 120]],
        claves: {y: [[0, H0, "mantener"], [t0, H0, "lineal"], ...Array.from({length: 12}, (_, k) => [t0 + (k + 1) * (gira - t0) / 12, H0 + ((k + 1) * 60) % 120, "lineal"])]}});
    // los postes y la barra: un grupo que crece desde el centro
    const barra = {nombre: n + "_barra", en: [360, H0], pivote: [0, 0], claves: {escala_x: crece(1), escala_y: crece(1)}, partes: [rect(n + "_pi", -160, -150, -150, 40, K.poste), rect(n + "_pd", 150, -150, 160, 40, K.poste),
        ...Array.from({length: 8}, (_, k) => rect(`${n}_b${k}`, -155 + k * 38.75, -122, -155 + (k + 1) * 38.75, -116, k % 2 ? K.poste : K.barra))]};
    out.push(barra);
    // el giro: el cuadro barre hacia el cielo (un velo de cielo que baja) y queda solo el cielo
    out.push({nombre: n + "_giro", en: [360, -1400], pivote: [0, 0], color: "#d7e6e6", borde: T0, poligono: [[-700, -800], [700, -800], [700, 1300], [-700, 1300]],
        degradado: vertical(-800, 1300, [[0, "#b9d4dc"], [1, "#e6efe9"]]), claves: {y: [[0, -1400, "mantener"], [gira, -1400, "entrar"], [gira + 500, 640]]}});
    return out;
}

// pictograma: figura cayendo de espaldas, tachada (chiste visual, sin texto de norma). En un poste corto.
export function pictograma(n, x, y, e = 1) {
    const q = (l) => l.map(([a, b]) => [a * e, b * e]), tinta = TINTA.negro, rojo = "#c8402a";
    return {nombre: n, en: [x, y], pivote: [0, 0], plano: 1, partes: [rect(n + "_palo", -4 * e, 60 * e, 4 * e, (GY - y) + 2, "#6d7a7a"),
        pz(n + "_s", q(disco(64, 5, 7, 32)), "rgba(31,35,38,0.3)"), pz(n + "_fondo", q(disco(64, 0, 0, 32)), "#fbf6ea"),
        pz(n + "_cab", q(disco(9, 22, -22, 12)), tinta), pz(n + "_cuerpo", cinta(q([[14, -12], [-14, 16]]), () => 7 * e), tinta),
        pz(n + "_p1", cinta(q([[-14, 16], [-30, 4], [-42, 10]]), () => 5 * e), tinta), pz(n + "_p2", cinta(q([[-14, 16], [-24, 32], [-38, 30]]), () => 5 * e), tinta),
        pz(n + "_b1", cinta(q([[8, -6], [30, 6]]), () => 5 * e), tinta), pz(n + "_b2", cinta(q([[8, -6], [-4, -30]]), () => 5 * e), tinta),
        pz(n + "_aro", cinta([...q(disco(58, 0, 0, 32)), q([[58, 0]])[0]], () => 10 * e), rojo), pz(n + "_tacha", cinta(q([[-41, -41], [41, 41]]), () => 10 * e), rojo)]};
}

// ---------------------------------------------------------------- confeti: papelitos que salen de (x, y) en t, caen girando y se apagan
export function confeti(n, x, y, t, {cuantos = 26, colores = ["#e0602f", "#f4c75a", "#2f6f9a", "#c8402a", "#fbf6ea", "#3f7a58"], fuerza = 1} = {}) {
    const z = azarDe(n.length * 31 + Math.round(x)), partes = [];
    for (let i = 0; i < cuantos; i++) {
        const a = -PI / 2 + (z() - 0.5) * 2.6, v = (220 + z() * 260) * fuerza, dx = C(a) * v, dy = S(a) * v, caida = 420 + z() * 380, dur = 1700 + z() * 700;
        const k = [0, 0.25, 0.5, 0.75, 1].map((u) => [Math.round(t + u * dur), Math.round(dx * (1 - (1 - u) ** 2)), Math.round(dy * u + caida * u * u)]);
        partes.push({nombre: `${n}_${i}`, en: [0, 0], pivote: [0, 0], color: colores[i % colores.length], borde: T0, poligono: [[-6, -3.5], [6, -3.5], [6, 3.5], [-6, 3.5]],
            claves: {x: [[0, 0, "mantener"], ...k.map(([u, a]) => [u, a, "lineal"])], y: [[0, 0, "mantener"], ...k.map(([u, , b]) => [u, b, "lineal"])],
                rotacion: [[0, 0, "mantener"], [t, 0, "lineal"], [t + dur, Math.round((z() - 0.5) * 1400)]], opacidad: [[0, 0, "mantener"], [t, 1, "lineal"], [t + dur * 0.7, 1, "lineal"], [t + dur, 0]]}});
    }
    return {nombre: n, en: [x, y], plano: 5, partes};
}
// podio de tres escalones (el del medio, el 1, mas alto). Devuelve las piezas y la altura de cada escalon
export function podio(n, x, {ancho = 120} = {}) {
    const alto = {1: 120, 2: 80, 3: 56}, xs = {2: x - ancho, 1: x, 3: x + ancho}, out = [];
    for (const k of [2, 3, 1]) { const x0 = xs[k] - ancho / 2, top = GY - alto[k];
        out.push(rect(`${n}_${k}`, x0, top, x0 + ancho, GY + 4, "#f4efe2", {degradado: vertical(top, GY, [[0, "#fbf8ee"], [1, "#d8d0bb"]])}), rect(`${n}_${k}_b`, x0, top, x0 + ancho, top + 6, "#c8402a")); }
    return {partes: G_(n, out, {plano: -1}), alto, xs};
}
// medalla colgada en el pecho (en el mundo): cinta en V y el disco
export function medallaPecho(n, x, y, {plano = 3} = {}) {
    return G_(n, [pz(n + "_c1", [[x - 14, y - 52], [x - 8, y - 52], [x + 2, y - 4], [x - 3, y - 2]], "#c8402a"), pz(n + "_c2", [[x + 8, y - 52], [x + 14, y - 52], [x + 3, y - 2], [x - 2, y - 4]], "#f3e6c8"),
        pz(n + "_d", disco(11, x, y + 6, 16), TINTA.oro, {degradado: {tipo: "lineal", de: [x - 11, y - 5], a: [x + 11, y + 17], colores: [[0, TINTA.oroL], [1, TINTA.oroS]]}})], {plano});
}
