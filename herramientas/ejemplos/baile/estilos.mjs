// Prueba de tres estilos para "La epidemia de baile" (a pedido del usuario, antes de la fase 3):
// un transformador GENERAL de estilo que toma los assets ya hechos (asset_NN.json de generar.mjs) y escribe variantes
// cambiando colores, contornos y tramas, mas una escena corta igual para cada estilo.
//   node herramientas/ejemplos/baile/estilos.mjs   (despues de generar.mjs) -> asset_20.. + estilo_*.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const leer = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const T0 = "rgba(0,0,0,0)";

// ------------------------------------------------------------------ colores
function rgba(c) {
    if (!c || typeof c !== "string") return null;
    let m = c.match(/^#([0-9a-f]{6})$/i);
    if (m) { const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255, 1]; }
    m = c.match(/^rgba?\(([^)]+)\)$/i);
    if (m) { const v = m[1].split(",").map((x) => parseFloat(x)); return [v[0], v[1], v[2], v[3] === undefined ? 1 : v[3]]; }
    return null;
}
const css = ([r, g, b, a]) => (a >= 1 ? `#${[r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")}` : `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${+a.toFixed(3)})`);
const luz = ([r, g, b]) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
const mezclar = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

// recorre un asset y cambia cada color con f(color, parte); quita las partes que "quitar" diga
function transformar(asset, {nombre, f, quitar = () => false, borde, geom}) {
    const a = JSON.parse(JSON.stringify(asset));
    a.nombre = nombre;
    const cambiar = (c, p) => { const v = rgba(c); if (!v || v[3] <= 0) return c; const r = f(v, p); return Array.isArray(r) ? css(r) : r; };
    const recorrer = (ps) => ps.filter((p) => !quitar(p)).map((p) => {
        if (p.color) p.color = cambiar(p.color, p);
        if (p.borde !== undefined || borde) p.borde = borde ? borde(p) : cambiar(p.borde, p);
        if (p.degradado) p.degradado = {...p.degradado, colores: p.degradado.colores.map(([u, c]) => [u, cambiar(c, p)])};
        if (p.formas) for (const fm of Object.values(p.formas)) { if (fm.color) fm.color = cambiar(fm.color, p); }
        if (geom) geom(p);
        if (p.partes) p.partes = recorrer(p.partes);
        return p;
    });
    a.partes = recorrer(a.partes);
    return a;
}
const esTrama = (p) => /_trama|_lineas|pliegue|mejilla_trama|_junta|_fila/.test(p.nombre || "");
const esCielo = (p) => /_cielo$/.test(p.nombre || "");

// ------------------------------------------------------------------ los tres estilos
const NEGRO = [18, 12, 10, 1];
const CALIDO = /vela_llama|vela_halo|gru_luz/;          // luces que conservan su color en el siniestro
const ESTILOS = {
    // 1. teatro de sombras: todo silueta negra; el cielo, una tela iluminada de atras (rojo arriba, ambar al centro)
    sombras: {
        sufijo: "(sombras)",
        f: (v, p) => (esCielo(p) ? v : [NEGRO[0], NEGRO[1], NEGRO[2], v[3]]),
        // el fondo (la ciudad) va en una silueta rojo oscuro, mas lejana: las figuras, negras, se recortan delante
        fondo: (v, p) => (esCielo(p) ? v : /_suelo$/.test(p.nombre || "") ? [NEGRO[0], NEGRO[1], NEGRO[2], v[3]] : [74, 26, 14, v[3]]),
        quitar: esTrama, borde: () => T0,
        cielo: [[0, "#2a0806"], [0.45, "#8e2a14"], [0.75, "#e07a2a"], [1, "#ffcf78"]],
    },
    // 2. papel recortado: colores planos un poco mas vivos y claros, sin tinta ni tramas (la sombra de papel va en la escena)
    papel: {
        sufijo: "(papel)",
        f: (v) => { const s = mezclar(v, [v[0] * 1.15, v[1] * 1.1, v[2] * 1.02, v[3]], 1); return mezclar(s, [250, 240, 220, v[3]], 0.12); },
        quitar: esTrama, borde: () => T0,
        cielo: [[0, "#e9c9a0"], [0.6, "#f4dfbf"], [1, "#fbeed6"]],
    },
    // 3. danza macabra a dos tintas: papel, sepia y negro segun la luz del color original; tramas negras y gruesas
    macabra: {
        sufijo: "(macabra)",
        f: (v, p) => { if (esTrama(p)) return [20, 14, 10, Math.min(1, v[3] * 2.2)]; const L = luz(v);
            return L > 0.62 ? [238, 226, 196, v[3]] : L > 0.36 ? [150, 88, 46, v[3]] : [24, 16, 12, v[3]]; },
        borde: () => "#140e0a", quitar: (p) => /_lineas/.test(p.nombre || ""),
        cielo: [[0, "#e6d4ae"], [1, "#efe2c4"]],
    },
    // 4. papel recortado SINIESTRO (eleccion del usuario: papel, pero que de mal rollo): colores enfermos (desaturados,
    // oscuros, frios, con un tinte verdoso), piel palida y gris, ojos como huecos negros, boca de rendija; cielo de
    // anochecer con el horizonte amarillo verdoso
    siniestro: {
        sufijo: "(siniestro)",
        f: (v, p) => { if (CALIDO.test(p.nombre || "")) return v;
            if (/craneo|nariz|mano_|cuello/.test(p.nombre || "")) return [196, 190, 172, v[3]];
            const L = luz(v), gris = [L * 255, L * 255, L * 255, v[3]], s = mezclar(v, gris, 0.55);
            return [s[0] * 0.62, s[1] * 0.66, s[2] * 0.66, v[3]]; },
        fondo: (v, p) => { if (CALIDO.test(p.nombre || "")) return v; if (/_luna$/.test(p.nombre || "")) return [200, 196, 142, v[3]];
            if (/_ventana/.test(p.nombre || "")) return [12, 12, 14, v[3]];
            const L = luz(v), gris = [L * 255, L * 255, L * 255, v[3]], s = mezclar(v, gris, 0.6);
            return /_suelo$/.test(p.nombre || "") ? [s[0] * 0.38, s[1] * 0.4, s[2] * 0.42, v[3]] : [s[0] * 0.5, s[1] * 0.54, s[2] * 0.56, v[3]]; },
        geom: (p) => {
            if (p.nombre === "ojo") { p.elipse = [3.4, 3.8]; p.color = "#050404"; }            // hueco negro, sin brillo
            if (p.nombre === "parpado" || p.nombre === "ceja") p.color = T0;
            if (p.nombre === "boca") p.color = "#1a0c0c";
        },
        quitar: esTrama, borde: () => T0,
        cielo: [[0, "#0e1014"], [0.5, "#262b2c"], [0.82, "#4c5040"], [1, "#8c8a58"]],
    },
};
// silueta translucida (la sombra del papel recortado, desplazada detras de cada figura)
const SOMBRA_PAPEL = {sufijo: "(sombra de papel)", f: (v) => [60, 38, 20, 0.3 * v[3]], quitar: esTrama, borde: () => T0};

// ------------------------------------------------------------------ variantes
// base: los assets de generar.mjs (los que no tienen "(estilo)" en el nombre). Las pruebas de sombras, papel y macabra
// llevan 4 personas y la plaza; el SINIESTRO (el estilo elegido por el usuario) lleva todo menos los zapatos, que siguen rojos.
const esAsset = (f) => /^asset_\d+\.json$/.test(f);
for (const f of fs.readdirSync(DIR).filter(esAsset)) if (leer(f).nombre.includes("(")) fs.unlinkSync(path.join(DIR, f));
const ORIG = Object.fromEntries(fs.readdirSync(DIR).filter(esAsset).map((f) => { const a = leer(f); return [a.nombre, a]; }));
const BASE = Object.keys(ORIG).length;
const PERSONAS = ["Frau Troffea", "Vecina", "Vecino", "Vecino viejo"];
const TODAS = Object.keys(ORIG).filter((nm) => ORIG[nm].enganches && ORIG[nm].enganches.mano);          // las personas (tienen enganche "mano")
const TODO_SINIESTRO = Object.keys(ORIG).filter((nm) => !/^Zapato/.test(nm));
let n = BASE + 1;
const nuevo = (a) => { guardar(`asset_${String(n++).padStart(2, "0")}.json`, a); return a.nombre; };
const variante = (p, e) => {
    const v = transformar(ORIG[p], {nombre: `${p} ${e.sufijo}`, f: (p.startsWith("Fondo") && e.fondo) || e.f, quitar: e.quitar, borde: e.borde, geom: e.geom});
    if (p.startsWith("Fondo") && e.cielo) {   // el cielo de cada estilo
        const cielo = (ps) => ps.forEach((q) => { if (esCielo(q)) q.degradado = {...q.degradado, colores: e.cielo}; if (q.partes) cielo(q.partes); });
        cielo(v.partes);
    }
    return nuevo(v);
};
for (const clave of ["sombras", "papel", "macabra"]) for (const p of [...PERSONAS, "Fondo plaza"]) variante(p, ESTILOS[clave]);
for (const p of PERSONAS) nuevo(transformar(ORIG[p], {nombre: `${p} ${SOMBRA_PAPEL.sufijo}`, f: SOMBRA_PAPEL.f, quitar: SOMBRA_PAPEL.quitar, borde: SOMBRA_PAPEL.borde}));
for (const p of TODO_SINIESTRO) variante(p, ESTILOS.siniestro);
const SOMBRA_SINIESTRA = {sufijo: "(sombra siniestra)", f: (v) => [4, 4, 6, 0.6 * v[3]], quitar: esTrama, borde: () => T0};
for (const p of TODAS) nuevo(transformar(ORIG[p], {nombre: `${p} ${SOMBRA_SINIESTRA.sufijo}`, f: SOMBRA_SINIESTRA.f, quitar: SOMBRA_SINIESTRA.quitar, borde: SOMBRA_SINIESTRA.borde}));

// ------------------------------------------------------------------ la misma escena corta en cada estilo (6 s, vertical)
// Frau Troffea baila al centro; dos vecinos llegan y se contagian; el viejo mira espantado; los zapatos rojos, al frente
const VERT = {tamano: [720, 1280], centro: [360, 640]};
const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
function escena(clave, titulo, {escala = 1.35, sombraPapel = false, sombra = SOMBRA_PAPEL, desplaza = [7, 4], extra = [], colorTitulo, colorSub} = {}) {
    const suf = ESTILOS[clave].sufijo, SUELO = 1000;
    const fig = (persona, nombre, x, acciones, extra = {}) => {
        const o = [{instancia: `${persona} ${suf}`, nombre, en: [x, SUELO], escala, acciones, ...extra}];
        if (sombraPapel) o.unshift({instancia: `${persona} ${sombra.sufijo}`, nombre: `${nombre}_sombra`, en: [x + desplaza[0], SUELO + desplaza[1]], escala, acciones, plano: -1, ...(extra.espejo ? {espejo: true} : {}),
            ...(extra.claves ? {claves: {...extra.claves, x: extra.claves.x && extra.claves.x.map(([t, v, i]) => [t, v + desplaza[0], i])}} : {})});
        return o;
    };
    return {
        tipo: "escena", nombre: `Prueba de estilo: ${titulo}`, duracion: 6000, precision: "decimal", zona_segura: ZONA,
        camara: {...VERT, claves: {x: [[0, 360, "suave"], [6000, 360]], y: [[0, 760, "suave"], [6000, 800]], zoom: [[0, 1.0, "suave"], [6000, 1.18]]}},
        objetos: [
            {instancia: `Fondo plaza ${suf}`, nombre: "fondo", en: [360, SUELO], plano: -10},
            ...fig("Vecino viejo", "viejo", 110, [[0, "Espanto"]]),
            ...fig("Vecina", "vecina", -80, [[0, "Caminar"], [1800, "Bailar"]], {claves: {x: [[0, -80], [1800, 200]]}}),
            ...fig("Frau Troffea", "troffea", 380, [[0, "Bailar"]]),
            ...fig("Vecino", "vecino", 820, [[0, "Caminar"], [2600, "Bailar frenético"]], {espejo: true, claves: {x: [[0, 820], [2600, 570]]}}),
            {instancia: "Zapatos rojos", nombre: "zapatos", en: [300, SUELO + 60], escala: 1.8, plano: 6},   // (encima de la niebla)
            ...extra,
        ],
        dialogos: [
            {texto: titulo, desde: 0, hasta: 6000, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 40, color: colorTitulo || (clave === "sombras" ? "#ffe0a8" : "#2a1c12"), fuente: "serif", velocidad: 0, entrada: 0},
            {texto: "1518 · BAILARON HASTA MORIR", desde: 400, hasta: 6000, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 60]}, tamano: 26,
                color: colorSub || (clave === "sombras" ? "#ffcf78" : "#7e0e1a"), fuente: "serif", velocidad: 0, entrada: 500},
        ],
    };
}
guardar("estilo_sombras.json", escena("sombras", "Teatro de sombras", {escala: 1.45}));
guardar("estilo_papel.json", escena("papel", "Papel recortado", {sombraPapel: true}));
guardar("estilo_macabra.json", escena("macabra", "Danza macabra", {escala: 1.7}));
// papel siniestro: luna enferma, niebla de papel a ras del suelo (dos tiras que se arrastran), caras palidas en las ventanas
// mirando, y una vineta oscura
const cara = (n, x, y) => ({nombre: n, en: [x, y], plano: -4, partes: [
    {nombre: `${n}_cara`, elipse: [7, 9], color: "#b9b4a4", borde: T0},
    {nombre: `${n}_ojo1`, en: [-2.6, -1.5], elipse: [1.6, 2], color: "#050404", borde: T0}, {nombre: `${n}_ojo2`, en: [2.6, -1.5], elipse: [1.6, 2], color: "#050404", borde: T0}],
    claves: {opacidad: [[0, 0], [1500, 0, "suave"], [2500, 1]]}});
const niebla = (n, y, alto, color, ida, plano) => ({nombre: n, en: [0, 0], plano, color, borde: T0,
    poligono: [[-500, y], [-300, y - alto * 0.6], [-60, y - alto], [200, y - alto * 0.5], [460, y - alto * 0.9], [760, y - alto * 0.4], [1300, y - alto * 0.8], [1300, y + 60], [-500, y + 60]],
    claves: {x: [[0, 0, "lineal"], [6000, ida]]}});
guardar("estilo_siniestro.json", escena("siniestro", "Papel recortado siniestro", {sombraPapel: true, sombra: SOMBRA_SINIESTRA, desplaza: [12, 6], escala: 1.4,
    colorTitulo: "#c9c4b0", colorSub: "#9a1a22", extra: [
        {nombre: "luna", en: [560, 300], plano: -9, circulo: {r: 46, lados: 28}, color: "#c8c48e", borde: T0, partes: [
            {nombre: "luna_mancha", en: [12, -8], circulo: {r: 14, lados: 14}, color: "#aaa676", borde: T0},
            {nombre: "luna_halo", circulo: {r: 110, lados: 28}, color: "rgba(200,196,142,0.08)", borde: T0}]},
        cara("cara1", 95, 902), cara("cara2", 637, 892),
        niebla("niebla_atras", 990, 70, "rgba(150,156,140,0.22)", 160, -2), niebla("niebla_frente", 1040, 90, "rgba(170,176,160,0.28)", -220, 4),
        {nombre: "vineta", en: [360, 760], plano: 8, rect: [-700, -900, 700, 900], borde: T0,
            degradado: {tipo: "radial", centro: [0, 0], radio: 820, colores: [[0, "rgba(0,0,0,0)"], [0.55, "rgba(0,0,0,0.1)"], [1, "rgba(0,0,0,0.82)"]]}},
    ]}));
console.log(`variantes: asset_${BASE + 1} .. asset_${n - 1}; escenas estilo_*.json`);
