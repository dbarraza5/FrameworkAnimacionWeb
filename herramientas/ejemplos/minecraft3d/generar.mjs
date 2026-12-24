// Mini-corto 3D estilo Minecraft: "El ultimo diamante" (~22 s, 3 escenas, 1280x720).
// Usa las mejoras 3D del motor (Z-buffer, niebla render-distance, luz hemisferica, Mat4 + escala_z,
// malla octaedrica para el diamante, sombras 3D y particulas 3D con z por particula).
//   node herramientas/ejemplos/minecraft3d/generar.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {
    B, PISO, CX, PAL, bloque, bloquePasto, arbolVoxel, nubeVoxel,
    antorcha, menaDiamante, diamanteFlotante, cicloPaso, personajeSteve, creeperVoxel, bocaCueva,
} from "./mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));

const LUZ_VALLE = {
    direccion: [-0.55, 0.95, 0.5],
    color: "#fff4d9",
    intensidad: 0.62,
    ambiente: 0.54,
    cielo: "#8ecaff",
    suelo: "#6e5840",
};

const LUZ_CUEVA = {
    direccion: [-0.35, 0.78, 0.72],
    color: "#ffe6bd",
    intensidad: 0.76,
    ambiente: 0.56,
    cielo: "#6f88b5",
    suelo: "#634c38",
};

// =========================================================================
// ESCENA 1: El valle cubico (7000 ms)
// Steve camina por el paisaje voxel hacia la entrada de la cueva iluminada.
// =========================================================================
function escena1() {
    const DUR = 7000;
    const objetos = [
        // Cielo + sol cuadrado Minecraft (sin_niebla)
        {nombre: "cielo", en: [CX, PISO], z: 12000, sin_niebla: true,
            rect: [-36000, -24000, 36000, 14000],
            degradado: {tipo: "lineal", de: [0, -10000], a: [0, 1200], colores: [[0, "#4f9ef8"], [0.65, "#9fd3ff"], [1, "#dceeff"]]}},
        {nombre: "sol_cuadrado", en: [CX + 1350, PISO - 960], z: 5400, sin_niebla: true,
            rect: [-220, -220, 220, 220], color: "#fff6bd", borde: "#fff6bd"},

        // Suelo verde damero estilo Minecraft
        {nombre: "suelo_pasto", en: [CX, PISO], z: -1800,
            solido: {tipo: "suelo", ancho: 7400, fondo: 6800, cuadros: 18, colores: [PAL.pastoArriba, PAL.pastoOscuro]},
            color: PAL.pastoArriba},

        // Estanque de bloques de agua a la derecha
        bloque("estanque", CX + 340, PISO + 2, 160, B * 3.5, 8, B * 2.6, PAL.agua, {arriba: "#3895e8"}),

        // Nubes cuadradas flotando suavemente
        nubeVoxel("nube_1", CX - 480, PISO - 380, 960, 250, 120, {x: [[0, CX - 480], [DUR, CX - 340]]}),
        nubeVoxel("nube_2", CX + 250, PISO - 410, 1380, 300, 140, {x: [[0, CX + 250], [DUR, CX + 390]]}),
        nubeVoxel("nube_3", CX - 80, PISO - 360, 1950, 260, 130, {x: [[0, CX - 80], [DUR, CX + 60]]}),

        // Colinas escalonadas de bloques de pasto/tierra
        bloquePasto("colina_i1", CX - 540, PISO, 520, 4, 1, 4),
        bloquePasto("colina_i2", CX - 600, PISO - B, 580, 2.5, 1, 2.5),
        bloquePasto("colina_d1", CX + 640, PISO, 760, 4, 1, 4),
        bloquePasto("colina_d2", CX + 680, PISO - B, 820, 2.5, 2, 2.5),
        bloquePasto("colina_f1", CX - 260, PISO, 1850, 7, 3, 4),
        bloquePasto("colina_f2", CX + 420, PISO, 2100, 6, 4, 4),

        // Arboles voxel repartidos por el valle
        arbolVoxel("arbol_1", CX - 340, PISO, 220, 3),
        arbolVoxel("arbol_2", CX - 540, PISO - B, 500, 3),
        arbolVoxel("arbol_3", CX + 460, PISO, 480, 3),
        arbolVoxel("arbol_4", CX + 640, PISO - B, 720, 3),
        arbolVoxel("arbol_5", CX - 160, PISO, 1320, 3),

        // Boca de la cueva al frente-centro (destino de Steve)
        ...bocaCueva("cueva", CX + 40, PISO, 820, true),

        // Steve caminando hacia la cueva (mira hacia +z / ligero giro hacia la cueva -> rot_y: 165)
        personajeSteve("steve", CX - 170, PISO, -40, {
            rot_y: 158,
            claves: {
                x: [[0, CX - 180, "suave"], [DUR, CX + 25]],
                z: [[0, -40, "lineal"], [DUR, 720]],
                y: [
                    [0, PISO], [500, PISO - 6], [1000, PISO], [1500, PISO - 6], [2000, PISO],
                    [2500, PISO - 6], [3000, PISO], [3500, PISO - 6], [4000, PISO],
                    [4500, PISO - 6], [5000, PISO], [5500, PISO - 6], [6000, PISO], [DUR, PISO],
                ],
            },
            clavesPiernaIzq: {rot_x: cicloPaso(DUR, 7, 30, 0)},
            clavesPiernaDer: {rot_x: cicloPaso(DUR, 7, 30, Math.PI)},
            clavesBrazoIzq: {rot_x: cicloPaso(DUR, 7, 26, Math.PI)},
            clavesBrazoDer: {rot_x: cicloPaso(DUR, 7, 20, 0)},
        }),
    ];

    // Particulas de fuego en las dos antorchas de la cueva
    const efectos = [
        {tipo: "particulas", nombre: "fuego_ant_i", en: [CX + 40 - B * 1.05 + 10, PISO - B * 1.35 - 50], z: 820 - 30,
            inicio: 0, fin: DUR, tasa: 24, vida: 720, velocidad: 40, angulo: -90, dispersion: 32,
            tam_ini: 14, tam_fin: 5, color_ini: "#fff176", color_fin: "#ff5722", suave: "si", opacidad: 0.95, sin_niebla: true},
        {tipo: "particulas", nombre: "fuego_ant_d", en: [CX + 40 + B * 1.05 - 10, PISO - B * 1.35 - 50], z: 820 - 30,
            inicio: 0, fin: DUR, tasa: 24, vida: 720, velocidad: 40, angulo: -90, dispersion: 32,
            tam_ini: 14, tam_fin: 5, color_ini: "#fff176", color_fin: "#ff5722", suave: "si", opacidad: 0.95, sin_niebla: true},
    ];

    return {
        tipo: "escena",
        nombre: "Escena 1 — El valle cúbico",
        duracion: DUR,
        sonido: "no_lleva",
        tres_d: {
            zbuffer: true, cerca: 60, piso: PISO,
            luz: LUZ_VALLE,
            niebla: {color: "#cde6fa", desde: 2100, hasta: 4900, densidad: 0.88},
        },
        camara: {
            centro: [CX, 350], z: -150, giro_x: -7,
            claves: {
                x: [[0, CX - 220, "suave"], [3500, CX - 50, "suave"], [DUR, CX + 75]],
                z: [[0, -150, "suave"], [DUR, 380]],
                giro_y: [[0, 10, "suave"], [3500, 2, "suave"], [DUR, -5]],
            },
        },
        objetos,
        efectos,
    };
}

// =========================================================================
// ESCENA 2: El hallazgo (7000 ms)
// Plano cercano en la entrada de la cueva: Steve pica la mena de diamante
// en 3 golpes con chispas 3D y aparece el diamante flotante (malla).
// =========================================================================
function escena2() {
    const DUR = 7000;
    // Brazo derecho dando 3 picotazos contundentes (rot_x > 0 sube el brazo adelante: +135 arriba -> +25 impacto!)
    const picarBrazo = [
        [0, 35, "suave"],
        [1050, 138, "rebasar"],
        [1700, 22, "rebote"],
        [2550, 142, "rebasar"],
        [3200, 22, "rebote"],
        [4050, 146, "rebasar"],
        [4700, 18, "rebote"],
        [5450, 75, "elastico"],
        [DUR, 65],
    ];

    const objetos = [
        {nombre: "fondo_oscuro", en: [CX, PISO], z: 4500, sin_niebla: true,
            rect: [-18000, -14000, 18000, 14000], color: "#1d222b"},

        {nombre: "suelo_cueva", en: [CX, PISO], z: -1800,
            solido: {tipo: "suelo", ancho: 4600, fondo: 4800, cuadros: 16, colores: [PAL.piedra, PAL.piedraOsc]},
            color: PAL.piedra},

        // Paredes interiores de la cueva cerrando completamente el encuadre cercano
        bloque("pared_fondo", CX, PISO, 520, B * 11, B * 6.5, B * 1.4, PAL.cueva),
        bloque("pared_izq", CX - B * 4.2, PISO, 240, B * 1.6, B * 6.5, B * 10, PAL.piedraOsc),
        bloque("pared_der", CX + B * 4.2, PISO, 240, B * 1.6, B * 6.5, B * 10, PAL.piedraOsc),
        bloque("techo_cueva", CX, PISO - B * 5.2, 240, B * 11, B * 1.6, B * 10, "#2f333a"),
        bloque("roca_extra1", CX - B * 2.5, PISO, 380, B * 1.3, B * 1.2, B * 1.3, PAL.piedra),
        bloque("roca_extra2", CX + B * 2.5, PISO, 370, B * 1.4, B * 1.6, B * 1.3, PAL.piedra),
        bloque("roca_fondo", CX + 25, PISO, 415, B * 2.2, B * 0.9, B, PAL.piedraOsc),

        // Antorchas montadas en la pared del fondo a ambos lados
        antorcha("ant_c1", CX - B * 2.1, PISO - B * 1.9, 468, 14),
        antorcha("ant_c2", CX + B * 2.1, PISO - B * 1.9, 468, -14),

        // Mena de diamante: tiembla en cada golpe (escala_z) y se rompe en t = 4750 ms!
        menaDiamante("mena_diamante", CX + 52, PISO, 260, {
            sombra3d: {opacidad: 0.4, desenfoque: 2},
            claves: {
                escala_z: [
                    [0, 1, "mantener"],
                    [1680, 1, "salir"], [1740, 0.72, "elastico"], [2100, 1, "mantener"],
                    [3180, 1, "salir"], [3240, 0.68, "elastico"], [3600, 1, "mantener"],
                    [4680, 1, "salir"], [4740, 0.58],
                ],
                opacidad: [[0, 1, "mantener"], [4740, 1, "mantener"], [4760, 0]],
            },
        }),

        // Diamante 3D (malla octaedrica) que brota girando al romperse la mena!
        diamanteFlotante("diamante_drop", CX + 52, PISO - 16, 260, 26, 56, {
            opacidad: 0,
            claves: {
                opacidad: [[0, 0, "mantener"], [4750, 0, "mantener"], [4800, 1]],
                y: [[0, PISO - 10, "mantener"], [4780, PISO - 10, "elastico"], [5800, PISO - 66, "suave"], [DUR, PISO - 54]],
                rot_y: [[4780, 0, "lineal"], [DUR, 360]],
            },
        }),

        // Steve de tres cuartos mirando a la DERECHA (+x -> rot_y POSITIVO!) hacia la mena de diamante
        personajeSteve("steve", CX - 42, PISO, 250, {
            rot_y: 72,
            claves: {
                rot_y: [[0, 72, "mantener"], [4900, 72, "rebasar"], [5650, 38]],
            },
            clavesBrazoDer: {rot_x: picarBrazo},
            clavesBrazoIzq: {rot_x: [[0, 10, "suave"], [1700, -20, "suave"], [3200, -25, "suave"], [4700, -28, "suave"], [5550, 115, "elastico"], [DUR, 100]]},
            clavesCabeza: {rot_x: [[0, -8, "suave"], [4800, -8, "suave"], [5500, 8, "suave"], [DUR, 6]]},
        }),
    ];

    // Chispas 3D en cada uno de los 3 golpes + estallido de diamante al romperse + llamas de antorchas
    const efectos = [
        {tipo: "particulas", nombre: "chispas_g1", en: [CX + 26, PISO - 38], z: 240,
            inicio: 1690, fin: 1850, tasa: 140, vida: 540, velocidad: 150, angulo: -135, dispersion: 100,
            gravedad: 260, vel_z: -80, dispersion_z: 160, tam_ini: 13, tam_fin: 5,
            color_ini: "#7bf5ff", color_fin: "#9aa3ad", opacidad: 0.96, sin_niebla: true},
        {tipo: "particulas", nombre: "chispas_g2", en: [CX + 26, PISO - 38], z: 240,
            inicio: 3190, fin: 3370, tasa: 160, vida: 580, velocidad: 175, angulo: -135, dispersion: 115,
            gravedad: 260, vel_z: -90, dispersion_z: 180, tam_ini: 15, tam_fin: 5,
            color_ini: "#3ae8f5", color_fin: "#8a929c", opacidad: 0.96, sin_niebla: true},
        {tipo: "particulas", nombre: "estallido_mena", en: [CX + 52, PISO - 34], z: 255,
            inicio: 4720, fin: 4980, tasa: 220, vida: 950, velocidad: 195, angulo: -90, dispersion: 160,
            gravedad: 320, vel_z: -60, dispersion_z: 230, tam_ini: 18, tam_fin: 7,
            color_ini: "#8df7ff", color_fin: "#6b727a", opacidad: 0.98, sin_niebla: true},
        {tipo: "particulas", nombre: "llama_c1", en: [CX - B * 2.1 + 8, PISO - B * 1.9 - 50], z: 465,
            inicio: 0, fin: DUR, tasa: 22, vida: 680, velocidad: 38, angulo: -90, dispersion: 32,
            tam_ini: 14, tam_fin: 5, color_ini: "#fff176", color_fin: "#ff5722", suave: "si", opacidad: 0.95, sin_niebla: true},
        {tipo: "particulas", nombre: "llama_c2", en: [CX + B * 2.1 - 8, PISO - B * 1.9 - 50], z: 465,
            inicio: 0, fin: DUR, tasa: 22, vida: 680, velocidad: 38, angulo: -90, dispersion: 32,
            tam_ini: 14, tam_fin: 5, color_ini: "#fff176", color_fin: "#ff5722", suave: "si", opacidad: 0.95, sin_niebla: true},
    ];

    return {
        tipo: "escena",
        nombre: "Escena 2 — El hallazgo",
        duracion: DUR,
        sonido: "no_lleva",
        tres_d: {
            zbuffer: true, cerca: 50, piso: PISO,
            luz: LUZ_CUEVA,
            niebla: {color: "#1e2430", desde: 920, hasta: 2200, densidad: 0.65},
        },
        camara: {
            // z POSITIVO acerca la camara dentro de la cueva (prof ~= 1545 + 255 - 920 ~= 880!)
            centro: [CX + 10, 465], z: 860, giro_x: -4,
            claves: {
                x: [[0, CX - 15, "suave"], [4700, CX + 15, "suave"], [DUR, CX + 25]],
                z: [[0, 860, "suave"], [4700, 960, "suave"], [DUR, 1020]],
                giro_y: [[0, 3, "suave"], [DUR, -3]],
            },
        },
        objetos,
        efectos,
        dialogos: [
            {quien: "steve", parte: "steve_cab", texto: "¡Diamante!", desde: 5050, hasta: 6850, estilo: "grito"},
        ],
    };
}

// =========================================================================
// ESCENA 3: "Tsss..." (8000 ms)
// Un Creeper se acerca silenciosamente detras de Steve, se infla con
// escala_z + escala, Steve sale corriendo y el Creeper explota en 3D!
// =========================================================================
function escena3() {
    const DUR = 8000;
    const objetos = [
        {nombre: "cielo", en: [CX, PISO], z: 12000, sin_niebla: true,
            rect: [-36000, -24000, 36000, 14000],
            degradado: {tipo: "lineal", de: [0, -10000], a: [0, 1200], colores: [[0, "#3a78c9"], [0.65, "#8ec4f0"], [1, "#f2d6b3"]]}},
        {nombre: "sol_tarde", en: [CX - 980, PISO - 620], z: 4800, sin_niebla: true,
            rect: [-180, -180, 180, 180], color: "#ffe39c", borde: "#ffe39c"},

        {nombre: "suelo_pasto", en: [CX, PISO], z: -1800,
            solido: {tipo: "suelo", ancho: 7400, fondo: 6800, cuadros: 18, colores: [PAL.pastoArriba, PAL.pastoOscuro]},
            color: PAL.pastoArriba},

        // Entorno de la boca de la cueva + arboles y colinas
        ...bocaCueva("cueva3", CX + 130, PISO, 520, false),
        arbolVoxel("arbol_e1", CX - 380, PISO, 320, 3),
        arbolVoxel("arbol_e2", CX + 490, PISO, 380, 3),
        bloquePasto("colina_e1", CX - 520, PISO, 920, 4, 2, 4),
        nubeVoxel("nube_e1", CX - 120, PISO - 380, 1300, 260, 130),

        // Crater oscuro + borde de tierra removida al explotar el Creeper (t = 5550 ms)
        {nombre: "crater", en: [CX + 105, PISO + 1], z: 325, opacidad: 0,
            claves: {opacidad: [[0, 0, "mantener"], [5540, 0, "mantener"], [5580, 1]]},
            partes: [
                {nombre: "crater_borde", solido: {tipo: "caja", ancho: 190, alto: 8, fondo: 190, caras: {arriba: "#3d332a"}}, color: "#3d332a"},
                {nombre: "crater_hoyo", en: [0, -2], solido: {tipo: "caja", ancho: 130, alto: 8, fondo: 130, caras: {arriba: "#191b1f"}}, color: "#191b1f"},
            ]},

        // Diamante flotante frente a Steve (Steve lo deja atras al salir corriendo)
        diamanteFlotante("diamante_3", CX - 65, PISO - 52, 265, 20, 44, {
            claves: {
                rot_y: [[0, 0, "lineal"], [DUR, 540]],
                opacidad: [[0, 1, "mantener"], [5540, 1, "mantener"], [5580, 0]],
            },
        }),

        // CREEPER: avanza hacia Steve (de z=540 a z=310, mirando ligeramente hacia el: rot_y = -24),
        // se infla con escala_x/y/escala_z y detona en t = 5550 ms!
        creeperVoxel("creeper", CX + 135, PISO, 540, {
            rot_y: -24,
            claves: {
                x: [[0, CX + 165, "suave"], [2900, CX + 105, "mantener"], [DUR, CX + 105]],
                z: [[0, 560, "suave"], [2900, 325, "mantener"], [DUR, 325]],
                // Inflado dramatico en los 3 ejes (incluyendo escala_z de Fase 1B!) antes de explotar
                escala_x: [[0, 1, "mantener"], [3200, 1, "elastico"], [4300, 1.24, "elastico"], [5480, 1.56]],
                escala_y: [[0, 1, "mantener"], [3200, 1, "elastico"], [4300, 1.18, "elastico"], [5480, 1.48]],
                escala_z: [[0, 1, "mantener"], [3200, 1, "elastico"], [4300, 1.28, "elastico"], [5480, 1.65]],
                opacidad: [[0, 1, "mantener"], [5530, 1, "mantener"], [5560, 0]],
            },
            clavesPatasA: {rot_x: cicloPaso(DUR, 5, 24, 0, 0, 2900)},
            clavesPatasB: {rot_x: cicloPaso(DUR, 5, 24, Math.PI, 0, 2900)},
        }),

        // Destello breve de la explosion (esfera 3D calida que dura ~320 ms mientras salen fuego y humo)
        {nombre: "flash_explosion", en: [CX + 105, PISO - 48], z: 325, sin_niebla: true,
            solido: {tipo: "esfera", radio: 52, divisiones: 8}, color: "#ffe96b",
            opacidad: 0, escala: 0.4,
            claves: {
                opacidad: [[0, 0, "mantener"], [5520, 0, "mantener"], [5555, 0.92, "salir"], [5880, 0]],
                escala_x: [[5520, 0.4, "salir"], [5850, 1.9]],
                escala_y: [[5520, 0.4, "salir"], [5850, 1.9]],
                escala_z: [[5520, 0.4, "salir"], [5850, 1.9]],
            }},

        // Steve: admira el diamante a la izquierda (rot_y: -65), escucha "Tsss...",
        // gira a la derecha (+85) y salta con brazos arriba, luego gira a la izquierda (-72) y huye!
        personajeSteve("steve", CX - 15, PISO, 285, {
            rot_y: -65,
            claves: {
                rot_y: [[0, -65, "mantener"], [2900, -65, "rebasar"], [3320, 85, "mantener"], [3650, 85, "rebasar"], [3950, -72]],
                x: [[0, CX - 15, "mantener"], [3850, CX - 15, "entrar"], [6800, CX - 480, "salir"], [DUR, CX - 540]],
                z: [[0, 285, "mantener"], [3850, 285, "entrar"], [6800, -100, "salir"], [DUR, -140]],
                y: [
                    [0, PISO, "mantener"],
                    [3000, PISO, "salir"], [3220, PISO - 62, "rebote"], [3620, PISO, "mantener"],
                    [4200, PISO - 10], [4500, PISO], [4800, PISO - 10], [5100, PISO],
                    [5400, PISO - 10], [5700, PISO], [6000, PISO - 10], [6300, PISO], [DUR, PISO],
                ],
            },
            clavesPiernaIzq: {rot_x: cicloPaso(DUR, 7, 42, 0, 3800, 7600)},
            clavesPiernaDer: {rot_x: cicloPaso(DUR, 7, 42, Math.PI, 3800, 7600)},
            clavesBrazoIzq: {rot_x: [
                [0, 15, "mantener"], [3000, 15, "salir"], [3250, 145, "suave"], [3750, 135, "suave"],
                ...cicloPaso(DUR, 7, 44, Math.PI, 3850, 7600).slice(1),
            ]},
            clavesBrazoDer: {rot_x: [
                [0, 20, "mantener"], [3000, 20, "salir"], [3250, 145, "suave"], [3750, 135, "suave"],
                ...cicloPaso(DUR, 7, 44, 0, 3850, 7600).slice(1),
            ]},
        }),
    ];

    // Particulas 3D: humo blanco-gris de la explosion + bola de fuego + bloques de tierra volando!
    const efectos = [
        {tipo: "particulas", nombre: "humo_exp", en: [CX + 105, PISO - 55], z: 325,
            inicio: 5520, fin: 6280, tasa: 120, vida: 1950, velocidad: 185, angulo: -90, dispersion: 155,
            gravedad: -25, vel_z: 0, dispersion_z: 260, tam_ini: 46, tam_fin: 102,
            color_ini: "#f8f8f8", color_fin: "#4c515a", suave: "si", opacidad: 0.9},
        {tipo: "particulas", nombre: "fuego_exp", en: [CX + 105, PISO - 50], z: 320,
            inicio: 5510, fin: 5980, tasa: 220, vida: 880, velocidad: 270, angulo: -90, dispersion: 175,
            gravedad: 150, vel_z: -50, dispersion_z: 300, tam_ini: 38, tam_fin: 14,
            color_ini: "#fff475", color_fin: "#ff4800", suave: "si", opacidad: 0.98, mezcla: "suma", sin_niebla: true},
        {tipo: "particulas", nombre: "escombros_exp", en: [CX + 105, PISO - 30], z: 325,
            inicio: 5520, fin: 5880, tasa: 140, vida: 1550, velocidad: 295, angulo: -90, dispersion: 135,
            gravedad: 420, vel_z: -65, dispersion_z: 280, tam_ini: 20, tam_fin: 14,
            color_ini: "#724e2f", color_fin: "#4ea843", opacidad: 0.96},
    ];

    return {
        tipo: "escena",
        nombre: 'Escena 3 — "Tsss..."',
        duracion: DUR,
        sonido: "no_lleva",
        tres_d: {
            zbuffer: true, cerca: 60, piso: PISO,
            luz: LUZ_VALLE,
            niebla: {color: "#dce8f5", desde: 2000, hasta: 4800, densidad: 0.84},
        },
        camara: {
            // Encuadre mas cercano (z positivo!) para ver la cara del Creeper, el susto y la explosion en primer plano
            centro: [CX + 10, 445], z: 180, giro_x: -6,
            claves: {
                x: [[0, CX + 25, "suave"], [2900, CX + 40, "suave"], [5400, CX - 80, "suave"], [DUR, CX - 260]],
                z: [[0, 120, "suave"], [2900, 340, "suave"], [5500, 180, "suave"], [DUR, 40]],
                giro_y: [[0, -2, "suave"], [2900, 0, "suave"], [5500, -4, "suave"], [DUR, -7]],
            },
        },
        objetos,
        efectos,
        dialogos: [
            {quien: "creeper", parte: "creeper_cab", texto: "Tssss...", desde: 2250, hasta: 3650, estilo: "pensamiento"},
            {quien: "steve", parte: "steve_cab", texto: "¡CORRE!", desde: 3750, hasta: 5250, estilo: "grito"},
            {quien: "steve", parte: "steve_cab", texto: "¡Por poco!", desde: 6250, hasta: 7850, estilo: "dialogo"},
        ],
    };
}

const escenas = [
    ["escena_1.json", escena1()],
    ["escena_2.json", escena2()],
    ["escena_3.json", escena3()],
];
for (const [archivo, sc] of escenas) {
    fs.writeFileSync(path.join(DIR, archivo), JSON.stringify(sc, null, 1));
    console.log(`${archivo}: ${sc.objetos.length} objetos, ${(sc.efectos || []).length} efectos`);
}
