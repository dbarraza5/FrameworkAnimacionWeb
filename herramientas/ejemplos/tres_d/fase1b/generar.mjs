// Fase 1B (documento/planeacion_mejoras_motor.md): escena demostrativa "Velero en la niebla".
// Combina todas las mejoras de Fase 1B (+ Z-buffer de Fase 1A):
//   1. Primitiva `solido: {tipo: "malla"}`: casco low-poly del velero, vela con `doble_cara: true`,
//      techo piramidal del faro y cristal octaedrico giratorio.
//   2. `tres_d.niebla` por profundidad (con `claves.densidad` animada) + sol con `sin_niebla: true`.
//   3. Luz hemisferica (`luz.cielo` + `luz.suelo`) para reflejos frios arriba y calidos abajo.
//   4. Contorno cel-shading (`tres_d.contorno`, desactivado en el agua con `contorno: false`).
//   5. `Mat4` unificada (molino con eje 2D `rotacion` + aspas 3D `rot_y`) y `claves.escala_z`
//      en el cristal pulsante sobre el faro.
//   node herramientas/ejemplos/tres_d/fase1b/generar.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 8000, MAR = 580, CX = 640;

// Helper para crear una malla de piramide/techo con normales hacia afuera (y hacia abajo, z hacia adentro)
function mallaTecho(r, h, color) {
    const v = [[-r, 0, -r], [r, 0, -r], [r, 0, r], [-r, 0, r], [0, -h, 0]];
    return {
        tipo: "malla",
        vertices: v,
        caras: [
            {p: [0, 1, 4], color},
            {p: [1, 2, 4], color},
            {p: [2, 3, 4], color},
            {p: [3, 0, 4], color},
            [0, 3, 2, 1],
        ],
    };
}

// Octaedro (cristal flotante) centrado en y = -h/2
function mallaCristal(r, h) {
    const m = -h / 2;
    const v = [
        [0, -h, 0],       // 0: cima
        [-r, m, -r],      // 1: frente-izq
        [r, m, -r],       // 2: frente-der
        [r, m, r],        // 3: atras-der
        [-r, m, r],       // 4: atras-izq
        [0, 0, 0],        // 5: base
    ];
    return {
        tipo: "malla",
        vertices: v,
        caras: [
            {p: [1, 2, 0], color: "#5ce1e6"},
            {p: [2, 3, 0], color: "#38b6ff"},
            {p: [3, 4, 0], color: "#5ce1e6"},
            {p: [4, 1, 0], color: "#7be8f0"},
            {p: [2, 1, 5], color: "#2b90d9"},
            {p: [3, 2, 5], color: "#1d6fa5"},
            {p: [4, 3, 5], color: "#2b90d9"},
            {p: [1, 4, 5], color: "#38b6ff"},
        ],
    };
}

// Casco low-poly de velero orientado a lo largo de +x (proa a la derecha, popa a la izquierda)
function mallaCasco() {
    // Arriba (cubierta en y = -42), abajo (quilla en y = 0)
    const v = [
        [155, -52, 0],     // 0: punta proa arriba
        [75, -42, -52],    // 1: babor-proa arriba
        [75, -42, 52],     // 2: estribor-proa arriba
        [-110, -44, -46],  // 3: babor-popa arriba
        [-110, -44, 46],   // 4: estribor-popa arriba
        [90, 0, 0],        // 5: proa quilla
        [-90, 0, -28],     // 6: babor-popa abajo
        [-90, 0, 28],      // 7: estribor-popa abajo
    ];
    const madera = "#9c5a32", cubierta = "#d4a373", franja = "#c83e37";
    return {
        tipo: "malla",
        vertices: v,
        caras: [
            // Cubierta (mira hacia arriba -y)
            {p: [0, 2, 1], color: cubierta},
            {p: [1, 2, 4, 3], color: cubierta},
            // Costado cercano (-z, babor)
            {p: [0, 1, 5], color: franja},
            {p: [1, 3, 6, 5], color: madera},
            // Costado lejano (+z, estribor)
            {p: [2, 0, 5], color: franja},
            {p: [4, 2, 5, 7], color: madera},
            // Espejo de popa (-x)
            {p: [3, 4, 7, 6], color: "#7d4524"},
            // Fondo (+y)
            [5, 6, 7],
        ],
    };
}

// Vela triangular abierta (usa doble_cara: true para verse desde ambos lados)
function mallaVela() {
    return {
        tipo: "malla",
        vertices: [
            [8, -265, 0],     // 0: tope mastil
            [115, -52, 16],   // 1: puño proa (curvado por el viento)
            [-85, -54, -22],  // 2: puño popa
        ],
        caras: [
            {p: [0, 1, 2], color: "#fff8e8"},
        ],
        doble_cara: true,
    };
}

function crearEscena(conEstilo = true) {
    const islaCercana = {
        tipo: "terreno", ancho: 1300, fondo: 900, cuadros: 12,
        picos: [
            {x: -180, z: 360, alto: 210, radio: 380, forma: "suave"},
            {x: 160, z: 540, alto: 290, radio: 360, forma: "cono"},
        ],
        bandas: [[0, "#4f7c58"], [110, "#6d665d"], [220, "#d8e0e8"]],
        roca: {color: "#5c5752", pendiente: 42},
    };
    const cordilleraLejana = {
        tipo: "terreno", ancho: 4200, fondo: 1600, cuadros: 16,
        picos: [
            {x: -1100, z: 820, alto: 520, radio: 900, forma: "cono"},
            {x: 150, z: 980, alto: 620, radio: 1050, forma: "suave"},
            {x: 1250, z: 760, alto: 460, radio: 820, forma: "cono"},
        ],
        bandas: [[0, "#3f6356"], [240, "#5c6573"], [430, "#e2ebf4"]],
        roca: {color: "#4d5663", pendiente: 44},
    };

    const objetos = [
        // Cielo + sol exento de niebla (sin_niebla: true)
        {nombre: "cielo", en: [CX, MAR], z: 12000, sin_niebla: true,
            rect: [-34000, -22000, 34000, 14000],
            degradado: {tipo: "lineal", de: [0, -10000], a: [0, 1400], colores: [[0, "#3d7ab5"], [0.6, "#9cc3e4"], [1, "#cde0f0"]]}},
        {nombre: "sol", en: [CX + 1600, MAR - 1350], z: 6800, sin_niebla: true,
            circulo: {r: 340, lados: 28}, color: "#fff3c4", borde: "#fff3c4"},

        // Mar (sin contorno cel para no dibujar cuadricula)
        {nombre: "mar", en: [CX, MAR], z: -2000, contorno: false,
            solido: {tipo: "suelo", ancho: 9000, fondo: 7600, cuadros: 16, colores: ["#2b6a94", "#266087"]},
            color: "#2b6a94"},

        // Islas / montañas a distintas distancias para evidenciar la niebla progresiva
        {nombre: "isla_cerca", en: [CX + 560, MAR + 4], z: 520, contorno: false, solido: islaCercana, color: "#4f7c58"},
        {nombre: "cordillera", en: [CX - 100, MAR + 4], z: 1750, contorno: false, solido: cordilleraLejana, color: "#3f6356"},

        // Faro a la izquierda con techo de malla + cristal pulsante con claves.escala_z
        {nombre: "faro", en: [CX - 330, MAR], z: 260, sombra3d: {opacidad: 0.32, desenfoque: 3}, partes: [
            {nombre: "roca_base", solido: {tipo: "cilindro", radio: 120, alto: 40, lados: 10, caras: {arriba: "#718096"}}, color: "#4a5568"},
            {nombre: "torre", en: [0, -40], solido: {tipo: "cilindro", radio: 54, alto: 195, lados: 14, caras: {arriba: "#2d3748"}}, color: "#edf2f7"},
            {nombre: "franja_roja", en: [0, -110], solido: {tipo: "cilindro", radio: 57, alto: 48, lados: 14}, color: "#d64545"},
            {nombre: "techo_faro", en: [0, -235], solido: mallaTecho(68, 56, "#b83232"), color: "#b83232"},
        ]},
        // Cristal octaedrico de malla que flota sobre el faro, gira en Y y pulsa en escala_z (Mat4 + escala_z)
        {nombre: "cristal", en: [CX - 330, MAR - 306], z: 260, sin_niebla: true,
            solido: mallaCristal(32, 78), color: "#5ce1e6",
            claves: {
                rot_y: [[0, 0, "lineal"], [DUR, 360]],
                escala_z: [[0, 0.65, "suave"], [2000, 2.0, "suave"], [4000, 0.65, "suave"], [6000, 2.0, "suave"], [DUR, 0.65]],
                y: [[0, MAR - 306, "suave"], [2000, MAR - 324, "suave"], [4000, MAR - 306, "suave"], [6000, MAR - 324, "suave"], [DUR, MAR - 306]],
            }},

        // Molino junto al faro: demuestra Mat4 unificada (padre gira 360 en 2D `rotacion`, aspas hijas inclinadas 32° en 3D `rot_y`)
        {nombre: "molino_poste", en: [CX - 150, MAR], z: 320,
            solido: {tipo: "caja", ancho: 26, alto: 180, fondo: 26}, color: "#8c6239", sombra3d: {opacidad: 0.3, desenfoque: 2}},
        {nombre: "molino_rotor", en: [CX - 150, MAR - 165], z: 300,
            claves: {rotacion: [[0, 0, "lineal"], [DUR, 360]]},
            partes: [
                {nombre: "eje", solido: {tipo: "caja", ancho: 22, alto: 22, fondo: 28}, color: "#4a5568"},
                {nombre: "aspa_1", en: [0, -8], pivote: [0, 8], rot_y: 32,
                    solido: {tipo: "caja", ancho: 26, alto: 95, fondo: 8}, color: "#f6e05e"},
                {nombre: "aspa_2", en: [0, -8], pivote: [0, 8], rotacion: 120, rot_y: 32,
                    solido: {tipo: "caja", ancho: 26, alto: 95, fondo: 8}, color: "#f6ad55"},
                {nombre: "aspa_3", en: [0, -8], pivote: [0, 8], rotacion: 240, rot_y: 32,
                    solido: {tipo: "caja", ancho: 26, alto: 95, fondo: 8}, color: "#fc8181"},
            ]},

        // Velero low-poly (malla + vela doble_cara) que navega hacia la niebla
        {nombre: "velero", en: [CX - 40, MAR + 4], z: 80, rot_y: -18,
            claves: {
                x: [[0, CX - 60, "suave"], [4500, CX + 220, "suave"], [DUR, CX + 420]],
                z: [[0, 60, "suave"], [4500, 920, "suave"], [DUR, 1650]],
                rotacion: [[0, -3, "suave"], [2000, 3, "suave"], [4000, -3, "suave"], [6000, 3, "suave"], [DUR, -2]],
                rot_y: [[0, -14, "suave"], [4500, -32, "suave"], [DUR, -45]],
            },
            partes: [
                {nombre: "casco", solido: mallaCasco(), color: "#9c5a32"},
                {nombre: "mastil", en: [6, -42], solido: {tipo: "cilindro", radio: 5, alto: 235, lados: 8}, color: "#6b4226"},
                {nombre: "vela", solido: mallaVela(), color: "#fff8e8"},
            ]},

        // Boyas en hilera hacia el fondo para marcar visualmente la profundidad y la niebla
        ...[180, 620, 1180, 1820].map((z, i) => ({
            nombre: `boya_${i + 1}`, en: [CX + 180 + i * 75, MAR + 2], z,
            solido: {tipo: "esfera", radio: 22, divisiones: 10}, color: i % 2 === 0 ? "#e53e3e" : "#ecc94b",
        })),
    ];

    // Estela de espuma detras del velero
    const efectos = [{
        tipo: "particulas", nombre: "espuma", en: [CX - 135, MAR - 4], z: 60,
        claves: {
            x: [[0, CX - 145, "suave"], [4500, CX + 135, "suave"], [DUR, CX + 340]],
            z: [[0, 60, "suave"], [4500, 920, "suave"], [DUR, 1650]],
        },
        inicio: 0, fin: DUR, tasa: 28, vida: 1400, velocidad: 22, angulo: 180, dispersion: 45,
        gravedad: 5, tam_ini: 14, tam_fin: 26, color_ini: "#ffffff", color_fin: "#c4e2f7",
        suave: "si", opacidad: 0.72,
    }];

    return {
        tipo: "escena",
        nombre: conEstilo ? "Fase 1B — Velero en la niebla (Mat4 + malla + cel)" : "Fase 1B — Referencia (sin niebla ni contorno)",
        duracion: DUR,
        sonido: "no_lleva",
        tres_d: {
            zbuffer: true,
            cerca: 60,
            piso: MAR,
            luz: conEstilo
                ? {direccion: [-0.6, 0.9, 0.45], color: "#fff2d6", intensidad: 0.62, ambiente: 0.55, cielo: "#7eb8f0", suelo: "#6b4c35"}
                : {direccion: [-0.6, 0.9, 0.45], color: "#fff2d6", intensidad: 0.62, ambiente: 0.55},
            ...(conEstilo ? {
                niebla: {
                    color: "#c8dced", desde: 1950, hasta: 4400, densidad: 0.9,
                    claves: {densidad: [[0, 0.65, "suave"], [4200, 0.95, "suave"], [DUR, 0.75]]},
                },
                contorno: {color: "#1b2432", grosor: 1.8, umbral: 35},
            } : {}),
        },
        camara: {
            centro: [CX, 325],
            z: -240,
            giro_x: -5,
            claves: {
                x: [[0, CX - 90, "suave"], [4000, CX + 90, "suave"], [DUR, CX - 40]],
                giro_y: [[0, 6, "suave"], [4000, -5, "suave"], [DUR, 4]],
            },
        },
        objetos,
        efectos,
        dialogos: [{
            estilo: "texto",
            texto: conEstilo ? "FASE 1B — MALLA + MAT4 + NIEBLA + HEMISFERICA + CEL" : "FASE 1B — SIN NIEBLA / SIN HEMISFERICA / SIN CEL",
            en: {cuadro: "arriba-izquierda", desplazar: [28, 24]},
            tamano: 22, color: "#1a202c", fuente: "sans", velocidad: 0, entrada: 0, salida: 0, desde: 0, hasta: DUR,
        }],
    };
}

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(crearEscena(true), null, 1));
fs.writeFileSync(path.join(DIR, "referencia.json"), JSON.stringify(crearEscena(false), null, 1));
console.log("Generados escena.json y referencia.json");
