// Enfield: arma una escena en primera persona a partir de funciones del tiempo (camara, linterna, mano).
import fs from "fs"; import path from "path"; import {fileURLToPath} from "url";
import {r2, pistaDe, camZ, OJO, FOV, texto, PELICULA, azar} from "./base.mjs";
import {linterna, manoLinterna} from "./pantalla.mjs";
const DIR = path.dirname(fileURLToPath(import.meta.url));

// subtitulo del narrador (abajo, sobre la mano)
export const sub = (t, a, b, fy = 0.71) => texto(t, a, b, fy, 32, {fuente: "sans", entrada: 160, resplandor: 8});
// temblor suave de la mano (ruido de -0.5 a 0.5 interpolado)
export function ruido(sem, dur) { const z = azar(sem), l = Array.from({length: Math.ceil(dur / 100) + 80}, () => z() - 0.5);
    return (t) => { const i = Math.max(0, Math.floor(t / 100)), f = (t % 100) / 100; return l[i] * (1 - f) + l[i + 1] * f; }; }
// pasos: balanceo de la cabeza al caminar entre a y b (fase 0..1 por paso de 600 ms)
export const paso = (t, a, b) => (t > a && t < b ? Math.sin((t - a) / 600 * Math.PI * 2) : 0);
// interpolacion por puntos [t, v...] con suavizado entre cada par
export function por(P) { return (t) => { let k = 0; while (k < P.length - 2 && t >= P[k + 1][0]) k++;
    const [t0, ...a] = P[k], [t1, ...b] = P[k + 1], u0 = Math.max(0, Math.min(1, (t - t0) / ((t1 - t0) || 1))), u = u0 * u0 * (3 - 2 * u0);
    const v = a.map((x, i) => x + (b[i] - x) * u); return v.length === 1 ? v[0] : v; }; }

// cam: {x, y, z, gy, gx, gz} funciones (z = donde esta el ojo en el mundo)
// luz: null o (t) -> {x, y, i} en la pantalla; quien: manga de la mano con linterna (null = sin mano)
// lugares: (h) -> objetos, con h = {niebla, cerca, pista}; pantalla: (h) -> objetos en pantalla (encima de la mano)
export function escenaPOV({n, nombre, dur, cam, luz = null, quien = "vecino", manoBob = () => 0, manoTiembla = () => 0, lugares, pantalla = () => [], dialogos = [],
    temblor = [], estatica = null, ojos = null, luzEscena = null, cerca = 20, oscuridad = {desde: 380, rango: 1300, max: 0.75}, dir = DIR, estilo = null, radioLuz = 290}) {
    const pista = pistaDe(dur);
    const niebla = luz ? (x, z) => pista((t) => { const d = Math.hypot(x - cam.x(t), z - cam.z(t)); return Math.min(oscuridad.max, Math.max(0, (d - oscuridad.desde) / oscuridad.rango)); }, 100, 200) : null;
    const cercaF = (x, z, t) => { const d = Math.hypot(x - cam.x(t), z - cam.z(t)); return d < 200 ? 0 : d < 340 ? (d - 200) / 140 : Math.max(0.35, 1 - (d - 340) / 900); };
    const h = {niebla, cerca: cercaF, pista};
    const camara = {centro: [0, OJO], fov: FOV, claves: {
        x: pista(cam.x, 10), y: pista(cam.y || (() => OJO), 10), z: pista((t) => camZ(cam.z(t)), 10),
        giro_y: pista(cam.gy || (() => 0), 10), giro_x: pista(cam.gx || (() => 0), 100), giro_z: pista(cam.gz || (() => 0), 100)}, ...(temblor.length ? {temblor} : {})};
    // la luz de la escena sale de la camara (linterna) o viene fija
    let tres = luzEscena;
    if (!tres && luz) {
        const DIRL = (t) => { const a = ((cam.gy ? cam.gy(t) : 0) - 4) * Math.PI / 180, b = ((cam.gx ? cam.gx(t) : 0) - 6) * Math.PI / 180; return [r2(Math.sin(a) * Math.cos(b)), r2(-Math.sin(b)), r2(Math.cos(a) * Math.cos(b))]; };
        tres = {direccion: DIRL(0), intensidad: 0.9, ambiente: 0.34, cartones: true, color: "#ffe2b8",
            claves: {direccion: Array.from({length: Math.floor(dur / 100) + 1}, (_, i) => [i * 100, DIRL(i * 100)]), intensidad: pista((t) => 0.9 * luz(t).i, 100, 100)}};
    }
    const objetos = [...lugares(h)];
    if (luz) {
        const L = linterna({luz, pista, ojos, R: radioLuz}), MX = 560, MY = 1190;
        const apunta = (t) => { const l = luz(t); return Math.max(-40, Math.min(10, Math.atan2(l.x - MX, -(l.y - MY)) * 180 / Math.PI)); };
        objetos.push(...L.debajo);
        if (quien) objetos.push(manoLinterna("mano", {quien, luzI: pista((t) => luz(t).i, 100), claves: {rotacion: pista(apunta, 10), x: pista((t) => MX + 8 * manoTiembla(t), 10), y: pista((t) => MY + manoBob(t), 10)}}));
        objetos.push(...pantalla(h), ...L.encima);
    } else objetos.push(...pantalla(h));
    const escena = {tipo: "escena", nombre, duracion: dur, precision: "decimal", profundidad: false, sonido: "no_lleva",
        estilo: estilo || {pantalla: PELICULA, ...(estatica ? {claves: {estatica}} : {})},
        tres_d: {cerca, luz: tres || {direccion: [0.25, 0.7, 1], intensidad: 0.6, ambiente: 0.45, cartones: true}},
        camara: {tamano: [720, 1280], ...camara}, objetos, efectos: [], dialogos};
    fs.writeFileSync(path.join(dir, `escena_${n}.json`), JSON.stringify(escena));
    console.log(`escena_${n}.json`, dur, "ms", Math.round(JSON.stringify(escena).length / 1024), "KB,", objetos.length, "objetos");
    return escena;
}
