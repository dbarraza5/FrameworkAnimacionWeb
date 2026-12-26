#!/usr/bin/env node
// Exporta un capitulo entero a cuadros JPG + el plan del audio, SIN navegador, con el mismo motor y dibujo que
// "Ver y exportar" (src/Clases/Autoria/Capitulo.js): escenas en orden, fundido a negro entre escenas, y los clips
// de sonido de cada escena cortados en su final. El MP4 lo arma herramientas/exportar.sh (ffmpeg en chatterbox).
//
//   node herramientas/exportar.mjs --proyecto <id> --capitulo <nombre o id> [--ancho 1080] [--fps 30]
//        [--fundido 300] [--procesos 8] [--calidad 0.95] [--salida /tmp/exportar/<capitulo>] [--desde ms] [--hasta ms]
//
// Deja en --salida: cuadros/000000.jpg..., audio.json (tramos de sonido ya resueltos: cuando, desde, largo,
// volumen con sus rampas, pan) y plan.json (escenas, inicios, tamaño, fps). Mongo directo (solo lectura).
// Corre dentro del contenedor del frontend. Los cuadros se reparten en tramos seguidos entre --procesos hijos.
import fs from "fs";
import path from "path";
import os from "os";
import {fork} from "child_process";
import {fileURLToPath} from "url";
import {createCanvas} from "canvas";
import {cargarMotor} from "./lib/motor.mjs";
import {db, oid, cerrar} from "./lib/datos.mjs";
import {prepararEscena} from "./render.mjs";

const ESTE = fileURLToPath(import.meta.url);
const out = (s) => process.stdout.write(s + "\n");   // el motor apaga console.log

function argumentos(argv) {
    const a = {};
    for (let i = 0; i < argv.length; i++) if (argv[i].startsWith("--")) {
        const k = argv[i].slice(2), v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
        a[k] = v;
    }
    return a;
}
const par = (n) => Math.max(2, Math.round(n / 2) * 2);
const slug = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").toLowerCase();

// escenas del capitulo, en orden
async function escenasDelCapitulo(proyecto, capitulo) {
    const base = await db();
    const pr = await base.collection("proyectos").findOne({_id: oid(proyecto)});
    if (!pr) throw new Error(`no existe el proyecto ${proyecto}`);
    const cap = (pr.capitulos || []).find((c) => String(c._id) === capitulo || c.nombre === capitulo);
    if (!cap) throw new Error(`el proyecto no tiene el capitulo "${capitulo}" (hay: ${(pr.capitulos || []).map((c) => c.nombre).join(", ")})`);
    const docs = await base.collection("eventos").find({id_proyecto: String(pr._id), "organizacion.capitulo": String(cap._id)}, {projection: {_id: 1, nombre: 1, "organizacion.orden": 1}}).toArray();
    docs.sort((x, y) => (x.organizacion.orden ?? 0) - (y.organizacion.orden ?? 0));
    return {proyecto: pr, capitulo: cap, ids: docs.map((d) => String(d._id)), nombres: docs.map((d) => d.nombre)};
}

// los tramos de sonido de una escena, como la mezcla del editor (Mezcla.js + MotorAudio.tramos/envolvente)
function tramosAudio(m, inicio, dur, durArchivo, tramos) {
    const r = [];
    for (const c of m.clipsAudio(dur)) {
        if (c.t >= dur) continue;
        const da = durArchivo(c.sonido);
        if (!da) continue;
        const v = c.volumen ?? 1, ent = (c.fundido && c.fundido.entrada) || 0, sal = (c.fundido && c.fundido.salida) || 0;
        for (const p of tramos(c, da, 0)) {
            if (p.inicio >= dur) continue;
            // volumen en el tiempo del tramo (ms desde que empieza), puntos con rampas lineales
            const g = [[0, v]];
            if (ent > 0 && p.k === 0 && p.rel < ent) { g[0] = [0, v * p.rel / ent]; g.push([ent - p.rel, v]); }
            const finClip = c.bucle ? c.fin : p.inicio + p.largo;
            if (sal > 0 && p.inicio + p.largo >= finClip - 1 && p.largo > 0) { const ts = Math.max(0, p.largo - sal); g.push([ts, v]); g.push([p.largo, 0]); }
            r.push({sonido: c.sonido, cuando: inicio + p.inicio, desde: p.desde, largo: Math.min(p.largo, dur - p.inicio), volumen: g, pan: c.pan || 0});
        }
    }
    return r;
}

async function principal(a) {
    if (!a.proyecto || !a.capitulo) { out("uso: exportar.mjs --proyecto <id> --capitulo <nombre o id> [--ancho 1080] [--fps 30] [--fundido 300] [--procesos 8]"); process.exit(2); }
    const t0 = Date.now();
    const motor = await cargarMotor();
    const cap = await escenasDelCapitulo(a.proyecto, a.capitulo);
    const salida = a.salida || `/tmp/exportar/${slug(cap.capitulo.nombre)}`;
    fs.rmSync(salida, {recursive: true, force: true});
    fs.mkdirSync(path.join(salida, "cuadros"), {recursive: true});
    out(`capitulo "${cap.capitulo.nombre}": ${cap.ids.length} escenas`);

    // duraciones y tamaño (cada escena con sus assets cargados)
    const base = await db();
    const sonidos = await base.collection("sonidos").find({id_proyecto: String(cap.proyecto._id)}).toArray();
    const porId = new Map(sonidos.map((s) => [String(s._id), s]));
    const escenas = [], audio = [];
    let t = 0, tam = null;
    for (const [i, id] of cap.ids.entries()) {
        const {m, errores} = await prepararEscena(id);
        if (errores.length) out(`  AVISO "${cap.nombres[i]}": assets que no cargaron: ${errores.join("; ")}`);
        const dur = Math.max(1, m.duracionEscenaMs ? m.duracionEscenaMs() : 1000);
        if (!tam) { const s = motor.Render.tamanoSalida(m, parseInt(a.ancho || "1080", 10)); tam = {w: par(s.w), h: par(s.h)}; }
        audio.push(...tramosAudio(m, t, dur, (sid) => { const s = porId.get(String(sid)); return s && s.archivo && s.archivo.ruta ? s.duracion_ms : 0; }, motor.Pista.tramos || tramosMotor(motor)));
        escenas.push({id, nombre: cap.nombres[i], inicio: t, dur});
        out(`  ${i + 1}. ${cap.nombres[i]}  ${(dur / 1000).toFixed(1)} s`);
        t += dur;
    }
    const fps = parseFloat(a.fps || "30"), paso = 1000 / fps, total = t;
    const desde = Math.max(0, Math.round(parseInt(a.desde || "0", 10) / paso)), hasta = Math.min(Math.round(total / paso), a.hasta ? Math.round(parseInt(a.hasta, 10) / paso) : Infinity);
    const usados = [...new Set(audio.map((x) => x.sonido))].map((sid) => { const s = porId.get(String(sid)); return {id: sid, nombre: s.nombre, ruta: s.archivo.ruta}; });
    const plan = {capitulo: cap.capitulo.nombre, w: tam.w, h: tam.h, fps, fundido: parseFloat(a.fundido ?? "300"), total, cuadros: [desde, hasta], escenas};
    fs.writeFileSync(path.join(salida, "plan.json"), JSON.stringify(plan, null, 1));
    fs.writeFileSync(path.join(salida, "audio.json"), JSON.stringify({muestreo: 48000, total, sonidos: usados, tramos: audio}, null, 1));
    out(`${plan.w}x${plan.h} a ${fps} fps, ${(total / 1000).toFixed(1)} s, ${hasta - desde} cuadros; ${audio.length} tramos de sonido de ${usados.length} archivos`);
    await cerrar();

    // cuadros, repartidos en tramos seguidos
    const n = Math.max(1, Math.min(parseInt(a.procesos || String(os.cpus().length), 10), hasta - desde));
    const hechos = new Array(n).fill(0);
    let ultimo = 0;
    await Promise.all([...Array(n)].map((_, k) => new Promise((ok, mal) => {
        const i0 = desde + Math.floor((hasta - desde) * k / n), i1 = desde + Math.floor((hasta - desde) * (k + 1) / n);
        const hijo = fork(ESTE, ["--trabajador", salida, "--i0", String(i0), "--i1", String(i1), "--calidad", String(a.calidad || "0.95")], {stdio: ["ignore", "inherit", "inherit", "ipc"]});
        hijo.on("message", (msj) => {
            hechos[k] = msj.hechos;
            const suma = hechos.reduce((x, y) => x + y, 0), ahora = Date.now();
            if (ahora - ultimo > 15000) { ultimo = ahora; const s = (ahora - t0) / 1000; out(`  ${suma}/${hasta - desde} cuadros (${(100 * suma / (hasta - desde)).toFixed(0)} %), ${s.toFixed(0)} s`); }
        });
        hijo.on("exit", (c) => (c === 0 ? ok() : mal(new Error(`el proceso ${k} termino con ${c}`))));
    })));
    out(`listo en ${((Date.now() - t0) / 1000).toFixed(0)} s: ${salida}`);
}

// por si el motor no exporta tramos en Pista: el mismo calculo de MotorAudio.tramos
function tramosMotor() {
    return (c, dur_archivo, t = 0) => {
        const a = c.recorte ? Math.max(0, c.recorte[0]) : 0, b = c.recorte ? Math.min(dur_archivo, c.recorte[1] || dur_archivo) : dur_archivo, largo = b - a;
        if (!(largo > 1)) return [];
        const r = [], rep = c.bucle ? Math.ceil(Math.max(0, c.fin - c.t) / largo) : 1;
        for (let k = 0; k < Math.min(rep, 5000); k++) {
            const ini = c.t + k * largo, fin = Math.min(ini + largo, c.fin != null ? c.fin : Infinity);
            if (fin <= t || fin <= ini) continue;
            const salto = Math.max(0, t - ini);
            r.push({inicio: ini + salto, desde: a + salto, largo: fin - ini - salto, rel: salto, k});
        }
        return r;
    };
}

// un hijo: dibuja los cuadros [i0, i1) con las escenas que le tocan
async function trabajador(a) {
    const salida = a.trabajador, plan = JSON.parse(fs.readFileSync(path.join(salida, "plan.json"), "utf8"));
    const i0 = parseInt(a.i0, 10), i1 = parseInt(a.i1, 10), calidad = parseFloat(a.calidad), paso = 1000 / plan.fps;
    const {Capitulo} = await cargarMotor();
    const t0 = i0 * paso, t1 = (i1 - 1) * paso;
    const escenas = [];
    for (const e of plan.escenas) {
        const toca = e.inicio + e.dur > t0 && e.inicio <= t1;
        escenas.push({inicio: e.inicio, dur: e.dur, nombre: e.nombre, m: toca ? (await prepararEscena(e.id)).m : null});
    }
    await cerrar();
    const p = {escenas, total: plan.total}, cv = createCanvas(plan.w, plan.h), ctx = cv.getContext("2d");
    for (let i = i0; i < i1; i++) {
        Capitulo.cuadroCapitulo(p, ctx, plan.w, plan.h, i * paso, {fundido: plan.fundido});
        fs.writeFileSync(path.join(salida, "cuadros", String(i - plan.cuadros[0]).padStart(6, "0") + ".jpg"), cv.toBuffer("image/jpeg", {quality: calidad}));
        if ((i - i0) % 5 === 4 || i === i1 - 1) process.send({hechos: i - i0 + 1});
    }
}

const a = argumentos(process.argv.slice(2));
(a.trabajador ? trabajador(a) : principal(a)).then(() => process.exit(0))
    .catch(async (e) => { process.stderr.write(`ERROR: ${e.stack || e}\n`); await cerrar(); process.exit(1); });
