// 3D proyectado, fase 1 (documento/planeacion_3d.md): profundidad y camara con perspectiva.
// Sin base de datos: compila escenas en memoria, las dibuja y mide pixeles.
import {test} from "node:test";
import assert from "node:assert/strict";
import {createCanvas} from "canvas";
import {cargarMotor} from "../lib/motor.mjs";

const Motor = await cargarMotor();
const {Compilador, Descompilador, GestionEvento, Render, Tres, Solidos, ControlObjetosLienzo} = Motor;

const D0 = 640 / Math.tan(22.5 * Math.PI / 180);      // distancia al plano z = 0 con fov 45 y ancho 1280
const cerca = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;

function motor(def) {
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const m = new GestionEvento();
    m.inicializar(r.resultado.eventos, r.resultado.grupos_figuras, "x");
    m.asegurarCamara();
    m.escena = r.resultado.escena || {};
    m.configuracion_lienzo.x_delta_original = 0; m.configuracion_lienzo.y_delta_original = 0;
    return {m, r};
}

function dibujar(def, t = 0) {
    const {m} = motor(def);
    m.procesandoEventos();
    const c = createCanvas(1280, 720), ctx = c.getContext("2d");
    Render.dibujarCuadro(m, ctx, 1280, 720, t, {});
    const datos = ctx.getImageData(0, 0, 1280, 720).data;
    const px = (x, y) => { const i = (y * 1280 + x) * 4; return [datos[i], datos[i + 1], datos[i + 2]]; };
    return {px, datos, m};
}

const ROJO = [255, 0, 0], AZUL = [0, 0, 255], BLANCO = [255, 255, 255];

// dos rectangulos de 400 x 300 con los pies en (640, 500); el azul va despues (en 2D queda encima)
const dos = (zRojo, zAzul, extra = {}) => ({tipo: "escena", nombre: "T", duracion: 2000, ...extra, objetos: [
    {nombre: "rojo", en: [640, 500], rect: [-200, -300, 200, 0], color: "#ff0000", borde: "#ff0000", ...(zRojo !== undefined ? {z: zRojo} : {})},
    {nombre: "azul", en: [640, 500], rect: [-200, -300, 200, 0], color: "#0000ff", borde: "#0000ff", ...(zAzul !== undefined ? {z: zAzul} : {})},
]});

test("proyeccion: la camara por defecto deja el plano z = 0 igual; a z = D0 todo mide la mitad", () => {
    const cam = Tres.camara3d({cx: 640, cy: 360, camara: {ancho: 1280}});
    assert.ok(cerca(cam.D0, D0, 1e-6));
    for (const [x, y] of [[0, 0], [640, 360], [1280, 720], [100, 650]]) {
        const p = Tres.proyectarPunto(cam, x, y, 0);
        assert.ok(cerca(p.x, x, 1e-9) && cerca(p.y, y, 1e-9) && cerca(p.escala, 1, 1e-12), `(${x}, ${y})`);
    }
    const p = Tres.proyectarPunto(cam, 1040, 760, D0);
    assert.ok(cerca(p.x, 840) && cerca(p.y, 560) && cerca(p.escala, 0.5), "se acerca al centro a la mitad");
    assert.equal(Tres.proyectarPunto(cam, 640, 360, -D0 - 10), null, "detras de la camara");
});

test("proyeccion: giros y mira", () => {
    const base = {cx: 640, cy: 360, camara: {ancho: 1280}};
    // giro_y + mira a la derecha: un punto a la derecha queda en el centro
    const der = Tres.camara3d({...base, tres_d: {giro_y: 45}});
    const p = Tres.proyectarPunto(der, 640 + D0, 360, 0);
    assert.ok(cerca(p.x, 640) && cerca(p.y, 360), `giro_y (${p.x}, ${p.y})`);
    // giro_x + mira hacia arriba (y hacia abajo)
    const arriba = Tres.camara3d({...base, tres_d: {giro_x: 45}});
    const q = Tres.proyectarPunto(arriba, 640, 360 - D0, 0);
    assert.ok(cerca(q.x, 640) && cerca(q.y, 360), `giro_x (${q.x}, ${q.y})`);
    // giro_z: la camara inclinada en sentido horario ve el mundo girado al reves
    const incl = Tres.camara3d({...base, tres_d: {giro_z: 90}});
    const w = Tres.proyectarPunto(incl, 740, 360, 0);
    assert.ok(cerca(w.x, 640) && cerca(w.y, 260), `giro_z (${w.x}, ${w.y})`);
    // fov animado (fov_base = el fijo): zoom de lente, la camara no se mueve; todo crece igual desde el centro
    const lente = Tres.camara3d({...base, tres_d: {fov: 30, fov_base: 45}});
    const k = Math.tan(22.5 * Math.PI / 180) / Math.tan(15 * Math.PI / 180);
    for (const z of [0, 2000]) {
        const a = Tres.proyectarPunto(Tres.camara3d(base), 740, 360, z), b = Tres.proyectarPunto(lente, 740, 360, z);
        assert.ok(cerca(b.x - 640, (a.x - 640) * k), `zoom de lente a z = ${z}`);
    }
    // mira a un punto: ese punto cae en el centro
    const mira = Tres.camara3d({...base, tres_d: {mira: [1000, 100, 800]}});
    const m = Tres.proyectarPunto(mira, 1000, 100, 800);
    assert.ok(cerca(m.x, 640) && cerca(m.y, 360), `mira (${m.x}, ${m.y})`);
});

test("3D: activar tres_d sin mover nada da los mismos pixeles que en 2D", () => {
    const escena = (extra) => ({tipo: "escena", nombre: "I", duracion: 1000, ...extra, objetos: [
        {nombre: "piso", en: [0, 720], rect: [0, -220, 1280, 0], color: "#3a7"},
        {nombre: "caja", en: [400, 600], rect: [-80, -160, 80, 0], color: "#c33", rotacion: 12},
        {nombre: "sol", en: [1000, 200], circulo: 60, color: "#fc3", espejo: true, escala: 1.3},
    ]});
    const a = dibujar(escena({})).datos, b = dibujar(escena({tres_d: true})).datos;
    let distintos = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) distintos++;
    assert.equal(distintos, 0);
});

test("3D: lo mas lejos se dibuja primero (aunque en 2D vaya encima)", () => {
    assert.deepEqual(dibujar(dos(undefined, undefined)).px(640, 400), AZUL, "2D: el ultimo encima");
    const d = dibujar(dos(0, 500, {tres_d: true}));
    assert.deepEqual(d.px(640, 400), ROJO, "3D: el azul esta mas lejos, queda detras");
    // el azul a z = 500 se achica hacia el centro: escala D0 / (D0 + 500)
    const s = D0 / (D0 + 500), x_borde = Math.round(640 + 200 * s);
    assert.deepEqual(d.px(x_borde - 3, 300), ROJO);
    // sin tres_d, z no hace nada (y el compilador avisa)
    const r = Compilador.compilar(dos(0, 500), () => null, () => null);
    assert.ok(r.avisos.some((a) => a.includes("tres_d")), r.avisos.join(" | "));
});

test("3D: lo que queda detras de la camara no se dibuja", () => {
    const d = dibujar(dos(undefined, -D0 - 50, {tres_d: true}));
    assert.deepEqual(d.px(640, 400), ROJO);
    const solo = dibujar({tipo: "escena", nombre: "D", duracion: 1000, tres_d: true, objetos: [
        {nombre: "atras", en: [640, 500], rect: [-200, -300, 200, 0], color: "#0000ff", z: -D0 - 50}]});
    assert.deepEqual(solo.px(640, 400), BLANCO);
    // cerca: tampoco lo que esta mas cerca que eso
    const c = dibujar({tipo: "escena", nombre: "C", duracion: 1000, tres_d: {cerca: 200}, objetos: [
        {nombre: "pegado", en: [640, 500], rect: [-200, -300, 200, 0], color: "#0000ff", z: -D0 + 100}]});
    assert.deepEqual(c.px(640, 400), BLANCO);
});

test("3D: la caja de un objeto (globos, reporte) es la proyectada", () => {
    const {m} = dibujar(dos(undefined, D0, {tres_d: true}));
    const c = Render.cajaMundo(m, "azul");
    // pies (640, 500) -> (640, 430); 400 x 300 a la mitad
    assert.ok(cerca(c.x0, 540, 1) && cerca(c.x1, 740, 1) && cerca(c.y0, 280, 1) && cerca(c.y1, 430, 1), JSON.stringify(c));
});

test("3D: la camara se mueve con claves de z (travelling) y el objeto crece", () => {
    const def = dos(undefined, undefined, {tres_d: true, camara: {claves: {z: [[0, 0], [1000, D0 / 2]]}}});
    def.objetos = [def.objetos[1]];
    const t0 = dibujar(def, 0), t1 = dibujar(def, 1000);
    assert.deepEqual(t0.px(900, 300), BLANCO, "al principio no llega a x = 900");
    assert.deepEqual(t1.px(900, 300), AZUL, "a mitad de distancia mide el doble");
    // claves de z en un objeto: se aleja
    const lejos = dos(undefined, undefined, {tres_d: true});
    lejos.objetos = [{...lejos.objetos[1], claves: {z: [[0, 0], [1000, D0]]}}];
    assert.deepEqual(dibujar(lejos, 1000).px(780, 300), BLANCO, "a z = D0 llega solo hasta x = 740");
    assert.deepEqual(dibujar(lejos, 0).px(780, 300), AZUL);
});

test("3D: las partes heredan la z de su objeto y pueden sumarle la suya", () => {
    const def = {tipo: "escena", nombre: "P", duracion: 1000, tres_d: true, objetos: [
        {nombre: "grupo", en: [640, 500], z: D0, partes: [
            {nombre: "a", rect: [-200, -300, 0, 0], color: "#ff0000", borde: "#ff0000"},
            {nombre: "b", rect: [0, -300, 200, 0], color: "#0000ff", borde: "#0000ff", z: -D0},
        ]}]};
    const d = dibujar(def);
    // a: con el grupo a la mitad (x de 540 a 640); b: z total 0, del tamano original (x de 640 a 840)
    assert.deepEqual(d.px(560, 400), ROJO);
    assert.deepEqual(d.px(800, 300), AZUL);
});

test("compilador: campos 3D, errores claros y descompilar", () => {
    const def = {tipo: "escena", nombre: "C", duracion: 1000, tres_d: {lejos: 9000},
        camara: {fov: 60, z: -100, mira: "rojo", claves: {fov: [[0, 60], [1000, 30]], giro_z: [[0, 0], [1000, 5]]}},
        objetos: [{nombre: "rojo", en: [640, 500], rect: [-10, -10, 10, 0], z: 300, claves: {z: [[0, 300], [1000, 0]]}}],
        efectos: [{tipo: "particulas", nombre: "humo", en: [600, 400], z: 50}]};
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const gs = new Map(r.resultado.grupos_figuras.map((g) => [g.nombre, g]));
    assert.deepEqual(r.resultado.escena.tres_d, {lejos: 9000});
    assert.deepEqual(gs.get("Cámara").tres_d, {fov: 60, z: -100, mira: "rojo"});
    assert.deepEqual(gs.get("rojo").tres_d, {z: 300});
    assert.equal(gs.get("humo").tres_d.z, 50);
    assert.equal(gs.get("rojo").claves.z.length, 2);

    const malo = (cambio) => Compilador.compilar({...def, ...cambio}, () => null, () => null).errores.join(" | ");
    assert.match(malo({camara: {fov: 200}}), /fov/);
    assert.match(malo({camara: {mira: "nadie"}}), /mira: "nadie"/);
    assert.match(malo({camara: {mira: [1, 2]}}), /mira es \[x, y, z\]/);
    assert.match(malo({tres_d: {cerca: -1}}), /tres_d.cerca/);
    assert.match(malo({tres_d: {camara: {}}}), /campos desconocidos camara/);
    assert.match(malo({objetos: [{nombre: "o", en: [0, 0], rect: [0, 0, 1, 1], claves: {giro_x: [[0, 1]]}}]}), /claves.giro_x es solo de la camara/);
    assert.match(malo({objetos: [{nombre: "o", en: [0, 0], rect: [0, 0, 1, 1], z: "lejos"}]}), /z es un numero/);

    const doc = {nombre: "C", grupos_figuras: r.resultado.grupos_figuras, eventos: r.resultado.eventos, escena: r.resultado.escena};
    const {def: d2} = Descompilador.descompilar(doc);
    assert.deepEqual(d2.tres_d, {lejos: 9000});
    assert.equal(d2.camara.fov, 60);
    assert.equal(d2.camara.mira, "rojo");
    assert.equal(d2.objetos.find((o) => o.nombre === "rojo").z, 300);
    assert.equal(d2.efectos.find((e) => e.nombre === "humo").z, 50);
    const r2 = Compilador.compilar(d2, () => null, () => null);
    assert.deepEqual(r2.errores, []);
    assert.deepEqual(r2.resultado.grupos_figuras.find((g) => g.nombre === "Cámara").tres_d, gs.get("Cámara").tres_d);
});

// ---------------- fase 2: giro 3D de los objetos ----------------

test("giro 3D: matriz (rot_y aleja el lado derecho; rot_x, el borde de arriba)", () => {
    const M = Tres.matrizGiro(0, 90), N = Tres.matrizGiro(90, 0);
    const ap = (A, v) => A.map((f) => f[0] * v[0] + f[1] * v[1] + f[2] * v[2]);
    assert.deepEqual(ap(M, [1, 0, 0]).map((v) => Math.round(v * 1e6) / 1e6 + 0), [0, 0, 1]);
    assert.deepEqual(ap(N, [0, -1, 0]).map((v) => Math.round(v * 1e6) / 1e6 + 0), [0, 0, 1]);
});

const uno = (o, extra = {}) => ({tipo: "escena", nombre: "G", duracion: 2000, tres_d: true, ...extra, objetos: [
    {nombre: "carta", en: [640, 500], rect: [-200, -300, 200, 0], color: "#0000ff", borde: "#0000ff", ...o}]});

test("giro 3D: rot_y vuelve el rectangulo un trapecio (el lado lejano mas chico)", () => {
    const d = dibujar(uno({rot_y: 60}));
    // lado derecho a z = +173: x = 640 + 100 D0 / (D0 + 173) ~ 730; lado izquierdo ~ 527
    assert.deepEqual(d.px(720, 480), AZUL);
    assert.deepEqual(d.px(745, 480), BLANCO);
    assert.deepEqual(d.px(535, 480), AZUL);
    assert.deepEqual(d.px(515, 480), BLANCO);
    // mas alto del lado cercano: arriba a la izquierda llega a y ~ 180, a la derecha solo a ~ 216 (y abajo, el lado cercano baja: 518)
    assert.deepEqual(d.px(540, 195), AZUL);
    assert.deepEqual(d.px(540, 510), AZUL);
    assert.deepEqual(d.px(722, 200), BLANCO);
    // sin tres_d, rot_y no hace nada
    assert.deepEqual(dibujar({...uno({rot_y: 60}), tres_d: undefined}).px(830, 400), AZUL);
});

test("giro 3D: de espaldas se ve espejado, o nada con dorso: oculto", () => {
    const asim = {partes: [{nombre: "mitad", rect: [0, -300, 200, 0], color: "#0000ff", borde: "#0000ff"}], rect: undefined};
    const d = dibujar(uno({...asim, rot_y: 180}));
    assert.deepEqual(d.px(540, 400), AZUL, "espejo: la mitad derecha aparece a la izquierda");
    assert.deepEqual(d.px(740, 400), BLANCO);
    assert.deepEqual(dibujar(uno({rot_y: 120, dorso: "oculto"})).px(640, 400), BLANCO);
    assert.deepEqual(dibujar(uno({rot_y: 60, dorso: "oculto"})).px(640, 400), AZUL, "de frente se ve");
});

test("giro 3D: una carta con frente y reverso (cara)", () => {
    const carta = (rot_y) => uno({rect: undefined, rot_y, partes: [
        {nombre: "frente", rect: [-200, -300, 200, 0], color: "#ff0000", borde: "#ff0000", cara: "frente"},
        {nombre: "reverso", rect: [0, -300, 200, 0], color: "#0000ff", borde: "#0000ff", cara: "atras"}]});
    const a = dibujar(carta(0)), b = dibujar(carta(180));
    assert.deepEqual(a.px(540, 400), ROJO);
    assert.deepEqual(a.px(740, 400), ROJO, "el reverso no se ve de frente");
    // de espaldas: el reverso se lee como se dibujo (a la derecha) y el frente no se ve
    assert.deepEqual(b.px(740, 400), AZUL);
    assert.deepEqual(b.px(540, 400), BLANCO);
});

test("giro 3D: una parte gira sobre su pivote (puerta que se abre) y con claves", () => {
    const puerta = (claves) => uno({rect: undefined, partes: [
        {nombre: "marco", rect: [-210, -310, 210, 0], color: "#ff0000", borde: "#ff0000"},
        {nombre: "hoja", rect: [-200, -300, 200, 0], color: "#0000ff", borde: "#0000ff", pivote: [-200, 0], claves}]});
    const d = puerta({rot_y: [[0, 0], [1000, 89]]});
    assert.deepEqual(dibujar(d, 0).px(640, 300), AZUL, "cerrada");
    assert.deepEqual(dibujar(d, 1000).px(640, 300), ROJO, "abierta (de canto) se ve el marco");
    assert.deepEqual(dibujar(d, 1000).px(455, 300), AZUL, "la hoja queda pegada a la bisagra (de 440 a ~481)");
});

test("giro 3D: compilador y descompilador", () => {
    const def = uno({rot_y: 30, rot_x: -10, dorso: "oculto", partes: [{nombre: "p", rect: [0, 0, 1, 1], cara: "atras"}]});
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const g = r.resultado.grupos_figuras.find((x) => x.nombre === "carta");
    assert.deepEqual(g.tres_d, {rot_x: -10, rot_y: 30, dorso: "oculto"});
    assert.deepEqual(r.resultado.grupos_figuras.find((x) => x.nombre === "p").tres_d, {cara: "atras"});
    assert.match(Compilador.compilar(uno({dorso: "transparente"}), () => null, () => null).errores.join(), /dorso es "espejo" o "oculto"/);
    assert.match(Compilador.compilar(uno({cara: "detras"}), () => null, () => null).errores.join(), /cara es "frente" o "atras"/);
    assert.match(Compilador.compilar(uno({rot_y: "90"}), () => null, () => null).errores.join(), /rot_y es un numero/);
    const {def: d2} = Descompilador.descompilar({nombre: "G", grupos_figuras: r.resultado.grupos_figuras, eventos: r.resultado.eventos, escena: r.resultado.escena});
    const o = d2.objetos.find((x) => x.nombre === "carta");
    assert.equal(o.rot_y, 30); assert.equal(o.rot_x, -10); assert.equal(o.dorso, "oculto");
    assert.equal(o.partes[0].cara, "atras");
});

// ---------------- fase 3: solidos con luz ----------------

const restar = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const prod = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const centroDe = (p) => [0, 1, 2].map((k) => p.reduce((s, v) => s + v[k], 0) / p.length);
function todasAfuera(caras, C) {
    return caras.every((f) => prod(Solidos.normalNewell(f.p), restar(centroDe(f.p), C)) > 0);
}

test("solidos: geometria con las normales hacia afuera", () => {
    const caja = Solidos.compilarSolido({tipo: "caja", ancho: 100, alto: 50, fondo: 80, caras: {frente: "#f00"}}, "#888");
    assert.deepEqual(caja.errores, []);
    assert.equal(caja.caras.length, 6);
    assert.ok(todasAfuera(caja.caras, [0, -25, 0]));
    assert.equal(caja.caras.filter((c) => c.c === "#f00").length, 1);
    const cil = Solidos.compilarSolido({tipo: "cilindro", radio: 30, alto: 60, lados: 12});
    assert.equal(cil.caras.length, 14);
    assert.ok(todasAfuera(cil.caras, [0, -30, 0]));
    const esf = Solidos.compilarSolido({tipo: "esfera", radio: 40, divisiones: 6});
    assert.equal(esf.caras.length, 6 * 12);
    assert.ok(todasAfuera(esf.caras, [0, -40, 0]));
    const suelo = Solidos.compilarSolido({tipo: "suelo", ancho: 100, fondo: 100, cuadros: 4, colores: ["#fff", "#000"]});
    assert.equal(suelo.caras.length, 16);
    assert.ok(suelo.caras.every((f) => Solidos.normalNewell(f.p)[1] < 0), "el suelo mira hacia arriba (-y)");
    // una L (concava): los costados igual miran hacia afuera
    const L = Solidos.compilarSolido({tipo: "extruir", forma: [[0, 0], [60, 0], [60, -20], [20, -20], [20, -80], [0, -80]], fondo: 20});
    assert.equal(L.caras.length, 8);
    const lado = L.caras.find((f) => f.p.every((v) => v[1] === -20) );
    assert.ok(Solidos.normalNewell(lado.p)[1] < 0, "el escalon de la L mira hacia arriba");
    assert.match(Solidos.compilarSolido({tipo: "pelota"}).errores.join(), /solido.tipo/);
    assert.match(Solidos.compilarSolido({tipo: "caja", ancho: -1, alto: 1, fondo: 1}).errores.join(), /ancho/);
});

const conCaja = (o = {}, extra = {}) => ({tipo: "escena", nombre: "S", duracion: 2000, tres_d: true, ...extra, objetos: [
    {nombre: "caja", en: [640, 500], solido: {tipo: "caja", ancho: 400, alto: 300, fondo: 400}, color: "#ff0000", ...o}]});
const cercaColor = (a, b, tol = 3) => a.every((v, i) => Math.abs(v - b[i]) <= tol);

test("solidos: una caja de frente se ve con su cara cercana agrandada y con luz", () => {
    const d = dibujar(conCaja());
    // la cara de adelante esta a z = -200: mitad del ancho = 200 D0 / (D0 - 200) ~ 230
    assert.ok(cercaColor(d.px(640 + 222, 400), [212, 0, 0]), `luz por defecto sobre el frente: ${d.px(862, 400)}`);
    assert.deepEqual(d.px(640 + 240, 400), BLANCO);
    // sin tres_d no se dibuja (y avisa)
    assert.deepEqual(dibujar({...conCaja(), tres_d: undefined}).px(640, 400), BLANCO);
    assert.ok(Compilador.compilar({...conCaja(), tres_d: undefined}, () => null, () => null).avisos.some((a) => a.includes("tres_d")));
});

test("solidos: girada se ven dos caras con distinta luz; la luz cambia con sus claves", () => {
    const d = dibujar(conCaja({rot_y: 35}));
    const izq = d.px(560, 420), der = d.px(760, 420);
    assert.ok(izq[0] > 0 && der[0] > 0 && izq[1] === 0 && der[1] === 0, `${izq} / ${der}`);
    assert.notDeepEqual(izq, der, "cada cara con su sombreado");
    // intensidad 0: solo el ambiente (0.5)
    const apagada = conCaja({}, {tres_d: {luz: {claves: {intensidad: [[0, 0.6], [1000, 0]]}}}});
    assert.ok(cercaColor(dibujar(apagada, 1000).px(640, 400), [128, 0, 0]), `${dibujar(apagada, 1000).px(640, 400)}`);
    assert.ok(cercaColor(dibujar(apagada, 0).px(640, 400), [212, 0, 0]));
});

test("solidos: entre objetos manda la distancia; las partes solidas de un objeto se ordenan por cara", () => {
    const def = conCaja({}, {});
    def.objetos.push({nombre: "lejos", en: [640, 500], z: 900, solido: {tipo: "caja", ancho: 900, alto: 400, fondo: 100}, color: "#0000ff"});
    const d = dibujar(def);
    assert.ok(d.px(640, 400)[0] > 150, "la roja (cerca) tapa a la azul");
    assert.ok(d.px(640 + 300, 400)[2] > 100, "la azul asoma al costado");
    // un objeto con una caja grande atras y una chica adelante, declaradas al reves
    const obj = {tipo: "escena", nombre: "P", duracion: 1000, tres_d: true, objetos: [{nombre: "o", en: [640, 500], partes: [
        {nombre: "chica", solido: {tipo: "caja", ancho: 100, alto: 100, fondo: 100}, color: "#ff0000", z: -300},
        {nombre: "grande", solido: {tipo: "caja", ancho: 600, alto: 300, fondo: 100}, color: "#0000ff", z: 300}]}]};
    assert.ok(dibujar(obj).px(640, 440)[0] > 150, "la chica (adelante) queda encima aunque va primero");
});

test("solidos: caja proyectada, compilador y descompilador", () => {
    const {m} = dibujar(conCaja());
    const c = Render.cajaMundo(m, "caja");
    assert.ok(c && cerca(c.x0, 640 - 230, 2) && cerca(c.x1, 640 + 230, 2), JSON.stringify(c));
    const malo = (o) => Compilador.compilar(conCaja(o), () => null, () => null).errores.join(" | ");
    assert.match(malo({solido: {tipo: "caja", ancho: 1, alto: 1, fondo: 1, lado: 3}}), /campos desconocidos lado/);
    assert.match(malo({solido: {tipo: "cubo"}}), /solido.tipo/);
    assert.match(malo({rect: [0, 0, 1, 1]}), /una sola forma/);
    assert.match(Compilador.compilar(conCaja({}, {tres_d: {luz: {direccion: [0, 0, 0]}}}), () => null, () => null).errores.join(), /direccion/);
    const def = conCaja({solido: {tipo: "cilindro", radio: 50, alto: 80, caras: {arriba: "#fff"}}}, {tres_d: {luz: {direccion: [1, 1, 0], claves: {ambiente: [[0, 0.2], [500, 0.7, "suave"]]}}}});
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const {def: d2} = Descompilador.descompilar({nombre: "S", grupos_figuras: r.resultado.grupos_figuras, eventos: r.resultado.eventos, escena: r.resultado.escena});
    const o = d2.objetos.find((x) => x.nombre === "caja");
    assert.deepEqual(o.solido, {tipo: "cilindro", radio: 50, alto: 80, caras: {arriba: "#fff"}});
    assert.equal(o.color, "#ff0000");
    assert.deepEqual(d2.tres_d.luz.claves.ambiente, [[0, 0.2], [500, 0.7, "suave"]]);
    assert.deepEqual(Compilador.compilar(d2, () => null, () => null).errores, []);
});

// ---------------- fase 4: integracion ----------------

// piso blanco (suelo) y una caja angosta; luz a 45 grados que va hacia la derecha y abajo
const conSombra = (caja = {}, extra = {}) => ({tipo: "escena", nombre: "Z", duracion: 1000, tres_d: {luz: {direccion: [1, 1, 0]}}, ...extra, objetos: [
    {nombre: "piso", en: [640, 500], z: -600, solido: {tipo: "suelo", ancho: 3000, fondo: 2400}, color: "#ffffff"},
    {nombre: "poste", en: [640, 500], solido: {tipo: "caja", ancho: 100, alto: 200, fondo: 100}, color: "#ff0000", ...caja},
]});

test("sombras 3D: la sombra cae sobre el piso segun la luz; sin sombra3d no hay", () => {
    const sin = dibujar(conSombra()), con = dibujar(conSombra({sombra3d: {desenfoque: 0, opacidad: 0.5}}));
    // la punta del poste (y = 300) cae a 200 a la derecha: la sombra cubre el piso de x = 690 a ~890
    assert.ok(con.px(800, 500)[0] < sin.px(800, 500)[0] - 60, `sombra: ${con.px(800, 500)} vs ${sin.px(800, 500)}`);
    assert.deepEqual(con.px(1000, 500), sin.px(1000, 500), "mas alla de la sombra, igual");
    assert.ok(cercaColor(con.px(640, 420), sin.px(640, 420)), "el poste se dibuja encima de su sombra");
});

test("sombras 3D: tambien los cartones, y el piso de carton (piso: true)", () => {
    // (con la luz sin z, la sombra de un carton vertical cae sobre una linea: se le da z para que se extienda hacia el fondo)
    const def = {tipo: "escena", nombre: "C", duracion: 1000, tres_d: {luz: {direccion: [1, 1, 1]}}, objetos: [
        {nombre: "franja", en: [640, 500], rect: [-2000, 0, 2000, 400], color: "#ffffff", borde: "#ffffff", piso: true},
        {nombre: "carton", en: [640, 500], rect: [-40, -200, 40, 0], color: "#0000ff", borde: "#0000ff", sombra3d: {desenfoque: 0, opacidad: 0.6}}]};
    const d = dibujar(def);
    // centro de la sombra: (740, 500, 100) en el mundo -> (734, 492) en pantalla
    assert.ok(d.px(734, 492)[0] < 180, `sombra del carton: ${d.px(734, 492)}`);
    assert.deepEqual(d.px(1000, 492), BLANCO);
});

test("editor: en una escena 3D el lienzo no selecciona ni arrastra (pasa el clic al paneo)", () => {
    const c = new ControlObjetosLienzo();
    c.arrastre = {tipo: "mover"};
    const lienzo = {eventos_: {escena: {tres_d: {}}, gestion_grupos: {getGrupo: () => null}}, eventoLienzoEvento: {mouse_only_click: true}};
    assert.equal(c.procesar(lienzo), false);
    assert.equal(c.arrastre, null);
});

test("compilador: sombra3d, piso, tres_d.piso y aviso de solidos que se atraviesan", () => {
    const r = Compilador.compilar(conSombra({sombra3d: {opacidad: 0.4}}, {tres_d: {piso: 500, luz: {direccion: [1, 1, 0]}}}), () => null, () => null);
    assert.deepEqual(r.errores, []);
    const g = r.resultado.grupos_figuras.find((x) => x.nombre === "poste");
    assert.deepEqual(g.tres_d.sombra, {opacidad: 0.4});
    assert.equal(r.resultado.escena.tres_d.piso, 500);
    assert.match(Compilador.compilar(conSombra({sombra3d: {largo: 2}}), () => null, () => null).errores.join(), /sombra3d: campos desconocidos largo/);
    assert.match(Compilador.compilar(conSombra({piso: "si"}), () => null, () => null).errores.join(), /piso es true/);
    // dos cajas quietas que se atraviesan: aviso; separadas, no
    const dos = (dx) => {
        const d = conSombra();
        d.objetos.push({nombre: "otra", en: [640 + dx, 500], solido: {tipo: "caja", ancho: 100, alto: 100, fondo: 100}, color: "#00f"});
        return Compilador.compilar(d, () => null, () => null).avisos.join(" | ");
    };
    assert.match(dos(50), /atraviesa al de "otra"/);
    assert.doesNotMatch(dos(300), /atraviesa/);
    const {def: d2} = Descompilador.descompilar({nombre: "Z", grupos_figuras: r.resultado.grupos_figuras, eventos: r.resultado.eventos, escena: r.resultado.escena});
    assert.deepEqual(d2.objetos.find((o) => o.nombre === "poste").sombra3d, {opacidad: 0.4});
    assert.equal(d2.tres_d.piso, 500);
});

test("luz sobre cartones (luz.cartones): se oscurecen con la luz; lo que brilla (suma) no", () => {
    const def = (cartones) => ({tipo: "escena", nombre: "L", duracion: 1000,
        tres_d: {luz: {intensidad: 0, ambiente: 0.5, ...(cartones ? {cartones: true} : {})}}, objetos: [
            {nombre: "papel", en: [400, 500], rect: [-100, -200, 100, 0], color: "#ffffff", borde: "#ffffff"},
            {nombre: "foco", en: [880, 500], rect: [-100, -200, 100, 0], color: "#ff0000", borde: "#ff0000", mezcla: "suma"}]});
    assert.deepEqual(dibujar(def(false)).px(400, 400), BLANCO, "sin la opcion, igual que antes");
    const d = dibujar(def(true));
    assert.ok(cercaColor(d.px(400, 400), [128, 128, 128], 4), `a la mitad: ${d.px(400, 400)}`);
    assert.deepEqual(d.px(880, 400), dibujar(def(false)).px(880, 400), "lo que suma no se oscurece");
    assert.match(Compilador.compilar({...def(true), tres_d: {luz: {cartones: "si"}}}, () => null, () => null).errores.join(), /cartones es true o false/);
});

test("objetos en pantalla (pantalla: true): no pasan por la camara 3D y van encima de todo", () => {
    // la camara se acerca (z): lo de la escena crece; el rotulo en pantalla queda igual y encima
    // (la camara tambien se corre de costado: el rotulo sigue en el mismo lugar de la pantalla)
    const def = (pantalla) => ({tipo: "escena", nombre: "H", duracion: 1000, tres_d: true, camara: {claves: {z: [[0, 0], [1000, D0 / 2]], x: [[0, 640], [1000, 900]]}}, objetos: [
        {nombre: "rotulo", en: [640, 100], rect: [-100, 0, 100, 60], color: "#0000ff", borde: "#0000ff", ...(pantalla ? {pantalla: true} : {})},
        {nombre: "pared", en: [640, 720], z: -100, rect: [-2000, -2000, 2000, 0], color: "#ff0000", borde: "#ff0000"}]});
    const d = dibujar(def(true), 1000);
    assert.deepEqual(d.px(640, 130), AZUL, "en su lugar de la pantalla y por encima de la pared (que esta mas cerca)");
    assert.deepEqual(d.px(560, 130), AZUL);
    const sin = dibujar(def(false), 1000);
    assert.deepEqual(sin.px(640, 130), ROJO, "sin pantalla, la pared mas cercana lo tapa");
    const r = Compilador.compilar(def(true), () => null, () => null);
    assert.deepEqual(r.resultado.grupos_figuras.find((g) => g.nombre === "rotulo").tres_d, {pantalla: true});
    const {def: d2} = Descompilador.descompilar({nombre: "H", grupos_figuras: r.resultado.grupos_figuras, eventos: r.resultado.eventos, escena: r.resultado.escena});
    assert.equal(d2.objetos.find((o) => o.nombre === "rotulo").pantalla, true);
});

test("reloj de las particulas: un tramo plano las congela y uno que baja las rebobina", () => {
    const {Fisica} = Motor;
    const ef = {reloj: [[1000, 1000], [2000, 400]]};
    assert.equal(Fisica.tiempoDeEfecto({}, 1234), 1234, "sin reloj, el de la escena");
    assert.equal(Fisica.tiempoDeEfecto(ef, 500), 500, "antes de la primera clave corre normal");
    assert.equal(Fisica.tiempoDeEfecto(ef, 1500), 700, "rebobina entre claves");
    assert.equal(Fisica.tiempoDeEfecto(ef, 5000), 400, "despues de la ultima queda quieto");
    // dibujado: con el reloj congelado, dos instantes dan los mismos pixeles
    const def = (reloj) => ({tipo: "escena", nombre: "R", duracion: 3000, efectos: [{tipo: "particulas", nombre: "p", en: [640, 360], inicio: 0, fin: 3000, tasa: 30,
        vida: 900, velocidad: 200, color_ini: "#ff0000", color_fin: "#ff0000", ...(reloj ? {reloj} : {})}]});
    const a = dibujar(def([[800, 800]]), 1200).datos, b = dibujar(def([[800, 800]]), 2600).datos;
    assert.ok(a.every((v, i) => v === b[i]), "congeladas");
    const c = dibujar(def(null), 1200).datos, d = dibujar(def(null), 2600).datos;
    assert.ok(c.some((v, i) => v !== d[i]), "sin reloj se mueven");
    assert.match(Compilador.compilar(def([[5, 1], [2, 3]]), () => null, () => null).errores.join(), /en aumento/);
    const r = Compilador.compilar(def([[800, 800]]), () => null, () => null);
    const {def: d2} = Descompilador.descompilar({nombre: "R", grupos_figuras: r.resultado.grupos_figuras, eventos: r.resultado.eventos, escena: r.resultado.escena});
    assert.deepEqual(d2.efectos[0].reloj, [[800, 800]]);
});

// ---------------- terreno (Everest 3D, fase 2: documento/planeacion_everest.md) ----------------

test("terreno: malla de triangulos hacia arriba, alturas, picos, bandas y roca", () => {
    const def = {tipo: "terreno", ancho: 400, fondo: 400, cuadros: 8, picos: [{x: 0, z: 200, alto: 300, radio: 200, forma: "cono"}],
        bandas: [[0, "#00ff00"], [150, "#ffffff"]], roca: {color: "#555555", pendiente: 50}};
    const r = Solidos.compilarSolido(def, "#888888");
    assert.deepEqual(r.errores, []);
    assert.equal(r.caras.length, 8 * 8 * 2);
    assert.ok(r.caras.every((f) => f.p.length === 3 && Solidos.normalNewell(f.p)[1] < 0), "todas miran hacia arriba (-y)");
    // la cima del cono esta en el nodo central; la superficie coincide con la malla
    assert.ok(cerca(Solidos.alturaTerreno(def, 0, 200), 300, 0.01));
    assert.ok(cerca(Solidos.alturaTerreno(def, 190, 10), 0, 0.01), "lejos del pico, llano");
    // en medio de un triangulo, interpolada sobre sus 3 vertices (entre 0 y 300)
    const h = Solidos.alturaTerreno(def, 25, 175);
    assert.ok(h > 150 && h < 300, String(h));
    // colores: llano = banda baja; laderas del cono (~56 grados) = roca
    const colores = new Set(r.caras.map((f) => f.c));
    assert.ok(colores.has("#00ff00") && colores.has("#555555"), [...colores].join());
    const suave = Solidos.compilarSolido({...def, roca: undefined, picos: [{x: 0, z: 200, alto: 300, radio: 400}]});
    assert.ok(suave.caras.some((f) => f.c === "#ffffff"), "la banda alta (nieve) cerca de la cima");
    // alturas en tabla (2 x 2: rampa hacia el fondo) y ruido determinista
    const rampa = {tipo: "terreno", ancho: 100, fondo: 100, cuadros: 4, alturas: [[0, 0], [100, 100]]};
    assert.ok(cerca(Solidos.alturaTerreno(rampa, 0, 50), 50, 0.01));
    const ru = {tipo: "terreno", ancho: 100, fondo: 100, cuadros: 4, ruido: {alto: 40, semilla: 3}};
    assert.deepEqual(Solidos.compilarSolido(ru).caras, Solidos.compilarSolido({...ru}).caras, "mismo ruido con la misma semilla");
    assert.notDeepEqual(Solidos.compilarSolido(ru).caras, Solidos.compilarSolido({...ru, ruido: {alto: 40, semilla: 4}}).caras);
    // errores
    const err = (o) => Solidos.compilarSolido({tipo: "terreno", ancho: 100, fondo: 100, ...o}).errores.join();
    assert.match(err({alturas: [[1, 2], [3]]}), /alturas/);
    assert.match(err({picos: [{x: 0, z: 0, alto: 10, radio: 0}]}), /picos/);
    assert.match(err({ruido: {escala: 2}}), /ruido/);
    assert.match(err({bandas: [["a", "#fff"]]}), /bandas/);
    assert.match(err({roca: {color: "#000", pendiente: 95}}), /roca/);
    assert.equal(Solidos.alturaTerreno({tipo: "caja"}, 0, 0), 0);
});

test("terreno: se dibuja con luz, queda detras de lo que tiene encima y pasa por compilador y descompilador", () => {
    const sol = {tipo: "terreno", ancho: 2400, fondo: 1600, cuadros: 12, picos: [{x: 0, z: 800, alto: 600, radio: 900}], bandas: [[0, "#0000ff"]]};
    const def = {tipo: "escena", nombre: "M", duracion: 1000, tres_d: {luz: {direccion: [0.5, 1, 0.6]}}, camara: {z: -300}, objetos: [
        {nombre: "monte", en: [640, 600], solido: sol, color: "#0000ff"},
        // un carton rojo apoyado en la ladera cercana: va despues del terreno aunque este "dentro" del monte
        {nombre: "persona", en: [640, 600 - Solidos.alturaTerreno(sol, 0, 300)], z: 300, rect: [-20, -80, 20, 0], color: "#ff0000", borde: "#ff0000"}]};
    const d = dibujar(def);
    const p = d.px(640, Math.round(600 - Solidos.alturaTerreno(sol, 0, 300) - 10));
    assert.ok(p[0] > 200 && p[2] < 60, `la persona se ve sobre la ladera: ${p}`);
    // el monte tiene caras de distinto tono (luz por cara)
    const tonos = new Set();
    for (let x = 300; x < 1000; x += 25) { const q = d.px(x, 420); if (q[2] > 0 && q[0] < 10) tonos.add(q[2]); }
    assert.ok(tonos.size >= 3, `tonos del monte: ${[...tonos]}`);
    const r = Compilador.compilar(def, () => null, () => null);
    assert.deepEqual(r.errores, []);
    const {def: d2} = Descompilador.descompilar({nombre: "M", grupos_figuras: r.resultado.grupos_figuras, eventos: r.resultado.eventos, escena: r.resultado.escena});
    assert.deepEqual(d2.objetos.find((o) => o.nombre === "monte").solido, sol);
    assert.match(Compilador.compilar({...def, objetos: [{...def.objetos[0], solido: {...sol, cerro: 1}}]}, () => null, () => null).errores.join(), /campos desconocidos cerro/);
});
