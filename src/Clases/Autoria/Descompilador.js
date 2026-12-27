// Fase A1: formato del editor -> formato SIMPLE (lo inverso de Compilador.js).
//
// Sirve para que el asistente lea una escena o un asset existente en pocas lineas, lo
// modifique y lo vuelva a compilar (`autoria.mjs descompilar`). La vuelta es exacta:
// compilar(descompilar(doc)) da los mismos grupos, figuras, pintado, transformaciones,
// claves, instancias, efectos y eventos (lo comprueba herramientas/pruebas/).
//
// - Un grupo con un solo contorno de RECTAs encadenadas (lo normal) -> `poligono`.
//   Cualquier otra cosa (circulos, varios contornos...) -> `crudo` (figuras tal cual).
// - Los eventos se copian tal cual si no son solo el EventoGeneral vacio.
// - Los campos que el formato no conoce se informan en `avisos` (no se pierden en silencio).
//
// nombreAsset(id_eventos) -> nombre del asset (lo da quien llama, con el catalogo).

import {efectoDefecto} from "../EditorEvento/Fisica";

const CONOCIDOS = new Set(["sin_giro", "_id", "nombre", "nodo_padre", "visible", "color", "cx", "cy", "capa", "clases",
    "lista_figuras", "lista_pintado", "transformacion", "claves", "claves_bucle", "camara", "instancia",
    "plano", "fisica", "efecto", "opacidad", "sonidos", "sonido_marca", "desenfoque", "mezcla", "recortar", "forma_color", "ik", "inercia", "agarre", "agarre_gira", "agarre_mezcla", "pies", "oscilar", "ruido", "parpadeo", "expresiones", "cinta", "expresion", "mirar_a", "mirar_ojos", "mirar_mezcla", "relampago", "clima", "distancia", "gestos", "estela", "estela_de", "sombra", "tres_d", "paralaje"]);

// 3D proyectado (planeacion_3d.md): campos de grupo.tres_d que pasan tal cual al formato simple
const CAMPOS_CAMARA_3D = ["z", "giro_x", "giro_y", "giro_z", "fov", "mira"];
function zDe(g, o) {
    const t = g.tres_d;
    if (!t) return;
    for (const k of ["z", "rot_x", "rot_y"]) if (typeof t[k] === "number" && t[k] !== 0) o[k] = t[k];
    if (typeof t.escala_z === "number" && t.escala_z !== 1) o.escala_z = t.escala_z;
    for (const k of ["dorso", "cara"]) if (typeof t[k] === "string") o[k] = t[k];
    // fase 4: piso y sombra sobre el piso; Fase 1B: sin_niebla y contorno
    if (t.piso === true) o.piso = true;
    if (t.pantalla === true) o.pantalla = true;
    if (t.sin_niebla === true) o.sin_niebla = true;
    if (t.contorno !== undefined) o.contorno = typeof t.contorno === "object" ? {...t.contorno} : t.contorno;
    if (t.sombra && typeof t.sombra === "object") o.sombra3d = Object.keys(t.sombra).length ? {...t.sombra} : true;
    // fase 3: solido (la definicion guardada, con su color aparte)
    if (t.solido && typeof t.solido === "object") {
        const {color, ...def} = JSON.parse(JSON.stringify(t.solido));
        o.solido = def;
        if (color && color !== "#888888") o.color = color;
    }
}
// escena.tres_d -> formato simple (las claves de la luz y la niebla vuelven a [t, valor, interp])
function tresDSimple(t) {
    if (!Object.keys(t).length) return true;
    const r = JSON.parse(JSON.stringify(t));
    if (r.luz && r.luz.claves) for (const k of Object.keys(r.luz.claves)) r.luz.claves[k] = r.luz.claves[k].map((c) => (c.interp && c.interp !== "lineal" ? [c.t, c.v, c.interp] : [c.t, c.v]));
    if (r.niebla && r.niebla.claves) for (const k of Object.keys(r.niebla.claves)) r.niebla.claves[k] = r.niebla.claves[k].map((c) => (c.interp && c.interp !== "lineal" ? [c.t, c.v, c.interp] : [c.t, c.v]));
    return r;
}

// ---- sonido (planeacion_sonido.md): ids de sonido -> nombres del formato simple ----
let NOMBRE_SONIDO = (id) => null;
const nomSon = (id, avisos) => {
    const n = NOMBRE_SONIDO(id);
    if (!n) avisos.push(`sonido ${id}: no se encontro su nombre (queda el id)`);
    return n || String(id);
};
function clipSimple(c, avisos, evento) {
    const r = {sonido: nomSon(c.sonido, avisos)};
    if (c.t) r.t = c.t;
    for (const k of ["volumen", "pan", "recorte", "bucle", "fundido"]) if (c[k] !== undefined) r[k] = c[k];
    if (evento) r.evento = evento;
    return r;
}
function reaccionesSimple(rx, avisos) {
    const r = {};
    for (const [k, v] of Object.entries(rx || {})) {
        if (!v || !v.sonido) continue;
        const resto = {...v};
        delete resto.sonido;
        r[k] = Object.keys(resto).length ? {sonido: nomSon(v.sonido, avisos), ...resto} : nomSon(v.sonido, avisos);
    }
    return Object.keys(r).length ? r : null;
}
// sonidos, reacciones y marca de un objeto o efecto
function sonidoDeGrupo(g, o, avisos) {
    const s = g.sonidos || {};
    if ((s.clips || []).length) o.sonidos = s.clips.map((c) => clipSimple(c, avisos));
    const rx = reaccionesSimple(s.reacciones, avisos);
    if (rx) o.reacciones = rx;
    if (g.sonido_marca) o.sonido = g.sonido_marca;
}
const CLASES_PROPIAS = new Set(["root", "camara", "efecto", "objeto_hijo"]);
const r4 = (v) => Math.round(v * 10000) / 10000;
const igual = (a, b) => Math.abs(a - b) < 1e-6;

function sinIds(o) {
    return JSON.parse(JSON.stringify(o, (k, v) => (k === "_id" ? undefined : v)));
}

// lista_figuras + lista_pintado -> puntos del poligono, o null si no es un poligono simple
// (fase B de mejoras v2) con huecos: {pts, huecos: [pts...]} si el primer contorno es el de afuera
function poligonoDe(g) {
    const figs = g.lista_figuras || [], pint = g.lista_pintado || [];
    if (!figs.length || pint.length !== 1 || pint[0].visible === false) return null;
    const conts = pint[0].elementos || [];
    const porNombre = new Map(figs.map((f) => [f.nombre, f]));
    if (pint[0].huecos && conts.length > 1) {
        if (conts.reduce((s, c) => s + c.length, 0) !== figs.length) return null;
        const todos = conts.map((c) => contornoDe(c, porNombre));
        if (todos.some((x) => !x)) return null;
        return {pts: todos[0], huecos: todos.slice(1)};
    }
    if (conts.length !== 1) return null;
    const c = conts[0];
    if (c.length !== figs.length) return null;
    const pts = contornoDe(c, porNombre);
    return pts ? {pts} : null;
}

function contornoDe(c, porNombre) {
    if (c.length < 3) return null;
    const pts = [];
    for (const e of c) {
        const f = porNombre.get(e.nombre);
        if (!f || f.tipo_figura !== "RECTA" || e.componente !== "PUNTO1") return null;
        const a = f.atributos;
        pts.push({p1: [a.cx + a.x1, a.cy + a.y1], p2: [a.cx + a.x2, a.cy + a.y2]});
    }
    // cerrado y encadenado: el PUNTO2 de cada recta es el PUNTO1 de la siguiente
    for (let i = 0; i < pts.length; i++) {
        const b = pts[(i + 1) % pts.length].p1, a2 = pts[i].p2;
        if (!igual(a2[0], b[0]) || !igual(a2[1], b[1])) return null;
    }
    return pts.map((p) => [r4(p.p1[0]), r4(p.p1[1])]);
}

const clavesSimple = (claves, ajuste) => {
    if (!claves) return undefined;
    const r = {};
    for (const [prop, pista] of Object.entries(claves)) {
        if (!Array.isArray(pista) || !pista.length) continue;
        r[prop] = pista.map((k) => {
            const v = ajuste ? ajuste(prop, k.v) : k.v;
            const ip = k.interp && typeof k.interp === "object" ? JSON.parse(JSON.stringify(k.interp)) : k.interp;
            return ip && ip !== "lineal" ? [k.t, v, ip] : [k.t, v];
        });
    }
    return Object.keys(r).length ? r : undefined;
};

function avisarDesconocidos(g, avisos) {
    const extra = Object.keys(g).filter((k) => !CONOCIDOS.has(k));
    if (extra.length) avisos.push(`${g.nombre}: campos que el formato simple no guarda: ${extra.join(", ")}`);
}

// Forma + comunes de un grupo -> campos de la PARTE (sin nombre/en/partes)
function formaYComunes(g, p, avisos) {
    const pol = poligonoDe(g), pts = pol && pol.pts;
    const pintado = (g.lista_pintado || [])[0];
    zDe(g, p);
    if (pts) {
        p.poligono = pts;
        if (pol.huecos) p.huecos = pol.huecos;
        if (pintado.suave) p.suave = true;
        p.color = pintado.color;
        // (con degradado, el compilador pone de borde el ultimo color del degradado)
        const dg = pintado.degradado, bordeDefecto = dg && Array.isArray(dg.colores) && dg.colores.length ? dg.colores[dg.colores.length - 1][1] : pintado.color;
        if (g.color !== bordeDefecto) p.borde = g.color;
        if (dg) p.degradado = sinIds(dg);
    } else if ((g.lista_figuras || []).length) {
        p.crudo = sinIds({lista_figuras: g.lista_figuras, lista_pintado: g.lista_pintado});
        if (g.color && g.color !== "#2b2b2b") p.borde = g.color;
    } else if (g.color && g.color !== "#2b2b2b") {
        p.borde = g.color;
    }
    const clases = (g.clases || []).filter((c) => !CLASES_PROPIAS.has(c));
    if (clases.length) p.clases = clases;
    if (g.visible === false) p.visible = false;
    if (typeof g.opacidad === "number") p.opacidad = g.opacidad;
    estiloDe(g, p);
    avisarDesconocidos(g, avisos);
}

function estiloDe(g, p) {
    if (typeof g.desenfoque === "number") p.desenfoque = g.desenfoque;
    if (g.mezcla) p.mezcla = g.mezcla;
    if (g.recortar === true) p.recortar = true;
    if (g.forma_color) p.forma_color = true;
    if (g.ik) p.ik = sinIds(g.ik);
    if (g.inercia) p.inercia = sinIds(g.inercia);
    // fase C de mejoras v2 (Organico.js)
    for (const k of ["oscilar", "ruido", "parpadeo", "expresiones", "relampago", "gestos"]) if (g[k]) p[k] = sinIds(g[k]);
    // fase E1: clima (sus figuras son las gotas del primer cuadro: se guarda solo el clima y el color)
    if (g.clima) {
        p.clima = sinIds(g.clima);
        delete p.crudo; delete p.poligono; delete p.huecos; delete p.borde; delete p.degradado;
        const pin = (g.lista_pintado || [])[0];
        if (pin) { p.color = pin.color; if (pin.degradado) p.degradado = sinIds(pin.degradado); }
        if (g.color && g.color !== p.color && !(pin && pin.degradado)) p.borde = g.color;
    }
    if (g.cinta) { p.cinta = sinIds(g.cinta); delete p.poligono; }   // (su poligono es provisorio: lo rehace el motor)
}

function transformacionParte(g, p) {
    const t = g.transformacion;
    if (!t) return;
    if (t.rotacion) p.rotacion = t.rotacion;
    const sx = t.escala_x ?? 1, sy = t.escala_y ?? 1;
    if (sx !== 1 || sy !== 1) p.escala = sx === sy ? sx : [sx, sy];
    if (t.sesgo_x) p.sesgo_x = t.sesgo_x;
    if (t.sesgo_y) p.sesgo_y = t.sesgo_y;
    if (t.ancla_x || t.ancla_y) p.pivote = [t.ancla_x || 0, t.ancla_y || 0];
    // una transformacion identidad sin claves de rotacion/escala/sesgo no la crearia el compilador:
    // se marca con escala 1 explicita para que la vuelta sea exacta
    if (!p.rotacion && p.escala === undefined && !p.sesgo_x && !p.sesgo_y && !p.pivote && !(g.claves && ["rotacion", "escala_x", "escala_y", "sesgo_x", "sesgo_y"].some((k) => g.claves[k]))) p.escala = 1;
}

function parteDe(g, hijos, i, avisos) {
    const p = {nombre: g.nombre};
    if (g.cx || g.cy) p.en = [g.cx, g.cy];
    if (g.capa !== i) p.capa = g.capa;
    formaYComunes(g, p, avisos);
    transformacionParte(g, p);
    const cl = clavesSimple(g.claves);
    if (cl) p.claves = cl;
    if (g.claves_bucle) p.bucle = g.claves_bucle;
    const sub = partesDe(g.nombre, hijos, avisos);
    if (sub.length) p.partes = sub;
    return p;
}

function partesDe(padre, hijos, avisos) {
    return (hijos.get(padre) || []).map((g, i) => parteDe(g, hijos, i, avisos));
}

function mapaHijos(grupos) {
    const m = new Map();
    for (const g of grupos) {
        if (!m.has(g.nodo_padre)) m.set(g.nodo_padre, []);
        m.get(g.nodo_padre).push(g);
    }
    return m;
}

// duracion + eventos (solo si no son el EventoGeneral vacio que genera el compilador).
// Si es el vacio, sus sonidos y su marca salen como `sonidos` (con evento) y `marcas`.
function eventosDe(doc, def, avisos, esEsc) {
    const ev = doc.eventos || [];
    const g = ev.find((e) => e.nombre === "EventoGeneral");
    def.duracion = g ? g.tiempo_final : 1000;
    const vacio = ev.length === 1 && g && !(g.objetos || []).length && !(g.macros || []).length && !g.script &&
        g.tiempo_inicio === 0 && !g.bucle && g.nodo_padre === "Nodo_Default";
    if (!vacio) { def.eventos = sinIds(ev); return; }
    // en un asset un clip sin evento va al EventoGeneral; en una escena, a la pista de la escena
    const clips = (g.sonidos || []).map((c) => clipSimple(c, avisos, esEsc ? "EventoGeneral" : undefined));
    if (clips.length) def.sonidos = [...(def.sonidos || []), ...clips];
    if (g.sonido_marca) def.marcas = {EventoGeneral: g.sonido_marca};
}

export function esEscena(doc) {
    const gs = doc.grupos_figuras || [];
    // (un asset puede tener escena.reacciones, los sonidos que heredan sus instancias, escena.enganches y escena.caja)
    return gs.some((g) => g.instancia || g.efecto || (g.clases || []).includes("camara")) ||
        Object.keys(doc.escena || {}).filter((k) => !["reacciones", "enganches", "caja", "notas"].includes(k)).length > 0;
}

// nombreSonido(id) -> nombre del sonido (para el formato simple); sin el, queda el id
export function descompilar(doc, nombreAsset = () => null, nombreSonido = () => null) {
    NOMBRE_SONIDO = nombreSonido;
    const avisos = [];
    const grupos = (doc.grupos_figuras || []).filter((g) => g.nombre !== "default");
    const def_ = (doc.grupos_figuras || []).find((g) => g.nombre === "default");
    if (def_ && (def_.lista_figuras || []).length) avisos.push("default: tiene figuras propias (se pierden)");
    for (const g of grupos) if (g.nodo_padre !== "root" && (g.sonidos || g.sonido_marca)) avisos.push(`${g.nombre}: los sonidos de partes internas no se guardan en el formato simple`);
    const hijos = mapaHijos(grupos);

    if (!esEscena(doc)) {
        const def = {tipo: "asset", nombre: doc.nombre};
        eventosDe(doc, def, avisos, false);
        const rx = reaccionesSimple((doc.escena || {}).reacciones, avisos);
        if (rx) def.reacciones = rx;
        def.partes = partesDe("root", hijos, avisos);
        // enganches (IA-4): tal cual (en relativo a la parte)
        const eng = (doc.escena || {}).enganches;
        if (eng && Object.keys(eng).length) def.enganches = Object.fromEntries(Object.entries(eng).map(([n, e]) =>
            [n, e.en && (e.en[0] || e.en[1]) ? {parte: e.parte, en: [e.en[0], e.en[1]]} : {parte: e.parte}]));
        return {def, avisos};
    }

    const def = {tipo: "escena", nombre: doc.nombre};
    const esc = doc.escena || {};
    if ((esc.sonidos || []).length) def.sonidos = esc.sonidos.map((c) => clipSimple(c, avisos));
    eventosDe(doc, def, avisos, true);
    if (esc.sonido_marca) def.sonido = esc.sonido_marca;
    const rxa = reaccionesSimple(esc.reacciones, avisos);
    if (rxa) def.reacciones = rxa;
    if (esc.orden_profundidad) def.profundidad = true;
    if (esc.precision === "decimal") def.precision = "decimal";
    if (esc.desenfoque === "capa") def.desenfoque = "capa";
    if (esc.fisica && typeof esc.fisica.gravedad === "number") def.gravedad = esc.fisica.gravedad;
    if ((esc.dialogos || []).length) def.dialogos = JSON.parse(JSON.stringify(esc.dialogos));
    if (esc.estilo) def.estilo = JSON.parse(JSON.stringify(esc.estilo));
    if (esc.fps_animacion) def.fps_animacion = esc.fps_animacion;
    if (esc.zona_segura) def.zona_segura = {...esc.zona_segura};
    if (esc.tres_d) def.tres_d = tresDSimple(esc.tres_d);
    const otros = Object.keys(esc).filter((k) => !["tres_d", "orden_profundidad","fisica", "sonidos", "sonido_marca", "reacciones", "precision", "desenfoque", "dialogos", "estilo", "fps_animacion", "zona_segura", "notas", "foco"].includes(k));   // (notas: correcciones del usuario, IA-6; no son parte del formato simple)
    if (otros.length) avisos.push(`escena: campos que el formato simple no guarda: ${otros.join(", ")}`);

    const esHijo = (g) => (g.clases || []).includes("objeto_hijo");
    const raiz = [...(hijos.get("root") || []), ...grupos.filter((g) => g.nodo_padre !== "root" && esHijo(g))];
    def.objetos = [];
    def.efectos = [];
    let capa = 1;                                    // el compilador numera objetos y efectos en orden
    for (const g of raiz) {
        if ((g.clases || []).includes("camara")) {
            const c = {centro: [g.cx, g.cy]};
            if (g.nombre !== "Cámara") c.nombre = g.nombre;
            if (g.capa !== 999) c.capa = g.capa;
            const cam = g.camara || {};
            if (cam.zoom !== undefined && cam.zoom !== 1) c.zoom = cam.zoom;
            if ((cam.ancho ?? 1280) !== 1280 || (cam.alto ?? 720) !== 720) c.tamano = [cam.ancho, cam.alto];
            if (cam.sigue) {
                const s = typeof cam.sigue === "string" ? {objeto: cam.sigue} : cam.sigue;
                const ks = Object.keys(s);
                c.sigue = ks.length === 1 && ks[0] === "objeto" ? s.objeto : JSON.parse(JSON.stringify(s));
            }
            for (const k of CAMPOS_CAMARA_3D) if (g.tres_d && g.tres_d[k] !== undefined) c[k] = Array.isArray(g.tres_d[k]) ? [...g.tres_d[k]] : g.tres_d[k];
            const cl = clavesSimple(g.claves);
            if (cl) c.claves = cl;
            if (g.claves_bucle) c.bucle = g.claves_bucle;
            if ((hijos.get(g.nombre) || []).length) avisos.push(`${g.nombre}: la camara tiene hijos (se pierden)`);
            // fase E1: profundidad de campo (escena.foco -> camara.foco)
            if (esc.foco) {
                const fo = esc.foco;
                c.foco = {plano: Array.isArray(fo.plano) ? fo.plano.map((k) => (k.interp && k.interp !== "lineal" ? [k.t, k.v, k.interp] : [k.t, k.v])) : fo.plano,
                    ...(fo.fuerza !== undefined ? {fuerza: fo.fuerza} : {}), ...(fo.max !== undefined ? {max: fo.max} : {})};
            }
            def.camara = c;
            continue;
        }
        if (g.efecto) {
            const base = efectoDefecto(g.efecto.tipo);
            const e = {tipo: g.efecto.tipo, nombre: g.nombre, en: [g.cx, g.cy]};
            for (const [k, v] of Object.entries(g.efecto)) if (k !== "tipo" && base[k] !== v) e[k] = v;
            zDe(g, e);
            if (g.capa !== capa) e.capa = g.capa;
            const cl = clavesSimple(g.claves);
            if (cl) e.claves = cl;
            if (g.claves_bucle) e.repetir = g.claves_bucle;
            sonidoDeGrupo(g, e, avisos);
            def.efectos.push(e);
            capa++;
            continue;
        }
        // fase E2: las copias de una estela salen solas al compilar (queda estela en el original)
        if (g.estela_de) continue;
        // objeto: instancia o dibujo
        const t = g.transformacion || {rotacion: 0, escala_x: 1, escala_y: 1, ancla_x: 0, ancla_y: 0};
        // (con pivote propio, fase B v2: los pies estan en g.pies y el ancla de la transformacion es el pivote)
        const ax = g.pies ? g.pies[0] : t.ancla_x || 0, ay = g.pies ? g.pies[1] : t.ancla_y || 0;
        const o = {};
        if (g.pies) o.pivote = [t.ancla_x || 0, t.ancla_y || 0];
        if (g.instancia) {
            const i = g.instancia;
            o.instancia = nombreAsset(i.id_eventos) || i.nombre;
            if (!o.instancia) avisos.push(`${g.nombre}: no se encontro el nombre del asset ${i.id_eventos}`);
            o.nombre = g.nombre;
            if (i.evento && i.evento !== "EventoGeneral") o.evento = i.evento;
            if (i.bucle === false) o.bucle = false;
            if (i.desfase) o.desfase = i.desfase;
            if ((i.acciones || []).length) o.acciones = i.acciones.map((a) => (a.bucle === false ? [a.t, a.evento, false] : [a.t, a.evento]));
            if (i.claves_partes && Object.keys(i.claves_partes).length) o.claves_partes = Object.fromEntries(Object.entries(i.claves_partes).map(([parte, pistas]) =>
                [parte, Object.fromEntries(Object.entries(pistas).map(([prop, lista]) => [prop, lista.map((c) => [c.t, c.v, c.interp])]))]));
            if (i.version) o.version = i.version;
        } else {
            o.nombre = g.nombre;
        }
        if (esHijo(g)) {
            // colgado de una parte de una instancia (IA-4): "<objeto>::<parte>" -> padre + enganche
            const k = g.nodo_padre.indexOf("::");
            if (k > 0) { o.padre = g.nodo_padre.slice(0, k); o.enganche = {parte: g.nodo_padre.slice(k + 2)}; }
            else o.padre = g.nodo_padre;
            if (g.sin_giro) o.girar = false;
        }
        o.en = [r4(g.cx + ax), r4(g.cy + ay)];
        if (ax || ay) o.ancla = [ax, ay];
        const sx = t.escala_x ?? 1, sy = t.escala_y ?? 1;
        if (sx < 0) o.espejo = true;
        if (Math.abs(sx) !== sy) o.escala = [Math.abs(sx), sy];
        else if (sy !== 1) o.escala = sy;
        if (t.rotacion) o.rotacion = t.rotacion;
        if (t.sesgo_x) o.sesgo_x = t.sesgo_x;
        if (t.sesgo_y) o.sesgo_y = t.sesgo_y;
        if (g.capa !== capa) o.capa = g.capa;
        if (g.plano) o.plano = g.plano;
        // fase A de mejoras v2: agarre
        if (Array.isArray(g.agarre) && g.agarre.length) {
            o.agarre = g.agarre.map((k) => (k.en ? [k.t, k.de, [k.en[0], k.en[1]]] : [k.t, k.de]));
            if (g.agarre_gira) o.agarre_gira = true;
            if (g.agarre_mezcla) o.agarre_mezcla = g.agarre_mezcla;
        }
        if (typeof g.distancia === "number") o.distancia = g.distancia;   // fase E1: camara.foco
        if (g.estela) o.estela = sinIds(g.estela);   // fase E2
        // fase C de mejoras v2: expresion y mirada
        if (Array.isArray(g.expresion) && g.expresion.length) o.expresion = g.expresion.map((k) => (k.ms !== undefined ? [k.t, k.e, k.ms] : [k.t, k.e]));
        if (Array.isArray(g.mirar_a) && g.mirar_a.length) {
            o.mirar_a = g.mirar_a.map((k) => [k.t, Array.isArray(k.a) ? [k.a[0], k.a[1]] : k.a]);
            if (g.mirar_ojos) o.mirar_ojos = sinIds(g.mirar_ojos);
            if (g.mirar_mezcla !== undefined) o.mirar_mezcla = g.mirar_mezcla;
        }
        if (g.sombra) o.sombra = sinIds(g.sombra);
        if (g.fisica) {
            const f = g.fisica, ks = Object.keys(f);
            o.fisica = ks.every((k) => k === "modo" || (k === "nivel" && f.nivel === 1)) ? f.modo : {...f};
        }
        if (!g.instancia) formaYComunes(g, o, avisos);
        else {
            if (g.visible === false) o.visible = false;
            if (typeof g.opacidad === "number") o.opacidad = g.opacidad;
            zDe(g, o);
            if (g.color && g.color !== "#2b2b2b") o.borde = g.color;
            estiloDe(g, o);
            avisarDesconocidos(g, avisos);
            if ((g.lista_figuras || []).length) avisos.push(`${g.nombre}: la instancia tiene figuras propias (se pierden)`);
        }
        const cl = clavesSimple(g.claves, (prop, v) => (prop === "x" ? v + ax : prop === "y" ? v + ay : v));
        if (cl) o.claves = cl;
        if (g.claves_bucle) o.repetir = g.claves_bucle;
        if (g.paralaje) o.paralaje = g.paralaje.centro ? {...g.paralaje, centro: [...g.paralaje.centro]} : g.paralaje.factor;
        sonidoDeGrupo(g, o, avisos);
        if (g.instancia && g.instancia.audio && (g.instancia.audio.volumen !== undefined || g.instancia.audio.silencio)) {
            o.audio = {...(g.instancia.audio.volumen !== undefined ? {volumen: g.instancia.audio.volumen} : {}), ...(g.instancia.audio.silencio ? {silencio: true} : {})};
        }
        const sub = partesDe(g.nombre, new Map([...hijos].map(([k, v]) => [k, v.filter((x) => !esHijo(x))])), avisos);
        if (sub.length) {
            if (g.instancia) avisos.push(`${g.nombre}: la instancia tiene hijos guardados (se pierden)`);
            else o.partes = sub;
        } else if (!g.instancia && !o.poligono && !o.crudo && !o.solido) o.partes = [];   // objeto vacio (pivote de sus hijos)
        def.objetos.push(o);
        capa++;
    }
    if (!def.efectos.length) delete def.efectos;
    return {def, avisos};
}
