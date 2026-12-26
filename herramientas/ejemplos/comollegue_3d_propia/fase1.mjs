// Fase 1 — Gancho 3D de "¿Cómo llegué aquí?" (implementación propia en 3D)
// Genera:
//   escena_1.json -> "1. Gancho y caos (3D)" (0:00–0:16, 16000 ms, color + caos rojo)
//   escena_2.json -> "2. El freno y la regla (3D)" (0:16–0:24, 8000 ms, blanco y negro + medición)
// Correr dentro de frontend_container:
//   node herramientas/ejemplos/comollegue_3d_propia/fase1.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";
import {
    PISO, CX, CZ, D0, T0,
    parqueBase, rejaParque, ninoCuerpo, ninoCabeza,
    mujerAceite, hombreJala, bomberoSierra,
} from "./mundo.mjs";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const guardar = (n, x) => fs.writeFileSync(path.join(DIR, n), JSON.stringify(x, null, 1));

// Helper para calcular z de camara desde distancia real al plano objetivo
const camZ = (zOjo) => Math.round(zOjo + D0);

// ------------------------------------------------------------------ ESCENA 1: Gancho y caos (0:00–0:16)
const DUR1 = 16000;

// Camara:
// 0–3500: primer plano de la cabeza del niño entre barrotes (cerca, zOjo = CZ - 340)
// 3500–7000: se aleja y gira un poco a 3/4 (x = CX - 220, zOjo = CZ - 680) revelando el cuerpo del otro lado
// 7000–12000: caos en rojo (aceite + jalón), plano medio-abierto
// 12000–16000: plano abierto mostrando al bombero cortando un barrote LEJOS de la cabeza (x = CX + 190)
const escena1 = {
    tipo: "escena",
    nombre: "1. Gancho y caos (3D)",
    duracion: DUR1,
    precision: "decimal",
    sonido: "no_lleva",
    tres_d: {
        cerca: 60,
        piso: PISO,
        luz: {
            color: "#fff8ed",
            intensidad: 0.78,
            ambiente: 0.48,
            direccion: [0.55, 0.75, 0.45],
        },
    },
    camara: {
        tamano: [720, 1280],
        centro: [CX, PISO - 150],
        mira: [CX, PISO - 135, CZ],
        temblor: {desde: 7000, hasta: 16000, amplitud: 5, decae: false},
        claves: {
            x: [
                [0, CX],
                [3400, CX, "suave"],
                [6600, CX - 220, "suave"],
                [11500, CX - 140, "suave"],
                [13200, CX + 90, "suave"],
                [DUR1, CX + 130],
            ],
            y: [
                [0, PISO - 148],
                [3400, PISO - 148, "suave"],
                [6600, PISO - 230, "suave"],
                [12000, PISO - 230, "suave"],
                [13500, PISO - 250, "suave"],
                [DUR1, PISO - 250],
            ],
            z: [
                [0, camZ(CZ - 195)],
                [3400, camZ(CZ - 195), "suave"],
                [6600, camZ(CZ - 700), "suave"],
                [11800, camZ(CZ - 740), "suave"],
                [13500, camZ(CZ - 920), "suave"],
                [DUR1, camZ(CZ - 920)],
            ],
        },
    },
    objetos: [
        ...parqueBase(DUR1),
        // Cuerpo detras de la reja
        ninoCuerpo({
            claves: {
                // Pequeno tironeo cuando lo jalan de los pies (9600-12400)
                z: [
                    [0, CZ + 44],
                    [9600, CZ + 44, "lineal"],
                    [10000, CZ + 54, "suave"],
                    [10400, CZ + 44, "suave"],
                    [10800, CZ + 54, "suave"],
                    [11200, CZ + 44, "suave"],
                    [11600, CZ + 54, "suave"],
                    [12000, CZ + 44, "suave"],
                    [DUR1, CZ + 44],
                ],
            },
        }),
        // Hombre agachado jalando de los pies (detras de la reja, a la derecha para separar siluetas)
        hombreJala(CX + 52, CZ + 360, {
            claves: {
                z: [
                    [0, CZ + 520],
                    [8600, CZ + 520, "lineal"],
                    [9600, CZ + 115, "salir"],
                    [10000, CZ + 132, "suave"],
                    [10400, CZ + 115, "suave"],
                    [10800, CZ + 132, "suave"],
                    [11200, CZ + 115, "suave"],
                    [11600, CZ + 132, "suave"],
                    [12000, CZ + 115, "suave"],
                    [DUR1, CZ + 115],
                ],
                opacidad: [[0, 0], [8590, 0, "mantener"], [8600, 1]],
            },
        }),
        // Reja metalica
        ...rejaParque(),
        // Cabeza del niño delante de la reja (temblando un poco de panico)
        ninoCabeza("panico", {
            claves: {
                rot_y: [
                    [0, -6, "suave"], [900, 8, "suave"], [1800, -8, "suave"],
                    [2700, 6, "suave"], [3600, -4, "suave"], [7000, 0, "suave"],
                    [8000, -10, "suave"], [9000, 10, "suave"], [10000, -10, "suave"],
                    [12000, 14, "suave"], [DUR1, 14],
                ],
            },
        }),
        // Mujer con aceite (entra corriendo por la izquierda delante de la reja en t=7000)
        mujerAceite(CX - 420, CZ - 44, {
            claves: {
                x: [
                    [0, CX - 420],
                    [7000, CX - 420, "lineal"],
                    [7900, CX - 96, "salir"],
                    [8400, CX - 88, "suave"],
                    [8900, CX - 98, "suave"],
                    [9500, CX - 88, "suave"],
                    [DUR1, CX - 96],
                ],
                opacidad: [[0, 0], [6990, 0, "mantener"], [7000, 1]],
            },
        }),
        // Bombero con sierra circular (entra por la derecha en t=11800, corta barrote en x = CX + 190, LEJOS del niño)
        bomberoSierra(CX + 520, CZ - 62, {
            claves: {
                x: [
                    [0, CX + 520],
                    [11800, CX + 520, "lineal"],
                    [12800, CX + 255, "salir"],
                    [DUR1, CX + 255],
                ],
                opacidad: [[0, 0], [11790, 0, "mantener"], [11800, 1]],
            },
        }),
        // Velo rojo de caos en pantalla (t >= 7000)
        {
            nombre: "velo_rojo_caos",
            pantalla: true,
            en: [0, 0],
            plano: 8,
            rect: [0, 0, 720, 1280],
            color: "#d93b2b",
            borde: T0,
            mezcla: "multiplicar",
            claves: {opacidad: [[0, 0], [6950, 0, "mantener"], [7100, 0.36], [DUR1, 0.36]]},
        },
        // Banda sutil detras de subtitulos para garantizar contraste sobre la vereda
        {
            nombre: "banda_sub_1",
            pantalla: true,
            en: [0, 0],
            plano: 9,
            rect: [44, 922, 676, 1022],
            color: "rgba(10, 14, 22, 0.48)",
            borde: T0,
        },
    ],
    efectos: [
        // Gotas de aceite brillantes cayendo sobre el pelo del niño (7900-10200)
        {
            tipo: "particulas",
            nombre: "gotas_aceite",
            en: [CX - 22, PISO - 184],
            z: CZ - 30,
            inicio: 7900,
            fin: 10200,
            tasa: 28,
            vida: 520,
            velocidad: 48,
            angulo: 72,
            dispersion: 28,
            gravedad: 420,
            tam_ini: 9,
            tam_fin: 5,
            color_ini: "#fff176",
            color_fin: "#ffb300",
        },
        // Chispas brillantes de la sierra en el barrote LEJOS de la cabeza (x = CX + 190, z = CZ - 8)
        {
            tipo: "particulas",
            nombre: "chispas_sierra",
            en: [CX + 190, PISO - 144],
            z: CZ - 12,
            inicio: 12900,
            fin: DUR1,
            tasa: 64,
            vida: 600,
            velocidad: 230,
            angulo: 135,
            dispersion: 100,
            gravedad: 360,
            tam_ini: 8,
            tam_fin: 3,
            color_ini: "#fff9c4",
            color_fin: "#ff6a00",
            mezcla: "suma",
        },
    ],
    dialogos: [
        {texto: "Todos intentaron\nsacarle la cabeza.", desde: 200, hasta: 3400, estilo: "texto", en: {cuadro: "abajo-centro", desplazar: [0, -24]}, tamano: 34, color: "#ffffff", fuente: "sans", velocidad: 0, sombra: "#000000"},
        {texto: "Nadie preguntó\ncómo la metió.", desde: 3600, hasta: 6850, estilo: "texto", en: {cuadro: "abajo-centro", desplazar: [0, -24]}, tamano: 34, color: "#ffffff", fuente: "sans", velocidad: 0, sombra: "#000000"},
        {texto: "Le echaron aceite,", desde: 7100, hasta: 9400, estilo: "texto", en: {cuadro: "abajo-centro", desplazar: [0, -24]}, tamano: 34, color: "#ffffff", fuente: "sans", velocidad: 0, sombra: "#000000"},
        {texto: "lo jalaron de los pies…", desde: 9500, hasta: 12000, estilo: "texto", en: {cuadro: "abajo-centro", desplazar: [0, -24]}, tamano: 34, color: "#ffffff", fuente: "sans", velocidad: 0, sombra: "#000000"},
        {texto: "y llamaron a los bomberos\npara cortar los fierros.", desde: 12200, hasta: 15800, estilo: "texto", en: {cuadro: "abajo-centro", desplazar: [0, -24]}, tamano: 33, color: "#ffffff", fuente: "sans", velocidad: 0, sombra: "#000000"},
    ],
};

// ------------------------------------------------------------------ ESCENA 2: El freno en B/N y la regla (0:16–0:24)
const DUR2 = 8000;

// Helper: regla grafica en pantalla (compara cabeza 17 cm vs hueco 12 cm)
const reglaPantalla = (nombre, xCentro, yBase, ancho, etiqueta, claves) => ({
    nombre,
    pantalla: true,
    en: [xCentro, yBase],
    plano: 9,
    claves,
    partes: [
        // Barra principal de la cota
        {nombre: `${nombre}_barra`, rect: [-ancho / 2, -8, ancho / 2, 8], color: "#ffffff", borde: "#111111"},
        // Topes en los extremos
        {nombre: `${nombre}_ti`, rect: [-ancho / 2 - 4, -22, -ancho / 2 + 4, 22], color: "#ffffff", borde: "#111111"},
        {nombre: `${nombre}_td`, rect: [ancho / 2 - 4, -22, ancho / 2 + 4, 22], color: "#ffffff", borde: "#111111"},
        // Marcas intermedias
        {nombre: `${nombre}_m1`, rect: [-ancho / 4 - 2, -8, -ancho / 4 + 2, 4], color: "#111111", borde: T0},
        {nombre: `${nombre}_m2`, rect: [-2, -8, 2, 6], color: "#111111", borde: T0},
        {nombre: `${nombre}_m3`, rect: [ancho / 4 - 2, -8, ancho / 4 + 2, 4], color: "#111111", borde: T0},
    ],
});

const escena2 = {
    tipo: "escena",
    nombre: "2. El freno y la regla (3D)",
    duracion: DUR2,
    precision: "decimal",
    sonido: "no_lleva",
    // Blanco y negro suave (16 tonos de gris para evitar bandas duras en el cielo)
    estilo: {
        paleta: [
            "#0f0f0f", "#1e1e1e", "#2d2d2d", "#3c3c3c",
            "#4c4c4c", "#5c5c5c", "#6c6c6c", "#7c7c7c",
            "#8c8c8c", "#9c9c9c", "#acacac", "#bcbcbc",
            "#cccccc", "#dcdcdc", "#eaeaea", "#f5f5f5",
        ],
        tramado: "ninguno",
        contraste: 1.25,
    },
    tres_d: {
        cerca: 60,
        piso: PISO,
        luz: {
            color: "#ffffff",
            intensidad: 0.78,
            ambiente: 0.45,
            direccion: [0.45, 0.75, 0.5],
        },
    },
    camara: {
        tamano: [720, 1280],
        centro: [CX, PISO - 155],
        mira: [CX, PISO - 140, CZ],
        claves: {
            // Empalma con el plano abierto del final de escena 1 (bombero entero), luego se acerca al niño
            x: [[0, CX + 90], [1800, CX + 90, "suave"], [2900, CX, "suave"], [DUR2, CX]],
            y: [[0, PISO - 240], [1800, PISO - 240, "suave"], [2900, PISO - 145, "suave"], [DUR2, PISO - 145]],
            z: [[0, camZ(CZ - 900)], [1800, camZ(CZ - 900), "suave"], [2900, camZ(CZ - 360), "suave"], [DUR2, camZ(CZ - 360)]],
        },
    },
    objetos: [
        ...parqueBase(DUR2),
        // Todo congelado
        ninoCuerpo(),
        hombreJala(CX + 52, CZ + 120),
        ...rejaParque(),
        // Solo el niño mueve suavemente la cabeza mirando directo a camara
        ninoCabeza("mira", {
            claves: {
                rot_y: [[0, 14], [700, 0, "suave"], [DUR2, 0]],
            },
        }),
        mujerAceite(CX - 96, CZ - 44),
        bomberoSierra(CX + 255, CZ - 62),
        // Cota 1: ancho real de la cabeza en pantalla (148 px) -> baja hasta tocar el tope de regla_hueco sin tapar la boca
        reglaPantalla("regla_cabeza", 360, 515, 148, "17 cm", {
            opacidad: [[0, 0], [2900, 0, "mantener"], [3100, 1], [DUR2, 1]],
            y: [
                [3100, 515, "suave"],
                [4800, 515, "suave"],
                [5600, 700, "entrar"],
                [5850, 682, "salir"],
                [6100, 700, "suave"],
                [DUR2, 700],
            ],
        }),
        // Cota 2: ancho real del hueco entre barrotes (96 px, claramente mas angosto)
        reglaPantalla("regla_hueco", 360, 738, 96, "12 cm", {
            opacidad: [[0, 0], [4100, 0, "mantener"], [4300, 1], [DUR2, 1]],
        }),
        // Banda sutil detras de subtitulos (solo visible desde t=1950 tras los 2 s de silencio)
        {
            nombre: "banda_sub_2",
            pantalla: true,
            en: [0, 0],
            plano: 9,
            rect: [44, 922, 676, 1022],
            color: "rgba(10, 14, 22, 0.55)",
            borde: T0,
            claves: {opacidad: [[0, 0], [1950, 0, "mantener"], [2000, 1], [DUR2, 1]]},
        },
    ],
    dialogos: [
        // 0-2000 ms: 2 segundos de silencio absoluto (sin texto)
        {texto: "17 cm", desde: 3100, hasta: 5250, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 315]}, tamano: 30, color: "#ffffff", fuente: "mono", velocidad: 0, sombra: "#000000"},
        {texto: "17 cm > 12 cm", desde: 5500, hasta: 7900, estilo: "texto", en: {cuadro: "arriba-centro", desplazar: [0, 315]}, tamano: 30, color: "#ffffff", fuente: "mono", velocidad: 0, sombra: "#000000"},
        {texto: "12 cm", desde: 4300, hasta: 7900, estilo: "texto", en: {cuadro: "centro", desplazar: [0, 146]}, tamano: 28, color: "#ffffff", fuente: "mono", velocidad: 0, sombra: "#000000"},
        {texto: "Si la cabeza no cabe\nentre los barrotes…", desde: 2000, hasta: 5200, estilo: "texto", en: {cuadro: "abajo-centro", desplazar: [0, -24]}, tamano: 34, color: "#ffffff", fuente: "sans", velocidad: 0, sombra: "#000000"},
        {texto: "¿cómo entró?", desde: 5400, hasta: 7900, estilo: "texto", en: {cuadro: "abajo-centro", desplazar: [0, -24]}, tamano: 38, color: "#ffffff", fuente: "sans", velocidad: 0, sombra: "#000000"},
    ],
};

guardar("escena_1.json", escena1);
guardar("escena_2.json", escena2);
console.log("Fase 1 generada en", DIR);
