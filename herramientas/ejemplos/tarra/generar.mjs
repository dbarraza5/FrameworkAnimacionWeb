// "Tarra y Bella" (la elefanta y la perrita; TikTok vertical): documento/planeacion_tarra.md y guion_tarra.md.
// Fase 2: PRUEBA DE TRES ESTILOS. Los animales y el prado se construyen UNA vez y se "visten" con un estilo:
//   cartoon calido (colores vivos y contorno marron), papel recortado luminoso (sin contorno, sombra de papel) y
//   acuarela suave (colores translucidos con el borde "corrido": una mancha mas grande y palida debajo de cada forma).
//   node herramientas/ejemplos/tarra/generar.mjs   -> asset_NN.json + estilo_*.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {S, C, PI, lim, lineal, radial, fase, T0, pts2, trazo, rect, conAcciones, sombra, persona, NEUTRO, ACCIONES_BASE} from "../comun/papel.mjs";
import {estilos, recolorear} from "../comun/estilos.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));

// ------------------------------------------------------------------ colores base (cada estilo los transforma)
const COL = {
    piel: "#a7adb8", pielOsc: "#8f95a1", pielLejos: "#868c98", orejaIn: "#e6a9a9", una: "#ece3d0", ojo: "#2a2018",
    perro: "#f2d9a8", perroOsc: "#ddbf86", perroLejos: "#d2b47c", nariz: "#3a2a22", lengua: "#e87a7a",
    cielo1: "#9fd6f0", cielo2: "#e8f6fb", pasto: "#86c56c", pastoOsc: "#6aa956", colina: "#a9d48a", arbol: "#4e9a5a", tronco: "#8a6242", agua: "#8fd0e8", sol: "#ffe8a0",
};

// ================================================================== TARRA (elefanta asiatica, de costado, mira a la derecha)
// el cuerpo en (0, -170); las patas cuelgan desde y -120 hasta 0. La pata delantera cercana ("pata_dc") es la que rasca.
function tarra() {
    const pata = (id, x, lejos) => ({nombre: `pata_${id}`, pivote: [x, -130], color: lejos ? COL.pielLejos : COL.piel, poligono: pts2([[x - 26, -140], [x + 26, -140], [x + 24, -14], [x + 28, 0], [x - 28, 0], [x - 24, -14]]),
        partes: [0, 1, 2].map((k) => ({nombre: `una_${id}${k}`, en: [x - 16 + k * 16, -4], elipse: [6, 5], color: COL.una}))});
    const trompa = {nombre: "trompa1", pivote: [176, -160], color: COL.piel, poligono: pts2([[166, -176], [196, -168], [200, -120], [176, -116]]), partes: [
        {nombre: "trompa2", pivote: [188, -120], color: COL.piel, poligono: pts2([[176, -124], [200, -124], [202, -74], [182, -72]]), partes: [
            {nombre: "trompa3", pivote: [192, -76], color: COL.piel, poligono: pts2([[182, -80], [202, -80], [204, -40], [196, -32], [186, -36]]), partes: [
                {nombre: "trompa_punta", en: [195, -34], elipse: [9, 5], color: COL.pielOsc}]}]}]};
    const partes = [{nombre: "tarra", partes: [
        pata("tt", -86, true), pata("dt", 74, true),
        {nombre: "cola", pivote: [-152, -200], color: COL.pielOsc, poligono: pts2([[-150, -206], [-160, -140], [-154, -138], [-146, -200]]), partes: [
            {nombre: "cola_pelo", en: [-158, -136], elipse: [5, 9], color: "#5a5a62"}]},
        // (OJO: una clave "y" en una parte con "en" REEMPLAZA su posicion; por eso lo que se anima es el grupo y la forma va adentro)
        {nombre: "cuerpo", partes: [{nombre: "cuerpo_forma", en: [0, -180], elipse: [160, 104], color: COL.piel},
            {nombre: "lomo_sombra", en: [0, -128], elipse: [140, 40], color: "rgba(0,0,0,0.06)"}]},
        pata("tc", -110, false), pata("dc", 96, false),
        {nombre: "cabeza", pivote: [140, -220], partes: [
            {nombre: "craneo", en: [160, -230], elipse: [62, 66], color: COL.piel},
            // la oreja de elefanta asiatica (pequena, redonda) que aletea
            {nombre: "oreja", pivote: [140, -250], color: COL.pielOsc, poligono: pts2([[136, -268], [104, -262], [92, -218], [104, -176], [132, -170], [146, -214]]), partes: [
                {nombre: "oreja_in", color: COL.orejaIn, poligono: pts2([[134, -258], [110, -252], [102, -218], [110, -186], [130, -182], [140, -214]])}]},
            {nombre: "ojo", en: [188, -238], elipse: [7, 8], color: COL.ojo, partes: [{nombre: "ojo_brillo", en: [2, -3], circulo: {r: 2.2, lados: 8}, color: "#ffffff"}]},
            {nombre: "ojo_cerrado", partes: [trazo("ojo_cerrado_linea", [[180, -239], [184, -235], [188, -234], [192, -235], [196, -239]], 2.6, COL.ojo)]},
            {nombre: "ceja", color: COL.pielOsc, poligono: pts2([[176, -254], [198, -252], [198, -248], [176, -250]])},
            {nombre: "mejilla", en: [180, -212], elipse: [10, 6], color: "rgba(230,140,140,0.35)"},
            trompa]}]}];
    const N = {cuerpo: {y: 0}, cabeza: {rotacion: 0}, oreja: {rotacion: 0}, trompa1: {rotacion: 0}, trompa2: {rotacion: 0}, trompa3: {rotacion: 0}, cola: {rotacion: 0},
        pata_dc: {rotacion: 0, y: 0}, pata_dt: {rotacion: 0}, pata_tc: {rotacion: 0}, pata_tt: {rotacion: 0}, ojo: {opacidad: 1}, ojo_cerrado: {opacidad: 0}};
    const ACC = [
        {nombre: "Quieto", dur: 2400, pose: (tl, d) => { const p = fase(tl, d); return {oreja: {rotacion: 8 * S(2 * p)}, trompa1: {rotacion: 4 * S(p)}, trompa2: {rotacion: 6 * S(p + 0.5)}, trompa3: {rotacion: 8 * S(p + 1)}, cola: {rotacion: 6 * S(p)}, cuerpo: {y: -1.5 * S(p)}}; }},
        {nombre: "Caminar", dur: 1600, pose: (tl, d) => { const p = fase(tl, d);
            return {pata_dc: {rotacion: 14 * S(p)}, pata_tt: {rotacion: 14 * S(p)}, pata_dt: {rotacion: -14 * S(p)}, pata_tc: {rotacion: -14 * S(p)}, cuerpo: {y: -3 * Math.abs(S(p))},
                oreja: {rotacion: 6 * S(2 * p)}, trompa1: {rotacion: 5 * S(p)}, trompa2: {rotacion: 8 * S(p + 0.5)}, trompa3: {rotacion: 10 * S(p + 1)}, cola: {rotacion: 10 * S(2 * p)}}; }},
        // rascar la panza: la pata delantera cercana sube un poco hacia adelante y baja suave, va y viene
        {nombre: "Rascar", dur: 1400, pose: (tl, d) => { const p = fase(tl, d);
            return {pata_dc: {rotacion: -26 + 8 * S(p), y: -10 + 6 * S(p)}, cabeza: {rotacion: 6}, oreja: {rotacion: 10 * S(2 * p)}, trompa1: {rotacion: 8}, trompa2: {rotacion: 12 + 4 * S(p)}, trompa3: {rotacion: 16}, cola: {rotacion: 12 * S(2 * p)}}; }},
        // levantar la pata despacio (una vez) para el gancho: sube, se queda arriba, baja con cuidado
        {nombre: "Bajar la pata", dur: 2600, pose: (tl) => { const t = tl / 2600, u = t < 0.35 ? lim(t / 0.35) : t < 0.55 ? 1 : 1 - lim((t - 0.55) / 0.45) * 0.72;
            return {pata_dc: {rotacion: -34 * u, y: -24 * u}, cabeza: {rotacion: 4 * u}, oreja: {rotacion: 4}, trompa2: {rotacion: 10 * u}, trompa3: {rotacion: 14 * u}}; }},
        // dormir de pie (los elefantes duermen parados): ojos cerrados, la cabeza baja, la trompa floja, respira lento
        {nombre: "Dormir", dur: 3200, pose: (tl, d) => { const p = fase(tl, d);
            return {ojo: {opacidad: 0}, ojo_cerrado: {opacidad: 1}, cabeza: {rotacion: 7 + 1.5 * S(p)}, cuerpo: {y: -2.5 * S(p)}, oreja: {rotacion: 3 * S(p)}, trompa1: {rotacion: 6}, trompa2: {rotacion: 8 + 2 * S(p)}, trompa3: {rotacion: 10}, cola: {rotacion: 4 * S(p)}}; }},
        // feliz: la trompa arriba (barrito), las orejas abiertas
        {nombre: "Trompa arriba", dur: 1800, pose: (tl, d) => { const a = lim(tl / 500), p = fase(tl, d);
            return {trompa1: {rotacion: -50 * a}, trompa2: {rotacion: -60 * a}, trompa3: {rotacion: -50 * a + 6 * S(2 * p)}, oreja: {rotacion: -14 * a + 6 * S(3 * p)}, cabeza: {rotacion: -6 * a}}; }},
    ];
    return {partes, N, ACC};
}

// ================================================================== BELLA (perrita mestiza crema y esponjosa, mira a la derecha)
// el cuerpo en (0, -40); patas hasta y 0. "Panza arriba": todo el perro gira y queda de espaldas, pataleando.
function bella() {
    const pata = (id, x, lejos) => ({nombre: `pata_${id}`, pivote: [x, -34], color: lejos ? COL.perroLejos : COL.perro, poligono: pts2([[x - 6, -38], [x + 6, -38], [x + 6, -4], [x + 8, 0], [x - 6, 0]])});
    const partes = [{nombre: "bella", pivote: [0, -30], partes: [
        pata("tt", -22, true), pata("dt", 18, true),
        {nombre: "cola", pivote: [-36, -46], color: COL.perroOsc, poligono: pts2([[-34, -50], [-58, -74], [-64, -70], [-50, -54], [-36, -40]])},
        {nombre: "cuerpo", en: [0, -40], elipse: [40, 20], color: COL.perro, partes: [
            {nombre: "panza", en: [2, 12], elipse: [28, 8], color: "#fbeccd"}]},   // (el "en" de una parte hija es relativo al "en" del padre)
        pata("tc", -26, false), pata("dc", 22, false),
        {nombre: "cabeza", pivote: [34, -52], partes: [
            {nombre: "craneo", en: [46, -66], elipse: [20, 18], color: COL.perro},
            // un mechon chico en la coronilla (lo esponjoso, sin bolas sueltas)
            {nombre: "mechon", color: COL.perro, poligono: pts2([[36, -80], [42, -90], [46, -82], [52, -91], [56, -80]])},
            {nombre: "hocico", en: [64, -60], elipse: [12, 9], color: "#fbeccd"},
            {nombre: "nariz", en: [74, -63], elipse: [5, 4], color: COL.nariz},
            {nombre: "ojo", en: [54, -71], elipse: [3.6, 4.2], color: COL.ojo, partes: [{nombre: "ojo_brillo", en: [1.2, -1.6], circulo: {r: 1.2, lados: 6}, color: "#ffffff"}]},
            {nombre: "ojo_cerrado", partes: [trazo("ojo_cerrado_linea", [[50, -71], [52, -69], [54, -68.5], [56, -69], [58, -71]], 1.6, COL.ojo)]},
            {nombre: "lengua", en: [64, -50], elipse: [4, 6], color: COL.lengua},
            {nombre: "oreja", pivote: [38, -80], color: COL.perroOsc, poligono: pts2([[30, -84], [44, -86], [40, -56], [30, -60]])}]}]}];
    const N = {bella: {rotacion: 0, y: 0}, cabeza: {rotacion: 0}, cola: {rotacion: 0}, oreja: {rotacion: 0}, lengua: {opacidad: 0}, ojo: {opacidad: 1}, ojo_cerrado: {opacidad: 0},
        pata_dc: {rotacion: 0}, pata_dt: {rotacion: 0}, pata_tc: {rotacion: 0}, pata_tt: {rotacion: 0}};
    const ACC = [
        {nombre: "Quieto", dur: 1200, pose: (tl, d) => { const p = fase(tl, d); return {cola: {rotacion: 25 * S(3 * p)}, cabeza: {rotacion: 3 * S(p)}, lengua: {opacidad: 1}}; }},
        {nombre: "Caminar", dur: 700, pose: (tl, d) => { const p = fase(tl, d);
            return {pata_dc: {rotacion: 26 * S(p)}, pata_tt: {rotacion: 26 * S(p)}, pata_dt: {rotacion: -26 * S(p)}, pata_tc: {rotacion: -26 * S(p)}, bella: {y: -2 * Math.abs(S(p))}, cola: {rotacion: 30 * S(3 * p)}, oreja: {rotacion: 8 * S(2 * p)}}; }},
        {nombre: "Correr", dur: 450, pose: (tl, d) => { const p = fase(tl, d);
            return {pata_dc: {rotacion: 40 * S(p)}, pata_dt: {rotacion: 40 * S(p + 0.6)}, pata_tc: {rotacion: -40 * S(p)}, pata_tt: {rotacion: -40 * S(p + 0.6)}, bella: {y: -6 * Math.abs(S(p)), rotacion: 4 * S(p)},
                cola: {rotacion: 30 * S(2 * p)}, oreja: {rotacion: -20 + 10 * S(2 * p)}, lengua: {opacidad: 1}}; }},
        // panza arriba: gira de espaldas y patalea feliz (las patas al aire), la cola se mueve
        {nombre: "Panza arriba", dur: 900, pose: (tl, d) => { const p = fase(tl, d);
            return {bella: {rotacion: 180, y: -4}, pata_dc: {rotacion: 30 * S(2 * p)}, pata_dt: {rotacion: -30 * S(2 * p)}, pata_tc: {rotacion: -26 * S(2 * p + 1)}, pata_tt: {rotacion: 26 * S(2 * p + 1)},
                cola: {rotacion: 30 * S(3 * p)}, cabeza: {rotacion: -10 + 6 * S(p)}, lengua: {opacidad: 1}}; }},
        // dormir la siesta: echada, ojos cerrados, respira lento (el lomo sube y baja)
        {nombre: "Dormir", dur: 2800, pose: (tl, d) => { const p = fase(tl, d);
            return {bella: {y: 14 - 1.5 * S(p)}, pata_dc: {rotacion: -80}, pata_tc: {rotacion: -80}, pata_dt: {rotacion: -80}, pata_tt: {rotacion: -80}, cabeza: {rotacion: 22}, cola: {rotacion: 10},
                ojo: {opacidad: 0}, ojo_cerrado: {opacidad: 1}}; }},
        // acostada quieta (lastimada): echada, la cabeza apoyada, sin mover la cola
        {nombre: "Acostada", dur: 2400, pose: (tl, d) => { const p = fase(tl, d);
            return {bella: {y: 14}, pata_dc: {rotacion: -80}, pata_tc: {rotacion: -80}, pata_dt: {rotacion: -80}, pata_tt: {rotacion: -80}, cabeza: {rotacion: 18 + 1.5 * S(p)}}; }},
    ];
    return {partes, N, ACC};
}

// ================================================================== EL PRADO DEL SANTUARIO (vertical; suelo en y = 0)
const X0 = -460, X1 = 460;
function prado() {
    // un arbolito redondo (lejos o cerca) y una mata de pasto que se mece (bucle de 2,4 s)
    const arbolito = (n, x, y, e, color = COL.arbol) => ({nombre: n, partes: [rect(`${n}_t`, x - 4 * e, y - 30 * e, x + 4 * e, y, COL.tronco),
        {nombre: `${n}_c`, en: [x, y - 42 * e], circulo: {r: 22 * e, lados: 16}, color}]});
    const mata = (n, x, y, e, k) => ({nombre: n, pivote: [x, y], color: k % 2 ? COL.pastoOsc : "#7cbc60", poligono: pts2([[x - 14 * e, y], [x - 10 * e, y - 26 * e], [x - 4 * e, y - 8 * e], [x, y - 34 * e], [x + 4 * e, y - 8 * e], [x + 11 * e, y - 24 * e], [x + 14 * e, y]]),
        claves: {rotacion: [[0, -4 + k % 3, "suave"], [1200, 4 - k % 3, "suave"], [2400, -4 + k % 3]]}, bucle: "repetir"});
    // mariposa: dos alas que aletean y un vuelo en ocho (bucle de 4,8 s)
    const mariposa = (n, x, y, color, fase0) => ({nombre: n, en: [x, y], partes: [
        {nombre: `${n}_ala1`, color, poligono: [[0, 0], [-9, -9], [-11, 2]], claves: {escala_y: [[0, 1], [150, 0.25], [300, 1]]}, bucle: "repetir"},
        {nombre: `${n}_ala2`, color, poligono: [[0, 0], [9, -9], [11, 2]], claves: {escala_y: [[0, 1], [150, 0.25], [300, 1]]}, bucle: "repetir"}],
        claves: {x: Array.from({length: 9}, (_, i) => [i * 600, Math.round(x + 60 * S(fase0 + i * PI / 4)), "suave"]), y: Array.from({length: 9}, (_, i) => [i * 600, Math.round(y + 26 * S(fase0 + i * PI / 2)), "suave"])}, bucle: "repetir"});
    // un pajaro lejano (una "v" que cruza el cielo, bucle de 9,6 s)
    const pajaro = (n, y, t0) => ({nombre: n, color: "#6a7a8a", poligono: [[-10, -4], [-4, 0], [0, -2], [4, 0], [10, -4], [4, 2], [0, 0], [-4, 2]], en: [X0 - 40, y],
        claves: {x: [[0, X0 - 40 + t0], [9600, X1 + 40 + t0]], y: [[0, y], [4800, y - 30, "suave"], [9600, y]]}, bucle: "repetir"});
    return [
        {nombre: "pr_cielo", rect: [X0, -1500, X1, 0], degradado: lineal([0, -1500], [0, 0], [[0, COL.cielo1], [1, COL.cielo2]])},
        {nombre: "pr_sol", en: [260, -820], circulo: {r: 60, lados: 28}, color: COL.sol},
        ...[[-280, -900, 1], [120, -1040, 0.8], [330, -700, 0.7]].map(([x, y, e], k) => ({nombre: `pr_nube${k}`, partes: [[-40, 0, 30], [0, -16, 38], [42, 0, 28]].map(([dx, dy, r], j) => ({nombre: `pr_nube${k}_${j}`, en: [x + dx * e, y + dy * e], circulo: {r: r * e, lados: 18}, color: "#ffffff"}))})),
        ...[0, 1, 2].map((k) => pajaro(`pr_pajaro${k}`, -980 + k * 40, k * 260)),
        // dos capas de colinas, con arbolitos lejos
        {nombre: "pr_colina_fondo", color: "#c4e2a6", poligono: pts2([[X0, -300], [-300, -400], [-80, -340], [140, -430], [360, -350], [X1, -380], [X1, 0], [X0, 0]])},
        ...[[-330, -360, 0.6], [-260, -350, 0.5], [60, -360, 0.55], [200, -390, 0.6], [400, -360, 0.5]].map(([x, y, e], k) => arbolito(`pr_arbol_lejos${k}`, x, y, e, "#7ab47a")),
        {nombre: "pr_colina_lejos", color: COL.colina, poligono: pts2([[X0, -220], [-260, -330], [-40, -260], [180, -360], [X1, -250], [X1, 0], [X0, 0]])},
        // el granero, con su ventana y los fardos de paja
        {nombre: "pr_granero", partes: [rect("pr_granero_pared", -380, -330, -250, -240, "#c4664a"), {nombre: "pr_granero_techo", color: "#8a3a2a", poligono: [[-392, -330], [-315, -390], [-238, -330]]},
            rect("pr_granero_puerta", -330, -290, -300, -240, "#f4e6c8"), trazo("pr_granero_cruz1", [[-330, -290], [-300, -240]], 3, "#c4664a"), trazo("pr_granero_cruz2", [[-300, -290], [-330, -240]], 3, "#c4664a"),
            rect("pr_granero_ventana", -330, -355, -300, -338, "#f4e6c8")]},
        ...[[-220, -238], [-180, -238]].map(([x, y], k) => ({nombre: `pr_fardo${k}`, en: [x, y], elipse: [20, 14], color: "#e2c66a", partes: [{nombre: `pr_fardo${k}_aro`, en: [0, 0], elipse: [11, 14], color: "#cfae4e"}]})),
        {nombre: "pr_arbol", partes: [rect("pr_arbol_tronco", 300, -420, 324, -200, COL.tronco), ...[[312, -470, 80], [258, -430, 56], [366, -430, 56]].map(([x, y, r], k) => ({nombre: `pr_copa${k}`, en: [x, y], circulo: {r, lados: 22}, color: COL.arbol}))]},
        {nombre: "pr_estanque", en: [-200, -150], elipse: [170, 30], color: COL.agua, partes: [
            {nombre: "pr_estanque_brillo", en: [-40, -6], elipse: [60, 6], color: "rgba(255,255,255,0.4)"},
            ...[[-150, -8], [-130, -14], [140, -10]].map(([x, y], k) => trazo(`pr_junco${k}`, [[x, y], [x + 4, y - 40]], 3, "#5a8a4a"))]},
        {nombre: "pr_pasto", rect: [X0, -130, X1, 1100], degradado: lineal([0, -130], [0, 600], [[0, COL.pasto], [1, COL.pastoOsc]])},
        // la cerca de madera a lo lejos, el camino de tierra y el cartel del santuario
        ...Array.from({length: 12}, (_, k) => rect(`pr_cerca_poste${k}`, X0 + 10 + k * 80, -150, X0 + 18 + k * 80, -96, "#b08a62")),
        rect("pr_cerca_trav1", X0, -142, X1, -136, "#c49a6c"), rect("pr_cerca_trav2", X0, -118, X1, -112, "#c49a6c"),
        {nombre: "pr_camino", color: "#e2c89a", poligono: pts2([[40, -100], [90, -100], [170, 60], [280, 400], [80, 400], [40, 60]])},
        {nombre: "pr_cartel", partes: [rect("pr_cartel_palo", -2, -170, 6, -60, "#9a6a44"), rect("pr_cartel_tabla", -46, -200, 50, -160, "#c49a6c"),
            trazo("pr_cartel_l1", [[-36, -186], [40, -186]], 3, "#7a5034"), trazo("pr_cartel_l2", [[-30, -174], [30, -174]], 3, "#7a5034")]},
        // arbustos a los costados
        ...[[-430, -110, 1], [430, -100, 1.1], [-150, -110, 0.7]].map(([x, y, e], k) => ({nombre: `pr_arbusto${k}`, partes: [[-20, 0, 20], [0, -12, 24], [22, 0, 18]].map(([dx, dy, r], j) => ({nombre: `pr_arbusto${k}_${j}`, en: [x + dx * e, y + dy * e], circulo: {r: r * e, lados: 14}, color: j % 2 ? "#5aa25e" : "#6ab26a"}))})),
        // flores (mas) y matas de pasto que se mecen en primer plano
        ...Array.from({length: 30}, (_, k) => ({nombre: `pr_flor${k}`, en: [X0 + 20 + ((k * 173) % 900), -80 + ((k * 97) % 520)], circulo: {r: 4 + (k % 3), lados: 8}, color: ["#ffffff", "#f6d24a", "#f29ab0", "#b9a0e8"][k % 4]})),
        ...Array.from({length: 10}, (_, k) => mata(`pr_mata${k}`, X0 + 30 + ((k * 97) % 880), 60 + ((k * 131) % 380), 1 + (k % 3) * 0.3, k)),
        mariposa("pr_mariposa1", 120, -60, "#f6a8b8", 0), mariposa("pr_mariposa2", -280, -40, "#f6d24a", 1.7),
    ];
}

// ================================================================== LOS TRES ESTILOS (transforman las partes)
// los estilos estan en comun/estilos.mjs (salieron de aqui); el cielo y el pasto del prado no llevan contorno ni mancha
const ESTILOS = estilos({fondo: /^pr_(cielo|pasto)$/});

// ------------------------------------------------------------------ escritura: Tarra, Bella y el prado en cada estilo
const ASSETS = [];
for (const clave of ["cartoon", "papel", "acuarela"]) {   // (los tres de la prueba de Tarra)
    const E = ESTILOS[clave];
    const t = tarra(), b = bella();
    ASSETS.push(conAcciones(`Tarra ${E.sufijo}`, E.partes(t.partes), t.ACC, t.N));
    ASSETS.push(conAcciones(`Bella ${E.sufijo}`, E.partes(b.partes), b.ACC, b.N));
    ASSETS.push({tipo: "asset", nombre: `Fondo prado ${E.sufijo}`, partes: [{nombre: `prado_${clave}`, partes: E.partes(prado())}]});
    if (clave === "papel") { ASSETS.push(sombra(ASSETS[ASSETS.length - 3], "rgba(60,40,20,0.22)")); ASSETS.push(sombra(ASSETS[ASSETS.length - 3], "rgba(60,40,20,0.22)")); }
}
// ================================================================== ESTILO ELEGIDO: PAPEL RECORTADO LUMINOSO (resto de la fase 2)
const PAPEL = ESTILOS.papel.partes, SOMBRA = "rgba(60,40,20,0.22)";
// la cuidadora del santuario (persona del modulo comun, vestida en el estilo papel)
const ROPA_CUIDADORA = {piel: "#f0cfb4", pielOsc: "#dcb698", pelo: "#7a4a2a", peloTipo: "coleta", torso: "#5f9a6a", manga: "#5f9a6a", mangaLejos: "#4f8458",
    pantalon: "#c8b48a", pantalonLejos: "#b09c74", zapatos: "#6a4a32", botones: "#e8e0c8"};
const ACC_CUIDADORA = [...ACCIONES_BASE,
    // acariciar (agachada, la mano que va y viene) y cargar (los brazos adelante, como llevando a la perrita)
    {nombre: "Acariciar", dur: 1400, pose: (tl, d) => { const p = fase(tl, d); return {cuerpo: {rotacion: 22, y: 10}, brazo_del: {rotacion: -50 + 10 * S(p)}, antebrazo_del: {rotacion: -10}, cabeza: {rotacion: 14}}; }},
    {nombre: "Cargar", dur: 1000, pose: (tl, d) => { const p = fase(tl, d); return {brazo_del: {rotacion: -60}, antebrazo_del: {rotacion: -50}, brazo_tras: {rotacion: -55}, antebrazo_tras: {rotacion: -50}, cuerpo: {y: -1 * S(p)}}; }}];
const cuidadora = conAcciones("Cuidadora (papel)", PAPEL(persona(ROPA_CUIDADORA)), ACC_CUIDADORA, NEUTRO, {enganches: {mano: {parte: "antebrazo_del", en: [0, -104]}}});
// la camita de Bella (en la oficina)
const camita = {tipo: "asset", nombre: "Camita (papel)", partes: [{nombre: "camita", partes: PAPEL([
    {nombre: "camita_base", en: [0, -14], elipse: [70, 18], color: "#c7728a"}, {nombre: "camita_borde", en: [0, -22], elipse: [64, 12], color: "#e58fa6"},
    {nombre: "camita_colchon", en: [0, -24], elipse: [54, 9], color: "#f6d6de"}])}]};
// lluvia (bucle de gotas que caen) y luna, para los dias que pasan
const lluvia = {tipo: "asset", nombre: "Lluvia (papel)", partes: [{nombre: "lluvia", claves: {y: [[0, 0, "lineal"], [600, 300]]}, bucle: "repetir", partes: Array.from({length: 3}, (_, rep) =>
    Array.from({length: 26}, (_, k) => ({nombre: `gota${rep}_${k}`, color: "rgba(150,190,230,0.55)", borde: T0, poligono: pts2([[0, 0], [3, 0], [-5, 24], [-8, 24]].map(([x, y]) => [x - 440 + ((k * 157) % 900), y - 1300 + rep * 300 + ((k * 211) % 300) * 3]))}))).flat()}]};
// fondos en papel: el edificio de la oficina con la reja (afuera), la oficina por dentro, el prado al atardecer
const X0b = -460, X1b = 460;
const FONDOS_PAPEL = [
    {tipo: "asset", nombre: "Fondo oficina afuera (papel)", partes: [{nombre: "oficina_afuera", partes: PAPEL([
        {nombre: "of_cielo", rect: [X0b, -1500, X1b, 0], degradado: lineal([0, -1500], [0, 0], [[0, COL.cielo1], [1, COL.cielo2]])},
        {nombre: "of_colina", color: COL.colina, poligono: pts2([[X0b, -260], [-200, -320], [160, -260], [X1b, -300], [X1b, 0], [X0b, 0]])},
        // el edificio de madera de dos pisos con la ventana de la oficina arriba
        rect("of_pared", -60, -620, X1b, 0, "#e9d6b0"), {nombre: "of_techo", color: "#a85a40", poligono: [[-90, -620], [200, -760], [X1b + 30, -620]]},
        ...Array.from({length: 8}, (_, k) => rect(`of_tabla${k}`, -60, -600 + k * 76, X1b, -598 + k * 76, "rgba(140,100,60,0.18)")),
        rect("of_ventana_marco", 120, -540, 330, -380, "#fff6e4"), rect("of_ventana", 132, -528, 318, -392, "#9fd6f0"),
        trazo("of_ventana_cruz1", [[225, -528], [225, -392]], 6, "#fff6e4"), trazo("of_ventana_cruz2", [[132, -460], [318, -460]], 6, "#fff6e4"),
        rect("of_puerta", 30, -220, 120, 0, "#b07a52"), {nombre: "of_pomo", en: [108, -110], circulo: {r: 5, lados: 8}, color: "#e8c870"},
        // la reja (delante del edificio): postes y travesanos de madera
        ...Array.from({length: 9}, (_, k) => rect(`of_poste${k}`, -440 + k * 110, -190, -426 + k * 110, 0, "#9a6a44")),
        rect("of_trav1", X0b, -170, X1b, -156, "#b07a52"), rect("of_trav2", X0b, -90, X1b, -76, "#b07a52"),
        {nombre: "of_pasto", rect: [X0b, 0, X1b, 1100], degradado: lineal([0, 0], [0, 600], [[0, COL.pasto], [1, COL.pastoOsc]])}])}]},
    {tipo: "asset", nombre: "Fondo oficina adentro (papel)", partes: [{nombre: "oficina_adentro", partes: PAPEL([
        {nombre: "oa_pared", rect: [X0b, -1500, X1b, 0], degradado: lineal([0, -1500], [0, 0], [[0, "#f4e8d0"], [1, "#ead8b6"]])},
        rect("oa_ventana_marco", -380, -620, -140, -380, "#fff6e4"), rect("oa_ventana", -368, -608, -152, -392, "#9fd6f0"),
        rect("oa_estante", 120, -560, 400, -540, "#b07a52"), ...[0, 1, 2, 3].map((k) => rect(`oa_libro${k}`, 140 + k * 46, -620, 176 + k * 46, -560, ["#c4664a", "#5f9a6a", "#e8c870", "#8fb4d8"][k])),
        rect("oa_cuadro", 160, -420, 320, -300, "#fff6e4"), {nombre: "oa_cuadro_elefante", en: [240, -360], elipse: [44, 28], color: "#a7adb8"},
        rect("oa_zocalo", X0b, -30, X1b, 0, "#d4b88a"),
        {nombre: "oa_piso", rect: [X0b, 0, X1b, 1100], degradado: lineal([0, 0], [0, 600], [[0, "#c9a476"], [1, "#a8845a"]])}])}]},
    {tipo: "asset", nombre: "Fondo prado atardecer (papel)", partes: [{nombre: "prado_atardecer", partes: PAPEL(recolorear(prado(), (v) => v).map((p) => p.nombre === "pr_cielo"
        ? {...p, degradado: lineal([0, -1500], [0, 0], [[0, "#f29a6a"], [0.6, "#f8c88a"], [1, "#fde6b8"]])}
        : p.nombre === "pr_sol" ? {...p, en: [200, -260], circulo: {r: 90, lados: 28}, color: "#ffd27a"} : p))}]},
];
ASSETS.push(cuidadora, sombra(cuidadora, SOMBRA), camita, lluvia, ...FONDOS_PAPEL);
for (const f of fs.readdirSync(DIR).filter((f) => /^asset_\d+\.json$/.test(f))) fs.unlinkSync(path.join(DIR, f));
ASSETS.forEach((a, i) => guardar(`asset_${String(i + 1).padStart(2, "0")}.json`, a));

// ------------------------------------------------------------------ la misma escena de prueba (6,5 s) en cada estilo
// el gancho: la pata enorme baja despacio sobre la perrita panza arriba y le rasca la barriga; despues se abre el plano
const VERT = {tamano: [720, 1280], centro: [360, 640]};
const SUELO = 1000;
function prueba(clave, titulo, extra = []) {
    const suf = ESTILOS[clave].sufijo, papel = clave === "papel";
    const som = (inst, nombre, en, escala, acciones, espejo) => papel ? [{instancia: `${inst} (sombra)`, nombre: `${nombre}_sombra`, en: [en[0] + 10, en[1] + 6], escala, acciones, plano: -1, ...(espejo ? {espejo} : {})}] : [];
    const T = [[0, "Bajar la pata", false], [2600, "Rascar"]], B = [[0, "Panza arriba"]];
    return {
        tipo: "escena", nombre: `Prueba de estilo: ${titulo}`, duracion: 6500, precision: "decimal", zona_segura: {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14},
        camara: {...VERT, claves: {x: [[0, 470, "suave"], [3000, 470, "suave"], [6500, 360]], y: [[0, 930, "suave"], [3000, 930, "suave"], [6500, 760]], zoom: [[0, 2.6, "suave"], [3000, 2.4, "suave"], [6500, 1.1]]}},
        objetos: [
            {instancia: `Fondo prado ${suf}`, nombre: "fondo", en: [360, SUELO], plano: -10},
            ...som(`Tarra ${suf}`, "tarra", [230, SUELO], 1.3, T), {instancia: `Tarra ${suf}`, nombre: "tarra", en: [230, SUELO], escala: 1.3, acciones: T},
            ...som(`Bella ${suf}`, "bella", [520, SUELO], 1.4, B), {instancia: `Bella ${suf}`, nombre: "bella", en: [520, SUELO], escala: 1.4, acciones: B},
            ...extra,
        ],
        dialogos: [
            {texto: "TARRA Y BELLA", desde: 3400, hasta: 6500, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 46, color: clave === "cartoon" ? "#5a3a28" : "#6a4a30", fuente: "serif", velocidad: 0, entrada: 500},
            {texto: titulo, desde: 3800, hasta: 6500, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 60]}, tamano: 22, color: "#7a5a40", fuente: "serif", velocidad: 0, entrada: 500},
        ],
    };
}
// textura de papel para la acuarela (granulado translucido encima de todo) y el papel
const grano = (n) => ({nombre: n, en: [360, 760], plano: 8, partes: Array.from({length: 60}, (_, k) => ({nombre: `${n}_${k}`, en: [-360 + ((k * 151) % 720), -640 + ((k * 263) % 1280)], elipse: [40 + (k % 5) * 12, 18 + (k % 4) * 6],
    color: `rgba(${k % 2 ? "255,250,240" : "140,110,80"},0.025)`}))});
guardar("estilo_cartoon.json", prueba("cartoon", "Cartoon cálido"));
guardar("estilo_papel.json", prueba("papel", "Papel recortado luminoso", [grano("grano_papel")]));
guardar("estilo_acuarela.json", prueba("acuarela", "Acuarela suave", [grano("grano_acuarela")]));
// galeria de personajes y fondos en papel (para revisar la fase 2)
const LUGAR = 4000;
const galFondos = ["Fondo prado (papel)", "Fondo oficina afuera (papel)", "Fondo oficina adentro (papel)", "Fondo prado atardecer (papel)"];
const TF = 3000;
guardar("galeria_papel.json", {
    tipo: "escena", nombre: "0. Galería (papel)", duracion: TF * galFondos.length, precision: "decimal",
    camara: {...VERT, claves: {x: [[0, 360, "mantener"], ...galFondos.slice(1).flatMap((_, i) => [[TF * (i + 1) - 1, 360 + i * LUGAR, "mantener"], [TF * (i + 1), 360 + (i + 1) * LUGAR, "mantener"]])], y: [[0, 800]], zoom: [[0, 1.05]]}},
    objetos: [
        ...galFondos.map((n, i) => ({instancia: n, nombre: `fondo_${i}`, en: [360 + i * LUGAR, SUELO], plano: -10})),
        {instancia: "Tarra (papel) (sombra)", nombre: "t_s", en: [250, SUELO + 6], escala: 1.1, evento: "Caminar", plano: -1}, {instancia: "Tarra (papel)", nombre: "t", en: [240, SUELO], escala: 1.1, evento: "Caminar"},
        {instancia: "Bella (papel) (sombra)", nombre: "b_s", en: [560, SUELO + 6], escala: 1.4, evento: "Correr", plano: -1}, {instancia: "Bella (papel)", nombre: "b", en: [550, SUELO], escala: 1.4, evento: "Correr"},
        {instancia: "Tarra (papel)", nombre: "t2", en: [LUGAR + 200, SUELO], escala: 1.1, evento: "Quieto"},
        {instancia: "Cuidadora (papel) (sombra)", nombre: "c_s", en: [2 * LUGAR + 470, SUELO + 6], escala: 1.4, evento: "Acariciar", plano: -1}, {instancia: "Cuidadora (papel)", nombre: "c", en: [2 * LUGAR + 460, SUELO], escala: 1.4, evento: "Acariciar", espejo: true},
        {instancia: "Camita (papel)", nombre: "cama", en: [2 * LUGAR + 330, SUELO], escala: 1.4}, {instancia: "Bella (papel)", nombre: "b2", en: [2 * LUGAR + 330, SUELO - 20], escala: 1.3, evento: "Acostada"},
        {instancia: "Lluvia (papel)", nombre: "lluvia", en: [LUGAR + 360, SUELO], plano: 5},
        {instancia: "Tarra (papel)", nombre: "t3", en: [3 * LUGAR + 200, SUELO], escala: 1.1, evento: "Trompa arriba"}, {instancia: "Bella (papel)", nombre: "b3", en: [3 * LUGAR + 470, SUELO], escala: 1.4, evento: "Panza arriba"},
    ],
    dialogos: galFondos.map((n, i) => ({texto: n, desde: TF * i + 100, hasta: TF * (i + 1) - 100, estilo: "texto", en: {cuadro: "arriba-centro"}, tamano: 26, color: "#5a3a28", fuente: "serif", velocidad: 0})),
});
console.log(`escrito en ${DIR}: ${ASSETS.length} assets, 3 pruebas de estilo y la galeria`);
