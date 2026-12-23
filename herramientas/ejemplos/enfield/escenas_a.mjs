// Enfield, fase 4: escenas 1 a 5 (guion_enfield.md). Primera persona; la camara mira a un "objetivo" del mundo y la
// linterna apunta un poco mas abajo del centro. Sin sonido todavia: los "toc" en pantalla marcan los golpes.
import {r1, OJO, texto, tramo, pasa, azar, K} from "./base.mjs";
import {escenaPOV, sub, ruido, paso, por} from "./pov.mjs";
import {pasillo, sala, cuartoNinas, calle, fondoNegro, puerta, PASILLO, CALLE} from "./casa.mjs";
import {manoAbierta, visor, flash, negro} from "./pantalla.mjs";
const G = 180 / Math.PI;
// giros para mirar desde la camara c(t) = [x, y, z] al punto o(t) = [x, y, z]; `baja` grados: el objetivo queda por debajo del centro
const mirar = (c, o, baja = 9) => ({gy: (t) => { const [cx, , cz] = c(t), [ox, , oz] = o(t); return Math.atan2(ox - cx, oz - cz) * G; },
    gx: (t) => { const [cx, cy, cz] = c(t), [ox, oy, oz] = o(t); return Math.atan2(-(oy - cy), Math.hypot(ox - cx, oz - cz)) * G + baja; }});
const golpes = (l, amp = 4) => { const k = [[0, 0, "mantener"]]; for (const t of l) k.push([t, 0, "lineal"], [t + 60, amp, "lineal"], [t + 140, -amp * 0.75, "lineal"], [t + 240, amp * 0.4, "suave"], [t + 380, 0, "mantener"]); return k; };
const toc = (l, fy = 0.3) => l.map((t, i) => texto("toc", t + 20, t + 800, fy + (i % 3) * 0.035, 28, {color: "#a8a090", fuente: "serif", entrada: 0}));
const enciende = (t0) => (t) => (t < t0 ? 0 : [[0, 0.6], [70, 0], [160, 1], [240, 0.3], [300, 1]].reduce((v, [d, b]) => (t >= t0 + d ? b : v), 0));
const pila = (t) => 0.96 + 0.04 * Math.sin(t / 37) * Math.sin(t / 113);

// =============================================================== 1. Gancho: la silla (16 s) — la policia, en la sala a oscuras
{
    const DUR = 16000, CH = {x0: -120, x1: 80, z: 150, a: 5200, b: 7600}, tiembla = ruido(21, DUR);
    const sillaX = (t) => CH.x0 + (CH.x1 - CH.x0) * (t < CH.a ? 0 : t > CH.b ? 1 : (() => { const u = (t - CH.a) / (CH.b - CH.a); return u < 0.25 ? u * 0.3 : 0.075 + 0.925 * tramo(u, 0.25, 1); })());
    const C = (t) => [60, OJO + 2 * Math.sin(t / 3400 * 6.28), -60 + 20 * tramo(t, 0, 4000)];
    const O = (t) => t < 4200 ? por([[0, 220, -60, 150], [1200, 220, -60, 150], [2600, -230, -60, 270], [3400, 30, -50, 270], [4200, CH.x0, -90, CH.z]])(t) : [sillaX(t - 180), -90, CH.z];
    const m = mirar(C, O, 8), corte = 8300;
    escenaPOV({n: 1, nombre: "1. La silla", dur: DUR, quien: "policia",
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: (t) => m.gy(t) + 1.5 * tiembla(t + 900) * (t > CH.a ? 1 : 0.3), gx: m.gx, gz: (t) => 0.3 * Math.sin(t / 2600)},
        luz: (t) => ({x: 360 + 26 * tiembla(t) * (t > CH.a ? 1 : 0.25), y: 760 + 20 * tiembla(t + 3700) * (t > CH.a ? 1 : 0.25), i: t > corte ? 0 : enciende(300)(t) * pila(t)}),
        manoTiembla: (t) => tiembla(t) * (t > CH.a ? 1 : 0.3),
        lugares: (h) => [fondoNegro(), ...sala({niebla: h.niebla, sillaEn: [CH.x0, CH.z], sillaClaves: {x: h.pista(sillaX, 10)}})],
        dialogos: [sub("Una noche de 1977,\nuna policía entró a esta casa.", 900, 4400), sub("Lo que vio…\nlo firmó en una declaración.", 8700, 12300),
            texto("Enfield, Londres. 1977.", 12700, 15800, 0.47, 44)],
        estatica: K([0, 0.07], [corte - 10, 0.07, "lineal"], [corte + 40, 0.25, "suave"], [corte + 500, 0.05])});
}

// =============================================================== 2. La casa (16 s) — caminando de noche por la calle
{
    const DUR = 16000, Z1 = 1360, OB = CALLE.objetivo, ZV = OB * CALLE.ancho + CALLE.ancho / 2 + 60;   // ventana encendida (arriba)
    const C = (t) => [-10 + 50 * tramo(t, 11500, 14500), OJO + 6 * Math.abs(paso(t, 300, 11500)), 0 + Z1 * (t < 300 ? 0 : t > 11500 ? 1 : (() => { const u = (t - 300) / 11200; return u * 0.2 + 0.8 * tramo(u, 0, 1); })()) + 90 * tramo(t, 11500, 14500)];
    const O = por([[0, 200, -280, 500], [5600, 200, -300, 1500], [7200, 200, -385, ZV], [10400, 200, -385, ZV], [12200, 200, -170, ZV + 40], [DUR, 200, -170, ZV + 40]]);
    const m = mirar(C, (t) => { const o = O(t); return t < 5600 ? [o[0], o[1], C(t)[2] + 520] : o; }, 0);
    escenaPOV({n: 2, nombre: "2. La casa", dur: DUR, luz: null,
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: m.gy, gx: m.gx, gz: (t) => 0.7 * Math.sin((t - 300) / 1200 * 6.28) * (t > 300 && t < 11500 ? 1 : 0)},
        luzEscena: {direccion: [0.6, 0.5, 0.6], intensidad: 0.35, ambiente: 0.42, cartones: true},
        lugares: () => [...calle({}),
            // la ventana encendida se apaga al final
            {nombre: "apaga_ventana", en: [CALLE.fachada - 8, 0], z: ZV, rot_y: 90, partes: [{nombre: "av_r", rect: [-35, -440, 35, -330], color: "#101624", borde: "rgba(0,0,0,0)"}],
                claves: {opacidad: K([0, 0, "mantener"], [14300, 0, "mantener"], [14360, 1, "mantener"])}}],
        pantalla: () => [negro("fundido", K([0, 1, "lineal"], [900, 0, "mantener"], [15000, 0, "lineal"], [DUR, 1]))],
        dialogos: [sub("En una casa alquilada\ndel norte de Londres", 900, 3900), sub("vivía una madre\ncon sus cuatro hijos.", 3900, 6800),
            sub("Una noche de agosto,\nlas niñas dijeron", 7200, 9900), sub("que algo arrastraba\nlos muebles de su cuarto.", 9900, 12700), sub("Después empezaron los golpes.", 13100, 15400)]});
}

// =============================================================== 3. El vecino (18 s) — revisa el pasillo; golpes en la pared
{
    const DUR = 18000, KN = [9200, 9650, 10100, 11900, 12500, 13100, 13700], tiembla = ruido(33, DUR);
    const C = (t) => [0, OJO + 7 * Math.abs(paso(t, 500, 5000)) + 2 * Math.sin(t / 3400 * 6.28), -260 + 510 * (t < 500 ? 0 : t > 5000 ? 1 : (() => { const u = (t - 500) / 4500; return u * 0.15 + 0.85 * tramo(u, 0, 1); })()) - 70 * tramo(t, 14600, 15800)];
    const O = por([[0, 0, -300, 900], [4800, 0, -300, 900], [5800, -230, -250, 780], [7400, -300, -200, 700], [8800, -200, -260, 760], [9300, -200, -260, 760], [9900, 120, -300, 300], [10800, 120, -250, 290], [DUR, 120, -260, 290]]);
    const m = mirar(C, O, 8), gz = (t) => 0.9 * paso(t, 500, 5000) * 0.5 + 0.3 * Math.sin(t / 2600);
    escenaPOV({n: 3, nombre: "3. El vecino", dur: DUR, quien: "vecino",
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: (t) => m.gy(t) + (t > 9300 && t < 9900 ? 0 : 0), gx: m.gx, gz},
        temblor: KN.map((t) => ({desde: t, hasta: t + 260, amplitud: 3})),
        luz: (t) => ({x: 360 + 70 * Math.sin(t / 1300) * (1 - tramo(t, 4000, 5000)) + 24 * tiembla(t) * (t > 9000 ? 1 : 0.25), y: 760 + 12 * Math.abs(paso(t, 500, 5000)) + 20 * tiembla(t + 3700) * (t > 9000 ? 1 : 0.25), i: enciende(250)(t) * pila(t)}),
        manoBob: (t) => 12 * Math.abs(paso(t, 500, 5000)), manoTiembla: (t) => tiembla(t) * (t > 9000 ? 1 : 0.3),
        lugares: (h) => [fondoNegro(), ...pasillo({niebla: h.niebla, cuadroClaves: golpes(KN)}),
            puerta("puerta_d", PASILLO.ancho, PASILLO.PD.z, {rot_y: [[0, 90]], niebla: h.niebla}),
            puerta("puerta_i", -PASILLO.ancho, PASILLO.PI.z, {rot_y: [[0, 128]], niebla: h.niebla})],
        // la mano izquierda se apoya en la pared y salta con cada golpe
        pantalla: () => [manoAbierta("mano_pared", {quien: "vecino", en: [300, 1500], claves: {y: (() => { const k = [[0, 1500, "mantener"], [10500, 1500, "salir"], [11300, 1010, "mantener"]];
            for (const t of KN.filter((t) => t > 11300)) k.push([t, 1010, "lineal"], [t + 50, 994, "salir"], [t + 200, 1010, "mantener"]);
            k.push([14500, 1010, "entrar"], [15300, 1500]); return k; })(), x: K([0, 300], [11300, 300, "suave"], [14500, 310])}})],
        dialogos: [sub("La madre corrió a buscar\na los vecinos.", 700, 3600), sub("Uno de ellos entró\na revisar la casa.", 3900, 6600), sub("No encontró a nadie…", 6900, 8800),
            sub("pero escuchó los golpes.", 10400, 12200, 0.24), sub("En la pared.\nUno detrás de otro.", 12300, 14800, 0.24), sub("Esa misma noche,\nllamaron a la policía.", 15300, 17800), ...toc(KN)]});
}

// =============================================================== 4. La declaracion (18 s) — la silla se desliza; la agente la revisa
{
    const DUR = 18000, CH = {x0: -120, x1: 80, z: 150, a: 3700, b: 6900}, tiembla = ruido(44, DUR);
    const sillaX = (t) => CH.x0 + (CH.x1 - CH.x0) * (t < CH.a ? 0 : t > CH.b ? 1 : (() => { const u = (t - CH.a) / (CH.b - CH.a); return u < 0.2 ? u * 0.25 : 0.05 + 0.95 * tramo(u, 0.2, 1); })());
    const C = (t) => [60 - 10 * tramo(t, 9000, 11000), OJO + 120 * tramo(t, 10400, 11800) - 120 * tramo(t, 16200, 17400) + 2 * Math.sin(t / 3400 * 6.28), -60 + 90 * tramo(t, 9000, 11200)];
    const O = (t) => { const s = [sillaX(t - 150), -80, CH.z]; return t < 11800 ? s : por([[11800, ...s], [12800, CH.x1, -20, CH.z], [14600, CH.x1 + 10, -10, CH.z + 10], [15600, CH.x1, -80, CH.z], [DUR, CH.x1, -80, CH.z]])(t); };
    const m = mirar(C, O, 8);
    escenaPOV({n: 4, nombre: "4. La declaración", dur: DUR, quien: "policia",
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: (t) => m.gy(t) + 1.2 * tiembla(t + 500) * (t > CH.a ? 1 : 0.3), gx: m.gx, gz: (t) => 0.3 * Math.sin(t / 2600)},
        luz: (t) => ({x: 360 + 24 * tiembla(t) * (t > CH.a && t < 12000 ? 1 : 0.3), y: 770 + 18 * tiembla(t + 2900) * (t > CH.a && t < 12000 ? 1 : 0.3), i: enciende(200)(t) * pila(t)}),
        manoTiembla: (t) => tiembla(t) * (t > CH.a ? 0.8 : 0.3),
        lugares: (h) => [fondoNegro(), ...sala({niebla: h.niebla, sillaEn: [CH.x0, CH.z], sillaClaves: {x: h.pista(sillaX, 10)}})],
        pantalla: () => [manoAbierta("mano_revisa", {quien: "policia", en: [260, 1500], claves: {y: K([0, 1500, "mantener"], [12000, 1500, "salir"], [12900, 1060, "suave"], [14200, 1030, "suave"], [15400, 1060, "entrar"], [16200, 1500]),
            x: K([0, 260], [12000, 260, "suave"], [13600, 300, "suave"], [15400, 280]), rotacion: K([0, 0], [12000, -8, "suave"], [13600, 6, "suave"], [15400, -4])}})],
        dialogos: [sub("Pasada la medianoche\nllegó una patrulla.", 600, 3400), sub("Una de las agentes declaró\nque vio una silla", 3700, 6400), sub("deslizarse sola\npor el piso de la sala.", 6400, 9000),
            sub("Casi un metro.\nNadie la tocaba.", 9300, 11800), sub("Revisó la silla.\nNo encontró nada.", 12800, 15800, 0.24)]});
}

// =============================================================== 5. El fotografo (18 s) — por el visor: flashes y piezas en el aire; una lo golpea
{
    const DUR = 18000, FL = [2500, 4300, 6100, 7600, 9000, 10400], GOLPE = 12800, tiembla = ruido(55, DUR), z = azar(71);
    const C = (t) => [10, OJO + 3 * tiembla(t + 800), -40];
    const O = (t) => [0 + 30 * Math.sin(t / 2100), -220 + 20 * Math.sin(t / 1700), 300];
    const m = mirar(C, O, 0);
    const vuelo = (i) => { const k = {x: [], y: [], z: [], rotacion: [[0, 0, "lineal"], [DUR, Math.round((z() - 0.5) * 2400)]]}; let t = 0;
        while (t <= DUR) { k.x.push([t, r1((z() - 0.5) * 380), "suave"]); k.y.push([t, r1(-60 - z() * 330), "suave"]); k.z.push([t, r1(120 + z() * 320), "suave"]); t += 700 + Math.round(z() * 500); } return k; };
    const piezas = Array.from({length: 12}, (_, i) => { const c = ["#b8322a", "#2a5aa8", "#e0b828", "#2e8a44"][i % 4], k = vuelo(i);
        return i < 9 ? {nombre: "vuela" + i, en: [k.x[0][1], k.y[0][1]], z: k.z[0][1], claves: k, partes: [{nombre: `vu${i}_b`, solido: {tipo: "caja", ancho: 16, alto: 10, fondo: 8}, color: c},
            {nombre: `vu${i}_s1`, en: [-4, -10], solido: {tipo: "cilindro", radio: 2.4, alto: 2.5, lados: 8}, color: c}, {nombre: `vu${i}_s2`, en: [4, -10], solido: {tipo: "cilindro", radio: 2.4, alto: 2.5, lados: 8}, color: c}]}
            : {nombre: "vuela" + i, en: [k.x[0][1], k.y[0][1]], z: k.z[0][1], solido: {tipo: "esfera", radio: 4, divisiones: 6}, color: ["#5a9ab8", "#c84a3a", "#4aa86a"][i % 3], claves: {x: k.x, y: k.y, z: k.z}}; });
    // la pieza que viene directo a la cara
    const golpe = {nombre: "pieza_golpe", en: [60, -250], z: 380, claves: {x: K([0, 60], [GOLPE - 900, 60, "entrar"], [GOLPE, 12]), y: K([0, -250], [GOLPE - 900, -250, "entrar"], [GOLPE, -326]), z: K([0, 380], [GOLPE - 900, 380, "entrar"], [GOLPE, -18]),
        rotacion: K([0, 0], [GOLPE - 900, 0, "lineal"], [GOLPE, 340]), opacidad: K([0, 1, "mantener"], [GOLPE + 20, 0, "mantener"])},
        partes: [{nombre: "pg_b", solido: {tipo: "caja", ancho: 16, alto: 10, fondo: 8}, color: "#b8322a"}, {nombre: "pg_s1", en: [-4, -10], solido: {tipo: "cilindro", radio: 2.4, alto: 2.5, lados: 8}, color: "#b8322a"}, {nombre: "pg_s2", en: [4, -10], solido: {tipo: "cilindro", radio: 2.4, alto: 2.5, lados: 8}, color: "#b8322a"}]};
    // oscuridad del cuarto: se abre solo durante cada flash (y queda la luz de luna)
    const osc = [[0, 0.8, "mantener"]]; for (const t of [...FL, GOLPE + 20]) osc.push([t, 0, "mantener"], [t + 170, 0.8, "mantener"]);
    osc.push([GOLPE + 400, 0.92, "lineal"], [DUR, 0.78]);
    escenaPOV({n: 5, nombre: "5. El fotógrafo", dur: DUR, luz: null, cerca: 10,
        cam: {x: (t) => C(t)[0], y: (t) => C(t)[1], z: (t) => C(t)[2], gy: (t) => m.gy(t) + 0.8 * tiembla(t) - 8 * (pasa(t, GOLPE, GOLPE + 120, 0) - pasa(t, GOLPE + 120, GOLPE + 900, 0)),
            gx: (t) => m.gx(t) + 0.6 * tiembla(t + 300) + 10 * (pasa(t, GOLPE, GOLPE + 120, 0) - pasa(t, GOLPE + 120, GOLPE + 1400, 0)), gz: (t) => 14 * (pasa(t, GOLPE, GOLPE + 120, 0) - pasa(t, GOLPE + 120, GOLPE + 1600, 0.6))},
        temblor: [{desde: GOLPE, hasta: GOLPE + 900, amplitud: 22, decae: true}],
        luzEscena: {direccion: [0.1, 0.4, 1], intensidad: 0.75, ambiente: 0.5, cartones: true},
        lugares: () => [fondoNegro(), ...cuartoNinas({}), ...piezas, golpe],
        pantalla: () => [negro("oscuro", osc), flash("flash", FL, 0.3), flash("flash_golpe", [GOLPE + 20], 0.7), ...visor("visor", {aguja: K([0, 30, "suave"], [2400, -10, "suave"], [6000, 20, "suave"], [11000, -24, "suave"], [DUR, 0])}),
            negro("barrido", K([0, 0, "mantener"], [GOLPE + 30, 0, "lineal"], [GOLPE + 120, 0.55, "suave"], [GOLPE + 1600, 0]))],
        estatica: K([0, 0.07], [GOLPE, 0.07, "lineal"], [GOLPE + 60, 0.22, "suave"], [GOLPE + 1500, 0.08]),
        dialogos: [sub("Después llegó la prensa.", 700, 2700), sub("Un fotógrafo contó que\nlas piezas de juguete", 3000, 5900), sub("volaban por el cuarto…", 5900, 8200),
            sub("y que una lo golpeó en la cara,", 13800, 15800), sub("justo encima del ojo.", 15800, 17800)]});
}
