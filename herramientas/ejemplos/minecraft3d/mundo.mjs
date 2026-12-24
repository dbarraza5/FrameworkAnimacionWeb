// Constructores de bloques y personajes 3D estilo Minecraft ("El ultimo diamante").
// Usa las capacidades del motor 3D: zbuffer, Mat4 + escala_z, malla, niebla, luz hemisferica,
// sombras 3D y particulas 3D con profundidad por particula.

export const B = 64;        // tamano estandar de un bloque voxel
export const PISO = 580;    // altura del suelo principal
export const CX = 640;

export const PAL = {
    pastoArriba: "#5da832",
    pastoOscuro: "#52982b",
    tierra: "#8a603b",
    tierraOsc: "#724e2f",
    piedra: "#7c8288",
    piedraOsc: "#5e6369",
    cueva: "#3d4147",
    tronco: "#6b4c2d",
    troncoArriba: "#9e7c52",
    hojas: "#3a7d28",
    hojasOsc: "#2d641e",
    agua: "#2c7ec9",
    diamante: "#3ae8f5",
    diamanteOsc: "#18b8cf",
    antorchaPalo: "#7a5229",
    antorchaLuz: "#ffd23f",
    piel: "#d9a077",
    pelo: "#4a301e",
    camisa: "#249eb0",
    pantalon: "#354a9c",
    zapato: "#3b3b42",
    creeper: "#4ea843",
    creeperOsc: "#3c8a33",
    creeperClaro: "#62bf56",
};

// Bloque de pasto/tierra (con borde verde clasico de Minecraft arriba)
export function bloquePasto(nombre, x, y, z, nx = 1, ny = 1, nz = 1, extra = {}) {
    const w = nx * B, h = ny * B, f = nz * B;
    const hPasto = Math.min(16, h * 0.35);
    return {
        nombre, en: [x, y], z,
        ...extra,
        partes: [
            {
                nombre: `${nombre}_tierra`,
                solido: {tipo: "caja", ancho: w, alto: h - hPasto, fondo: f, caras: {abajo: PAL.tierraOsc}},
                color: PAL.tierra,
            },
            {
                nombre: `${nombre}_cesped`, en: [0, -(h - hPasto)],
                solido: {tipo: "caja", ancho: w + 1, alto: hPasto, fondo: f + 1, caras: {arriba: PAL.pastoArriba}},
                color: PAL.pastoOscuro,
            },
        ],
    };
}

// Bloque generico (piedra, cueva, madera, etc.)
export function bloque(nombre, x, y, z, w, h, f, color, caras = undefined, extra = {}) {
    return {
        nombre, en: [x, y], z,
        solido: {tipo: "caja", ancho: w, alto: h, fondo: f, ...(caras ? {caras} : {})},
        color,
        ...extra,
    };
}

// Arbol clasico de Minecraft (tronco de 3 bloques + copa en dos niveles)
export function arbolVoxel(nombre, x, y, z, altoTronco = 3, conSombra = true) {
    const hT = altoTronco * B;
    return {
        nombre, en: [x, y], z,
        ...(conSombra ? {sombra3d: {opacidad: 0.34, desenfoque: 3}} : {}),
        partes: [
            {nombre: `${nombre}_tronco`, solido: {tipo: "caja", ancho: B * 0.85, alto: hT, fondo: B * 0.85, caras: {arriba: PAL.troncoArriba}}, color: PAL.tronco},
            {nombre: `${nombre}_copa1`, en: [0, -hT + 14], solido: {tipo: "caja", ancho: B * 3.1, alto: B * 1.4, fondo: B * 3.1, caras: {arriba: PAL.hojas}}, color: PAL.hojasOsc},
            {nombre: `${nombre}_copa2`, en: [0, -hT - B * 1.4 + 14], solido: {tipo: "caja", ancho: B * 1.85, alto: B * 1.05, fondo: B * 1.85, caras: {arriba: "#499433"}}, color: PAL.hojas},
        ],
    };
}

// Nube cuadrada flotante (sin niebla fuerte)
export function nubeVoxel(nombre, x, y, z, w, f, claves = undefined) {
    return {
        nombre, en: [x, y], z, sin_niebla: true,
        solido: {tipo: "caja", ancho: w, alto: 28, fondo: f, caras: {arriba: "#ffffff", abajo: "#e3eef8"}},
        color: "#f6faff",
        ...(claves ? {claves} : {}),
    };
}

// Antorcha voxel en pared o piso + su flama brillante sin niebla
export function antorcha(nombre, x, y, z, inclinacionZ = 0) {
    return {
        nombre, en: [x, y], z, ...(inclinacionZ ? {rotacion: inclinacionZ} : {}),
        partes: [
            {nombre: `${nombre}_palo`, solido: {tipo: "caja", ancho: 12, alto: 46, fondo: 12}, color: PAL.antorchaPalo},
            {nombre: `${nombre}_llama`, en: [0, -46], sin_niebla: true,
                solido: {tipo: "caja", ancho: 14, alto: 14, fondo: 14, caras: {arriba: "#fff7b0"}}, color: PAL.antorchaLuz},
        ],
    };
}

// Mena de diamante: bloque de piedra con cristales turquesa brillantes sobresaliendo levemente
export function menaDiamante(nombre, x, y, z, extra = {}) {
    const g = (suf, gx, gy, gz, s = 12) => ({
        nombre: `${nombre}_g${suf}`, en: [gx, gy], z: gz, sin_niebla: true,
        solido: {tipo: "caja", ancho: s, alto: s, fondo: s, caras: {arriba: "#9bf7ff"}},
        color: PAL.diamante,
    });
    return {
        nombre, en: [x, y], z,
        ...extra,
        partes: [
            {nombre: `${nombre}_roca`, solido: {tipo: "caja", ancho: B, alto: B, fondo: B, caras: {arriba: "#8c9299"}}, color: PAL.piedra},
            g("1", -15, -44, -30, 12),
            g("2", 12, -26, -30, 14),
            g("3", -8, -14, -30, 10),
            g("4", 16, -48, -30, 10),
            g("5", -30, -34, -8, 12),
            g("6", 30, -24, 6, 12),
            g("7", -6, -62, -6, 12),
        ],
    };
}

// Diamante flotante 3D (malla octaedrica con brillo sin_niebla)
export function diamanteFlotante(nombre, x, y, z, r = 20, h = 44, extra = {}) {
    const m = -h / 2;
    const v = [
        [0, -h, 0],
        [-r, m, -r], [r, m, -r], [r, m, r], [-r, m, r],
        [0, 0, 0],
    ];
    return {
        nombre, en: [x, y], z, sin_niebla: true,
        solido: {
            tipo: "malla",
            vertices: v,
            caras: [
                {p: [1, 2, 0], color: "#7bf5ff"},
                {p: [2, 3, 0], color: "#3ae8f5"},
                {p: [3, 4, 0], color: "#7bf5ff"},
                {p: [4, 1, 0], color: "#a6faff"},
                {p: [2, 1, 5], color: "#1cc8dc"},
                {p: [3, 2, 5], color: "#129eb5"},
                {p: [4, 3, 5], color: "#1cc8dc"},
                {p: [1, 4, 5], color: "#3ae8f5"},
            ],
        },
        color: PAL.diamante,
        ...extra,
    };
}

// Claves ciclicas de caminata/carrera en rot_x (grados)
export function cicloPaso(dur, ciclos, amp, fase = 0, tIni = 0, tFin = dur) {
    const pasos = Math.max(4, Math.round(ciclos * 8));
    const cl = [];
    if (tIni > 0) cl.push([0, 0, "mantener"]);
    for (let i = 0; i <= pasos; i++) {
        const u = i / pasos;
        const t = Math.round(tIni + u * (tFin - tIni));
        const v = Math.round(Math.sin(u * Math.PI * 2 * ciclos + fase) * amp);
        cl.push([t, v, "suave"]);
    }
    if (tFin < dur) cl.push([dur, 0]);
    return cl;
}

// Personaje articulado estilo Minecraft (Steve) con pico opcional en la mano derecha.
// Frente mira hacia -z por defecto (para mirar a la derecha: rot_y: -90; hacia adelante/fondo +z: rot_y: 180).
export function personajeSteve(nombre, x, y, z, {
    rot_y = 0,
    claves = {},
    clavesPiernaIzq = null,
    clavesPiernaDer = null,
    clavesBrazoIzq = null,
    clavesBrazoDer = null,
    clavesCabeza = null,
    conPico = true,
    sombra = true,
} = {}) {
    const partes = [
        // Piernas (pivote en la cadera y = -46)
        {
            nombre: `${nombre}_pizq`, en: [-9, -46], pivote: [0, 0],
            ...(clavesPiernaIzq ? {claves: clavesPiernaIzq} : {}),
            partes: [
                {nombre: `${nombre}_pizq_b`, en: [0, 46], solido: {tipo: "caja", ancho: 17, alto: 46, fondo: 17, caras: {abajo: PAL.zapato}}, color: PAL.pantalon},
            ],
        },
        {
            nombre: `${nombre}_pder`, en: [9, -46], pivote: [0, 0],
            ...(clavesPiernaDer ? {claves: clavesPiernaDer} : {}),
            partes: [
                {nombre: `${nombre}_pder_b`, en: [0, 46], solido: {tipo: "caja", ancho: 17, alto: 46, fondo: 17, caras: {abajo: PAL.zapato}}, color: "#2d4088"},
            ],
        },
        // Torso
        {
            nombre: `${nombre}_torso`, en: [0, -46],
            solido: {tipo: "caja", ancho: 36, alto: 46, fondo: 19, caras: {arriba: "#1e8899"}},
            color: PAL.camisa,
        },
        // Cabeza (pivote en el cuello y = -92) con pelo y rostro pixelado en la cara frontal (-z)
        {
            nombre: `${nombre}_cab`, en: [0, -92], pivote: [0, 0],
            ...(clavesCabeza ? {claves: clavesCabeza} : {}),
            partes: [
                {nombre: `${nombre}_cab_base`, solido: {tipo: "caja", ancho: 34, alto: 34, fondo: 34, caras: {arriba: PAL.pelo, atras: PAL.pelo}}, color: PAL.piel},
                {nombre: `${nombre}_pelo_top`, en: [0, -28], solido: {tipo: "caja", ancho: 36, alto: 8, fondo: 36}, color: PAL.pelo},
                {nombre: `${nombre}_ojo_i_b`, en: [-9, -15], z: -17.5, solido: {tipo: "caja", ancho: 8, alto: 5, fondo: 2}, color: "#ffffff"},
                {nombre: `${nombre}_ojo_i_p`, en: [-7, -15], z: -18.2, solido: {tipo: "caja", ancho: 4, alto: 5, fondo: 2}, color: "#2b3a8c"},
                {nombre: `${nombre}_ojo_d_b`, en: [9, -15], z: -17.5, solido: {tipo: "caja", ancho: 8, alto: 5, fondo: 2}, color: "#ffffff"},
                {nombre: `${nombre}_ojo_d_p`, en: [7, -15], z: -18.2, solido: {tipo: "caja", ancho: 4, alto: 5, fondo: 2}, color: "#2b3a8c"},
                {nombre: `${nombre}_boca`, en: [0, -6], z: -17.5, solido: {tipo: "caja", ancho: 12, alto: 4, fondo: 2}, color: "#8c573c"},
            ],
        },
        // Brazo izquierdo (pivote en hombro y = -88)
        {
            nombre: `${nombre}_bizq`, en: [-26, -88], pivote: [0, 0],
            ...(clavesBrazoIzq ? {claves: clavesBrazoIzq} : {}),
            partes: [
                {nombre: `${nombre}_bizq_m`, en: [0, 16], solido: {tipo: "caja", ancho: 15, alto: 18, fondo: 15}, color: PAL.camisa},
                {nombre: `${nombre}_bizq_a`, en: [0, 42], solido: {tipo: "caja", ancho: 15, alto: 26, fondo: 15}, color: PAL.piel},
            ],
        },
        // Brazo derecho (con pico de diamante voxel acoplado a la mano)
        {
            nombre: `${nombre}_bder`, en: [26, -88], pivote: [0, 0],
            ...(clavesBrazoDer ? {claves: clavesBrazoDer} : {}),
            partes: [
                {nombre: `${nombre}_bder_m`, en: [0, 16], solido: {tipo: "caja", ancho: 15, alto: 18, fondo: 15}, color: PAL.camisa},
                {nombre: `${nombre}_bder_a`, en: [0, 42], solido: {tipo: "caja", ancho: 15, alto: 26, fondo: 15}, color: PAL.piel},
                ...(conPico ? [
                    // Mango del pico saliendo desde la mano (y=36) hacia adelante (-z)
                    {nombre: `${nombre}_pico_m`, en: [0, 38], z: -26, rot_x: 78,
                        solido: {tipo: "caja", ancho: 7, alto: 56, fondo: 7}, color: "#7a5229"},
                    // Cabeza del pico de diamante perpendicular al mango en la punta (-z)
                    {nombre: `${nombre}_pico_c`, en: [0, 44], z: -56, sin_niebla: true,
                        solido: {tipo: "caja", ancho: 10, alto: 36, fondo: 12, caras: {arriba: "#9bf7ff"}}, color: PAL.diamante},
                    {nombre: `${nombre}_pico_p1`, en: [0, 62], z: -48, sin_niebla: true,
                        solido: {tipo: "caja", ancho: 10, alto: 14, fondo: 12}, color: PAL.diamanteOsc},
                    {nombre: `${nombre}_pico_p2`, en: [0, 26], z: -48, sin_niebla: true,
                        solido: {tipo: "caja", ancho: 10, alto: 14, fondo: 12}, color: PAL.diamanteOsc},
                ] : []),
            ],
        },
    ];

    return {
        nombre, en: [x, y], z,
        ...(rot_y ? {rot_y} : {}),
        ...(Object.keys(claves).length ? {claves} : {}),
        ...(sombra ? {sombra3d: {opacidad: 0.36, desenfoque: 3}} : {}),
        partes,
    };
}

// Creeper clasico de Minecraft (4 patas, cuerpo alto verde, cabeza con rostro pixelado negro)
export function creeperVoxel(nombre, x, y, z, {
    rot_y = 0,
    claves = {},
    clavesPatasA = null,
    clavesPatasB = null,
    sombra = true,
} = {}) {
    return {
        nombre, en: [x, y], z,
        ...(rot_y ? {rot_y} : {}),
        ...(Object.keys(claves).length ? {claves} : {}),
        ...(sombra ? {sombra3d: {opacidad: 0.36, desenfoque: 3}} : {}),
        partes: [
            // 4 patas bajas (pivote en y = -24)
            {nombre: `${nombre}_pa1`, en: [-9, -24], z: -13, pivote: [0, 0], ...(clavesPatasA ? {claves: clavesPatasA} : {}),
                partes: [{nombre: `${nombre}_pa1_b`, en: [0, 24], solido: {tipo: "caja", ancho: 15, alto: 24, fondo: 15}, color: PAL.creeperOsc}]},
            {nombre: `${nombre}_pa2`, en: [9, -24], z: 13, pivote: [0, 0], ...(clavesPatasA ? {claves: clavesPatasA} : {}),
                partes: [{nombre: `${nombre}_pa2_b`, en: [0, 24], solido: {tipo: "caja", ancho: 15, alto: 24, fondo: 15}, color: PAL.creeperOsc}]},
            {nombre: `${nombre}_pb1`, en: [9, -24], z: -13, pivote: [0, 0], ...(clavesPatasB ? {claves: clavesPatasB} : {}),
                partes: [{nombre: `${nombre}_pb1_b`, en: [0, 24], solido: {tipo: "caja", ancho: 15, alto: 24, fondo: 15}, color: PAL.creeper}]},
            {nombre: `${nombre}_pb2`, en: [-9, -24], z: 13, pivote: [0, 0], ...(clavesPatasB ? {claves: clavesPatasB} : {}),
                partes: [{nombre: `${nombre}_pb2_b`, en: [0, 24], solido: {tipo: "caja", ancho: 15, alto: 24, fondo: 15}, color: PAL.creeper}]},
            // Cuerpo
            {nombre: `${nombre}_cuerpo`, en: [0, -24],
                solido: {tipo: "caja", ancho: 34, alto: 54, fondo: 20, caras: {frente: PAL.creeperClaro, izquierda: PAL.creeperOsc, derecha: PAL.creeperOsc}},
                color: PAL.creeper},
            // Cabeza + cara iconica del Creeper (-z)
            {nombre: `${nombre}_cab`, en: [0, -78],
                partes: [
                    {nombre: `${nombre}_cab_b`, solido: {tipo: "caja", ancho: 38, alto: 38, fondo: 38, caras: {arriba: "#68c75c", frente: PAL.creeperClaro}}, color: PAL.creeper},
                    {nombre: `${nombre}_ojo_i`, en: [-9, -20], z: -19.6, solido: {tipo: "caja", ancho: 9, alto: 9, fondo: 2}, color: "#121512"},
                    {nombre: `${nombre}_ojo_d`, en: [9, -20], z: -19.6, solido: {tipo: "caja", ancho: 9, alto: 9, fondo: 2}, color: "#121512"},
                    {nombre: `${nombre}_nariz`, en: [0, -13], z: -19.6, solido: {tipo: "caja", ancho: 8, alto: 7, fondo: 2}, color: "#121512"},
                    {nombre: `${nombre}_boca_m`, en: [0, -8], z: -19.6, solido: {tipo: "caja", ancho: 18, alto: 6, fondo: 2}, color: "#121512"},
                    {nombre: `${nombre}_boca_i`, en: [-7, -2], z: -19.6, solido: {tipo: "caja", ancho: 5, alto: 8, fondo: 2}, color: "#121512"},
                    {nombre: `${nombre}_boca_d`, en: [7, -2], z: -19.6, solido: {tipo: "caja", ancho: 5, alto: 8, fondo: 2}, color: "#121512"},
                ]},
        ],
    };
}

// Boca de cueva hecha de bloques de piedra (arco + fondo oscuro + 2 antorchas)
export function bocaCueva(prefijo, x, y, z, conMena = false) {
    const res = [
        // Colina rocosa trasera y muros laterales de la cueva
        bloque(`${prefijo}_fondo`, x, y, z + 210, B * 4.5, B * 4.2, B * 1.2, "#24272c"),
        bloque(`${prefijo}_lado_i`, x - B * 1.9, y, z + 70, B * 1.6, B * 3.6, B * 3.2, PAL.piedra, {arriba: PAL.pastoArriba}, {sombra3d: {opacidad: 0.32, desenfoque: 2}}),
        bloque(`${prefijo}_lado_d`, x + B * 1.9, y, z + 70, B * 1.6, B * 3.6, B * 3.2, PAL.piedra, {arriba: PAL.pastoArriba}, {sombra3d: {opacidad: 0.32, desenfoque: 2}}),
        bloque(`${prefijo}_dintel`, x, y - B * 2.5, z + 70, B * 5.4, B * 1.6, B * 3.2, PAL.piedraOsc, {arriba: PAL.pastoArriba}),
        bloque(`${prefijo}_cima`, x - 20, y - B * 4.1, z + 115, B * 3.4, B * 1.1, B * 2.4, PAL.tierra, {arriba: PAL.pastoArriba}),
        // Antorchas en las columnas de entrada
        antorcha(`${prefijo}_ant_i`, x - B * 1.05, y - B * 1.35, z - 28, 16),
        antorcha(`${prefijo}_ant_d`, x + B * 1.05, y - B * 1.35, z - 28, -16),
    ];
    if (conMena) {
        res.push(menaDiamante(`${prefijo}_mena`, x, y, z + 125));
    }
    return res;
}
