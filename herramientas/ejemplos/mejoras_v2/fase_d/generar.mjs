// Fase D de planeacion_mejoras_animacion.md: escenas de prueba del editor (guias de encuadre y forma de onda).
// No se ven en el video: se revisan ABRIENDO la escena en el editor (boton del telefono y fila "♪ Audio").
//
//   1. "Fase D — Pip con sonido (vertical)": la escena de Pip de la fase E2 con sonidos sintetizados alineados a
//      sus saltos (tambor al caer sobre el tambor, silbido de la pelota, golpes al aterrizar), una voz simulada
//      y musica de fondo. En vertical las guias muestran la zona segura de las apps.
//   2. "Fase D — Tormenta en horizontal": la tormenta de la fase E1 con camara 16:9, lluvia y truenos en los
//      relampagos. En horizontal las guias muestran ademas el recorte 9:16 centrado.
//
// Los sonidos se sintetizan aca (sin servicios ni creditos) en sonidos/*.wav (fuera del repo: se regeneran).
//   node herramientas/ejemplos/mejoras_v2/fase_d/generar.mjs   -> sonidos/*.wav + pip.json + tormenta.json
import fs from "fs";
import path from "path";
import {fileURLToPath} from "url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const TASA = 22050;

// ------------------------------------------------------------------ sintesis (mono, 16 bits)
function wav(muestras) {
    const b = Buffer.alloc(44 + muestras.length * 2);
    b.write("RIFF", 0); b.writeUInt32LE(36 + muestras.length * 2, 4); b.write("WAVE", 8);
    b.write("fmt ", 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
    b.writeUInt32LE(TASA, 24); b.writeUInt32LE(TASA * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
    b.write("data", 36); b.writeUInt32LE(muestras.length * 2, 40);
    for (let i = 0; i < muestras.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, muestras[i])) * 32000), 44 + i * 2);
    return b;
}
// ruido con semilla (los archivos salen iguales cada vez)
function azar(semilla) { let s = semilla >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1; }
function sonido(seg, f) { const n = Math.round(seg * TASA), d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = f(i / TASA, i); return d; }

function tambor() {
    const r = azar(1); let fase = 0;
    return sonido(0.8, (t) => { fase += 2 * Math.PI * (55 + 110 * Math.exp(-t * 18)) / TASA; return 0.9 * Math.sin(fase) * Math.exp(-t * 6) + 0.35 * r() * Math.exp(-t * 45); });
}
function golpe() {
    const r = azar(2); let fase = 0, lp = 0;
    return sonido(0.4, (t) => { fase += 2 * Math.PI * (45 + 60 * Math.exp(-t * 25)) / TASA; lp += 0.2 * (r() - lp); return 0.75 * Math.sin(fase) * Math.exp(-t * 14) + 0.4 * lp * Math.exp(-t * 30); });
}
function silbido() {
    const r = azar(3); let lp = 0;
    return sonido(0.7, (t) => { const u = t / 0.7, a = 0.05 + 0.5 * Math.sin(Math.PI * u); lp += a * (r() - lp); return 0.7 * lp * Math.sin(Math.PI * u) ** 2; });
}
function musica() {   // 12 s: acordes suaves que cambian cada 3 s, con entrada y salida
    const acordes = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]];
    return sonido(12, (t) => {
        const k = Math.min(3, Math.floor(t / 3)), u = (t % 3) / 3, env = Math.min(1, t / 1.2, (12 - t) / 1.2);
        const latido = 0.75 + 0.25 * Math.sin(2 * Math.PI * u);
        let v = 0; for (const f of acordes[k]) v += Math.sin(2 * Math.PI * f * t + 0.3 * Math.sin(2 * Math.PI * 4 * t)) + 0.3 * Math.sin(4 * Math.PI * f * t);
        return 0.11 * v * env * latido;
    });
}
function vozSimulada() {   // silabas de una voz grave (no dice nada): para ver como se ve una voz en la onda
    const silabas = [];
    let t = 0.05; const r = azar(4);
    for (const palabra of [3, 2, 4, 2, 3]) { for (let s = 0; s < palabra; s++) { const d = 0.12 + 0.08 * (r() + 1) / 2; silabas.push([t, d, 120 + 40 * (r() + 1) / 2]); t += d + 0.05; } t += 0.25; }
    const dur = t + 0.1; let fase = 0, lp = 0;
    return sonido(dur, (x) => {
        const s = silabas.find(([a, d]) => x >= a && x < a + d);
        if (!s) { lp *= 0.98; return lp; }
        const u = (x - s[0]) / s[1];
        fase += s[2] * (1 + 0.1 * Math.sin(Math.PI * u)) / TASA;
        const diente = 2 * (fase % 1) - 1;
        lp += 0.25 * (diente - lp);
        return 0.8 * lp * Math.sin(Math.PI * u);
    });
}
function lluvia() {
    const r = azar(5); let lp = 0;
    return sonido(10, (t) => { lp += 0.5 * (r() - lp); const env = Math.min(1, t / 0.8, (10 - t) / 0.8); return 0.22 * lp * env * (0.85 + 0.15 * Math.sin(2 * Math.PI * 0.7 * t)); });
}
function trueno() {
    const r = azar(6); let marron = 0;
    return sonido(3.2, (t) => { marron = 0.995 * marron + 0.06 * r(); const env = Math.min(1, t / 0.04) * Math.exp(-t * 1.1) * (0.7 + 0.3 * Math.sin(2 * Math.PI * 2.3 * t) ** 2); return Math.max(-1, Math.min(1, 1.6 * marron * env)); });
}

const SONIDOS = {
    "Fase D: tambor": tambor, "Fase D: golpe": golpe, "Fase D: silbido": silbido, "Fase D: música": musica,
    "Fase D: voz simulada": vozSimulada, "Fase D: lluvia": lluvia, "Fase D: trueno": trueno,
};
const archivo = (nombre) => nombre.replace(/^Fase D: /, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_") + ".wav";
fs.mkdirSync(path.join(DIR, "sonidos"), {recursive: true});
for (const [nombre, f] of Object.entries(SONIDOS)) fs.writeFileSync(path.join(DIR, "sonidos", archivo(nombre)), wav(f()));

// ------------------------------------------------------------------ escenas (a partir de las de E2 y E1)
const leer = (f) => JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"));
const sinSonido = ({sonido, ...resto}) => resto;

// 1. Pip (tiempos de fase_e2/generar.mjs: cae en el tambor a 3000, pelota 3500-4100, baja a 7900, saltitos 9100 y 9600)
const pip = sinSonido(leer("../fase_e2/escena.json"));
pip.nombre = "Fase D — Pip con sonido (vertical)";
pip.sonidos = [
    {sonido: "Fase D: música", t: 0, volumen: 0.45, fundido: {entrada: 300, salida: 900}},
    {sonido: "Fase D: voz simulada", t: 1100, volumen: 0.9},
    {sonido: "Fase D: tambor", t: 3000, volumen: 1},
    {sonido: "Fase D: silbido", t: 3480, volumen: 0.8},
    {sonido: "Fase D: golpe", t: 7900, volumen: 1},
    {sonido: "Fase D: golpe", t: 9100, volumen: 0.6},
    {sonido: "Fase D: golpe", t: 9600, volumen: 0.6},
];
pip.dialogos = [
    {texto: "Abrir en el editor: botón del teléfono = guías (zona segura y tercios)", desde: 100, hasta: 2100, estilo: "narrador", posicion: "arriba", velocidad: 900},
    {texto: "Línea de tiempo: fila ♪ Audio — el tambor cae justo cuando Pip aterriza", desde: 2150, hasta: 4400, estilo: "narrador", posicion: "arriba", velocidad: 900},
    {texto: "Golpes al bajar y en los dos saltitos: se ven en la onda", desde: 7000, hasta: 10400, estilo: "narrador", posicion: "arriba", velocidad: 900},
];

// 2. Tormenta en horizontal (relampagos de fase_e/generar.mjs a 2500 y 8200)
const tormenta = sinSonido(leer("../fase_e/escena.json"));
tormenta.nombre = "Fase D — Tormenta en horizontal";
tormenta.camara = {...tormenta.camara, centro: [360, 830], tamano: [1280, 720], zoom: 1.15};
// el mundo de E1 mide 720 de ancho (era vertical): cielo, barro, cerca, lluvia y destello se extienden a los lados
const ancho = (r) => (Array.isArray(r) && r[0] === -60 && r[2] === 780 ? [-520, r[1], 1240, r[3]] : r);
for (const o of tormenta.objetos) {
    o.rect = ancho(o.rect);
    for (const pt of o.partes || []) pt.rect = ancho(pt.rect);
    if (o.clima) { o.clima.zona = ancho(o.clima.zona); o.clima.cantidad = Math.round(o.clima.cantidad * 1760 / 840); }
    if (o.nombre === "vineta") { o.rect = [-900, -400, 1620, 1700]; o.degradado = {...o.degradado, centro: [360, 830], radio: 1000}; }
}
tormenta.dialogos = [
    {texto: "Escena horizontal: el botón del teléfono muestra el recorte 9:16 (azul) y su zona segura", desde: 200, hasta: 4600, estilo: "narrador", posicion: "arriba", velocidad: 900},
    {texto: "Fila ♪ Audio: lluvia de fondo y un trueno en cada relámpago", desde: 4700, hasta: 9800, estilo: "narrador", posicion: "arriba", velocidad: 900},
];
tormenta.sonidos = [
    {sonido: "Fase D: lluvia", t: 0, volumen: 0.8},
    {sonido: "Fase D: trueno", t: 2550, volumen: 1},
    {sonido: "Fase D: trueno", t: 8250, volumen: 0.85},
];

fs.writeFileSync(path.join(DIR, "pip.json"), JSON.stringify(pip, null, 1));
fs.writeFileSync(path.join(DIR, "tormenta.json"), JSON.stringify(tormenta, null, 1));
console.log("sonidos:", Object.keys(SONIDOS).map(archivo).join(", "));
console.log("escenas: pip.json, tormenta.json");
