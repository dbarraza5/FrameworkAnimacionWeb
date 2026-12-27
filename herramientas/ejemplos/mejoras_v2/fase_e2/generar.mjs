// Fase E2 de planeacion_mejoras_animacion.md: escena de prueba de cine (vector con luz, 9:16).
// Pip, un personaje redondo y original, en un escenario de teatro: salta a un tambor, mira pasar una pelota,
// la camara se acerca, Pip baja de un salto y da dos saltitos de alegria.
// Con efectos: gestos (anticipacion, estirar, aterrizar, asentarse), estela en la pelota, camara (acercar,
// grua, alejar y camara en mano), textura de cine y transiciones en iris. Sin efectos: lo mismo sin nada de eso.
//   node herramientas/ejemplos/mejoras_v2/fase_e2/generar.mjs   -> escena.json + escena_sin.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {R, C, E, P, lin, rad2} from "../../vuelo143/mundo.mjs";
import {resplandor} from "../../comun/luz.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const PISO = 1000, DUR = 12000;
const TAMBOR = {x: 500, alto: 140};
const ARRIBA = PISO - TAMBOR.alto;
// saltos: t de despegue y de aterrizaje
const S1 = {sale: 2300, cae: 3000}, S2 = {sale: 7200, cae: 7900}, H1 = {sale: 8800, cae: 9100}, H2 = {sale: 9300, cae: 9600};
const BOLA = {entra: 3500, sale: 4100};

// ------------------------------------------------------------------ Pip (de frente; origen en los pies)
const PX = [[0, 250], [S1.sale, 250], [S1.cae, TAMBOR.x], [S2.sale, TAMBOR.x], [S2.cae, 300]];
const PY = [[0, PISO], [S1.sale, PISO, "salir"], [S1.sale + 380, ARRIBA - 230, "entrar"], [S1.cae, ARRIBA],
    [S2.sale, ARRIBA, "salir"], [S2.sale + 300, ARRIBA - 160, "entrar"], [S2.cae, PISO],
    [H1.sale, PISO, "salir"], [H1.sale + 150, PISO - 70, "entrar"], [H1.cae, PISO],
    [H2.sale, PISO, "salir"], [H2.sale + 150, PISO - 70, "entrar"], [H2.cae, PISO]];
// la sombra se queda en el piso (o sobre el tambor): sigue a Pip de costado y se achica y aclara cuando sube
const sombraPip = () => {
    // en el aire: sobre el piso, salvo al llegar al tambor (encima del parche)
    const suelo = [[0, PISO], [S1.cae - 60, PISO, "mantener"], [S1.cae - 60 + 1, ARRIBA, "mantener"], [S2.sale + 120, ARRIBA, "mantener"], [S2.sale + 121, PISO]];
    const chica = (t0, tPico, t1, min) => [[t0, 1], [tPico, min, "suave"], [t1, 1, "suave"]];
    const esc = [[0, 1], ...chica(S1.sale, S1.sale + 380, S1.cae, 0.55), ...chica(S2.sale, S2.sale + 300, S2.cae, 0.6), ...chica(H1.sale, H1.sale + 150, H1.cae, 0.85), ...chica(H2.sale, H2.sale + 150, H2.cae, 0.85)];
    return {nombre: "sombra_pip", en: [250, PISO], capa: 9, elipse: [58, 9], color: "rgba(20,8,16,0.4)", borde: "rgba(0,0,0,0)",
        claves: {x: PX, capa: [[0, 9], [S1.cae - 59, 11], [S2.sale + 121, 9]], y: suelo.map(([t, v, i]) => (i ? [t, v + 2, i] : [t, v + 2])), escala_x: esc, escala_y: esc,
            opacidad: esc.map(([t, v, i]) => (i ? [t, Math.round((0.3 + 0.7 * (v - 0.5) / 0.5) * 100) / 100, i] : [t, Math.round((0.3 + 0.7 * (v - 0.5) / 0.5) * 100) / 100]))}};
};
function pip(con) {
    const ojo = (lado) => { const n = lado < 0 ? "i" : "d"; return [
        C(`blanco_${n}`, lado * 26, -118, 20, "#ffffff", 28, {capa: 5}),
        C(`pupila_${n}`, lado * 26, -116, 9, "#1d1a24", 24, {capa: 6, partes: [C(`brillo_${n}`, 3, -3, 3, "#ffffff", 12)]}),
    ]; };
    const gestos = con ? [
        {tipo: "anticipacion", t: S1.sale, duracion: 320}, {tipo: "estirar", t: S1.sale}, {tipo: "estirar", t: S1.cae - 200, duracion: 200, fuerza: 0.6}, {tipo: "aterrizar", t: S1.cae},
        {tipo: "anticipacion", t: S2.sale, duracion: 280}, {tipo: "estirar", t: S2.sale}, {tipo: "aterrizar", t: S2.cae, fuerza: 1.3},
        {tipo: "anticipacion", t: H1.sale, duracion: 180, fuerza: 0.6}, {tipo: "aterrizar", t: H1.cae, fuerza: 0.6},
        {tipo: "anticipacion", t: H2.sale, duracion: 180, fuerza: 0.6}, {tipo: "aterrizar", t: H2.cae, fuerza: 0.6},
    ] : undefined;
    const antena = con ? [[S1.sale, -12], [S1.cae, 16], [S2.sale, -10], [S2.cae, 18], [H1.cae, 9], [H2.cae, 9]].map(([t, amp]) => ({tipo: "asentarse", t, amp})) : undefined;
    return {nombre: "pip", en: [250, PISO], pivote: [0, 0], capa: 20,
        oscilar: {prop: "escala_y", amp: 0.012, periodo: 1900},
        ...(gestos ? {gestos} : {}),
        claves: {x: PX, y: PY},
        mirar_a: [[0, null], [BOLA.entra - 150, "pelota"], [BOLA.sale + 150, null]], mirar_ojos: {pupila_i: 8, pupila_d: 8},
        partes: [
            E("pie_i", -30, -8, 26, 12, "#7a3a24", {capa: 1}), E("pie_d", 30, -8, 26, 12, "#7a3a24", {capa: 1}),
            {nombre: "antena", en: [0, -166], capa: 2, pivote: [0, 0], ...(antena ? {gestos: antena} : {}), partes: [
                R("tallo", -2.5, -52, 2.5, 2, "#7a3a24"),
                C("punta", 0, -56, 10, "#ffe07a", 24, {degradado: rad2(10, [[0, "#fff6c8"], [1, "#ffc43a"]])}),
            ]},
            {nombre: "cuerpo", en: [0, -88], capa: 3, circulo: {r: 72, ry: 82, lados: 44}, color: "#e8743a",
                degradado: {tipo: "radial", centro: [-22, -28], radio: 96, colores: [[0, "#ffc27a"], [0.55, "#ee8442"], [1, "#b8502a"]]}},
            E("panza", 0, -62, 42, 38, "#ffd9a6", {capa: 4, opacidad: 0.75}),
            C("cachete_i", -46, -92, 9, "#ff8a8a", 16, {capa: 5, opacidad: 0.55}), C("cachete_d", 46, -92, 9, "#ff8a8a", 16, {capa: 5, opacidad: 0.55}),
            ...ojo(-1), ...ojo(1),
            P("boca", [[-14, -88], [-7, -82], [0, -80], [7, -82], [14, -88], [10, -84], [0, -83], [-10, -84]], "#5a2418", {capa: 5, suave: true}),
        ]};
}

// ------------------------------------------------------------------ la pelota (cruza rapido de izquierda a derecha)
const pelota = (con) => ({nombre: "pelota", en: [-80, 760], pivote: [0, 0], capa: 30,
    ...(con ? {estela: {copias: 4, paso: 16, opacidad: 0.5, desenfoque: 1.5}} : {}),
    claves: {
        x: [[0, -80], [BOLA.entra, -80], [BOLA.sale, 820]],
        y: [[0, 760], [BOLA.entra, 760, "salir"], [(BOLA.entra + BOLA.sale) / 2, 600, "entrar"], [BOLA.sale, 760]],
        rotacion: [[0, 0], [BOLA.entra, 0], [BOLA.sale, 720]],
    },
    circulo: {r: 24, lados: 32}, color: "#3a6ee8", degradado: rad2(26, [[0, "#7aa6ff"], [1, "#2a54c0"]]),
    partes: [R("franja", -24, -5, 24, 5, "#ffffff", {opacidad: 0.9}), C("brillo_bola", -8, -9, 5, "#ffffff", 12, {opacidad: 0.7})]});

// ------------------------------------------------------------------ el escenario
function escenario() {
    const telon = (n, x0, x1, lado) => {
        const pliegues = 5, w = (x1 - x0) / pliegues;
        return {nombre: n, en: [0, 0], capa: 40, partes: [
            R(`${n}_tela`, x0, -60, x1, PISO + 30, "#8e1f30", {degradado: lin([x0, 0], [x1, 0], lado < 0 ? [[0, "#5e1220"], [1, "#a8283c"]] : [[0, "#a8283c"], [1, "#5e1220"]])}),
            ...Array.from({length: pliegues}, (_, i) => R(`${n}_pliegue${i}`, x0 + i * w + w * 0.55, -60, x0 + i * w + w * 0.8, PISO + 30, "#4e0e1a", {opacidad: 0.45})),
        ]};
    };
    return [
        R("pared", -60, -60, 780, PISO + 10, "#2a1426", {capa: 0, degradado: lin([0, 0], [0, PISO], [[0, "#1a0c1c"], [1, "#3a1a30"]])}),
        R("piso", -60, PISO - 6, 780, 1400, "#6a4024", {capa: 1, degradado: lin([0, PISO], [0, 1300], [[0, "#8a5a34"], [1, "#3e2414"]])}),
        ...Array.from({length: 6}, (_, i) => R(`tabla${i}`, -60, PISO + 30 + i * i * 14, 780, PISO + 32 + i * i * 14, "#3e2414", {capa: 1, opacidad: 0.5})),
        // cono de luz del reflector y su mancha en el piso
        P("cono", [[330, -60], [430, -60], [700, PISO], [80, PISO]], "rgba(255,236,190,0)", {capa: 2, mezcla: "suma",
            degradado: lin([0, -60], [0, PISO], [[0, "rgba(255,236,190,0.30)"], [1, "rgba(255,236,190,0.06)"]])}),
        {...resplandor("mancha", 390, PISO + 10, 320, "255,220,160", 0.32), capa: 2, escala: [1, 0.22], pivote: [0, 0]},
        // tambor
        {nombre: "tambor", en: [TAMBOR.x, PISO], capa: 10, partes: [
            R("tambor_cuerpo", -72, -TAMBOR.alto, 72, 0, "#c23a3a", {degradado: lin([-72, 0], [72, 0], [[0, "#8e2020"], [0.45, "#e05454"], [1, "#7a1a1a"]])}),
            ...[-48, -16, 16, 48].map((x, i) => P(`cuerda${i}`, [[x - 14, -TAMBOR.alto + 12], [x - 10, -TAMBOR.alto + 12], [x + 14, -14], [x + 10, -14]], "#f2e2b8", {opacidad: 0.9})),
            R("aro_abajo", -74, -14, 74, 0, "#e8c25a"), R("aro_arriba", -74, -TAMBOR.alto, 74, -TAMBOR.alto + 12, "#e8c25a"),
            E("parche", 0, -TAMBOR.alto, 72, 15, "#f6ead0", {capa: 2}),
        ]},
        telon("telon_i", -60, 110, -1), telon("telon_d", 610, 780, 1),
        // cenefa (bambalina) arriba
        {nombre: "cenefa", en: [0, 0], capa: 41, partes: [
            R("cenefa_tela", -60, -60, 780, 120, "#8e1f30", {degradado: lin([0, -60], [0, 120], [[0, "#5e1220"], [1, "#a8283c"]])}),
            ...Array.from({length: 9}, (_, i) => E(`onda${i}`, -20 + i * 95, 120, 52, 26, "#a8283c")),
            R("fleco", -60, 112, 780, 118, "#e8c25a", {opacidad: 0.9}),
        ]},
    ];
}

const rotulos = [
    [1100, 2100, "transición: el iris se abre"],
    [2150, 3400, "gestos: anticipación, estirar y aterrizar (la antena sigue)"],
    [3420, 4400, "estela: la pelota rápida deja rastro"],
    [4500, 6900, "la cámara se acerca despacio"],
    [7000, 9800, "grúa: se aleja subiendo en arco · cámara en mano"],
    [9850, 10500, "grano de película · cierre en iris"],
];

function escena(con) {
    return {
        tipo: "escena", duracion: DUR, sonido: "no_lleva", desenfoque: "capa",
        nombre: con ? "Fase E2 — Pip en el escenario (gestos, estela, cámara, película y transiciones)" : "Fase E2 — Pip en el escenario (sin efectos, para comparar)",
        camara: {centro: [360, 640], tamano: [720, 1280],
            ...(con ? {
                movimientos: [
                    {tipo: "acercar", desde: 4500, hasta: 6400, zoom: 1.55, a: [TAMBOR.x - 20, 760]},
                    {tipo: "alejar", desde: 7000, hasta: 8700, zoom: 1},
                    {tipo: "grua", desde: 7000, hasta: 8700, a: [360, 640], arco: 110},
                ],
                mano: {amplitud: 4, velocidad: 0.8, semilla: 3},
            } : {})},
        ...(con ? {estilo: {
            color: {temperatura: 0.12},
            pelicula: {grano: 0.05, vineta: 0.38, parpadeo: 0.03, rayas: 0.08, polvo: 0.25, semilla: 2},
            transiciones: [
                {tipo: "iris", sentido: "abre", desde: 0, hasta: 1000, centro: [250 / 720, 910 / 1280], borde: 10},
                {tipo: "iris", sentido: "cierra", desde: 10600, hasta: 11600, centro: [300 / 720, 900 / 1280], borde: 10},
            ],
        }} : {}),
        objetos: [...escenario(), sombraPip(), pip(con), pelota(con)],
        dialogos: con ? rotulos.map(([desde, hasta, texto]) => ({texto, desde, hasta, estilo: "narrador", posicion: "arriba", velocidad: 900})) : [],
    };
}
fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena(true), null, 1));
fs.writeFileSync(path.join(DIR, "escena_sin.json"), JSON.stringify(escena(false), null, 1));
process.stdout.write("escena.json + escena_sin.json\n");
