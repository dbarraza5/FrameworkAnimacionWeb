// "La ballena explosiva" en 3D (documento/planeacion_ballena_3d.md), fase 3: escenas 1 a 3.
// Mismo guion y mismos tiempos que la version 2D (version2d.json: duraciones, subtitulos del narrador y
// rotulos ya ajustados a la voz real), para reutilizar su audio en la fase 5.
//   node herramientas/ejemplos/tres_d/ballena/escenas.mjs   -> escena_1.json, escena_2.json, escena_3.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {rayasVHS, iconoVHS, temblor} from "../../comun/papel.mjs";
import {PISO, CX, camZ, C, LUZ, o, playa, ballena, BALLENA, lomo, camioneta, trozos, nube, NUBE, particulasExplosion} from "./mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const V2D = JSON.parse(fs.readFileSync(path.join(DIR, "version2d.json"), "utf8"));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));
const ZONA = {arriba: 0.1, abajo: 0.22, izquierda: 0.05, derecha: 0.14};
const lleno = (color) => ({color, borde: color});
const r = Math.round;
// los dialogos de la version 2D que no dependen de posiciones del mundo 2D (narrador y rotulos pegados al cuadro)
const dialogos2d = (escena) => V2D[escena].dialogos.filter((d) => d.estilo === "narrador" || (d.en && !Array.isArray(d.en)));
const texto = (t, desde, hasta, en, tamano, color, extra = {}) => ({texto: t, desde, hasta, estilo: "texto", en, tamano, color, fuente: "sans", velocidad: 0, ...extra});
// objetos en pantalla (no pasan por la camara 3D): rayas y velo del VHS, iconos
const enPantalla = (lista) => lista.map((x) => ({...x, pantalla: true}));
// objetivo invisible al que mira la camara
const objetivo = (claves) => ({nombre: "objetivo", en: [claves.x[0][1], claves.y[0][1]], z: claves.z[0][1], partes: [], claves});
// camara en orbita alrededor de O (radio R, altura y), de th0 a th1 grados entre t0 y t1, con claves cada paso ms
function orbita(O, R0, R1, y0, y1, th0, th1, t0, t1, paso = 400) {
    const x = [], z = [], y = [];
    for (let t = t0; ; t = Math.min(t1, t + paso)) {
        const u = (t - t0) / (t1 - t0), s = u * u * (3 - 2 * u), th = (th0 + (th1 - th0) * s) * Math.PI / 180, R = R0 + (R1 - R0) * s;
        x.push([t, r(O.x + R * Math.sin(th))]); z.push([t, camZ(O.z - R * Math.cos(th))]); y.push([t, r(y0 + (y1 - y0) * s)]);
        if (t >= t1) break;
    }
    return {x, y, z};
}
const LUZ_ESC = {cerca: 40, luz: LUZ};

// ================================================================== 1. EL GANCHO (8,998 s)
// A (0-0,7 s): de cerca, el trabajador baja la manija del detonador. B (0,7-1 s): la camara sale volando hacia
// atras hasta ver la playa. C (0,96 s): estalla; los trozos vuelan en 3D y en 1,78 s la imagen se congela como un
// video en pausa. D: con todo quieto, la camara gira alrededor de los trozos en el aire ("bullet time").
const E1 = "1. El gancho", FIN1 = V2D[E1].duracion, T_BUM = 960, T_VUELO = 1000, T_FRZ = 1780;
const XD = CX - 40, ZD = 420;                                       // el detonador
const O_TROZOS = {x: BALLENA.x, y: PISO - 520, z: BALLENA.z - 100};
const BAJAR = 330;                                                  // cuanto por debajo de los trozos apunta la camara en la orbita
const ORB = orbita(O_TROZOS, 2450, 2050, PISO - 420, PISO - 640, -8, 62, T_FRZ, FIN1);
const vueloCongelado = () => {
    const ts = [[0, 0]];
    for (let t = T_VUELO; t <= T_FRZ; t += 60) ts.push([t, t - T_VUELO]);
    if (ts[ts.length - 1][0] !== T_FRZ) ts.push([T_FRZ, T_FRZ - T_VUELO]);
    return ts;
};
// los trozos aparecen al estallar
const conAparicion = (q) => ({claves: {opacidad: [[0, 0, "mantener"], [T_VUELO, 1, "mantener"]]}});
const camara1 = {
    tamano: [720, 1280], centro: [XD + 40, PISO - 150], mira: "objetivo",
    claves: {
        x: [[0, XD + 30, "mantener"], [700, XD + 30, "entrar"], [1000, CX - 200, "salir"], [T_FRZ, CX - 230], ...ORB.x.slice(1)],
        y: [[0, PISO - 160, "mantener"], [700, PISO - 160, "entrar"], [1000, PISO - 380, "salir"], [T_FRZ, PISO - 420], ...ORB.y.slice(1)],
        z: [[0, camZ(ZD - 300), "mantener"], [700, camZ(ZD - 300), "entrar"], [1000, camZ(-650), "salir"], [T_FRZ, ORB.z[0][1]], ...ORB.z.slice(1)],
    },
};
temblor(camara1, T_BUM, 420, 18);
const escena1 = {
    tipo: "escena", nombre: "1. El gancho (3D)", duracion: FIN1, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva",
    tres_d: LUZ_ESC, camara: camara1,
    objetos: [
        ...playa(),
        ballena(),
        o("Detonador", "detonador", XD, ZD + 20, {escala: 0.67, acciones: [[0, "Arriba"], [500, "Bajar", false]]}),
        o("Trabajador", "trabajador", XD - 68, ZD, {acciones: [[0, "Detonar", false]]}),
        objetivo({
            x: [[0, XD - 20, "mantener"], [700, XD - 20, "entrar"], [1000, BALLENA.x, "salir"], [T_FRZ, O_TROZOS.x]],
            // (se apunta un poco por DEBAJO del tema: asi la accion sube y queda por encima de la franja del narrador)
            y: [[0, PISO - 55, "mantener"], [700, PISO - 55, "entrar"], [1000, PISO + 60, "salir"], [T_FRZ, O_TROZOS.y + BAJAR]],
            z: [[0, ZD, "mantener"], [700, ZD, "entrar"], [1000, BALLENA.z, "salir"], [T_FRZ, O_TROZOS.z]]}),
        // la explosion: bola de fuego breve, la nube que crece y se congela, y los trozos
        {nombre: "fuego", en: [r(lomo(0.55).x), r(lomo(0.55).y)], z: r(lomo(0.55).z), solido: {tipo: "esfera", radio: 260, divisiones: 8}, color: C.fuego,
            claves: {escala_x: [[0, 0.05, "mantener"], [T_BUM, 0.05, "salir"], [T_BUM + 220, 1.3]], escala_y: [[0, 0.05, "mantener"], [T_BUM, 0.05, "salir"], [T_BUM + 220, 1.3]],
                opacidad: [[0, 0, "mantener"], [T_BUM, 0.95, "mantener"], [T_BUM + 260, 0.95], [T_BUM + 560, 0]]}},
        ...nube("nube", (n) => [[0, 0.05, "mantener"], [T_BUM, 0.05, "salir"], [T_FRZ, n.max]], () => [[0, 0, "mantener"], [T_BUM + 80, 0.92, "mantener"]]),
        ...trozos("trozo", vueloCongelado(), conAparicion),
        // la pausa: destello, velo frio e icono (en pantalla)
        ...enPantalla([
            {nombre: "destello", en: [360, 640], rect: [-400, -700, 400, 700], ...lleno("#ffffff"), claves: {opacidad: [[0, 0, "mantener"], [T_BUM, 0.75], [T_BUM + 180, 0], [T_FRZ, 0, "mantener"], [T_FRZ + 1, 0.85], [T_FRZ + 260, 0]]}},
            {nombre: "velo_pausa", en: [360, 640], rect: [-400, -700, 400, 700], ...lleno("rgba(70,110,170,0.22)"), claves: {opacidad: [[0, 0, "mantener"], [T_FRZ, 1, "mantener"]]}},
            iconoVHS("pausa", 92, 252, 56, T_FRZ, 8000),
        ]),
    ],
    efectos: particulasExplosion(T_BUM, [[T_FRZ, T_FRZ]]),         // humo y arena: se congelan con la imagen
    dialogos: [...dialogos2d(E1), texto("PAUSA", T_FRZ, 8000, {cuadro: [0.27, 0.197]}, 40, "#f4f4f0", {entrada: 0})],
};

// ================================================================== 2. EL PROBLEMA (17,034 s)
// A (0-1,5 s): rebobinado VHS: los trozos vuelven a la ballena por su camino y la camara desanda la orbita.
// B (1,6-8,7 s): la camara pasa a ras a lo largo del cachalote; la cota de 14 m; DIA 1, 2, 3 y el olor crece; los curiosos retroceden.
// C (8,7-17 s): plano abierto; llega la camioneta de Carreteras; el cartel "PLAYA = CARRETERA" brota como un pop-up y se pinta la linea.
const E2 = "2. El problema", FIN2 = V2D[E2].duracion, T_REB = 1200;
const T_DOLLY = 1650, T_ABRE = 8600, T_LLEGA = 10200, T_CARTEL = 11800, T_LINEA = 12800;
const ejeBallena = (u) => lomo(u);                                   // puntos del lomo, de la cola a la cabeza
const a = BALLENA.rot_y * Math.PI / 180, NX = Math.sin(a), NZ = -Math.cos(a);    // normal del costado que mira a la camara
const lado = (u, d, alto) => { const p = ejeBallena(u); return {x: p.x + NX * d, y: PISO - alto, z: p.z + NZ * d}; };
const ORB_INV = {x: ORB.x.map(([t, v], i, l) => [r(T_REB * (1 - i / (l.length - 1))), v]).reverse(), y: ORB.y.map(([t, v], i, l) => [r(T_REB * (1 - i / (l.length - 1))), v]).reverse(),
    z: ORB.z.map(([t, v], i, l) => [r(T_REB * (1 - i / (l.length - 1))), v]).reverse()};
const D_INI = lado(-0.05, 1500, 210), D_FIN = lado(0.95, 1500, 230);
const camara2 = {
    tamano: [720, 1280], centro: [CX, PISO - 400], mira: "objetivo",
    claves: {
        x: [...ORB_INV.x, [T_DOLLY - 150, r(D_INI.x), "suave"], [T_ABRE - 400, r(D_FIN.x), "suave"], [T_ABRE + 1400, CX - 160]],
        y: [...ORB_INV.y, [T_DOLLY - 150, r(D_INI.y), "suave"], [T_ABRE - 400, r(D_FIN.y), "suave"], [T_ABRE + 1400, PISO - 320]],
        z: [...ORB_INV.z, [T_DOLLY - 150, camZ(D_INI.z), "suave"], [T_ABRE - 400, camZ(D_FIN.z), "suave"], [T_ABRE + 1400, camZ(-150)]],
    },
};
const P_INI = ejeBallena(0.05), P_FIN = ejeBallena(0.95), P_ANCHO = {x: CX + 260, y: PISO - 230, z: 1000};
const cotaAlto = 430;
const escena2 = {
    tipo: "escena", nombre: "2. El problema (3D)", duracion: FIN2, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva",
    tres_d: LUZ_ESC, camara: camara2,
    objetos: [
        ...playa(),
        ballena(),
        o("Detonador", "detonador", XD, ZD + 20, {escala: 0.67, acciones: [[0, "Arriba"]], claves: {opacidad: [[0, 1, "mantener"], [T_REB, 0, "mantener"]]}}),
        o("Trabajador", "trabajador", XD - 68, ZD, {acciones: [[0, "Quieto"]], claves: {opacidad: [[0, 1, "mantener"], [T_REB, 0, "mantener"]]}}),
        objetivo({
            x: [[0, O_TROZOS.x, "mantener"], [T_REB, O_TROZOS.x, "suave"], [T_DOLLY - 150, r(P_INI.x), "suave"], [T_ABRE - 400, r(P_FIN.x), "suave"], [T_ABRE + 1400, P_ANCHO.x]],
            y: [[0, O_TROZOS.y + BAJAR, "mantener"], [T_REB, O_TROZOS.y + BAJAR, "suave"], [T_DOLLY - 150, r(P_INI.y + 150), "suave"], [T_ABRE - 400, r(P_FIN.y + 150), "suave"], [T_ABRE + 1400, P_ANCHO.y + 190]],
            z: [[0, O_TROZOS.z, "mantener"], [T_REB, O_TROZOS.z, "suave"], [T_DOLLY - 150, r(P_INI.z), "suave"], [T_ABRE - 400, r(P_FIN.z), "suave"], [T_ABRE + 1400, P_ANCHO.z]]}),
        // rebobinado: la nube se encoge y los trozos vuelven por el mismo camino
        ...nube("nube", (n) => [[0, n.max, "suave"], [T_REB, 0.05]], () => [[0, 0.92], [T_REB - 100, 0.92], [T_REB, 0, "mantener"]]),
        ...trozos("trozo", Array.from({length: 15}, (_, i) => [r(T_REB * i / 14), r((1 - i / 14) * (T_FRZ - T_VUELO))]),
            () => ({claves: {opacidad: [[0, 1], [T_REB - 1, 1, "mantener"], [T_REB, 0, "mantener"]]}})),
        // la cota de 14 m sobre el lomo, a lo largo de la ballena (crece desde el centro)
        {nombre: "cota", en: [BALLENA.x, PISO], z: BALLENA.z, rot_y: BALLENA.rot_y, partes: [
            {nombre: "cota_linea", en: [-70, -cotaAlto], solido: {tipo: "caja", ancho: 2120, alto: 6, fondo: 6}, color: "#2a2a3a"},
            {nombre: "cota_ext1", en: [-1130, -cotaAlto + 20], solido: {tipo: "caja", ancho: 6, alto: 46, fondo: 6}, color: "#2a2a3a"},
            {nombre: "cota_ext2", en: [990, -cotaAlto + 20], solido: {tipo: "caja", ancho: 6, alto: 46, fondo: 6}, color: "#2a2a3a"}],
            claves: {escala_x: [[0, 0.01, "mantener"], [2000, 0.01, "suave"], [2600, 1]], opacidad: [[0, 0, "mantener"], [2000, 1, "mantener"], [5000, 1, "suave"], [5400, 0]]}},
        // curiosos que se tapan la nariz y retroceden un poco cada dia
        o("Curioso 1", "cur_a", CX - 60, 1050, {acciones: [[0, "Taparse la nariz"]], claves: {opacidad: [[0, 0, "mantener"], [T_REB, 1, "mantener"]],
            z: [[0, 1050, "mantener"], [5800, 1050, "suave"], [6200, 950, "mantener"], [6600, 950, "suave"], [7000, 830]]}}),
        o("Curioso 3", "cur_b", CX + 120, 1150, {acciones: [[0, "Taparse la nariz"]], claves: {opacidad: [[0, 0, "mantener"], [T_REB, 1, "mantener"]],
            z: [[0, 1150, "mantener"], [5800, 1150, "suave"], [6200, 1050, "mantener"], [6600, 1050, "suave"], [7000, 930]]}}),
        // C: la camioneta llega, el cartel brota y se pinta la linea de la carretera en la arena
        camioneta("camioneta", CX + 1500, 980, {rot_y: 180, claves: {x: [[0, CX + 1500, "mantener"], [T_ABRE, CX + 1500, "salir"], [T_LLEGA, CX + 560]],
            opacidad: [[0, 0, "mantener"], [T_ABRE, 1, "mantener"]]}}),          // (oculta hasta que entra: si no, se ve en la orbita del principio)
        o("Cartel de carretera", "cartel", CX + 170, 860, {escala: 0.8, claves: {rot_x: [[0, 90, "mantener"], [T_CARTEL, 90, "salir"], [T_CARTEL + 300, -14, "suave"], [T_CARTEL + 450, 6, "suave"], [T_CARTEL + 550, 0]],
            opacidad: [[0, 0, "mantener"], [T_CARTEL, 1, "mantener"]]}}),
        ...Array.from({length: 9}, (_, k) => ({nombre: `linea${k}`, en: [CX - 470 + k * 140, PISO], z: 1250, solido: {tipo: "caja", ancho: 90, alto: 3, fondo: 18}, color: C.linea,
            claves: {escala_x: [[0, 0.01, "mantener"], [T_LINEA + k * 150, 0.01, "suave"], [T_LINEA + k * 150 + 200, 1]], opacidad: [[0, 0, "mantener"], [T_LINEA + k * 150, 1, "mantener"]]}})),
        // rebobinado: rayas y velo del VHS y el icono (en pantalla)
        ...enPantalla([...rayasVHS(360, 640, 0, T_REB + 300, {ancho: 760, alto: 1320}), iconoVHS("rebobinar", 92, 252, 56, 0, T_REB + 300)]),
    ],
    efectos: [
        // el humo y la arena de la explosion se rebobinan con los trozos (reloj de las particulas)
        // (se detiene ANTES de T_BUM: en T_BUM ya nace la primera particula y quedaba suelta)
        ...particulasExplosion(T_BUM, [[0, T_FRZ], [T_REB, T_BUM - 50]]),
        // el olor crece dia a dia, desde tres puntos del lomo (a su profundidad)
        ...[[5000, 5800, 2], [5800, 6600, 4], [6600, T_ABRE, 7], [T_ABRE, FIN2, 3]].flatMap(([d, h, tasa], k) => [0.25, 0.55, 0.85].map((u, j) => {
            const p = lomo(u, 20);
            return {tipo: "particulas", nombre: `Olor día ${k + 1}.${j + 1}`, en: [r(p.x), r(p.y)], z: r(p.z), inicio: d, fin: h, tasa, vida: 2400, velocidad: 60,
                angulo: -90, dispersion: 35, gravedad: -8, tam_ini: 40, tam_fin: 150, color_ini: "#9cc76a", color_fin: "#dfe9c4", opacidad: 0.6, suave: "si", sonido: "no_lleva"};
        })),
    ],
    dialogos: [
        ...dialogos2d(E2),
        texto("14 METROS", 2600, 5200, {cuadro: [0.5, 0.3]}, 52, "#2a2a3a"),
        ...["DÍA 1", "DÍA 2", "DÍA 3"].map((d, k) => texto(d, 5000 + k * 800, k === 2 ? 8000 : 5800 + k * 800, {cuadro: [0.22, 0.3]}, 54, "#3a6a2a")),
        texto("PLAYA = CARRETERA", 13130, 15880, [0, -95], 30, "#f4f4f0", {quien: "cartel", alinear: "centro"}),
    ],
};

// ================================================================== 3. EL PLAN (6,8 s)
// La pizarra (carton) se dibuja al ritmo de la frase; el puntero toca cada paso. Al final, corte a la gaviota con
// servilleta, que esta de espaldas y se da vuelta (giro 3D).
const E3 = "3. El plan", FIN3 = V2D[E3].duracion, T_DIB = 450, PASO = 620, T_GAV = 5000, T_CIERRE = 5200;
const ZP = 900, DY = PISO - 1000;                                    // la pizarra; DY: de la version 2D (suelo en 1000) a esta
const PZ = [[-310, -600], [-170, -590], [-60, -590], [65, -590], [175, -610], [255, -590], [370, -610], [-75, -430]];
const tPaso = (k) => T_DIB + k * PASO;
const camara3 = {
    tamano: [720, 1280], centro: [CX, 600 + DY], mira: "objetivo",
    claves: {
        x: [[0, CX - 120, "suave"], [T_CIERRE - 1, CX + 90, "mantener"], [T_CIERRE, CX + 360, "suave"], [FIN3, CX + 300]],
        y: [[0, 560 + DY, "suave"], [T_CIERRE - 1, 600 + DY, "mantener"], [T_CIERRE, 660 + DY, "suave"], [FIN3, 680 + DY]],
        z: [[0, camZ(ZP - 1360), "suave"], [T_CIERRE - 1, camZ(ZP - 1260), "mantener"], [T_CIERRE, camZ(ZP - 640), "suave"], [FIN3, camZ(ZP - 560)]],
    },
};
const escena3 = {
    tipo: "escena", nombre: "3. El plan (3D)", duracion: FIN3, precision: "decimal", zona_segura: ZONA, sonido: "no_lleva",
    tres_d: {cerca: 40, luz: {...LUZ, direccion: [0.3, 0.6, 1]}}, camara: camara3,
    objetos: [
        o("Pizarra del plan", "pizarra", CX, ZP, {sombra3d: undefined, acciones: [[0, "Vacia"]],
            claves_partes: Object.fromEntries(PZ.map((_, k) => [`pz_p${k + 1}`, {opacidad: [[0, 0, "mantener"], [tPaso(k), 0], [tPaso(k) + 200, 1]], peso: [[0, 1]]}]))}),
        o("Puntero", "puntero", CX + PZ[0][0] + 200, ZP - 6, {sombra3d: undefined, en: [CX + 300, PISO - 300], claves: {
            x: [[0, CX + 300, "mantener"], [T_DIB - 300, CX + 300, "suave"], ...PZ.map(([x], k) => [tPaso(k) + 150, CX + x, "suave"]), [T_GAV - 200, CX - 75, "suave"], [T_CIERRE, CX + 700]],
            y: [[0, PISO - 300, "mantener"], [T_DIB - 300, PISO - 300, "suave"], ...PZ.map(([, y], k) => [tPaso(k) + 150, PISO + y + 20, "suave"]), [T_GAV - 200, PISO - 410, "suave"], [T_CIERRE, PISO - 200]]}}),
        o("Gaviota", "gaviota", CX + 300, ZP - 10, {sombra3d: undefined, en: [CX + 300, PISO - 296], escala: 1.6, rot_y: 180, acciones: [[0, "Comer con servilleta"]], claves: {
            opacidad: [[0, 0, "mantener"], [T_GAV, 0], [T_GAV + 150, 1]], y: [[0, PISO - 340, "mantener"], [T_GAV, PISO - 340, "suave"], [T_GAV + 200, PISO - 296]],
            rot_y: [[0, 180, "mantener"], [T_CIERRE + 150, 180, "suave"], [T_CIERRE + 650, 360]]}}),
        objetivo({x: [[0, CX, "suave"], [T_CIERRE - 1, CX, "mantener"], [T_CIERRE, CX + 300]], y: [[0, 600 + DY, "suave"], [T_CIERRE - 1, 600 + DY, "mantener"], [T_CIERRE, PISO - 330]],
            z: [[0, ZP], [FIN3, ZP]]}),
    ],
    dialogos: [...dialogos2d(E3), texto("¡BUM!", tPaso(2) + 100, T_CIERRE, {cuadro: [0.44, 0.27]}, 40, "#f2d86a", {fuente: "serif", entrada: 150})],
};

guardar("escena_1.json", escena1);
guardar("escena_2.json", escena2);
guardar("escena_3.json", escena3);
console.log(`escena_1 (${FIN1} ms), escena_2 (${FIN2} ms), escena_3 (${FIN3} ms)`);
