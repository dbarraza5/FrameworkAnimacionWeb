// Mundo 3D propio para "¿Cómo llegué aquí?" (estilo Diorama 3D con sólidos reales)
// Escala: 140 u = 1 m (PISO = 820, CX = 360, CZ = 900).
// Todas las piezas usan primitivas 3D del motor (caja, cilindro, esfera, suelo) + sombra3d.

export const PISO = 820;
export const CX = 360;
export const CZ = 900;
export const D0 = 360 / Math.tan(22.5 * Math.PI / 180); // para ancho 720, fov 45
export const T0 = "rgba(0,0,0,0)";

export const lineal = (de, a, colores) => ({tipo: "lineal", de, a, colores});

export const caja = (nombre, x, y, z, w, h, d, color, caras, extra = {}) => ({
    nombre,
    en: [x, y],
    z,
    solido: {tipo: "caja", ancho: w, alto: h, fondo: d, ...(caras ? {caras} : {})},
    color,
    ...extra,
});

export const cil = (nombre, x, y, z, r, h, color, lados = 14, caras, extra = {}) => ({
    nombre,
    en: [x, y],
    z,
    solido: {tipo: "cilindro", radio: r, alto: h, lados, ...(caras ? {caras} : {})},
    color,
    ...extra,
});

export const esf = (nombre, x, y, z, r, color, div = 12, extra = {}) => ({
    nombre,
    en: [x, y],
    z,
    solido: {tipo: "esfera", radio: r, divisiones: div},
    color,
    ...extra,
});

// Fondo del parque en 3D: cielo, pasto, vereda, arboles y banca
export function parqueBase(dur) {
    const arbol = (n, x, z, esc = 1) => {
        const s = (v) => Math.round(v * esc);
        return {
            nombre: n,
            en: [x, PISO],
            z,
            sombra3d: {opacidad: 0.28, desenfoque: 2},
            partes: [
                cil(`${n}_tr`, 0, 0, 0, s(18), s(190), "#6e4a2e", 10),
                esf(`${n}_c1`, 0, -s(175), 0, s(76), "#448a3e", 10),
                esf(`${n}_c2`, s(36), -s(195), -s(10), s(54), "#529e4b", 10),
                esf(`${n}_c3`, -s(34), -s(190), s(12), s(52), "#3a7834", 10),
            ],
        };
    };

    const banca = (n, x, z) => ({
        nombre: n,
        en: [x, PISO],
        z,
        rot_y: -12,
        sombra3d: {opacidad: 0.28, desenfoque: 2},
        partes: [
            caja(`${n}_p1`, -55, 0, 0, 10, 42, 42, "#3c4047"),
            caja(`${n}_p2`, 55, 0, 0, 10, 42, 42, "#3c4047"),
            caja(`${n}_as`, 0, -42, 0, 136, 10, 44, "#9c6b3e", {arriba: "#b57f4c"}),
            caja(`${n}_res`, 0, -52, 18, 136, 44, 8, "#8c5f35"),
        ],
    });

    return [
        // Cielo lejano (detras de todo)
        {
            nombre: "cielo_parque",
            en: [CX, PISO],
            z: 22000,
            rect: [-35000, -38000, 35000, 4000],
            degradado: lineal([0, -24000], [0, 0], [[0, "#3b82d6"], [0.55, "#87c2f5"], [1, "#dceefa"]]),
            borde: T0,
        },
        // Pasto del parque (todo el fondo y detras de la reja)
        {
            nombre: "pasto_parque",
            en: [CX, PISO + 1],
            z: -1200,
            solido: {tipo: "suelo", ancho: 4600, fondo: 5200, cuadros: 12, colores: ["#5b9e47", "#508f3e"]},
            color: "#5b9e47",
        },
        // Vereda de cemento delante de la reja (z < CZ)
        {
            nombre: "vereda_parque",
            en: [CX, PISO],
            z: -400,
            solido: {tipo: "suelo", ancho: 2600, fondo: 1290, cuadros: 8, colores: ["#c2c0b8", "#b3b1a8"]},
            color: "#c2c0b8",
        },
        // Arboles y banca detras de la reja (dan profundidad al parque)
        arbol("arbol_p1", CX - 260, CZ + 480, 1.1),
        arbol("arbol_p2", CX + 280, CZ + 540, 1.15),
        arbol("arbol_p3", CX + 20, CZ + 880, 1.25),
        banca("banca_parque", CX - 180, CZ + 280),
    ];
}

// Reja metalica de barrotes verticales en z = CZ.
// Separacion entre barrotes centrales: x = -19 y x = +19 (hueco libre = 30 u, mientras la cabeza mide 46 u).
export function rejaParque() {
    const paso = 38;
    const alto = 215;
    const izq = [];
    const der = [];
    for (let k = 0; k < 10; k++) {
        const dx = 19 + k * paso;
        izq.push(cil(`bar_i_${k}`, -dx, 0, 0, 4, alto, "#2f353d", 8));
        der.push(cil(`bar_d_${k}`, dx, 0, 0, 4, alto, "#2f353d", 8));
    }
    // Postes gruesos en los extremos
    izq.push(caja("poste_izq", -385, 0, 0, 18, alto + 10, 18, "#262b33"));
    der.push(caja("poste_der", 385, 0, 0, 18, alto + 10, 18, "#262b33"));

    return [
        {
            nombre: "reja_izq",
            en: [CX, PISO],
            z: CZ,
            sombra3d: {opacidad: 0.22, desenfoque: 1},
            partes: izq,
        },
        {
            nombre: "reja_der",
            en: [CX, PISO],
            z: CZ,
            sombra3d: {opacidad: 0.22, desenfoque: 1},
            partes: der,
        },
        {
            nombre: "reja_rieles",
            en: [CX, PISO],
            z: CZ + 1,
            partes: [
                caja("riel_abajo", 0, -14, 0, 780, 10, 10, "#262b33"),
                caja("riel_arriba", 0, -alto, 0, 780, 12, 12, "#262b33"),
            ],
        },
    ];
}

// Cuerpo del niño PARADO en el pasto DETRAS de la reja (z = CZ + 44)
// Pies firmemente apoyados en PISO (nunca colgado del cuello).
export function ninoCuerpo(clavesExtra = {}) {
    return {
        nombre: "nino_cuerpo",
        en: [CX, PISO],
        z: CZ + 44,
        sombra3d: {opacidad: 0.34, desenfoque: 2},
        ...clavesExtra,
        partes: [
            // Zapatillas apoyadas en y = 0
            caja("nino_zap_i", -12, 0, -4, 14, 10, 22, "#2e3645", {arriba: "#ffffff"}),
            caja("nino_zap_d", 12, 0, -4, 14, 10, 22, "#2e3645", {arriba: "#ffffff"}),
            // Piernas (pantalon azul)
            cil("nino_pie_i", -12, -10, 0, 7, 54, "#325288", 10),
            cil("nino_pie_d", 12, -10, 0, 7, 54, "#325288", 10),
            // Torso inclinado ligeramente hacia la reja (camiseta naranja brillante)
            caja("nino_torso", 0, -64, -8, 36, 58, 22, "#e86f2c", {arriba: "#f58545"}, {rot_x: 12}),
            // Brazos agarrando los barrotes hacia adelante (-z)
            caja("nino_bra_i", -21, -112, -18, 10, 10, 34, "#e86f2c"),
            esf("nino_man_i", -21, -107, -36, 7, "#f0b88e", 8),
            caja("nino_bra_d", 21, -112, -18, 10, 10, 34, "#e86f2c"),
            esf("nino_man_d", 21, -107, -36, 7, "#f0b88e", 8),
            // Cuello extendiendose hacia adelante entre los barrotes
            cil("nino_cuello", 0, -122, -26, 8, 16, "#e3a67b", 10),
        ],
    };
}

// Cabeza del niño DELANTE de la reja (z = CZ - 26), ancho 46 u (> 30 u del hueco)
// expresion: "panico" | "mira"
export function ninoCabeza(expresion = "panico", clavesExtra = {}) {
    const boca = expresion === "panico"
        ? caja("nino_boca", 0, -130, -22, 11, 8, 3, "#3b1414")
        : caja("nino_boca", 0, -131, -22, 12, 3, 3, "#6b3828");

    const cejaI = expresion === "panico" ? 18 : -8;
    const cejaD = expresion === "panico" ? -18 : 8;

    return {
        nombre: "nino_cabeza",
        en: [CX, PISO],
        z: CZ - 26,
        ...clavesExtra,
        partes: [
            // Cabeza (radio 23 -> diametro 46 u, claramente mas ancha que el hueco de 30 u)
            esf("nino_craneo", 0, -122, 0, 23, "#f0b88e", 14),
            // Orejas
            esf("nino_oreja_i", -22, -144, 0, 5, "#e6a97c", 8),
            esf("nino_oreja_d", 22, -144, 0, 5, "#e6a97c", 8),
            // Pelo castaño oscuro arriba y atras
            esf("nino_pelo", 0, -132, 3, 24, "#472c1b", 12),
            caja("nino_fleco", 0, -162, -14, 34, 8, 12, "#472c1b"),
            // Ojos blancos grandes + pupilas oscuras mirando al frente
            esf("nino_ojo_bi", -8, -147, -21, 5, "#ffffff", 8),
            esf("nino_ojo_bd", 8, -147, -21, 5, "#ffffff", 8),
            esf("nino_pup_i", -8, -147, -25, 2.6, "#1a1e26", 8),
            esf("nino_pup_d", 8, -147, -25, 2.6, "#1a1e26", 8),
            // Naricita del mismo tono de piel
            esf("nino_nariz", 0, -139, -23, 2.5, "#e3a67b", 8),
            // Cejas expresivas
            caja("nino_ceja_i", -9, -157, -22, 10, 3, 4, "#3b2314", null, {rotacion: cejaI}),
            caja("nino_ceja_d", 9, -157, -22, 10, 3, 4, "#3b2314", null, {rotacion: cejaD}),
            boca,
        ],
    };
}

// Mujer con botella de aceite (en el lado delantero de la reja, a la izquierda mirando hacia el niño)
export function mujerAceite(x, z, extra = {}) {
    return {
        nombre: "mujer_aceite",
        en: [x, PISO],
        z,
        rot_y: 72,
        sombra3d: {opacidad: 0.32, desenfoque: 2},
        ...extra,
        partes: [
            cil("muj_pi", -10, 0, 0, 8, 86, "#2c384a", 10),
            cil("muj_pd", 10, 0, 0, 8, 86, "#2c384a", 10),
            caja("muj_abrigo", 0, -86, 0, 44, 84, 28, "#2a8a84", {arriba: "#35a39c"}),
            esf("muj_cab", 0, -172, 0, 21, "#ebb086", 12),
            esf("muj_pelo", 0, -178, 5, 22, "#382214", 10),
            esf("muj_rodete", 0, -196, 18, 11, "#382214", 8),
            // Brazo extendido hacia adelante (-z -> gira hacia el niño con rot_y: +72) con mano agarrando la botella
            caja("muj_brazo", 14, -152, -22, 12, 12, 42, "#2a8a84"),
            esf("muj_mano", 15, -158, -44, 7, "#ebb086", 8),
            cil("muj_botella", 16, -172, -52, 9, 32, "#f2c12e", 10, {arriba: "#d99b00"}, {rot_x: 125}),
        ],
    };
}

// Hombre AGACHADO jalando de los pies del niño (detras de la reja, cabeza baja lejos de la del niño)
export function hombreJala(x, z, extra = {}) {
    return {
        nombre: "hombre_jala",
        en: [x, PISO],
        z,
        rot_y: -25,
        sombra3d: {opacidad: 0.32, desenfoque: 2},
        ...extra,
        partes: [
            // Piernas flexionadas / en cuclillas (bajas)
            caja("hom_pi", -14, 0, 8, 16, 26, 34, "#3a4559"),
            caja("hom_pd", 14, 0, 8, 16, 26, 34, "#3a4559"),
            // Torso agachado e inclinado hacia atras haciendo fuerza
            caja("hom_torso", 0, -24, 16, 46, 56, 28, "#8f4e32", {arriba: "#a65d3d"}, {rot_x: -18}),
            esf("hom_cab", 0, -82, 22, 19, "#e6a97c", 12),
            esf("hom_pelo", 0, -90, 26, 19, "#2b211b", 10),
            // Brazos bajos estirados hacia los tobillos del niño
            caja("hom_bi", -18, -32, -16, 11, 11, 56, "#8f4e32"),
            esf("hom_mi", -18, -30, -44, 6, "#e6a97c", 8),
            caja("hom_bd", 18, -32, -16, 11, 11, 56, "#8f4e32"),
            esf("hom_md", 18, -30, -44, 6, "#e6a97c", 8),
        ],
    };
}

// Bombero de perfil (rot_y: -58) con sierra circular bien visible cortando un barrote LEJOS del niño
export function bomberoSierra(x, z, extra = {}) {
    return {
        nombre: "bombero",
        en: [x, PISO],
        z,
        rot_y: -58,
        sombra3d: {opacidad: 0.34, desenfoque: 2},
        ...extra,
        partes: [
            cil("bom_pi", -12, 0, 0, 10, 88, "#1f2733", 10),
            cil("bom_pd", 12, 0, 0, 10, 88, "#1f2733", 10),
            caja("bom_chaqueta", 0, -88, 0, 52, 86, 32, "#242c38"),
            caja("bom_franja", 0, -110, 0, 54, 12, 34, "#f5d033"),
            esf("bom_cab", 0, -176, 0, 21, "#e8ad82", 12),
            // Casco rojo de bombero
            esf("bom_casco", 0, -184, 0, 24, "#cc2929", 12),
            caja("bom_visera", 0, -192, -16, 36, 7, 16, "#cc2929"),
            // Brazos hacia adelante (-z -> apunta a la izquierda/reja con rot_y: -58) sosteniendo la sierra
            caja("bom_bi", -18, -144, -22, 12, 12, 42, "#242c38"),
            caja("bom_bd", 18, -144, -22, 12, 12, 42, "#242c38"),
            caja("bom_sierra_cuerpo", 0, -148, -48, 24, 24, 34, "#e03e24", {arriba: "#ff5c40"}),
            cil("bom_disco", 0, -142, -74, 24, 5, "#dce3eb", 16, null, {rotacion: 90}),
        ],
    };
}
