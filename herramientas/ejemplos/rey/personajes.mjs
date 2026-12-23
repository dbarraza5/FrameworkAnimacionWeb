// "El traje nuevo del emperador" (Andersen, 1837; dominio publico): personajes y calle, dibujados UNA vez.
// Sirven para las dos pruebas de estilo (3D simple y papel recortado). Diseños propios: no copian ninguna adaptacion.
// Plan: documento/planeacion_rey_desnudo.md. Guion v2: documento/guion_rey_desnudo.md
//
// Coordenadas de cada figura: origen en los pies (y = 0 el piso, y negativa = arriba). Persona ~1,70 m = 240 u
// (la misma escala de 140 u/m que Alcatraz, asi sirve en 3D sin cambiar nada).
// Todo es de PERFIL mirando a la derecha (+x) salvo el pueblo, que mira de frente.
// PARA TODO PUBLICO: el emperador lleva ropa interior larga de una pieza (de epoca), nunca desnudo.
import {r1, T0} from "../enfield/base.mjs";
import {curva, cinta, pieza, tinta} from "../anime/dibujo.mjs";
export {T0};

const P = (n, pts, color, extra = {}) => pieza(n, pts, color, extra);
const C = (n, x, y, r, color, lados = 14) => ({nombre: n, en: [r1(x), r1(y)], circulo: {r, lados}, color, borde: T0});
// ciclo de paso: claves de rotacion de una parte (fase en ms, periodo, amplitud en grados)
export const vaiven = (dur, per, amp, fase = 0, hasta = dur, base = 0) => {
    const l = []; for (let t = 0; t <= dur; t += 50) { const tt = Math.min(t, hasta); l.push([t, r1(base + amp * Math.sin(2 * Math.PI * (tt + fase) / per))]); }
    return l; };
export const rebote = (dur, per, amp, y0 = 0, hasta = dur, fase = 0) => {
    const l = []; for (let t = 0; t <= dur; t += 50) { const tt = Math.min(t, hasta); l.push([t, r1(y0 - amp * Math.abs(Math.sin(2 * Math.PI * (tt + fase) / per)))]); }
    return l; };

// ================================================================ el emperador, de perfil, caminando orgulloso
// ropa interior larga crema con botones; pantuflas rojas; corona; pelo y bigote blancos enrulados; pecho afuera, barbilla arriba
const EMP = {tela: "#efe2c4", tela_s: "#d2c29c", boton: "#9a7440", pantufla: "#a8323a", piel: "#e9b48e", piel_s: "#c98e6a", canas: "#f2efe8", canas_s: "#c8c4bc", oro: "#e2b23c", oro_s: "#b08420", rubi: "#b0283a"};
// gala: true -> la ropa de antes del engaño (casaca roja con armiño, calzas rojas, medias blancas); false -> ropa interior larga
// traje: [tela, tela_s] de la gala (otro color); brazo: claves de rotacion del brazo de adelante (0 colgando, -70 adelante)
// cabeza: claves de rotacion de la cabeza (-6 barbilla arriba; positivo = la baja); rubor: claves de opacidad de las mejillas rojas (vergüenza)
export function emperador(n, {dur = 8000, per = 1000, hasta = dur, y0 = 0, gala = false, traje = null, brazo: brazoK = null, cabeza: cabezaK = null, rubor = null} = {}) {
    const E = gala ? {...EMP, tela: traje ? traje[0] : "#a8283a", tela_s: traje ? traje[1] : "#7e1c2a", boton: "#e2b23c"} : EMP;
    const ARM = "#f6f2ea", armino = (id, pts) => [P(`${n}_${id}`, pts, ARM), ...pts.filter((q, i) => i % 2).map(([x, y], i) => C(`${n}_${id}m${i}`, x - 2, y + 4, 1.6, "#1c1a1e", 6))];
    const pierna = (k, fase) => ({nombre: `${n}_pierna${k}`, pivote: [0, -112], claves: {rotacion: vaiven(dur, per, 16, fase, hasta)}, partes: [
        P(`${n}_pi${k}`, curva([[-14, -114], [14, -116], [12, -60], [9, -10], [-7, -10], [-11, -60]], 3), k ? E.tela : E.tela_s),
        ...(gala ? [P(`${n}_me${k}`, [[-10, -60], [11, -60], [9, -10], [-7, -10]], k ? "#f4f0e6" : "#d4d0c6")] : []),
        P(`${n}_pa${k}`, curva([[-10, -12], [10, -14], [30, -8], [34, 0], [-12, 0]], 3), k ? E.pantufla : "#7e2028")]});
    const brazo = (k, fase) => ({nombre: `${n}_brazo${k}`, pivote: [0, -186], claves: {rotacion: k && brazoK ? brazoK : vaiven(dur, per, 12, fase, hasta)}, partes: [
        P(`${n}_br${k}`, curva([[-9, -190], [9, -190], [10, -140], [12, -104], [0, -100], [-6, -140]], 3), k ? E.tela : E.tela_s),
        C(`${n}_ma${k}`, 6, -98, 9, k ? E.piel : E.piel_s, 12)]});
    return {nombre: n, en: [0, 0], partes: [
        // gala: el manto real cae de los hombros hasta el piso, por detras, con borde de armiño
        ...(gala ? [{nombre: `${n}_manto`, partes: [P(`${n}_mt`, curva([[-16, -200], [-40, -150], [-62, -60], [-78, 0], [-10, 0], [-6, -120], [4, -196]], 3), "#8a1c2c"), ...armino("mt_b", [[-80, -4], [-8, -4], [-8, 6], [-80, 6]])]}] : []),
        brazo(0, per / 2), pierna(0, per / 2),
        {nombre: `${n}_cuerpo`, partes: [
            // torso: panza redonda hacia adelante, pecho inflado
            P(`${n}_to`, curva([[-26, -112], [-30, -150], [-24, -192], [-6, -204], [16, -200], [34, -184], [46, -156], [48, -128], [36, -108], [10, -100]], 4), E.tela),
            P(`${n}_tos`, curva([[-26, -112], [-30, -150], [-24, -192], [-14, -198], [-12, -150], [-8, -112]], 4), E.tela_s),
            // la tapeta con botones (frente) y los puños
            tinta(`${n}_tap`, [[30, -194], [44, -156], [44, -122]], 2.4, gala ? EMP.oro : E.tela_s),
            ...(gala ? armino("cuello", [[-26, -194], [-10, -212], [8, -210], [24, -202], [36, -190], [22, -184], [4, -194], [-14, -190]]) : []),
            ...[-182, -164, -146, -128].map((y, i) => C(`${n}_bo${i}`, 36 + (i ? 6 : 0) + (i > 1 ? 1 : 0), y, 2.6, E.boton, 8)),
            // cuello y cabeza (barbilla arriba)
            P(`${n}_cu`, curva([[-6, -204], [12, -204], [12, -216], [-4, -216]], 2), E.piel_s),
            {nombre: `${n}_cabeza`, pivote: [4, -214], ...(cabezaK ? {claves: {rotacion: cabezaK}} : {rotacion: -6}), partes: [
                P(`${n}_pelo_n`, curva([[-26, -236], [-22, -262], [-10, -254], [-14, -220], [-24, -214]], 3), E.canas_s),
                P(`${n}_ca`, curva([[-18, -220], [-20, -246], [-8, -264], [14, -262], [24, -248], [28, -236], [36, -232], [30, -226], [26, -214], [10, -208], [-8, -210]], 4), E.piel),
                P(`${n}_na`, curva([[24, -246], [38, -236], [30, -230], [24, -232]], 3), E.piel_s),
                // bigote enrulado y patillas blancas
                P(`${n}_bi`, curva([[14, -228], [30, -229], [40, -236], [44, -230], [36, -222], [22, -222], [12, -222]], 3), E.canas),
                P(`${n}_pa`, curva([[-22, -244], [-15, -246], [-14, -232], [-20, -224], [-25, -232]], 3), E.canas), C(`${n}_or`, -6, -234, 5, E.piel_s, 10),
                // ojo cerrado de orgullo y ceja levantada
                tinta(`${n}_oj`, [[10, -244], [16, -246], [21, -244]], 2.4, "#3a2418"), tinta(`${n}_ce`, [[8, -252], [16, -256], [24, -253]], 3, E.canas_s),
                // la corona
                P(`${n}_co`, [[-14, -262], [-16, -290], [-6, -276], [2, -296], [10, -276], [20, -292], [20, -262]], E.oro, {degradado: {tipo: "lineal", de: [-16, 0], a: [20, 0], colores: [[0, E.oro_s], [0.5, E.oro], [1, E.oro_s]]}}),
                C(`${n}_ru`, 2, -270, 3.4, E.rubi, 8),
                ...(rubor ? [C(`${n}_rub`, 16, -230, 8, "rgba(232,80,90,0.75)", 12), C(`${n}_rub2`, -2, -232, 6, "rgba(232,80,90,0.6)", 10)].map((p) => ({...p, claves: {opacidad: rubor}})) : [])]}]},
        pierna(1, 0),
        brazo(1, 0)],
        claves: {y: rebote(dur, per, 3, y0, hasta)}};
}

// ================================================================ un chambelan, de perfil: sostiene en el aire la cola que no existe
// casaca verde con galon dorado, peluca blanca con coleta, medias blancas, zapatos con hebilla; pasos cortos y cuidadosos
const CHA = {casaca: "#2f5a4c", casaca_s: "#22443a", galon: "#d8b04a", media: "#f0ece2", media_s: "#cfcabe", zapato: "#1c1a1e", piel: "#e2a882", piel_s: "#c08462", peluca: "#f4f2ec", peluca_s: "#cfcbc2"};
export function chambelan(n, {dur = 8000, per = 1000, hasta = dur, fase = 0, inclina = 10, y0 = 0} = {}) {
    const H = CHA;
    const pierna = (k, f) => ({nombre: `${n}_pierna${k}`, pivote: [0, -108], claves: {rotacion: vaiven(dur, per, 11, f + fase, hasta)}, partes: [
        P(`${n}_pm${k}`, curva([[-9, -108], [9, -108], [7, -58], [6, -10], [-5, -10], [-7, -58]], 3), k ? H.media : H.media_s),
        P(`${n}_za${k}`, curva([[-7, -12], [8, -12], [24, -4], [24, 0], [-8, 0]], 3), H.zapato), C(`${n}_he${k}`, 8, -7, 2.2, H.galon, 6)]});
    // los dos brazos estirados hacia adelante y abajo, los dedos en pinza (sostienen algo que no se ve)
    const brazo = (k) => P(`${n}_br${k}`, curva([[-6, -196], [8, -196], [40, -150], [58, -132], [50, -124], [30, -140], [0, -170]], 3), k ? H.casaca : H.casaca_s);
    const mano = (k) => ({nombre: `${n}_mano${k}`, en: [58, -128], partes: [C(`${n}_mn${k}`, 0, 0, 7, k ? H.piel : H.piel_s, 10),
        P(`${n}_pz${k}`, [[4, -6], [14, -8], [14, -4], [5, -2]], k ? H.piel : H.piel_s), P(`${n}_pg${k}`, [[4, 4], [14, 0], [14, 4], [5, 6]], k ? H.piel : H.piel_s)]});
    return {nombre: n, en: [0, 0], partes: [
        pierna(0, per / 2),
        {nombre: `${n}_sup`, pivote: [0, -108], rotacion: inclina, partes: [
            brazo(0), mano(0),
            P(`${n}_ca`, curva([[-18, -100], [-20, -150], [-14, -200], [10, -204], [20, -190], [22, -150], [24, -96], [-2, -92]], 4), H.casaca),
            P(`${n}_cas`, curva([[-18, -100], [-20, -150], [-14, -200], [-4, -200], [-6, -100]], 4), H.casaca_s),
            tinta(`${n}_ga1`, [[18, -196], [21, -150], [23, -100]], 3, H.galon), tinta(`${n}_ga2`, [[-18, -104], [24, -98]], 3, H.galon),
            P(`${n}_cu`, curva([[-4, -204], [10, -204], [10, -214], [-2, -214]], 2), H.piel_s),
            P(`${n}_cab`, curva([[-12, -214], [-14, -238], [-4, -254], [12, -252], [20, -240], [24, -228], [18, -222], [16, -212], [0, -208]], 4), H.piel),
            P(`${n}_nar`, curva([[18, -238], [28, -230], [20, -226]], 3), H.piel_s),
            P(`${n}_pel`, curva([[-18, -226], [-16, -250], [-4, -260], [12, -256], [14, -246], [0, -244], [-6, -234], [-8, -220]], 4), H.peluca),
            P(`${n}_col`, curva([[-18, -232], [-30, -224], [-34, -204], [-26, -206], [-20, -218]], 3), H.peluca_s),
            C(`${n}_lazo`, -22, -228, 4, "#1c1a1e", 8),
            // ojos muy abiertos y concentrados (no se le puede caer la "cola")
            C(`${n}_ojo`, 12, -238, 2.2, "#1c1a1e", 8), tinta(`${n}_ceja`, [[7, -246], [16, -247]], 2, H.peluca_s),
            brazo(1), mano(1)]},
        pierna(1, 0)],
        claves: {y: rebote(dur, per, 2, y0, hasta, fase)}};
}

// ================================================================ gente del pueblo, de frente, aplaudiendo
// var: {ropa, pelo, gorro: null|"gorra"|"panuelo"|"sombrero", alto (m), piel, banderita}
const PIELES = [["#e8b48c", "#c48a64"], ["#d49a6c", "#aa7048"], ["#c08058", "#985c3a"], ["#f0c4a0", "#cc9a76"]];
const ROPAS = ["#8a3a2e", "#3a5a7a", "#6a7a3a", "#7a5a3a", "#5a3a6a", "#a8783a", "#3a6a5a", "#9a4a5a"];
const PELOS = ["#2a1e16", "#5a3a22", "#8a5a2a", "#c8a050", "#1a1a1a", "#7a7068"];
export function aldeano(n, k, {dur = 8000, hasta = dur, alto = 1.68, aplaude = true, banderita = false} = {}) {
    const piel = PIELES[k % 4], ropa = ROPAS[k % 8], ropa_s = mezcla(ropa, "#000000", 0.25), pelo = PELOS[(k * 3) % 6], gorro = [null, "gorra", "panuelo", "sombrero", null][k % 5];
    const E = alto / 1.7, per = 380 + (k % 4) * 40, fase = (k * 137) % per;
    // las dos manos se juntan y se separan delante del pecho (aplausos), los brazos suben
    const golpe = (s) => { const l = []; for (let t = 0; t <= dur; t += 50) { const tt = Math.min(t, hasta), u = Math.abs(Math.sin(Math.PI * (tt + fase) / per)); l.push([t, r1(s * (4 + 16 * u))]); } return l; };
    const mano = (s) => ({nombre: `${n}_mano${s > 0 ? "d" : "i"}`, en: [0, -168], claves: aplaude ? {x: golpe(s)} : {}, partes: [
        P(`${n}_bra${s > 0 ? "d" : "i"}`, [[s * 20, -30], [s * 26, -18], [s * 8, 8], [s * 2, 2]], s > 0 ? ropa_s : ropa),
        C(`${n}_mn${s > 0 ? "d" : "i"}`, s * 3, 4, 7, piel[0], 10)]});
    const gorroP = gorro === "gorra" ? [P(`${n}_go`, curva([[-20, -236], [-16, -252], [0, -256], [18, -250], [22, -236]], 3), "#3a3a44")]
        : gorro === "panuelo" ? [P(`${n}_go`, curva([[-22, -226], [-20, -248], [0, -258], [20, -248], [22, -226], [14, -236], [-14, -236]], 3), ["#c84a3a", "#3a7aa8", "#e0c050"][k % 3])]
        : gorro === "sombrero" ? [P(`${n}_ala`, [[-30, -238], [30, -238], [28, -232], [-28, -232]], "#4a3a2a"), P(`${n}_go`, curva([[-16, -238], [-14, -262], [14, -262], [16, -238]], 2), "#5a4a3a")] : [];
    return {nombre: n, en: [0, 0], escala: r1(E * 100) / 100, partes: [
        P(`${n}_pi`, [[-16, 0], [-14, -96], [14, -96], [16, 0]], "#3a3430"),
        P(`${n}_cu`, curva([[-26, -90], [-28, -150], [-22, -196], [-8, -204], [8, -204], [22, -196], [28, -150], [26, -90]], 3), ropa),
        P(`${n}_cus`, curva([[8, -204], [22, -196], [28, -150], [26, -90], [12, -90]], 3), ropa_s),
        mano(-1), mano(1),
        P(`${n}_cue`, [[-6, -210], [6, -210], [6, -200], [-6, -200]], piel[1]),
        P(`${n}_ca`, curva([[-17, -212], [-19, -236], [-12, -250], [12, -250], [19, -236], [17, -212], [8, -204], [-8, -204]], 4), piel[0]),
        ...(gorro ? [] : [P(`${n}_pe`, curva([[-19, -228], [-18, -248], [0, -256], [18, -248], [19, -228], [12, -240], [-12, -240]], 3), pelo)]),
        ...gorroP,
        // cara contenta (todos aplauden): ojos y una sonrisa
        C(`${n}_oi`, -6, -228, 2, "#1c1620", 6), C(`${n}_od`, 6, -228, 2, "#1c1620", 6),
        tinta(`${n}_bo`, [[-6, -217], [0, -214], [6, -217]], 2.2, "#7a3a30"),
        ...(banderita ? [{nombre: `${n}_bandera`, en: [24, -196], claves: {rotacion: vaiven(dur, 700, 12, k * 90, hasta)}, pivote: [0, 30], partes: [
            P(`${n}_ba_p`, [[-1, 30], [1, 30], [1, -40], [-1, -40]], "#5a4a3a"), P(`${n}_ba_t`, [[1, -40], [30, -32], [1, -22]], "#c8402e")]}] : [])]};
}
export const mezcla = (a, b, u) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, "0")).join(""); };

// ================================================================ fachadas de la calle (de frente): casas de pueblo con ventanas, postigos y macetas
const MUROS = ["#e8d2a8", "#d8b088", "#c8d0b8", "#e6c0a0", "#d0c4d8", "#f0dcb4"], TECHOS = ["#8a3a2e", "#6a4a3a", "#7a3a3a", "#5a4a4a"];
export function casa(n, k, ancho = 220, alto = 360) {
    const w = ancho / 2, muro = MUROS[k % 6], techo = TECHOS[k % 4], vent = (i, x, y) => [
        P(`${n}_v${i}`, [[x - 18, y - 26], [x + 18, y - 26], [x + 18, y + 26], [x - 18, y + 26]], "#3a4a5a"),
        P(`${n}_vl${i}`, [[x - 18, y - 26], [x + 18, y - 26], [x + 18, y - 20], [x - 18, y - 20]], "#f4ead6"),
        P(`${n}_pi${i}`, [[x - 30, y - 26], [x - 18, y - 26], [x - 18, y + 26], [x - 30, y + 26]], ["#3a6a5a", "#7a3a2e", "#3a5a7a"][k % 3]),
        P(`${n}_pd${i}`, [[x + 18, y - 26], [x + 30, y - 26], [x + 30, y + 26], [x + 18, y + 26]], ["#3a6a5a", "#7a3a2e", "#3a5a7a"][k % 3]),
        P(`${n}_ma${i}`, [[x - 22, y + 26], [x + 22, y + 26], [x + 20, y + 36], [x - 20, y + 36]], "#8a5a3a"),
        C(`${n}_fl${i}a`, x - 10, y + 24, 6, "#d84a5a", 8), C(`${n}_fl${i}b`, x + 8, y + 23, 6, "#f0c040", 8)];
    return [
        P(`${n}_m`, [[-w, 0], [-w, -alto], [w, -alto], [w, 0]], muro),
        P(`${n}_ms`, [[w - 14, 0], [w - 14, -alto], [w, -alto], [w, 0]], mezcla(muro, "#000000", 0.18)),
        P(`${n}_t`, [[-w - 16, -alto], [0, -alto - 110 - (k % 3) * 20], [w + 16, -alto]], techo),
        P(`${n}_pu`, curva([[-26, 0], [-26, -96], [0, -114], [26, -96], [26, 0]], 3), "#5a3a26"),
        ...vent(0, -w * 0.52, -alto * 0.62), ...vent(1, w * 0.52, -alto * 0.62), ...(ancho > 200 ? vent(2, -w * 0.52, -alto * 0.3) : [])];
}
// guirnalda de banderines entre dos puntos (cuelga en curva)
export function guirnalda(n, x0, x1, y, caida = 40) {
    const N = Math.round((x1 - x0) / 34), cols = ["#c8402e", "#e0b040", "#3a6aa8", "#f0ece2", "#3a8a5a"], yy = (u) => y + caida * 4 * u * (1 - u);
    return [tinta(`${n}_cu`, Array.from({length: 9}, (_, i) => [x0 + (x1 - x0) * i / 8, yy(i / 8)]), 2, "#4a3a2a"),
        ...Array.from({length: N}, (_, i) => { const u = (i + 0.5) / N, x = x0 + (x1 - x0) * u, h = yy(u); return P(`${n}_b${i}`, [[x - 12, h], [x + 12, h], [x, h + 26]], cols[i % 5]); })];
}

// ================================================================ figura de perfil generica (mira a la derecha): forasteros, ministro, funcionario, corte
// o: {alto, piel, pelo, saco, saco_s, pantalon, zapato, falda (0 = saco a la cadera, 1 = a la rodilla), panza, capa, vestido,
//     nariz: "normal"|"larga"|"redonda", pelo_f: "corto"|"calvo"|"largo"|"peluca"|"rodete", barba: null|"larga"|"chiva",
//     bigote: null|"fino"|"grande", ojo: "abierto"|"astuto"|"lentes", sombrero: null|"ala"|"gorra"|"birrete",
//     cadena, brazo_d / brazo_i (grados: 0 colgando, -70 adelante, -150 arriba), inclina, sonrisa, abanico}
// anim: {dur, per, hasta, y0, camina (balancea piernas y brazos), brazos: {d: claves, i: claves}, inclina: claves (se agacha), ojos: claves de escala del ojo}
export function perfil(n, o = {}, anim = {}) {
    const {alto = 1.7, piel = "#e2a882", pelo = "#4a3424", saco = "#5a4a6a", pantalon = "#3a3440", zapato = "#1c1a1e", falda = 0.3, panza = 0, nariz = "normal",
        pelo_f = "corto", barba = null, bigote = null, ojo = "abierto", sombrero = null, capa = null, vestido = null, cadena = false, brazo_d = 0, brazo_i = 0, inclina = 0, sonrisa = true, abanico = null} = o;
    const saco_s = o.saco_s || mezcla(saco, "#000000", 0.28), piel_s = mezcla(piel, "#6a3a20", 0.3), pelo_s = mezcla(pelo, "#000000", 0.25);
    const {dur = 8000, per = 1000, hasta = dur, y0 = 0, camina = false, brazos = {}, inclina: inclinaK = null, ojos = null} = anim, E = alto / 1.7, yS = -110 + falda * 70;
    const pierna = (k, f) => ({nombre: `${n}_pierna${k}`, pivote: [0, -110], ...(camina ? {claves: {rotacion: vaiven(dur, per, 13, f, hasta)}} : {}), partes: [
        P(`${n}_pi${k}`, curva([[-11, -112], [11, -112], [9, -60], [7, -10], [-6, -10], [-9, -60]], 3), k ? pantalon : mezcla(pantalon, "#000000", 0.25)),
        P(`${n}_za${k}`, curva([[-7, -12], [8, -12], [22, -4], [22, 0], [-8, 0]], 3), zapato)]});
    const brazo = (k, rot, f) => ({nombre: `${n}_brazo${k}`, pivote: [0, -194], ...(brazos[k ? "d" : "i"] ? {claves: {rotacion: brazos[k ? "d" : "i"]}} : camina ? {claves: {rotacion: vaiven(dur, per, 10, f, hasta, rot)}} : {rotacion: rot}), partes: [
        P(`${n}_br${k}`, curva([[-8, -196], [8, -196], [9, -150], [10, -108], [-1, -104], [-6, -150]], 3), k ? saco : saco_s),
        C(`${n}_mn${k}`, 4, -100, 7, k ? piel : piel_s, 10),
        ...(k && abanico ? [P(`${n}_ab`, [[4, -100], [-14, -124], [-2, -132], [12, -134], [24, -126]], abanico)] : [])]});
    const narizP = nariz === "larga" ? P(`${n}_na`, curva([[18, -240], [38, -226], [20, -224]], 3), piel_s) : nariz === "redonda" ? C(`${n}_na`, 23, -230, 6, piel_s, 10) : P(`${n}_na`, curva([[18, -238], [27, -230], [20, -226]], 3), piel_s);
    const peloP = {corto: [P(`${n}_pe`, curva([[-14, -228], [-12, -250], [2, -258], [16, -252], [18, -244], [4, -246], [-6, -238], [-8, -224]], 4), pelo)],
        calvo: [P(`${n}_pe`, curva([[-14, -240], [-14, -222], [-6, -216], [-8, -234]], 3), pelo)],
        largo: [P(`${n}_pe`, curva([[-16, -220], [-14, -250], [2, -258], [16, -252], [16, -244], [2, -246], [-6, -236], [-4, -200], [-18, -196]], 4), pelo)],
        peluca: [P(`${n}_pe`, curva([[-20, -222], [-18, -252], [-2, -262], [14, -256], [16, -246], [0, -244], [-8, -232], [-10, -218]], 4), pelo), C(`${n}_lazo`, -20, -226, 4, "#1c1a1e", 8)],
        rodete: [P(`${n}_pe`, curva([[-16, -224], [-14, -252], [2, -260], [16, -252], [16, -244], [2, -246], [-8, -232]], 4), pelo), C(`${n}_ro`, -8, -270, 14, pelo, 14), C(`${n}_ro2`, -4, -290, 9, pelo, 12)]}[pelo_f];
    const barbaP = barba === "larga" ? [P(`${n}_ba`, curva([[-4, -224], [18, -222], [24, -200], [14, -166], [6, -154], [0, -176], [-6, -206]], 4), pelo)]
        : barba === "chiva" ? [P(`${n}_ba`, curva([[10, -218], [20, -218], [18, -202], [12, -196]], 3), pelo)] : [];
    const bigoteP = bigote === "fino" ? [tinta(`${n}_bi`, [[12, -224], [22, -225], [30, -230], [34, -236]], 2.2, pelo)]
        : bigote === "grande" ? [P(`${n}_bi`, curva([[10, -226], [26, -226], [34, -232], [32, -222], [20, -219], [10, -220]], 3), pelo)] : [];
    const ojoP = ojo === "astuto" ? [tinta(`${n}_oj`, [[8, -240], [14, -238], [20, -240]], 2.4, "#1c1a1e"), tinta(`${n}_ce`, [[6, -246], [14, -244], [22, -250]], 2.6, pelo_s)]
        : ojo === "lentes" ? [C(`${n}_le`, 13, -238, 7, "rgba(220,236,246,0.55)", 12), tinta(`${n}_lea`, [[4, -238], [-6, -236]], 1.4, "#8a7a4a"), C(`${n}_oj`, 14, -238, 2, "#1c1a1e", 8), tinta(`${n}_ce`, [[6, -248], [20, -249]], 2.6, pelo_s)]
        : [C(`${n}_oj`, 13, -238, 2.2, "#1c1a1e", 8), tinta(`${n}_ce`, [[7, -246], [18, -247]], 2.2, pelo_s)];
    if (ojos) { const oj = ojoP.find((p) => p.nombre === `${n}_oj`); if (oj && oj.circulo) oj.claves = {escala_x: ojos, escala_y: ojos}; }
    const sombreroP = sombrero === "ala" ? [P(`${n}_pl`, curva([[-6, -264], [-34, -276], [-52, -270], [-34, -266], [-10, -258]], 3), "#c8b048"), P(`${n}_so`, curva([[-14, -250], [-12, -276], [10, -280], [16, -252]], 3), saco_s), P(`${n}_ala`, curva([[-30, -248], [0, -256], [34, -252], [28, -244], [-26, -242]], 3), mezcla(saco_s, "#000000", 0.2))]
        : sombrero === "gorra" ? [P(`${n}_so`, curva([[-16, -246], [-12, -262], [8, -266], [22, -256], [30, -250], [18, -246]], 3), saco_s)]
        : sombrero === "birrete" ? [P(`${n}_so`, [[-16, -248], [16, -248], [14, -270], [-14, -270]], "#1c1a24"), P(`${n}_so2`, [[-20, -270], [20, -270], [18, -276], [-18, -276]], "#2a2834")] : [];
    // el vestido: la falda queda firme (fuera de lo que se inclina) y el corpiño va con el torso
    const faldaV = vestido ? [P(`${n}_fa`, curva([[-44, 0], [-30, -90], [-23, -120], [23, -120], [30, -90], [48, 0]], 3), vestido),
           P(`${n}_fas`, curva([[-44, 0], [-30, -90], [-23, -120], [-8, -120], [-14, 0]], 3), mezcla(vestido, "#000000", 0.25)),
           tinta(`${n}_vo`, [[-42, -8], [0, -4], [46, -8]], 4, mezcla(vestido, "#ffffff", 0.45))] : [];
    // la túnica larga (falda > 0,2): de la cadera para abajo queda firme y no gira al inclinarse (regla 43); el torso termina en la cadera
    const faldon = !vestido && yS > -100 ? [P(`${n}_fd`, [[-20, yS], [-21.5, -118], [24 + panza * 0.7, -118], [22, yS]], saco), P(`${n}_fds`, [[-20, yS], [-21.5, -118], [-8, -118], [-8, yS]], saco_s)] : [];
    const yT = faldon.length ? -112 : yS;
    const cuerpo = vestido
        ? [P(`${n}_to`, curva([[-22, -108], [-18, -150], [-16, -198], [10, -204], [20, -190], [20, -150], [22, -108]], 3), vestido),
           P(`${n}_tos`, curva([[-22, -108], [-18, -150], [-16, -198], [-6, -200], [-8, -108]], 3), mezcla(vestido, "#000000", 0.25))]
        : [P(`${n}_to`, curva([[-20, yT], [-22, -150], [-16, -198], [10, -204], [22, -190], [24 + panza, -150], [24 + panza * 0.7, -120], [22, yT]], 3), saco),
           P(`${n}_tos`, curva([[-20, yT], [-22, -150], [-16, -198], [-6, -200], [-8, -150], [-8, yT]], 3), saco_s)];
    // todo lo que va del torso para arriba (capa, brazos, cabeza) gira junto al inclinarse; las piernas y la falda no (regla 43)
    const gira = (sufijo, partes) => ({nombre: `${n}_${sufijo}`, pivote: [0, -110], ...(inclinaK ? {claves: {rotacion: inclinaK}} : {rotacion: inclina}), partes});
    return {nombre: n, en: [0, 0], escala: r1(E * 100) / 100, partes: [
        gira("supa", [...(capa ? [P(`${n}_capa`, curva([[-4, -202], [-30, -160], [-42, -40], [-10, -30], [10, -190]], 3), capa)] : []), brazo(0, brazo_i, per / 2)]),
        ...(vestido ? faldaV : [pierna(0, per / 2), ...faldon]),
        {nombre: `${n}_sup`, pivote: [0, -110], ...(inclinaK ? {claves: {rotacion: inclinaK}} : {rotacion: inclina}), partes: [
            ...cuerpo,
            ...(cadena ? [tinta(`${n}_cad`, [[-12, -198], [6, -168], [22, -196]], 3, "#e2b23c"), C(`${n}_med`, 6, -166, 6, "#e2b23c", 10)] : []),
            P(`${n}_cu`, curva([[-4, -204], [10, -204], [10, -214], [-2, -214]], 2), piel_s),
            P(`${n}_ca`, curva([[-12, -214], [-14, -238], [-4, -254], [12, -252], [20, -240], [24, -228], [18, -222], [16, -212], [0, -208]], 4), piel),
            narizP, ...peloP, ...barbaP, ...bigoteP, ...ojoP,
            ...(sonrisa ? [tinta(`${n}_bo`, [[10, -218], [16, -216], [20, -220]], 2, "#6a2a24")] : [tinta(`${n}_bo`, [[11, -217], [19, -217]], 2, "#6a2a24")]),
            ...sombreroP]},
        ...(vestido ? [] : [pierna(1, 0)]), gira("supb", [brazo(1, brazo_d, 0)])],
        ...(camina ? {claves: {y: rebote(dur, per, 2, y0, hasta)}} : {})};
}
// los dos forasteros (falsos tejedores): el alto y flaco de capa violeta y sombrero de ala con pluma; el bajo y redondo de gorra verde
export const forastero = (n, k, extra = {}, anim = {}) => perfil(n, k === 0
    ? {alto: 1.86, piel: "#dca07a", pelo: "#2a1e1a", saco: "#5a3a6a", capa: "#3a2448", pantalon: "#4a3a2a", falda: 0.5, nariz: "larga", barba: "chiva", ojo: "astuto", sombrero: "ala", ...extra}
    : {alto: 1.55, piel: "#e8b08a", pelo: "#6a3a1e", saco: "#7a5a2a", pantalon: "#3a4a2a", falda: 0.15, panza: 10, nariz: "redonda", bigote: "fino", ojo: "astuto", sombrero: "gorra", ...extra}, anim);
// el ministro anciano: encorvado, barba blanca larga, toga negra con cadena de oro, lentes
export const ministro = (n, extra = {}, anim = {}) => perfil(n, {alto: 1.62, piel: "#e4b494", pelo: "#ecebe6", saco: "#2a2830", pantalon: "#2a2830", falda: 1.25, nariz: "larga", pelo_f: "calvo", barba: "larga", ojo: "lentes", sombrero: "birrete", cadena: true, inclina: 12, ...extra}, anim);
// el segundo funcionario: mas joven, regordete, casaca azul y peluca
export const funcionario = (n, extra = {}, anim = {}) => perfil(n, {alto: 1.66, piel: "#e8b896", pelo: "#f0eee8", saco: "#2e4a7a", pantalon: "#e8e2d4", falda: 0.6, panza: 14, nariz: "redonda", pelo_f: "peluca", ...extra}, anim);
// la corte: damas con vestido y rodete, caballeros con casaca y peluca (variante k)
export const cortesano = (n, k, extra = {}, anim = {}) => perfil(n, k % 2
    ? {alto: 1.6, piel: ["#f0c4a0", "#e0a880"][k % 4 === 1 ? 0 : 1], pelo: ["#f0eee8", "#8a5a2a", "#c8a050"][k % 3], pelo_f: "rodete", vestido: ["#c86a8a", "#6a8ac8", "#8ac86a", "#d8a84a"][k % 4], abanico: "#f4ead6", ...extra}
    : {alto: 1.72, piel: ["#e2a882", "#d49a6c"][k % 4 === 0 ? 0 : 1], pelo: "#f0eee8", pelo_f: "peluca", saco: ["#6a2a3a", "#2a5a4a", "#4a3a6a"][k % 3], pantalon: "#f0ece2", falda: 0.7, ...extra}, anim);

// ================================================================ el niño en los hombros de su padre (de frente): el niño señala al emperador
export function ninoEnHombros(n, {dur = 8000, hasta = dur, senala = 0} = {}) {
    const padre = aldeano(n + "_padre", 5, {dur, hasta, alto: 1.78, aplaude: false});
    // el padre sostiene las piernas del niño: los brazos suben
    // los brazos del padre: del hombro bajan al codo (POR DEBAJO de las manos) y suben a las manos, que sujetan las piernas
    const brazoArriba = (lado, nb, color) => P(nb, cinta([[lado * 8, -2], [lado * 22, 46], [lado * 2, 4]], () => 6), color);
    padre.partes = padre.partes.map((p) => { const m = /_mano([di])$/.exec(p.nombre); if (!m) return p; const lado = m[1] === "d" ? 1 : -1;
        return {...p, en: [lado * 22, -196], partes: p.partes.map((q, i) => (i === 0 ? brazoArriba(lado, q.nombre, mezcla(q.color, "#000000", 0.3)) : q))}; });
    const esCabeza = (p) => /_(cue|ca|pe|go|ala|oi|od|bo|manod|manoi)$/.test(p.nombre), cabezaPadre = {nombre: n + "_cabpadre", escala: padre.escala, partes: padre.partes.filter(esCabeza)};
    padre.partes = padre.partes.filter((p) => !esCabeza(p));
    const piel = "#f0c4a0", ropa = "#c8742e";
    return {nombre: n, en: [0, 0], partes: [padre,
        {nombre: n + "_nino", en: [0, -250], escala: 0.62, partes: [
            P(`${n}_nt`, curva([[-26, 0], [-28, -60], [-20, -96], [20, -96], [28, -60], [26, 0]], 3), ropa),
            P(`${n}_nbi`, [[-22, -88], [-30, -40], [-20, -38], [-14, -80]], mezcla(ropa, "#000000", 0.2)),
            // el brazo derecho: baja (0) o señala hacia la derecha y arriba (1)
            {nombre: `${n}_nbd`, pivote: [20, -88], claves: {rotacion: typeof senala === "number" ? [[0, senala ? -100 : 0]] : senala}, partes: [
                P(`${n}_nbdm`, [[16, -90], [26, -88], [30, -36], [20, -36]], ropa), C(`${n}_nmd`, 25, -32, 8, piel, 10)]},
            P(`${n}_nca`, curva([[-20, -100], [-22, -130], [-12, -148], [12, -148], [22, -130], [20, -100], [8, -94], [-8, -94]], 4), piel),
            P(`${n}_npe`, curva([[-22, -120], [-20, -146], [0, -156], [20, -146], [22, -120], [14, -136], [-14, -136]], 3), "#8a5a2a"),
            C(`${n}_noi`, -8, -122, 2.6, "#1c1620", 6), C(`${n}_nod`, 8, -122, 2.6, "#1c1620", 6),
            // boca abierta (grita)
            C(`${n}_nbo`, 0, -106, 5, "#6a2a24", 10)]},
        // las piernas del niño cuelgan sobre el pecho del padre: DELANTE de su tronco y DETRAS de su cabeza (regla 42)
        {nombre: n + "_piernas", en: [0, -250], escala: 0.62, partes: [
            P(`${n}_npi`, [[-20, -4], [-48, 14], [-46, 70], [-32, 72], [-30, 26], [-10, 8]], "#3a4a6a"), P(`${n}_npd`, [[20, -4], [48, 14], [46, 70], [32, 72], [30, 26], [10, 8]], "#3a4a6a"),
            P(`${n}_nzi`, [[-50, 68], [-30, 68], [-29, 80], [-52, 80]], "#4a3020"), P(`${n}_nzd`, [[50, 68], [30, 68], [29, 80], [52, 80]], "#4a3020")]},
        cabezaPadre]};
}
