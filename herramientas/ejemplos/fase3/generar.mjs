// Fase 3 (documento/planeacion_mejoras_motor.md): escena demostrativa "El salto expresivo (2D)".
// Reune las 4 mejoras de expresividad 2D en una escena de 8 segundos sobre un mundo de 2600 px:
//   1. Camara 2D con seguimiento suave (`camara.sigue` con `suavizado`, `desplazar` y `limites`) + paralaje.
//   2. Mascaras de recorte (`recortar: true`): ojos del personaje con pupilas recortadas,
//      pecera/tanque de vidrio con olas y burbujas dentro, y ventana redonda con sombra interior.
//   3. Sesgo 2D (`sesgo_x`, `sesgo_y`): inclinacion del personaje al arrancar/frenar y arboles
//      meciendose con el viento desde las raices.
//   4. Interpolaciones nuevas: `rebote` (caida inicial), `elastico` (salto/bandera), `rebasar`
//      (frenada con inercia) y `{bezier: [0.22, 1, 0.36, 1]}` (carrera veloz).
//   node herramientas/ejemplos/fase3/generar.mjs
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const DUR = 8000, PISO = 590;
const lleno = (c) => ({color: c, borde: c});

const objetos = [];

// Cielo ancho (con paralaje suave)
objetos.push({
    nombre: "cielo", en: [0, 0], plano: -30, paralaje: {factor: 0.85, centro: [640, 360]},
    rect: [-400, -100, 3000, 740],
    degradado: {tipo: "lineal", de: [0, 0], a: [0, 620], colores: [[0, "#6ec6ff"], [0.65, "#cdeeff"], [1, "#fff6e5"]]},
});

// Montañas lejanas con paralaje (reaccionan automaticamente a camara.sigue!)
objetos.push({
    nombre: "montanas", en: [0, 560], plano: -20, paralaje: {factor: 0.5, centro: [640, 360]},
    poligono: [
        [-300, 120], [-300, -110], [180, -250], [540, -130], [920, -290], [1340, -140],
        [1760, -260], [2180, -120], [2600, -240], [3000, -110], [3000, 120],
    ],
    ...lleno("#8fb8d6"),
});

// Suelo ancho (0..2600) con marcas de distancia para que se aprecie el desplazamiento de la camara
const marcas = [];
for (let x = 200; x <= 2400; x += 220) {
    marcas.push({nombre: `baldosa_${x}`, en: [x, 12], rect: [-45, 0, 45, 16], ...lleno("#6ea854")});
}
objetos.push({
    nombre: "suelo", en: [0, PISO], plano: -10,
    rect: [-100, 0, 2700, 200], ...lleno("#7ec262"),
    partes: marcas,
});

// Arboles que se mecen con el viento usando claves.sesgo_x (anclados en las raices!)
const xsArboles = [240, 780, 1520, 2320];
xsArboles.forEach((ax, i) => {
    const f = i % 2 === 0 ? 1 : -1;
    objetos.push({
        nombre: `arbol_viento_${i + 1}`, en: [ax, PISO], plano: -5,
        claves: {
            sesgo_x: [
                [0, -9 * f, "suave"], [2000, 10 * f, "suave"], [4000, -9 * f, "suave"],
                [6000, 10 * f, "suave"], [DUR, -9 * f],
            ],
        },
        partes: [
            {nombre: `tronco_v_${i + 1}`, rect: [-14, -150, 14, 0], ...lleno("#7f5539")},
            {nombre: `copa_v_${i + 1}`, en: [0, -195], circulo: {r: 68, lados: 24}, ...lleno("#388659")},
            {nombre: `copa_luz_${i + 1}`, en: [-16, -212], circulo: {r: 40, lados: 20}, ...lleno("#52b788")},
        ],
    });
});

// Tanque de vidrio con mascara de recorte (`recortar: true`): olas y burbujas recortadas dentro del frasco!
objetos.push({
    nombre: "tanque_liquido", en: [1180, PISO], plano: -2,
    partes: [
        {nombre: "base_tanque", rect: [-86, -24, 86, 0], ...lleno("#4a5568")},
        {
            nombre: "vidrio_mascara", en: [0, -144],
            circulo: {r: 92, lados: 32}, color: "#e2f5ff", borde: "#2b6cb0",
            recortar: true,
            partes: [
                // Ola ancha (360 px) que oscila horizontalmente y se recorta limpiamente al circulo de radio 92!
                {
                    nombre: "agua_ola", en: [0, 28],
                    poligono: [[-180, 110], [-180, -10], [-110, -28], [-35, -6], [40, -30], [115, -8], [180, -24], [180, 110]],
                    ...lleno("#00b4d8"),
                    claves: {
                        x: [[0, -55, "suave"], [2000, 55, "suave"], [4000, -55, "suave"], [6000, 55, "suave"], [DUR, -55]],
                        y: [[0, 32, "suave"], [1500, 14, "suave"], [3000, 34, "suave"], [4500, 12, "suave"], [6000, 30, "suave"], [DUR, 24]],
                    },
                },
                // Burbuja que sube y desaparece al llegar al borde superior de la mascara
                {
                    nombre: "burbuja_1", en: [-26, 70], circulo: {r: 14, lados: 16}, ...lleno("#90e0ef"),
                    claves: {y: [[0, 75, "lineal"], [2500, -120, "mantener"], [2550, 75, "lineal"], [5200, -120, "mantener"], [5250, 75, "lineal"], [DUR, -120]]},
                },
                {
                    nombre: "burbuja_2", en: [30, 85], circulo: {r: 10, lados: 16}, ...lleno("#caf0f8"),
                    claves: {y: [[0, 95, "lineal"], [3400, -110, "mantener"], [3450, 95, "lineal"], [7000, -110]]},
                },
            ],
        },
        {nombre: "aro_vidrio", en: [0, -144], circulo: {r: 94, lados: 32}, color: "rgba(0,0,0,0)", borde: "#2b6cb0"},
    ],
});

// Casita a la derecha con ventana redonda recortada (`recortar: true`) y bandera con animacion `elastico`
objetos.push({
    nombre: "casita_meta", en: [2040, PISO], plano: -2,
    partes: [
        {nombre: "pared_casa", rect: [-120, -210, 120, 0], ...lleno("#f4a261")},
        {nombre: "techo_casa", poligono: [[-145, -205], [0, -310], [145, -205]], ...lleno("#e76f51")},
        {
            nombre: "ventana_circular", en: [0, -115],
            circulo: {r: 48, lados: 28}, color: "#fff3b0", borde: "#6b4226",
            recortar: true,
            partes: [
                // Sombra/cortina inclinada (sesgo_x) que se abre al llegar el personaje, recortada al circulo
                {
                    nombre: "cortina", en: [0, 0], rect: [-60, -60, 60, 60], ...lleno("#264653"), sesgo_x: -10,
                    claves: {x: [[0, 0, "mantener"], [4800, 0, "rebasar"], [6200, 78]]},
                },
            ],
        },
        // Bandera que salta con `elastico` al llegar el personaje (~t = 5200 ms)
        {
            nombre: "bandera_meta", en: [0, -310], pivote: [0, 0],
            escala: [1, 0.1], opacidad: 0,
            claves: {
                opacidad: [[0, 0, "mantener"], [5150, 0, "mantener"], [5200, 1]],
                escala_y: [[0, 0.1, "mantener"], [5200, 0.1, "elastico"], [6600, 1]],
            },
            partes: [
                {nombre: "asta", rect: [-3, -95, 3, 0], ...lleno("#2b2d42")},
                {nombre: "banderin", poligono: [[3, -95], [76, -75], [3, -55]], ...lleno("#ef233c")},
            ],
        },
    ],
});

// Personaje expresivo ("Gota saltarina"):
//   - t = 0..1600: cae desde arriba con `rebote`!
//   - t = 1800..3600: corre hacia el tanque usando `{bezier: [0.22, 1, 0.36, 1]}` inclinándose (`sesgo_x: -18`), frena con `rebasar`!
//   - t = 4000..5400: gran salto hacia la casita con `rebote` en Y + `sesgo_x` dinamico!
//   - t = 5400..7200: celebracion con `elastico` en escala_y!
//   - Sus dos ojos tienen `recortar: true` y las pupilas miran en la direccion del movimiento!
objetos.push({
    nombre: "personaje", en: [360, PISO], plano: 0,
    sombra: {angulo: 18, piso: PISO, aplastar: 0.25, opacidad: 0.32, desenfoque: 4, color: "#1d3557"},
    claves: {
        x: [
            [0, 360, "mantener"],
            [1700, 360, {bezier: [0.22, 1, 0.36, 1]}],
            [3500, 1020, "rebasar"],
            [4200, 1020, {bezier: [0.33, 0, 0.2, 1]}],
            [5600, 1860, "rebasar"],
            [DUR, 1860],
        ],
        y: [
            [0, 180, "rebote"],
            [1600, PISO, "mantener"],
            [4200, PISO, "salir"],
            [4750, PISO - 220, "rebote"],
            [5600, PISO, "mantener"],
            [DUR, PISO],
        ],
        sesgo_x: [
            [0, 0, "suave"],
            [1700, 0, "salir"],
            [2100, -18, "suave"],
            [3200, -16, "rebasar"],
            [3650, 14, "elastico"],
            [4150, 0, "salir"],
            [4500, -20, "suave"],
            [5450, 16, "elastico"],
            [6200, 0, "suave"],
            [DUR, 0],
        ],
        escala_y: [
            [0, 1, "mantener"],
            [5600, 1, "salir"],
            [5800, 0.72, "elastico"],
            [6800, 1.05, "suave"],
            [DUR, 1],
        ],
    },
    partes: [
        {nombre: "cuerpo_p", en: [0, -68], circulo: {r: 68, lados: 28}, ...lleno("#ff595e")},
        {nombre: "brillo_p", en: [-24, -104], circulo: {r: 14, lados: 16}, ...lleno("#ff9296")},
        {
            nombre: "ojo_izq", en: [-16, -78], circulo: {r: 18, lados: 20}, color: "#ffffff", borde: "#2b2d42",
            recortar: true,
            partes: [{
                nombre: "pupila_izq", en: [0, 0], circulo: {r: 9, lados: 16}, ...lleno("#1d1e2c"),
                claves: {
                    x: [[0, 0, "suave"], [1700, 12, "suave"], [3600, -10, "suave"], [4200, 13, "suave"], [5800, 0]],
                    y: [[0, 10, "suave"], [1500, 0, "suave"], [4500, -11, "suave"], [5600, 0]],
                },
            }],
        },
        {
            nombre: "ojo_der", en: [22, -78], circulo: {r: 18, lados: 20}, color: "#ffffff", borde: "#2b2d42",
            recortar: true,
            partes: [{
                nombre: "pupila_der", en: [0, 0], circulo: {r: 9, lados: 16}, ...lleno("#1d1e2c"),
                claves: {
                    x: [[0, 0, "suave"], [1700, 12, "suave"], [3600, -10, "suave"], [4200, 13, "suave"], [5800, 0]],
                    y: [[0, 10, "suave"], [1500, 0, "suave"], [4500, -11, "suave"], [5600, 0]],
                },
            }],
        },
        {nombre: "sonrisa", en: [4, -46], poligono: [[-18, -4], [18, -4], [12, 10], [-12, 10]], ...lleno("#2b2d42")},
    ],
});

const escena = {
    tipo: "escena",
    nombre: "Fase 3 — El salto expresivo (2D: máscaras, sesgo, curvas y cámara)",
    duracion: DUR,
    profundidad: true,
    sonido: "no_lleva",
    camara: {
        centro: [640, 360],
        sigue: {
            objeto: "personaje",
            suavizado: 280,
            desplazar: [110, -120],
            limites: [0, 0, 2560, 720],
        },
    },
    objetos,
    dialogos: [{
        estilo: "texto",
        texto: "FASE 3 — MASCARAS (recortar) + SESGO + REBOTE/ELASTICO/REBASAR/BEZIER + CAMARA.SIGUE",
        en: {cuadro: "arriba-izquierda", desplazar: [24, 22]},
        tamano: 18, color: "#1d3557", fuente: "sans", velocidad: 0, entrada: 0, salida: 0, desde: 0, hasta: DUR,
    }],
};

fs.writeFileSync(path.join(DIR, "escena.json"), JSON.stringify(escena, null, 1));
console.log(`escena.json: ${objetos.length} objetos`);
