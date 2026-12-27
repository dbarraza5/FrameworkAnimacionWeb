// Fase A1 (planeacion_autoria_asistida.md): formato de escena SIMPLE -> formato del editor.
//
// Permite describir un asset o una escena en pocas lineas y obtener grupos_figuras
// (figuras RECTA por lado + pintado), eventos y configuracion de la escena, con
// validacion y mensajes claros. Modulo puro: lo usan el editor, la API y las
// herramientas de Node (herramientas/autoria.mjs).
//
// ASSET
//   {tipo: "asset", nombre, duracion?, partes: [PARTE...], eventos?: [...] (tal cual, si no es solo EventoGeneral),
//    enganches?: {"<nombre>": {parte, en?: [x, y] (relativo al origen de la parte)}}  (IA-4: puntos donde se cuelgan objetos de la escena)}
//    (el compilador agrega escena.caja: la caja del dibujo en reposo, para los planos de IA-5)
// PARTE (un grupo; se anidan con `partes`)
//   {nombre, en?: [x, y] (relativo al padre), capa?, color?, borde?, visible?, opacidad?,
//    poligono?: [[x,y]...] | rect?: [x0,y0,x1,y1] | circulo?: r | {r, ry?, lados?} | elipse?: [rx, ry]
//      | crudo?: {lista_figuras, lista_pintado} (figuras del editor tal cual), clases?: [..],
//    pivote?: [x, y], rotacion?, escala?: n | [sx, sy], sesgo_x?, sesgo_y?, recortar?: bool,
//    claves?: {prop: [[t, v, interp?]...]}, bucle?: "repetir"|"ida_vuelta"|"continuar",
//      (interp: lineal|suave|entrar|salir|mantener|rebote|elastico|rebasar|{bezier: [x1,y1,x2,y2]})
//    giro?: {desde, hasta, ms, interp?, modo?}  (atajo: claves de rotacion en bucle)
//    formas?: {clave: FORMA}  (morphing: formas de destino; claves.forma: [[t, "clave" | "", interp?]])
//    inercia?: true | {rigidez?, amortiguacion?, fuerza?, limite?, punta?}  (movimiento secundario: pendulo con resorte)
//    ik?: {hasta, punta: [x,y], objetivo, doblez?: 1|-1, orientar?, suave?: 0..1}  (cinematica inversa de 2 huesos; claves.ik_peso 0..1;
//      suave: desde esa fraccion del largo el brazo se estira cada vez menos, no queda recto de golpe)
//    claves.capa: [[t, capa]...]  (orden entre hermanos animable; siempre salta, sin interpolar)
//    oscilar?: {prop, amp, periodo (ms), fase? (0..1)} | [...]  (seno sumado a la propiedad: respirar, mecer; fase C v2, Organico.js)
//    ruido?: {prop, amp, frecuencia? (Hz), semilla?} | [...]  (ruido suave sumado: temblor, camara en mano)
//      prop: x | y | rotacion | escala | escala_x | escala_y | sesgo_x | sesgo_y | opacidad
//    parpadeo?: {cada? (ms, 3500), duracion? (ms, 160), semilla?, cerrado? (0.1)}  (aplasta escala_y sobre el pivote, a ratos)
//    expresiones?: {"<nombre>": "<forma>" | {forma?, x?, y?, rotacion?, escala_x?, escala_y?, sesgo_x?, sesgo_y?, opacidad?}}
//      (que hace esta parte en cada expresion; la elige el objeto con expresion: [[t, "<nombre>" | null, ms?]])
//    cinta?: {puntos: ["<grupo>" | ["<grupo>", [dx, dy]], ...2 o 3], grosor: g | [g0, g1, g2?]}  (banda suave entre
//      articulaciones, con tapas redondas: un brazo o una pierna sin cortes; reemplaza a la forma; lleva color/degradado)
//    relampago?: [[t, intensidad?]...]  (destello doble sumado a la opacidad: una capa de luz; fase E1 v2, Ambiente.js)
//    gestos?: [{tipo: anticipacion|estirar|aterrizar|asentarse, t, duracion?, fuerza?, prop?, amp?}]  (principios de animacion:
//      se aplasta antes de t, se estira, se aplasta al caer y rebota, o sigue un poco al detenerse; sobre su pivote; fase E2 v2)
//    clima?: {tipo: lluvia | nieve | polvo, cantidad?, zona?: [x0, y0, x1, y1], velocidad?, largo?, grosor?,
//      viento?: grados | [[t, grados]...], densidad?: 0..1 | [[t, v]...], semilla?, piso?: y, salpicar?: n}
//      (gotas, copos o motas que el motor rehace en cada cuadro; reemplaza a la forma; color, opacidad, mezcla y
//      desenfoque de la parte; varias partes a distinta capa = capas de profundidad)
//    colores?: {clave: "#color" | {color?, borde?, degradado?}}  (misma geometria, otro color: se interpola)
//    degradado?: {tipo: "lineal", de, a, colores: [[pos, color]...]} | {tipo: "radial", centro, radio, colores}
//    huecos?: [[[x, y]...] | {rect | circulo | elipse | poligono, en?}, ...]  (contornos interiores: se ve lo de atras; fase B v2)
//    suave?: true  (el contorno se dibuja curvo por los puntos medios de sus lados: sin picos; fase B v2)
//    desenfoque?: px, mezcla?: normal|suma|pantalla|multiplicar|superponer|aclarar|oscurecer  (se heredan)
//    facetas?: {luz: [x, y, z] | luces: [[t, [x, y, z]]...], detalle?, relieve?, azar?, semilla?, sombra?, luzMax?}  (low poly: triangulos con luz por cara, Facetas.js)
//    partes?: [PARTE...]}
// ESCENA
//   {tipo: "escena", nombre, duracion, profundidad?: bool, precision?: "decimal", gravedad?, eventos?: [...],
//    desenfoque?: "capa" | "sombra"  (capa: cada grupo borroso se dibuja entero en un lienzo aparte y se desenfoca de
//      verdad: conserva degradados y es mas rapido al exportar; sombra (por defecto): el metodo de siempre),
//    camara.foco?: {plano: n | [[t, n, interp?]...], fuerza?: px por unidad (4), max?: px (14)}  (profundidad de campo:
//      cada objeto con distancia: n se desenfoca segun |distancia - plano|; plano animable = cambio de foco; fase E1 v2)
//    camara?: {centro: [x,y], zoom?, tamano?: [w,h], sigue?: "<objeto>" | {objeto, suavizado?, desplazar?, limites?}, claves?, bucle?, temblor?: {desde, hasta, amplitud?, entrada?, decae?} | [...], nombre?, capa?},
//    camara.movimientos?: [{tipo: acercar|alejar|paneo|grua, desde, hasta, a?: [x, y], zoom?, arco?, curva?}]  (atajos -> claves; fase E2 v2)
//    camara.mano?: true | {amplitud?: px, velocidad?, desde?, hasta?, semilla?}  (camara en mano: vaiven suave sumado; fase E2 v2)
//    estilo.pelicula?: {grano?, vineta?, parpadeo?, rayas?, polvo?, semilla?}  (textura de cine; fase E2 v2)
//    estilo.transiciones?: [{tipo: iris|barrido|fundido, sentido: abre|cierra, desde, hasta, centro?: [fx, fy], direccion?, color?, borde?}]  (fase E2 v2)
//    tres_d?: true | {cerca?, lejos?, piso?, zbuffer?, luz?: {..., cielo?, suelo?}, niebla?: {color?, desde?, hasta?, densidad?, claves?}, contorno?: true | {color?, grosor?, umbral?}},
//    objetos: [OBJETO...], efectos?: [EFECTO...],
//    fps_animacion?: 1..60  (stop-motion: las poses cambian a ese ritmo),
//    estilo?: {paleta: [colores de oscuro a claro], tramado?: bayer2|bayer4|bayer8|ninguno, pixel?, contraste?, brillo?}  (filtro de imagen, Estilo.js),
//    dialogos?: [{quien: "<objeto>", parte?: "<parte>" (por defecto "cabeza" si existe), texto, desde, hasta, estilo?: dialogo|grito|pensamiento|narrador,
//                 velocidad?: letras/s, lado?: arriba|abajo, desplazar?: [dx, dy], posicion?: arriba|abajo}]}  (globos, Dialogos.js)
//                 estilo "texto": texto que vive EN la escena (un monitor, letras en el aire), sin globo: en: [x,y] (en el
//                 dibujo; con quien, desde el centro de su caja o de su parte), tamano (px del dibujo), color?, fuente?:
//                 sans|serif|mono, ancho? (corta lineas), alinear?: izquierda|centro|derecha, vertical?: arriba|centro|abajo
//                 (sin vertical: la primera linea centrada en en), cursor?: true, resplandor?: px, sombra?: color; en: {cuadro} lo pega a la pantalla
//    formatos?: {"<formato>": {camara?, objetos?: {"<nombre>": parche | null}, dialogos?: {"<i>": parche | null}, agregar?, ...}},
//    zona_segura?: {arriba, abajo, izquierda, derecha}  (IA-3, Formatos.js: se elige con compilar(..., {formato}))
//    pasos?: [{caminar}, {mirar}, {tomar}, {soltar}, {plano}]  (IA-5, Pasos.js: acciones de alto nivel -> claves)
//    En objetos, efectos y textos sin quien, en puede ser {cuadro: "arriba-centro" | [fx, fy], desplazar?, t?}: un punto
//    de lo que ve la camara en t (Formatos.js); se resuelve al compilar.
// OBJETO
//   instancia: {instancia: "<nombre del asset>", nombre?, en: [x,y] (pies), ancla?: [x,y],
//               escala?: n | [sx, sy], espejo?, rotacion?, plano?, capa?, borde?, fisica?: "fijo"|"rigido"|"desarmar"|{...},
//               evento?, bucle?, desfase?, version?, opacidad?, visible?,
//               pivote?: [x, y]  (gira y escala sobre ese punto y no sobre los pies (ancla); fase B v2),
//               agarre?: [[t, "<mano>" | null, [dx, dy]?]...], agarre_gira?, agarre_mezcla?: ms  (la mano que lo sostiene cambia
//                 con el tiempo; su ancla queda en la mano; null = lo suelta y vuelve a sus claves; Agarre.js),
//               estela?: true | {copias?, paso?: ms, opacidad?, desenfoque?}  (desenfoque de movimiento: copias atrasadas y
//                 transparentes debajo; en objetos sin padre; fase E2 v2, Estela.js),
//               expresion?: [[t, "<nombre>" | null, ms?]...]  (expresion de la cara: cada parte con expresiones hace lo
//                 suyo; null = neutra; ms: lo que tarda el paso, 200 por defecto; fase C v2),
//               mirar_a?: [[t, "<objeto>" | "<instancia>::<parte>" | [x, y] | null]...], mirar_ojos: {"<parte>": radio_px},
//                 mirar_mezcla?: ms  (las pupilas se corren hacia lo que mira, hasta su radio; null = al frente),
//               distancia?: n  (para camara.foco: 0 = el plano del sujeto, mas = mas lejos, menos = mas cerca),
//               acciones?: [[t, "<evento>", bucle?]...]  (desde t ms reproduce ese evento desde su comienzo; bucle por defecto true),
//               claves_partes?: {"<parte>": {rotacion|escala_x|escala_y|opacidad: [[t, v, interp?]], peso?: [[t, 0..1]]}}  (claves de una parte del asset en esta instancia; t de la escena; peso mezcla con la animacion del asset),
//               claves?: {x|y: [[t, v_pies, interp?]], ...}, repetir?,
//               padre?: "<otro objeto>" (en y claves relativos al origen del padre; hereda su movimiento),
//               girar?: false  (con padre: sigue la posicion pero no el giro del padre; un farol que cuelga derecho),
//               enganche?: "<enganche del asset del padre>" | {parte: "<parte>"}  (IA-4: va colgado de esa parte de la
//                 instancia padre y sigue sus acciones; en y claves x / y, relativos al punto del enganche),
//               desenfoque?, mezcla?,
//               paralaje?: f | {factor: f, centro?: [x, y]}  (profundidad: el objeto ve una camara amortiguada que se corre
//                 y hace zoom menos: f 0 = normal, 0.5 = lejos, 1 = fijo en pantalla; centro: donde se ve tal como esta
//                 dibujado, por defecto donde mira la camara al empezar; solo objetos sin padre),
//               sombra?: true | {luz?: [x,y] | "<objeto>", angulo?, piso?, largo?, aplastar?, opacidad?, desenfoque?, color?} | [...]}
//   dibujo:    {nombre, en, ancla?, una forma de PARTE y/o partes: [PARTE...], plano?, fisica?, claves?...}
// EFECTO
//   {tipo: explosion|tornado|disparo|viento|particulas, nombre?, en: [x,y], capa?, claves?, repetir?, ...parametros}
// Lo inverso (editor -> simple) esta en Descompilador.js.

import {TIPOS_EFECTO, MODOS_FISICA, efectoDefecto} from "../EditorEvento/Fisica";
import {expandirFacetas} from "./Facetas";
import {normalizarEstilo} from "../EditorEvento/Estilo";
import {PROPIEDADES, INTERPOLACIONES, MODOS_BUCLE, PISTA_FORMA, formasCompatibles, valorEn, puntosBezier} from "../EditorEvento/Claves";
import {GENERADORES, expandirGenerador, claveTemblor} from "./Generadores";
import {PISTA_PESO} from "../EditorEvento/Ik";
import {PROPS_ORGANICAS, PUNTOS_CINTA, TIPOS_GESTO} from "../EditorEvento/Organico";
import {expandirEstelas} from "./Estela";
import {movimientosCamara, normalizarMano, claveMano} from "./Camara";
import {TIPOS_CLIMA, contornosClima, figurasClima} from "../EditorEvento/Ambiente";
import {prepararFormato} from "./Formatos";
import {expandirPasos} from "./Pasos";
import {prepararGrupos, limitesGrupos} from "../EditorAnimacion/Miniatura";
import {compilarSolido} from "../Tres/Solidos";
const SEP_INSTANCIA = "::";   // partes de una instancia en el motor: "<objeto>::<parte>" (GestionEvento.SEPARADOR_INSTANCIA)

const FORMAS = ["poligono", "rect", "circulo", "elipse"];

// ---------------- 3D proyectado (documento/planeacion_3d.md) ----------------
// escena tres_d: true | {cerca?, lejos?}; objetos, partes y efectos: z (+ = mas lejos) y claves.z;
// camara: z, giro_x, giro_y, giro_z, fov, mira ([x, y, z] o un objeto) y sus claves.
const CAMPOS_CAMARA_3D = ["z", "giro_x", "giro_y", "giro_z", "fov"];
const SOLO_CAMARA_3D = ["giro_x", "giro_y", "giro_z", "fov"];
// z (profundidad) y, fase 2, rot_x / rot_y (giro 3D sobre el ancla), dorso y cara
const VALORES_3D = {dorso: ["espejo", "oculto"], cara: ["frente", "atras"]};
const CAMPOS_SOLIDO = ["tipo", "ancho", "alto", "fondo", "radio", "lados", "divisiones", "cuadros", "colores", "forma", "caras", "alturas", "picos", "ruido", "bandas", "roca", "vertices", "doble_cara", "invertir"];
function compilarContorno(v, E, donde) {
    if (v === false) return false;
    if (v === true) return true;
    if (!v || typeof v !== "object" || Array.isArray(v)) { E.error(donde, "contorno es true, false o {color?, grosor?, umbral?}"); return undefined; }
    const malos = Object.keys(v).filter((k) => !["color", "grosor", "umbral"].includes(k));
    if (malos.length) E.error(donde, `contorno: campos desconocidos ${malos.join(", ")} (validos: color, grosor, umbral)`);
    const r = {};
    if (v.color !== undefined) { if (typeof v.color !== "string") E.error(donde, "contorno.color es un color"); else r.color = v.color; }
    if (v.grosor !== undefined) { if (!num(v.grosor) || v.grosor <= 0) E.error(donde, "contorno.grosor es un numero mayor que 0"); else r.grosor = v.grosor; }
    if (v.umbral !== undefined) { if (!num(v.umbral) || v.umbral < 0 || v.umbral > 180) E.error(donde, "contorno.umbral es un angulo de 0 a 180 grados"); else r.umbral = v.umbral; }
    return Object.keys(r).length ? r : true;
}
function compilarNiebla(nb, E) {
    const d = "escena › tres_d.niebla";
    if (!nb || typeof nb !== "object" || Array.isArray(nb)) { E.error(d, "niebla es {color?, desde?, hasta?, densidad?, claves?}"); return null; }
    const malos = Object.keys(nb).filter((k) => !["color", "desde", "hasta", "densidad", "claves"].includes(k));
    if (malos.length) E.error(d, `campos desconocidos ${malos.join(", ")} (validos: color, desde, hasta, densidad, claves)`);
    const r = {};
    if (nb.color !== undefined) { if (typeof nb.color !== "string") E.error(d, "color es un color"); else r.color = nb.color; }
    for (const k of ["desde", "hasta"]) if (nb[k] !== undefined) {
        if (!num(nb[k]) || nb[k] < 0) E.error(d, `${k} es una distancia >= 0`);
        else r[k] = nb[k];
    }
    if (r.desde !== undefined && r.hasta !== undefined && r.hasta <= r.desde) E.error(d, "hasta tiene que ser mayor que desde");
    if (nb.densidad !== undefined) { if (!num(nb.densidad) || nb.densidad < 0 || nb.densidad > 1) E.error(d, "densidad va de 0 a 1"); else r.densidad = nb.densidad; }
    if (nb.claves !== undefined) {
        const cl = {};
        for (const [k, lista] of Object.entries(nb.claves || {})) {
            if (!["desde", "hasta", "densidad"].includes(k)) { E.error(d, `claves.${k}: solo desde, hasta o densidad`); continue; }
            if (!Array.isArray(lista) || !lista.length) { E.error(d, `claves.${k} es una lista de [t, valor, interp?]`); continue; }
            const pista = [];
            for (const c of lista) {
                if (!Array.isArray(c) || !num(c[0]) || !num(c[1])) { E.error(d, `clave de ${k} invalida: ${JSON.stringify(c)}`); continue; }
                pista.push({t: Math.round(c[0]), v: c[1], interp: normalizarInterp(c[2], E, d)});
            }
            if (pista.length) cl[k] = pista.sort((a, b) => a.t - b.t);
        }
        if (Object.keys(cl).length) r.claves = cl;
    }
    return r;
}
function aplicarZ(g, p, E, donde) {
    const t = {};
    if (p.z !== undefined) {
        if (!num(p.z)) E.error(donde, "z es un numero (profundidad en 3D: + = mas lejos de la camara)");
        else if (p.z !== 0) t.z = p.z;
    }
    if (p.escala_z !== undefined) {
        if (!num(p.escala_z)) E.error(donde, "escala_z es un numero (escala en profundidad Z)");
        else if (p.escala_z !== 1) t.escala_z = p.escala_z;
    }
    for (const k of ["rot_x", "rot_y"]) if (p[k] !== undefined) {
        if (!num(p[k])) E.error(donde, `${k} es un numero (grados de giro 3D)`);
        else if (p[k] !== 0) t[k] = p[k];
    }
    for (const k of Object.keys(VALORES_3D)) if (p[k] !== undefined) {
        if (!VALORES_3D[k].includes(p[k])) E.error(donde, `${k} es ${VALORES_3D[k].map((v) => `"${v}"`).join(" o ")}`);
        else t[k] = p[k];
    }
    if (p.sin_niebla !== undefined) {
        if (typeof p.sin_niebla !== "boolean") E.error(donde, "sin_niebla es true o false");
        else if (p.sin_niebla) t.sin_niebla = true;
    }
    if (p.contorno !== undefined) {
        const c = compilarContorno(p.contorno, E, donde);
        if (c !== undefined) t.contorno = c;
    }
    // pantalla: el objeto (y sus partes) no pasa por la camara 3D: rotulos, velos, rayas de VHS
    if (p.pantalla !== undefined) {
        if (p.pantalla !== true && p.pantalla !== false) E.error(donde, "pantalla es true (el objeto se dibuja en la pantalla, sin la camara 3D)");
        else if (p.pantalla) t.pantalla = true;
    }
    // fase 4: piso (franjas de carton que reciben las sombras) y sombra3d (sombra sobre el piso)
    if (p.piso !== undefined) {
        if (p.piso !== true && p.piso !== false) E.error(donde, "piso es true (este objeto hace de piso: las sombras 3D se dibujan encima)");
        else if (p.piso) t.piso = true;
    }
    if (p.sombra3d !== undefined && p.sombra3d !== false) {
        const s = p.sombra3d === true ? {} : p.sombra3d;
        if (!s || typeof s !== "object" || Array.isArray(s)) E.error(donde, "sombra3d es true o {opacidad?, color?, desenfoque?, piso?}");
        else {
            const malos = Object.keys(s).filter((k) => !["opacidad", "color", "desenfoque", "piso"].includes(k));
            if (malos.length) E.error(donde, `sombra3d: campos desconocidos ${malos.join(", ")} (validos: opacidad, color, desenfoque, piso)`);
            for (const k of ["opacidad", "desenfoque", "piso"]) if (s[k] !== undefined && !num(s[k])) E.error(donde, `sombra3d.${k} es un numero`);
            if (s.color !== undefined && typeof s.color !== "string") E.error(donde, "sombra3d.color es un color");
            t.sombra = {...s};
        }
    }
    if (Object.keys(t).length) g.tres_d = {...(g.tres_d || {}), ...t};
}
function soloCamara3d(claves, E, donde) {
    if (!claves || typeof claves !== "object") return;
    for (const k of SOLO_CAMARA_3D) if (claves[k] !== undefined) E.error(donde, `claves.${k} es solo de la camara (va en camara: {claves: {${k}: [...]}})`);
}
function compilarEscena3d(def, gcam, porNombre, grupos, E) {
    const t = def && def.tres_d;
    const usa = grupos.some((g) => g.tres_d || (g.claves && Object.keys(g.claves).some((k) => PROPIEDADES[k] && PROPIEDADES[k].tres_d)));
    if (t === undefined || t === false) {
        if (usa) E.aviso("escena", "hay campos 3D (z, giros, fov, mira) pero la escena no tiene tres_d: no hacen nada (pone tres_d: true)");
        return null;
    }
    if (t !== true && (!t || typeof t !== "object" || Array.isArray(t))) { E.error("escena", "tres_d es true o {cerca?, lejos?}"); return null; }
    const r = {};
    if (t !== true) {
        const malos = Object.keys(t).filter((k) => !["cerca", "lejos", "luz", "piso", "zbuffer", "niebla", "contorno"].includes(k));
        if (malos.length) E.error("escena", `tres_d: campos desconocidos ${malos.join(", ")} (validos: cerca, lejos, luz, piso, zbuffer, niebla, contorno; la camara 3D va en camara)`);
        if (t.zbuffer !== undefined) {
            if (typeof t.zbuffer !== "boolean") E.error("escena", "tres_d.zbuffer es true o false");
            else if (t.zbuffer) r.zbuffer = true;
        }
        if (t.piso !== undefined) { if (!num(t.piso)) E.error("escena", "tres_d.piso es la altura (y) del piso donde caen las sombras 3D"); else r.piso = t.piso; }
        for (const k of ["cerca", "lejos"]) if (t[k] !== undefined) {
            if (!num(t[k]) || t[k] <= 0) E.error("escena", `tres_d.${k} es una distancia positiva`);
            else r[k] = t[k];
        }
        if (r.cerca && r.lejos && r.lejos <= r.cerca) E.error("escena", "tres_d: lejos tiene que ser mayor que cerca");
        if (t.luz !== undefined) {
            const luz = compilarLuz(t.luz, E);
            if (luz) r.luz = luz;
        }
        if (t.niebla !== undefined) {
            const nb = compilarNiebla(t.niebla, E);
            if (nb) r.niebla = nb;
        }
        if (t.contorno !== undefined) {
            const ct = compilarContorno(t.contorno, E, "escena › tres_d");
            if (ct !== undefined && ct !== false) r.contorno = ct;
        }
    }
    if (!r.zbuffer) avisarSolidosQueSeAtraviesan(grupos, E);
    // mira: el nombre de un objeto -> el nombre de su grupo
    const m = gcam.tres_d && gcam.tres_d.mira;
    if (typeof m === "string") {
        const g = porNombre.get(m);
        if (!g) E.error("camara", `mira: "${m}" no es un objeto de la escena`);
        else gcam.tres_d.mira = g.nombre;
    }
    return r;
}
// fase 4: dos objetos de primer nivel con solido que se atraviesan se pueden ordenar mal (el pintor
// ordena por objeto). Solo mira objetos quietos y sin giro 3D (sus cajas en la pose de reposo).
function cajaSolido3d(g) {
    const s = g.tres_d && g.tres_d.solido, t = g.transformacion || {};
    if (!s || s.tipo === "suelo" || s.tipo === "terreno") return null;
    if (g.claves && ["x", "y", "z", "rot_x", "rot_y", "rotacion", "escala_x", "escala_y"].some((k) => g.claves[k])) return null;
    if (g.tres_d.rot_x || g.tres_d.rot_y || t.rotacion) return null;
    let x0, x1, y0, y1, z0, z1;
    if (s.tipo === "caja") { x0 = -s.ancho / 2; x1 = s.ancho / 2; y0 = -s.alto; y1 = 0; z0 = -s.fondo / 2; z1 = s.fondo / 2; }
    else if (s.tipo === "cilindro") { x0 = z0 = -s.radio; x1 = z1 = s.radio; y0 = -s.alto; y1 = 0; }
    else if (s.tipo === "esfera") { x0 = z0 = -s.radio; x1 = z1 = s.radio; y0 = -2 * s.radio; y1 = 0; }
    else if (s.tipo === "extruir" && Array.isArray(s.forma)) {
        const xs = s.forma.map((p) => p[0]), ys = s.forma.map((p) => p[1]);
        x0 = Math.min(...xs); x1 = Math.max(...xs); y0 = Math.min(...ys); y1 = Math.max(...ys); z0 = -s.fondo / 2; z1 = s.fondo / 2;
    } else if (s.tipo === "malla" && Array.isArray(s.vertices) && s.vertices.length) {
        const xs = s.vertices.map((p) => p[0]), ys = s.vertices.map((p) => p[1]), zs = s.vertices.map((p) => p[2]);
        x0 = Math.min(...xs); x1 = Math.max(...xs); y0 = Math.min(...ys); y1 = Math.max(...ys); z0 = Math.min(...zs); z1 = Math.max(...zs);
    } else return null;
    const ex = Math.abs(num(t.escala_x) ? t.escala_x : 1), ey = Math.abs(num(t.escala_y) ? t.escala_y : 1);
    const ez = Math.abs(num(g.tres_d.escala_z) ? g.tres_d.escala_z : ex);
    const px = g.cx + (t.ancla_x || 0), py = g.cy + (t.ancla_y || 0), pz = num(g.tres_d.z) ? g.tres_d.z : 0;
    return {x0: px + x0 * ex, x1: px + x1 * ex, y0: py + y0 * ey, y1: py + y1 * ey, z0: pz + z0 * ez, z1: pz + z1 * ez};
}
function avisarSolidosQueSeAtraviesan(grupos, E) {
    const cajas = grupos.filter((g) => g.nodo_padre === "root").map((g) => ({g, c: cajaSolido3d(g)})).filter((x) => x.c);
    const MARGEN = 1;
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i].c, b = cajas[j].c;
        if (a.x0 + MARGEN < b.x1 && b.x0 + MARGEN < a.x1 && a.y0 + MARGEN < b.y1 && b.y0 + MARGEN < a.y1 && a.z0 + MARGEN < b.z1 && b.z0 + MARGEN < a.z1)
            E.aviso(`objeto ${cajas[i].g.nombre}`, `su solido atraviesa al de "${cajas[j].g.nombre}": en 3D el orden de dibujo puede fallar (conviene separarlos o hacerlos partes de un mismo objeto)`);
    }
}

// fase 3: luz de los solidos. {direccion?: [x, y, z] (hacia donde va), color?, intensidad?, ambiente?,
// claves?: {direccion: [[t, [x, y, z], interp?]], intensidad: [[t, v, interp?]], ambiente: [...]}}
const vec3 = (v) => Array.isArray(v) && v.length === 3 && v.every(num);
function compilarLuz(l, E) {
    const d = "escena › tres_d.luz";
    if (!l || typeof l !== "object" || Array.isArray(l)) { E.error(d, "luz es {direccion?: [x, y, z], color?, intensidad?, ambiente?, claves?}"); return null; }
    const malos = Object.keys(l).filter((k) => !["direccion", "color", "intensidad", "ambiente", "claves", "cartones", "cielo", "suelo"].includes(k));
    if (malos.length) E.error(d, `campos desconocidos ${malos.join(", ")}`);
    const r = {};
    // cartones: true -> la luz tambien oscurece los cartones (dibujos planos), no solo los solidos
    if (l.cartones !== undefined) { if (typeof l.cartones !== "boolean") E.error(d, "cartones es true o false"); else if (l.cartones) r.cartones = true; }
    if (l.direccion !== undefined) { if (!vec3(l.direccion) || l.direccion.every((v) => v === 0)) E.error(d, "direccion es [x, y, z] (hacia donde va la luz; y + = hacia abajo)"); else r.direccion = [...l.direccion]; }
    if (l.color !== undefined) { if (typeof l.color !== "string") E.error(d, "color es un color (\"#fff4e0\")"); else r.color = l.color; }
    for (const k of ["cielo", "suelo"]) if (l[k] !== undefined) { if (typeof l[k] !== "string") E.error(d, `${k} es un color (luz hemisferica)`); else r[k] = l[k]; }
    for (const k of ["intensidad", "ambiente"]) if (l[k] !== undefined) { if (!num(l[k]) || l[k] < 0) E.error(d, `${k} es un numero >= 0`); else r[k] = l[k]; }
    if (l.claves !== undefined) {
        const cl = {};
        for (const [k, lista] of Object.entries(l.claves || {})) {
            if (!["direccion", "intensidad", "ambiente"].includes(k)) { E.error(d, `claves.${k}: solo direccion, intensidad o ambiente`); continue; }
            if (!Array.isArray(lista) || !lista.length) { E.error(d, `claves.${k} es una lista de [t, valor, interp?]`); continue; }
            const pista = [];
            for (const c of lista) {
                if (!Array.isArray(c) || !num(c[0]) || !(k === "direccion" ? vec3(c[1]) : num(c[1]))) { E.error(d, `clave de ${k} invalida: ${JSON.stringify(c)}`); continue; }
                pista.push({t: Math.round(c[0]), v: k === "direccion" ? [...c[1]] : c[1], interp: normalizarInterp(c[2], E, d)});
            }
            if (pista.length) cl[k] = pista.sort((a, b) => a.t - b.t);
        }
        if (Object.keys(cl).length) r.claves = cl;
    }
    return r;
}
function camara3dDe(cam, gcam, E) {
    const t = {};
    for (const k of CAMPOS_CAMARA_3D) if (cam[k] !== undefined) {
        if (!num(cam[k])) { E.error("camara", `${k} es un numero`); continue; }
        if (k === "fov" && !(cam[k] >= 1 && cam[k] <= 170)) { E.error("camara", "fov (campo de vision, grados) va de 1 a 170"); continue; }
        t[k] = cam[k];
    }
    if (cam.mira !== undefined) {
        const ok = typeof cam.mira === "string" || (Array.isArray(cam.mira) && cam.mira.length === 3 && cam.mira.every(num));
        if (!ok) E.error("camara", "mira es [x, y, z] o el nombre de un objeto");
        else t.mira = Array.isArray(cam.mira) ? [...cam.mira] : cam.mira;
        if (cam.giro_x !== undefined || cam.giro_y !== undefined) E.aviso("camara", "con mira, giro_x y giro_y se calculan solos (se ignoran)");
    }
    if (Object.keys(t).length) gcam.tres_d = t;
}

// Valida una interpolacion: nombre conocido o {bezier: [x1, y1, x2, y2]} / [x1, y1, x2, y2]
function normalizarInterp(raw, E, donde) {
    if (raw === undefined || raw === null) return "lineal";
    if (typeof raw === "string") {
        if (INTERPOLACIONES[raw]) return raw;
        E.error(donde, `interpolacion "${raw}" desconocida (validas: ${Object.keys(INTERPOLACIONES).join(", ")}, o {bezier: [x1, y1, x2, y2]})`);
        return "lineal";
    }
    const bz = puntosBezier(raw);
    if (bz) return {bezier: [...bz]};
    E.error(donde, `interpolacion invalida ${JSON.stringify(raw)} (validas: ${Object.keys(INTERPOLACIONES).join(", ")}, o {bezier: [x1, y1, x2, y2]} con x1 y x2 en 0..1)`);
    return "lineal";
}
class Errores {
    constructor() { this.errores = []; this.avisos = []; }
    error(donde, msj) { this.errores.push(`${donde}: ${msj}`); }
    aviso(donde, msj) { this.avisos.push(`${donde}: ${msj}`); }
}

const num = (v) => typeof v === "number" && Number.isFinite(v);
const par = (v) => Array.isArray(v) && v.length === 2 && num(v[0]) && num(v[1]);

// ---------------- geometria ----------------
function puntosDeForma(p, E, donde) {
    if (p.poligono !== undefined) {
        if (!Array.isArray(p.poligono) || p.poligono.length < 3 || !p.poligono.every(par)) {
            E.error(donde, "poligono necesita al menos 3 puntos [x, y]");
            return null;
        }
        return p.poligono.map(([x, y]) => [x, y]);
    }
    if (p.rect !== undefined) {
        if (!Array.isArray(p.rect) || p.rect.length !== 4 || !p.rect.every(num)) { E.error(donde, "rect es [x0, y0, x1, y1]"); return null; }
        const [x0, y0, x1, y1] = p.rect;
        return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    }
    if (p.circulo !== undefined || p.elipse !== undefined) {
        let rx, ry, n;
        if (p.elipse !== undefined) {
            if (!par(p.elipse)) { E.error(donde, "elipse es [rx, ry]"); return null; }
            [rx, ry] = p.elipse; n = 16;
        } else if (num(p.circulo)) { rx = ry = p.circulo; n = 14; }
        else if (p.circulo && num(p.circulo.r)) { rx = p.circulo.r; ry = num(p.circulo.ry) ? p.circulo.ry : rx; n = p.circulo.lados || 14; }
        else { E.error(donde, "circulo es un radio o {r, ry?, lados?}"); return null; }
        const pts = [];
        for (let i = 0; i < n; i++) {
            const a = i / n * 2 * Math.PI;
            pts.push([Math.round(rx * Math.cos(a) * 100) / 100, Math.round(ry * Math.sin(a) * 100) / 100]);
        }
        return pts;
    }
    return null;
}

// Poligono cerrado: una RECTA por lado; el pintado recorre el PUNTO1 de cada recta.
function figurasDePoligono(pts, prefijo = "") {
    const lista_figuras = [], contorno = [];
    pts.forEach((a, i) => {
        const b = pts[(i + 1) % pts.length];
        const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
        const nombre = prefijo + "frec" + i;
        lista_figuras.push({nombre, tipo_figura: "RECTA",
            atributos: {x1: a[0] - cx, y1: a[1] - cy, x2: b[0] - cx, y2: b[1] - cy, cx, cy}});
        contorno.push({nombre, componente: "PUNTO1"});
    });
    return {lista_figuras, contorno};
}

function grupoBase(nombre, padre, cx, cy, capa) {
    return {nombre, nodo_padre: padre, visible: true, color: "#2b2b2b", cx, cy, capa, clases: [],
        lista_figuras: [], lista_pintado: [{color: "#000000", visible: true, elementos: [[]]}]};
}

// claves {prop: [[t, v, interp?]]} -> {prop: [{t, v, interp}]} (ordenadas), con validacion
function compilarClaves(claves, E, donde, ajuste) {
    if (!claves) return null;
    const r = {};
    for (const prop of Object.keys(claves)) {
        const esForma = prop === PISTA_FORMA;
        if (!PROPIEDADES[prop] && !esForma && prop !== PISTA_PESO) { E.error(donde, `propiedad animable desconocida "${prop}" (validas: ${[...Object.keys(PROPIEDADES), PISTA_FORMA, PISTA_PESO].join(", ")})`); continue; }
        const lista = claves[prop];
        if (!Array.isArray(lista) || !lista.length) { E.error(donde, `claves.${prop} debe ser una lista de [t, valor, interp?]`); continue; }
        const pista = [];
        for (const k of lista) {
            if (esForma) {
                if (!Array.isArray(k) || !num(k[0]) || typeof k[1] !== "string") { E.error(donde, `clave de forma invalida: ${JSON.stringify(k)} (se espera [t_ms, "nombre de la parte con la forma", interp?])`); continue; }
            } else if (!Array.isArray(k) || !num(k[0]) || !num(k[1])) { E.error(donde, `clave de ${prop} invalida: ${JSON.stringify(k)} (se espera [t_ms, valor, interp?])`); continue; }
            let interp = normalizarInterp(k[2], E, donde);
            // capa (fase A de mejoras v2): un orden no se interpola, salta en cada clave
            if (PROPIEDADES[prop] && PROPIEDADES[prop].salta) {
                if (k[2] !== undefined && k[2] !== "mantener") E.aviso(donde, `claves.${prop}: siempre salta (se ignora la interpolacion "${k[2]}")`);
                interp = "mantener";
            }
            pista.push({t: Math.round(k[0]), v: ajuste && !esForma ? ajuste(prop, k[1]) : k[1], interp});
        }
        pista.sort((a, b) => a.t - b.t);
        for (let i = 1; i < pista.length; i++) if (pista[i].t === pista[i - 1].t) E.error(donde, `dos claves de ${prop} en t=${pista[i].t}`);
        if (pista.length) r[prop] = pista;
    }
    return Object.keys(r).length ? r : null;
}

function aplicarComunes(g, p, E, donde) {
    aplicarEstilo(g, p, E, donde);
    aplicarZ(g, p, E, donde);
    soloCamara3d(p.claves, E, donde);
    if (p.forma_color === true) g.forma_color = true;     // (lo escribe el descompilador)
    if (p.inercia !== undefined) {                         // fase 3 de capacidades (movimiento secundario)
        const i = p.inercia === true ? {} : p.inercia;
        const CAMPOS = ["rigidez", "amortiguacion", "fuerza", "limite", "punta"];
        if (!i || typeof i !== "object" || Array.isArray(i)) E.error(donde, "inercia es true o {rigidez?: Hz, amortiguacion?: 0..1, fuerza?, limite?: grados, punta?: [x, y]}");
        else {
            const malos = Object.keys(i).filter((k) => !CAMPOS.includes(k));
            if (malos.length) E.error(donde, `inercia: campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS.join(", ")})`);
            for (const k of ["rigidez", "amortiguacion", "fuerza", "limite"]) if (i[k] !== undefined && !num(i[k])) E.error(donde, `inercia.${k} es un numero`);
            if (i.rigidez !== undefined && num(i.rigidez) && i.rigidez <= 0) E.error(donde, "inercia.rigidez (Hz) tiene que ser mayor que 0");
            if (i.punta !== undefined && !par(i.punta)) E.error(donde, "inercia.punta es [x, y]");
            g.inercia = {...i};
            if (!p.pivote) E.aviso(donde, "inercia sin pivote: la parte cuelga de su origen (pone pivote: [x, y] donde se sujeta)");
        }
    }
    compilarOrganico(g, p, E, donde);
    if (p.ik !== undefined) {                              // fase 2 de capacidades (se valida al final: validarIk)
        const k = p.ik;
        if (!k || typeof k !== "object" || typeof k.hasta !== "string" || typeof k.objetivo !== "string") E.error(donde, "ik es {hasta: \"<segundo hueso>\", punta: [x, y], objetivo: \"<grupo>\", doblez?: 1 | -1, orientar?: \"<grupo>\"}");
        else if (k.punta !== undefined && !par(k.punta)) E.error(donde, "ik.punta es [x, y] (en coordenadas del segundo hueso)");
        else if (k.doblez !== undefined && k.doblez !== 1 && k.doblez !== -1) E.error(donde, "ik.doblez es 1 o -1");
        else if (k.suave !== undefined && !(num(k.suave) && k.suave > 0 && k.suave < 1)) E.error(donde, "ik.suave es un numero entre 0 y 1 (0.9: desde el 90 % del largo el brazo se estira cada vez menos)");
        else g.ik = {hasta: k.hasta, punta: k.punta || [0, 0], objetivo: k.objetivo, ...(k.doblez ? {doblez: k.doblez} : {}), ...(k.orientar ? {orientar: k.orientar} : {}), ...(k.suave ? {suave: k.suave} : {})};
    }
    if (p.visible === false) g.visible = false;
    if (num(p.opacidad)) g.opacidad = Math.max(0, Math.min(1, p.opacidad));
    for (const sk of ["sesgo_x", "sesgo_y"]) {
        if (p[sk] !== undefined && (!num(p[sk]) || p[sk] < -85 || p[sk] > 85)) E.error(donde, `${sk} es un angulo en grados entre -85 y 85`);
    }
    const tieneT = p.pivote || num(p.rotacion) || p.escala !== undefined || num(p.sesgo_x) || num(p.sesgo_y) || p.giro
        || (p.claves && ["rotacion", "escala_x", "escala_y", "sesgo_x", "sesgo_y"].some((k) => p.claves[k]));
    if (tieneT) {
        const esc = Array.isArray(p.escala) ? p.escala : [p.escala ?? 1, p.escala ?? 1];
        const piv = p.pivote ? p.pivote : [0, 0];
        if (p.pivote && !par(p.pivote)) E.error(donde, "pivote es [x, y]");
        g.transformacion = {rotacion: num(p.rotacion) ? p.rotacion : 0, escala_x: esc[0], escala_y: esc[1],
            ...(num(p.sesgo_x) && p.sesgo_x !== 0 ? {sesgo_x: p.sesgo_x} : {}),
            ...(num(p.sesgo_y) && p.sesgo_y !== 0 ? {sesgo_y: p.sesgo_y} : {}),
            ancla_x: piv[0] || 0, ancla_y: piv[1] || 0};
    }
    let claves = compilarClaves(p.claves, E, donde);
    if (p.giro) {
        const gi = p.giro;
        if (!num(gi.desde) || !num(gi.hasta) || !num(gi.ms)) E.error(donde, "giro es {desde, hasta, ms, interp?, modo?}");
        else {
            claves = {...(claves || {}), rotacion: [{t: 0, v: gi.desde, interp: gi.interp || "lineal"}, {t: gi.ms, v: gi.hasta, interp: gi.interp || "lineal"}]};
            p = {...p, bucle: p.bucle || gi.modo || "repetir"};
        }
    }
    if (claves) g.claves = claves;
    if (p.bucle) {
        if (!MODOS_BUCLE[p.bucle]) E.error(donde, `bucle "${p.bucle}" desconocido (validos: ${Object.keys(MODOS_BUCLE).join(", ")})`);
        else if (p.bucle !== "mantener") g.claves_bucle = p.bucle;
    }
}

// degradado: {tipo: "lineal", de: [x,y], a: [x,y], colores: [[pos 0..1, color]...]}
//         o  {tipo: "radial", centro: [x,y], radio, radio_ini?, colores}   (coordenadas de la parte)
function compilarDegradado(d, E, donde) {
    if (d === undefined) return null;
    const malo = (m) => { E.error(donde, `degradado: ${m}`); return null; };
    if (!d || typeof d !== "object") return malo("es {tipo: lineal|radial, ..., colores: [[pos, color]...]}");
    if (!Array.isArray(d.colores) || d.colores.length < 2 || !d.colores.every((c) => Array.isArray(c) && num(c[0]) && typeof c[1] === "string")) {
        return malo("colores es una lista de al menos 2 [posicion 0..1, \"#color\"]");
    }
    const colores = d.colores.map(([p, c]) => [Math.max(0, Math.min(1, p)), c]);
    if (d.tipo === "radial") {
        if (d.centro !== undefined && !par(d.centro)) return malo("centro es [x, y]");
        if (!num(d.radio)) return malo("radial necesita radio");
        return {tipo: "radial", centro: d.centro || [0, 0], radio: d.radio, ...(num(d.radio_ini) ? {radio_ini: d.radio_ini} : {}), colores};
    }
    if (d.tipo !== undefined && d.tipo !== "lineal") return malo(`tipo "${d.tipo}" desconocido (lineal o radial)`);
    if (!par(d.de) || !par(d.a)) return malo("lineal necesita de: [x, y] y a: [x, y]");
    return {tipo: "lineal", de: d.de, a: d.a, colores};
}

// Fase 4 de capacidades: sombra proyectada de un objeto de escena.
//   sombra: true | {luz?: [x, y] | "<objeto>", alcance?, angulo?, piso?, largo?, aplastar?, opacidad?, desenfoque?, color?} | [ ...varias luces ]
// piso por defecto: donde estan los pies del objeto (en[1]).
const CAMPOS_SOMBRA = ["luz", "angulo", "piso", "largo", "aplastar", "opacidad", "desenfoque", "color", "alcance"];
function compilarSombra(v, pieY, E, donde) {
    if (v === undefined || v === false) return null;
    const lista = Array.isArray(v) ? v : [v === true ? {} : v];
    const r = [];
    lista.forEach((s, i) => {
        const d = lista.length > 1 ? `${donde} › sombra #${i}` : `${donde} › sombra`;
        if (!s || typeof s !== "object" || Array.isArray(s)) { E.error(d, "sombra es true, {luz?, angulo?, piso?, largo?, aplastar?, opacidad?, desenfoque?, color?} o una lista de esas"); return; }
        const malos = Object.keys(s).filter((k) => !CAMPOS_SOMBRA.includes(k));
        if (malos.length) E.error(d, `campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS_SOMBRA.join(", ")})`);
        if (s.luz !== undefined && !par(s.luz) && typeof s.luz !== "string") E.error(d, "luz es [x, y] o el nombre de un objeto de la escena");
        for (const k of ["angulo", "piso", "largo", "aplastar", "opacidad", "desenfoque", "alcance"]) if (s[k] !== undefined && !num(s[k])) E.error(d, `${k} es un numero`);
        if (s.color !== undefined && typeof s.color !== "string") E.error(d, "color es un texto (\"#000000\")");
        r.push({piso: pieY, ...s});
    });
    return r.length ? r : null;
}

// las luces de las sombras nombran objetos que existen
function validarSombras(grupos, E) {
    const nombres = new Set(grupos.map((g) => g.nombre));
    for (const g of grupos) for (const s of g.sombra || []) if (typeof s.luz === "string" && !nombres.has(s.luz)) E.error(g.nombre, `sombra: la luz "${s.luz}" no es un objeto de la escena`);
}

// desenfoque (px) y mezcla (modo de fusion): se heredan a las partes hijas.
const MEZCLAS = ["normal", "suma", "pantalla", "multiplicar", "superponer", "aclarar", "oscurecer"];
function aplicarEstilo(g, p, E, donde) {
    if (p.desenfoque !== undefined) {
        if (!num(p.desenfoque) || p.desenfoque < 0) E.error(donde, "desenfoque es un numero de px (>= 0)");
        else if (p.desenfoque > 0) g.desenfoque = p.desenfoque;
    }
    if (p.mezcla !== undefined) {
        if (!MEZCLAS.includes(p.mezcla)) E.error(donde, `mezcla "${p.mezcla}" desconocida (validas: ${MEZCLAS.join(", ")})`);
        else if (p.mezcla !== "normal") g.mezcla = p.mezcla;
    }
    if (p.recortar !== undefined) {
        if (typeof p.recortar !== "boolean") E.error(donde, "recortar es true o false (mascara de recorte para las partes hijas)");
        else if (p.recortar) g.recortar = true;
    }
}

// Forma de una parte (o de un objeto dibujado) -> figuras y pintado del grupo.
// `crudo: {lista_figuras, lista_pintado}` copia figuras del editor tal cual (lo usa el
// descompilador para lo que no es un poligono simple: circulos, varios contornos...).
// Devuelve true si el grupo quedo con algo dibujado.
function aplicarForma(g, p, E, donde) {
    if (Array.isArray(p.clases) && p.clases.length) g.clases = [...p.clases];
    const formas = FORMAS.filter((f) => p[f] !== undefined);
    if (p.crudo !== undefined) formas.push("crudo");
    if (p.solido !== undefined) formas.push("solido");
    if (formas.length > 1) E.error(donde, `una parte tiene una sola forma (tiene ${formas.join(", ")}); usa partes hijas para combinar`);
    // 3D, fase 3: solido (caja, cilindro, esfera, suelo, extruir; Tres/Solidos.js). Se guarda la
    // definicion con su color en tres_d.solido; las caras las arma el motor al dibujar
    if (p.solido !== undefined) {
        const s = p.solido;
        const malos = s && typeof s === "object" ? Object.keys(s).filter((k) => !CAMPOS_SOLIDO.includes(k)) : [];
        if (malos.length) E.error(donde, `solido: campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS_SOLIDO.join(", ")})`);
        const def = s && typeof s === "object" ? {...JSON.parse(JSON.stringify(s)), color: p.color || "#888888"} : s;
        const {caras, errores} = compilarSolido(def, p.color || "#888888");
        errores.forEach((x) => E.error(donde, x));
        if (p.degradado !== undefined) E.aviso(donde, "un solido no usa degradado (la luz le da el sombreado)");
        if (caras.length) g.tres_d = {...(g.tres_d || {}), solido: def};
        if (p.borde) g.color = p.borde;
        return caras.length > 0;
    }
    if (p.crudo !== undefined) {
        const c = p.crudo;
        if (!c || !Array.isArray(c.lista_figuras) || !Array.isArray(c.lista_pintado)) { E.error(donde, "crudo es {lista_figuras, lista_pintado}"); return false; }
        g.lista_figuras = JSON.parse(JSON.stringify(c.lista_figuras));
        g.lista_pintado = JSON.parse(JSON.stringify(c.lista_pintado));
        if (p.borde) g.color = p.borde;
        return g.lista_figuras.length > 0;
    }
    const pts = puntosDeForma(p, E, donde);
    if (pts) {
        const {lista_figuras, contorno} = figurasDePoligono(pts);
        g.lista_figuras = lista_figuras;
        g.lista_pintado = [{color: p.color || "#888888", visible: true, elementos: [contorno]}];
        // fase B de mejoras v2: huecos (contornos interiores, relleno par-impar) y contorno suave
        if (p.huecos !== undefined) {
            const hs = Array.isArray(p.huecos) ? p.huecos : null;
            if (!hs || !hs.length) E.error(donde, "huecos es una lista de contornos: [[x, y], ...] o {rect | circulo | elipse | poligono, en?}");
            else hs.forEach((h, k) => {
                const dd = `${donde} › huecos[${k}]`;
                let hp = null;
                if (Array.isArray(h)) {
                    if (h.length >= 3 && h.every(par)) hp = h.map(([x, y]) => [x, y]);
                    else E.error(dd, "un hueco necesita al menos 3 puntos [x, y]");
                } else if (h && typeof h === "object") {
                    const pp = puntosDeForma(h, E, dd), off = h.en === undefined ? [0, 0] : h.en;
                    if (!par(off)) E.error(dd, "en es [x, y]");
                    else if (pp) hp = pp.map(([x, y]) => [x + off[0], y + off[1]]);
                    else E.error(dd, "un hueco es [[x, y], ...] o {rect | circulo | elipse | poligono, en?}");
                } else E.error(dd, "un hueco es [[x, y], ...] o {rect | circulo | elipse | poligono, en?}");
                if (!hp) return;
                const hf = figurasDePoligono(hp, `h${k}_`);
                g.lista_figuras.push(...hf.lista_figuras);
                g.lista_pintado[0].elementos.push(hf.contorno);
            });
            if (g.lista_pintado[0].elementos.length > 1) g.lista_pintado[0].huecos = true;
        }
        if (p.suave !== undefined) {
            if (typeof p.suave !== "boolean") E.error(donde, "suave es true o false (contorno curvo por los puntos medios)");
            else if (p.suave) g.lista_pintado[0].suave = true;
        }
        g.color = p.borde || p.color || "#2b2b2b";
        const dg = compilarDegradado(p.degradado, E, donde);
        if (dg) {
            g.lista_pintado[0].degradado = dg;
            if (!p.color) g.lista_pintado[0].color = dg.colores[0][1];
            if (!p.borde) g.color = dg.colores[dg.colores.length - 1][1];
        }
        return true;
    }
    if (p.borde) g.color = p.borde;
    return false;
}

// Partes (recursivo) -> lista de grupos
function compilarPartes(partes, padre, E, nombres, salida, prefijo) {
    (partes || []).forEach((p, i) => {
        const donde = `${prefijo}${p && p.nombre ? p.nombre : "#" + i}`;
        if (!p || typeof p !== "object") { E.error(donde, "cada parte es un objeto"); return; }
        // facetas (low poly): la parte se convierte en triangulos con luz por cara (Facetas.js)
        if (p.facetas !== undefined) p = expandirFacetas(p, E, donde);
        if (!p.nombre || typeof p.nombre !== "string") { E.error(donde, "falta nombre"); return; }
        if (nombres.has(p.nombre)) { E.error(donde, `nombre repetido "${p.nombre}"`); return; }
        nombres.add(p.nombre);
        const en = p.en === undefined ? [0, 0] : p.en;
        if (!par(en)) E.error(donde, "en es [x, y]");
        const g = grupoBase(p.nombre, padre, en[0] || 0, en[1] || 0, num(p.capa) ? p.capa : i);
        // fase C v2: una cinta se dibuja con un contorno que el motor rehace en cada cuadro (Organico.js);
        // aca va uno provisorio con la misma cantidad de puntos
        if (p.cinta !== undefined) {
            if (FORMAS.some((f) => p[f] !== undefined) || p.crudo !== undefined) E.error(donde, "una cinta no lleva otra forma (poligono, rect...): su forma sale de sus puntos");
            const prov = Array.from({length: PUNTOS_CINTA}, (_, k) => [Math.round(Math.cos(2 * Math.PI * k / PUNTOS_CINTA) * 60) / 10, Math.round(Math.sin(2 * Math.PI * k / PUNTOS_CINTA) * 60) / 10]);
            p = {...p, poligono: prov};
        }
        if (p.clima !== undefined) compilarClima(g, p, E, donde);
        else if (!aplicarForma(g, p, E, donde) && !(p.partes && p.partes.length)) {
            E.aviso(donde, "parte sin forma ni partes (no se dibuja nada)");
        }
        aplicarComunes(g, p, E, donde);
        salida.push(g);
        compilarFormas(g, p, E, nombres, salida, donde);
        compilarPartes(p.partes, p.nombre, E, nombres, salida, donde + " › ");
    });
}

// Morphing: `formas: {clave: FORMA}` en una parte -> grupos hijos ocultos
// "<parte>~<clave>" con esa forma; `claves.forma` puede nombrarlos por la clave corta.
const SEP_FORMA = "~";
// Fase 1 de capacidades: `colores: {clave: "#color" | {color?, borde?, degradado?}}` -> formas con la
// MISMA geometria que la parte y otro color. Si alguna forma o `colores` trae color, la parte
// queda con `forma_color: true` y el motor interpola tambien los colores.
const CAMPOS_COLOR = ["color", "borde", "degradado"];
function compilarFormas(g, p, E, nombres, salida, donde) {
    if (p.formas === undefined && p.colores === undefined) return;
    const formas = {};
    if (p.formas !== undefined) {
        if (!p.formas || typeof p.formas !== "object" || Array.isArray(p.formas)) { E.error(donde, "formas es {nombre: {poligono | rect | circulo | elipse}}"); return; }
        Object.assign(formas, p.formas);
    }
    if (p.colores !== undefined) {
        if (!p.colores || typeof p.colores !== "object" || Array.isArray(p.colores)) { E.error(donde, "colores es {nombre: \"#color\" | {color, borde, degradado}}"); return; }
        const geometria = Object.fromEntries([...FORMAS, "crudo"].filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
        if (!Object.keys(geometria).length) { E.error(donde, "colores necesita que la parte tenga una forma (poligono, rect, circulo, elipse)"); return; }
        for (const [k, c] of Object.entries(p.colores)) {
            if (formas[k] !== undefined) { E.error(donde, `"${k}" esta en formas y en colores: usa una sola`); continue; }
            const col = typeof c === "string" ? {color: c} : c;
            if (!col || typeof col !== "object" || !CAMPOS_COLOR.some((x) => col[x] !== undefined)) { E.error(donde, `colores.${k}: se espera "#color" o {color, borde, degradado}`); continue; }
            formas[k] = {...geometria, ...col};
        }
    }
    const conColor = Object.values(formas).some((f) => f && CAMPOS_COLOR.some((x) => f[x] !== undefined));
    const base = g.lista_pintado[0] || {};
    for (const [k, f] of Object.entries(formas)) {
        const nombre = `${p.nombre}${SEP_FORMA}${k}`;
        if (nombres.has(nombre)) { E.error(donde, `forma repetida "${k}"`); continue; }
        nombres.add(nombre);
        const h = grupoBase(nombre, p.nombre, 0, 0, 0);
        h.visible = false;
        h.clases = ["forma"];
        // lo que la forma no dice, igual que la parte (asi solo cambia lo que se pide)
        const def = conColor ? {color: f.color || base.color || p.color, borde: f.borde || (f.color && !p.borde ? f.color : g.color),
            ...(f.degradado || base.degradado ? {degradado: f.degradado || base.degradado} : {})} : {color: f.color || p.color};
        if (!aplicarForma(h, {...f, ...def}, E, `${donde} › formas.${k}`)) continue;
        salida.push(h);
    }
    if (conColor) g.forma_color = true;
    const pista = g.claves && g.claves[PISTA_FORMA];
    if (pista) for (const c of pista) if (c.v && c.v !== p.nombre && formas[c.v] !== undefined) c.v = `${p.nombre}${SEP_FORMA}${c.v}`;
}

// Fase C de mejoras v2 (Organico.js): oscilar, ruido, parpadeo, expresiones y cinta de una parte
function compilarOrganico(g, p, E, donde) {
    const props = (nombre, campos, req) => {
        if (p[nombre] === undefined) return;
        const l = Array.isArray(p[nombre]) ? p[nombre] : [p[nombre]];
        const ok = [];
        for (const o of l) {
            if (!o || typeof o !== "object" || Array.isArray(o)) { E.error(donde, `${nombre} es {${campos.join(", ")}} o una lista de ellos`); continue; }
            const malos = Object.keys(o).filter((k) => !campos.includes(k));
            if (malos.length) { E.error(donde, `${nombre}: campos desconocidos ${malos.join(", ")} (validos: ${campos.join(", ")})`); continue; }
            if (!PROPS_ORGANICAS.includes(o.prop)) { E.error(donde, `${nombre}.prop "${o.prop}" desconocida (validas: ${PROPS_ORGANICAS.join(", ")})`); continue; }
            const malNum = campos.filter((k) => k !== "prop" && o[k] !== undefined && !num(o[k]));
            if (malNum.length) { E.error(donde, `${nombre}: ${malNum.join(", ")} son numeros`); continue; }
            if (req.some((k) => o[k] === undefined)) { E.error(donde, `${nombre} necesita ${req.join(" y ")}`); continue; }
            if (nombre === "oscilar" && o.periodo <= 0) { E.error(donde, "oscilar.periodo (ms) tiene que ser mayor que 0"); continue; }
            ok.push({...o});
        }
        if (ok.length) g[nombre] = ok.length === 1 ? ok[0] : ok;
        if (ok.some((o) => ["rotacion", "escala", "escala_x", "escala_y", "sesgo_x", "sesgo_y"].includes(o.prop)) && !p.pivote) E.aviso(donde, `${nombre} gira o escala sin pivote: lo hace sobre el origen de la parte (pone pivote: [x, y])`);
    };
    props("oscilar", ["prop", "amp", "periodo", "fase"], ["amp", "periodo"]);
    props("ruido", ["prop", "amp", "frecuencia", "semilla"], ["amp"]);
    if (p.gestos !== undefined) {
        const l = Array.isArray(p.gestos) ? p.gestos : [p.gestos], CAMPOS = ["tipo", "t", "duracion", "fuerza", "prop", "amp"], ok = [];
        for (const o of l) {
            if (!o || typeof o !== "object" || Array.isArray(o)) { E.error(donde, "gestos es [{tipo, t, duracion?, fuerza?}] (tipos: " + Object.keys(TIPOS_GESTO).join(", ") + ")"); continue; }
            const malos = Object.keys(o).filter((k) => !CAMPOS.includes(k));
            if (malos.length) { E.error(donde, `gestos: campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS.join(", ")})`); continue; }
            if (!TIPOS_GESTO[o.tipo]) { E.error(donde, `gesto "${o.tipo}" desconocido (validos: ${Object.keys(TIPOS_GESTO).join(", ")})`); continue; }
            if (!num(o.t)) { E.error(donde, `gesto ${o.tipo}: falta t (ms; en la anticipacion, el instante en que suelta)`); continue; }
            const malNum = ["duracion", "fuerza", "amp"].filter((k) => o[k] !== undefined && !num(o[k]));
            if (malNum.length || (o.duracion !== undefined && o.duracion <= 0)) { E.error(donde, `gesto ${o.tipo}: duracion (ms, > 0), fuerza y amp son numeros`); continue; }
            if (o.prop !== undefined && (o.tipo !== "asentarse" || !PROPS_ORGANICAS.includes(o.prop))) { E.error(donde, `gesto ${o.tipo}: prop solo va en asentarse (${PROPS_ORGANICAS.join(", ")})`); continue; }
            ok.push({...o, t: Math.round(o.t)});
        }
        if (ok.length) {
            g.gestos = ok.sort((a, b) => a.t - b.t);
            if (!p.pivote && !p.ancla) E.aviso(donde, "gestos sin pivote: se aplasta y estira sobre el origen (en un objeto, sus pies; en una parte, pone pivote donde apoya)");
        }
    }
    if (p.relampago !== undefined) {
        const l = p.relampago;
        if (!Array.isArray(l) || !l.length || !l.every((k) => (num(k) && k >= 0) || (Array.isArray(k) && num(k[0]) && (k[1] === undefined || num(k[1]))))) E.error(donde, "relampago es [[t, intensidad?], ...] (o [t, t, ...])");
        else g.relampago = l.map((k) => (Array.isArray(k) ? (k[1] !== undefined ? [Math.round(k[0]), k[1]] : [Math.round(k[0])]) : [Math.round(k)])).sort((a, b) => a[0] - b[0]);
    }
    if (p.parpadeo !== undefined) {
        const b = p.parpadeo === true ? {} : p.parpadeo;
        const CAMPOS = ["cada", "duracion", "semilla", "cerrado"];
        if (!b || typeof b !== "object" || Array.isArray(b)) E.error(donde, "parpadeo es true o {cada?: ms, duracion?: ms, semilla?, cerrado?: 0..1}");
        else {
            const malos = Object.keys(b).filter((k) => !CAMPOS.includes(k) || !num(b[k]));
            if (malos.length) E.error(donde, `parpadeo: campos desconocidos o no numericos ${malos.join(", ")} (validos: ${CAMPOS.join(", ")})`);
            else {
                g.parpadeo = {...b};
                if (!p.pivote) E.aviso(donde, "parpadeo sin pivote: el ojo se aplasta hacia su origen (pone pivote en el centro del ojo)");
            }
        }
    }
    if (p.expresiones !== undefined) {
        const ex = p.expresiones, CAMPOS = ["forma", "x", "y", "rotacion", "escala_x", "escala_y", "sesgo_x", "sesgo_y", "opacidad"];
        if (!ex || typeof ex !== "object" || Array.isArray(ex)) E.error(donde, "expresiones es {\"<nombre>\": \"<forma>\" | {forma?, x?, y?, rotacion?, escala_x?, escala_y?, opacidad?}}");
        else {
            const r = {};
            for (const [nombre, v0] of Object.entries(ex)) {
                const v = typeof v0 === "string" ? {forma: v0} : v0;
                const dd = `${donde} › expresiones.${nombre}`;
                if (!v || typeof v !== "object" || Array.isArray(v)) { E.error(dd, "se espera \"<forma>\" o {forma?, x?, y?, rotacion?, ...}"); continue; }
                const malos = Object.keys(v).filter((k) => !CAMPOS.includes(k));
                if (malos.length) { E.error(dd, `campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS.join(", ")})`); continue; }
                if (v.forma !== undefined && !(p.formas && p.formas[v.forma] !== undefined) && !(p.colores && p.colores[v.forma] !== undefined)
                    && !(Array.isArray(p.partes) && p.partes.some((h) => h && h.nombre === `${p.nombre}${SEP_FORMA}${v.forma}`))) {   /* (o la parte oculta que deja el descompilador) */ E.error(dd, `la parte no tiene la forma "${v.forma}" (ponla en formas)`); continue; }
                const malNum = CAMPOS.filter((k) => k !== "forma" && v[k] !== undefined && !num(v[k]));
                if (malNum.length) { E.error(dd, `${malNum.join(", ")} son numeros`); continue; }
                if ((v.escala_x !== undefined && v.escala_x === 0) || (v.escala_y !== undefined && v.escala_y === 0)) { E.error(dd, "una escala nunca es 0 (usa 0.05)"); continue; }
                r[nombre] = {...v};
            }
            if (Object.keys(r).length) g.expresiones = r;
            if (Object.values(r).some((v) => v.rotacion || v.escala_x !== undefined || v.escala_y !== undefined) && !p.pivote) E.aviso(donde, "expresiones que giran o escalan sin pivote: lo hacen sobre el origen de la parte");
        }
    }
    if (p.cinta !== undefined) {
        const c = p.cinta;
        const punto = (x) => typeof x === "string" || (Array.isArray(x) && typeof x[0] === "string" && (x[1] === undefined || par(x[1])));
        if (!c || typeof c !== "object" || !Array.isArray(c.puntos) || c.puntos.length < 2 || c.puntos.length > 3 || !c.puntos.every(punto)) E.error(donde, "cinta es {puntos: [\"<grupo>\" | [\"<grupo>\", [dx, dy]], ...] (2 o 3), grosor: g | [g0, g1, g2?]}");
        else if (Object.keys(c).some((k) => !["puntos", "grosor"].includes(k))) E.error(donde, "cinta: campos validos puntos y grosor");
        else {
            const gr = c.grosor === undefined ? [12] : Array.isArray(c.grosor) ? c.grosor : [c.grosor];
            if (!gr.length || gr.length > 3 || !gr.every((v) => num(v) && v > 0)) E.error(donde, "cinta.grosor es un numero (px) o [g0, g1, g2?], mayores que 0");
            else g.cinta = {puntos: c.puntos.map((x) => (Array.isArray(x) ? (x[1] ? [x[0], [x[1][0], x[1][1]]] : x[0]) : x)), grosor: gr.length === 1 ? gr[0] : [...gr]};
        }
    }
}

// clima (fase E1 v2): valida y arma las figuras del primer cuadro (el motor las rehace en cada uno)
const CAMPOS_CLIMA = ["tipo", "cantidad", "zona", "velocidad", "largo", "grosor", "viento", "densidad", "semilla", "piso", "salpicar"];
function compilarClima(g, p, E, donde) {
    const c = p.clima;
    const claves = (v) => num(v) || (Array.isArray(v) && v.length && v.every((k) => Array.isArray(k) && num(k[0]) && num(k[1])));
    if (!c || typeof c !== "object" || Array.isArray(c)) { E.error(donde, "clima es {tipo: lluvia | nieve | polvo, cantidad?, zona?, velocidad?, viento?, densidad?, ...}"); return; }
    const malos = Object.keys(c).filter((k) => !CAMPOS_CLIMA.includes(k));
    if (malos.length) { E.error(donde, `clima: campos desconocidos ${malos.join(", ")} (validos: ${CAMPOS_CLIMA.join(", ")})`); return; }
    if (!TIPOS_CLIMA[c.tipo]) { E.error(donde, `clima.tipo "${c.tipo}" desconocido (validos: ${Object.keys(TIPOS_CLIMA).join(", ")})`); return; }
    if (FORMAS.some((k) => p[k] !== undefined) || p.crudo !== undefined || p.cinta !== undefined) { E.error(donde, "una parte con clima no lleva otra forma: sus figuras son las gotas"); return; }
    for (const k of ["velocidad", "largo", "grosor", "semilla", "piso", "salpicar"]) if (c[k] !== undefined && !num(c[k])) { E.error(donde, `clima.${k} es un numero`); return; }
    if (c.cantidad !== undefined && !(Number.isInteger(c.cantidad) && c.cantidad >= 1 && c.cantidad <= 600)) { E.error(donde, "clima.cantidad es un entero de 1 a 600"); return; }
    if (c.salpicar !== undefined && (c.piso === undefined || c.tipo !== "lluvia" || !(Number.isInteger(c.salpicar) && c.salpicar >= 0 && c.salpicar <= 100))) { E.error(donde, "clima.salpicar (un entero hasta 100) es de la lluvia y necesita piso"); return; }
    if (c.zona !== undefined && !(Array.isArray(c.zona) && c.zona.length === 4 && c.zona.every(num) && c.zona[2] > c.zona[0] && c.zona[3] > c.zona[1])) { E.error(donde, "clima.zona es [x0, y0, x1, y1] (en coordenadas de la parte)"); return; }
    for (const k of ["viento", "densidad"]) if (c[k] !== undefined && !claves(c[k])) { E.error(donde, `clima.${k} es un numero o [[t, valor], ...]`); return; }
    g.clima = JSON.parse(JSON.stringify(c));
    aplicarForma(g, {...p, poligono: [[0, 0], [1, 0], [0, 1]]}, E, donde);       // (color, borde, degradado de la parte)
    const {lista_figuras, elementos} = figurasClima(contornosClima(g.clima, 0));
    g.lista_figuras = lista_figuras;
    g.lista_pintado[0].elementos = elementos;
}

// cintas: sus puntos son grupos del mismo dibujo / asset
function validarCintas(grupos, E) {
    const nombres = new Set(grupos.map((g) => g.nombre));
    for (const g of grupos) {
        if (!g.cinta || g._virtual) continue;
        for (const x of g.cinta.puntos) {
            const n = Array.isArray(x) ? x[0] : x;
            if (!nombres.has(n)) E.error(g.nombre, `cinta: no existe el grupo "${n}" (los puntos son partes del mismo dibujo)`);
            else if (n === g.nombre) E.error(g.nombre, "cinta: un punto no puede ser la misma cinta");
        }
    }
}

// expresion y mirada de un objeto (dibujo o instancia)
function compilarCara(g, o, E, donde, miradas) {
    if (o.expresion !== undefined) {
        const l = o.expresion, salida = [];
        if (!Array.isArray(l) || !l.length) E.error(donde, "expresion es [[t, \"<nombre>\" | null, ms?], ...]");
        else for (const k of l) {
            if (!Array.isArray(k) || !num(k[0]) || !(typeof k[1] === "string" || k[1] === null) || (k[2] !== undefined && !(num(k[2]) && k[2] >= 0))) { E.error(donde, `expresion: clave invalida ${JSON.stringify(k)} (se espera [t_ms, "<nombre>" | null, ms?])`); continue; }
            salida.push({t: Math.round(k[0]), e: k[1] === "neutro" ? null : k[1], ...(k[2] !== undefined ? {ms: Math.round(k[2])} : {})});
        }
        salida.sort((a, b) => a.t - b.t);
        for (let i = 1; i < salida.length; i++) if (salida[i].t === salida[i - 1].t) E.error(donde, `expresion: dos claves en t=${salida[i].t}`);
        if (salida.length) g.expresion = salida;
    }
    if (o.mirar_a !== undefined) {
        const l = o.mirar_a, salida = [];
        const ok = (a) => a === null || typeof a === "string" || par(a);
        if (!Array.isArray(l) || !l.length) E.error(donde, "mirar_a es [[t, \"<objeto>\" | [x, y] | null], ...]");
        else for (const k of l) {
            if (!Array.isArray(k) || !num(k[0]) || !ok(k[1])) { E.error(donde, `mirar_a: clave invalida ${JSON.stringify(k)} (se espera [t_ms, "<objeto>" | [x, y] | null])`); continue; }
            salida.push({t: Math.round(k[0]), a: Array.isArray(k[1]) ? [k[1][0], k[1][1]] : k[1]});
        }
        salida.sort((a, b) => a.t - b.t);
        const ojos = o.mirar_ojos;
        if (!ojos || typeof ojos !== "object" || Array.isArray(ojos) || !Object.keys(ojos).length || !Object.values(ojos).every((r) => num(r) && r > 0)) E.error(donde, "mirar_a necesita mirar_ojos: {\"<parte>\": radio_px, ...} (las pupilas)");
        else if (salida.length) {
            g.mirar_a = salida;
            g.mirar_ojos = {...ojos};
            if (o.mirar_mezcla !== undefined) {
                if (!(num(o.mirar_mezcla) && o.mirar_mezcla >= 0)) E.error(donde, "mirar_mezcla es un tiempo en ms (0 o mas)");
                else g.mirar_mezcla = Math.round(o.mirar_mezcla);
            }
            miradas.push({g, donde});
        }
    } else if (o.mirar_ojos !== undefined || o.mirar_mezcla !== undefined) E.error(donde, "mirar_ojos y mirar_mezcla van con mirar_a");
}

// los ojos son partes del objeto y lo que mira existe
function validarMiradas(miradas, grupos, porNombre, assetDe, E) {
    if (!miradas.length) return;
    const mapa = new Map(grupos.map((g) => [g.nombre, g]));
    const dentroDe = (n, raiz) => { const vistos = new Set(); for (let x = mapa.get(n); x && !vistos.has(x.nombre); x = mapa.get(x.nodo_padre)) { if (x.nombre === raiz) return true; vistos.add(x.nombre); } return false; };
    for (const {g, donde} of miradas) {
        const a = g.instancia ? assetDe.get(g.nombre) : null;
        for (const parte of Object.keys(g.mirar_ojos)) {
            if (g.instancia) { if (a && Array.isArray(a.partes) && !a.partes.includes(parte)) E.error(donde, `mirar_ojos: el asset no tiene la parte "${parte}"`); }
            else if (!dentroDe(parte, g.nombre) || parte === g.nombre) E.error(donde, `mirar_ojos: "${parte}" no es una parte de este objeto`);
        }
        for (const k of g.mirar_a) {
            if (typeof k.a !== "string") continue;
            if (k.a.includes(SEP_INSTANCIA)) {
                const [obj, parte] = k.a.split(SEP_INSTANCIA);
                const inst = porNombre.get(obj), ai = inst ? assetDe.get(inst.nombre) : null;
                if (!ai) E.error(donde, `mirar_a en t=${k.t}: "${obj}" no es una instancia de la escena`);
                else if (Array.isArray(ai.partes) && !ai.partes.includes(parte)) E.error(donde, `mirar_a en t=${k.t}: el asset no tiene la parte "${parte}"`);
                else k.a = `${inst.nombre}${SEP_INSTANCIA}${parte}`;
                continue;
            }
            const h = mapa.get(k.a) || porNombre.get(k.a);
            if (!h) E.error(donde, `mirar_a en t=${k.t}: no existe "${k.a}"`);
            else k.a = h.nombre;
        }
    }
}

// Agarre (fase A de mejoras v2; Agarre.js): [[t, "<mano>" | null, [dx, dy]?], ...]
function compilarAgarre(g, o, E, donde, agarres) {
    const lista = o.agarre;
    if (!Array.isArray(lista) || !lista.length) { E.error(donde, "agarre es [[t, \"<grupo que lo sostiene>\" | null, [dx, dy]?], ...]"); return; }
    const salida = [];
    for (const k of lista) {
        if (!Array.isArray(k) || !num(k[0]) || !(typeof k[1] === "string" || k[1] === null) || (k[2] !== undefined && !par(k[2]))) {
            E.error(donde, `agarre: tramo invalido ${JSON.stringify(k)} (se espera [t_ms, "<grupo>" | null, [dx, dy]?])`); continue;
        }
        salida.push({t: Math.round(k[0]), de: k[1], ...(k[2] ? {en: [k[2][0], k[2][1]]} : {})});
    }
    salida.sort((a, b) => a.t - b.t);
    for (let i = 1; i < salida.length; i++) if (salida[i].t === salida[i - 1].t) E.error(donde, `agarre: dos tramos en t=${salida[i].t}`);
    if (o.agarre_gira !== undefined && typeof o.agarre_gira !== "boolean") E.error(donde, "agarre_gira es true o false");
    if (o.agarre_mezcla !== undefined && !(num(o.agarre_mezcla) && o.agarre_mezcla >= 0)) E.error(donde, "agarre_mezcla es un tiempo en ms (0 o mas)");
    if (!salida.length) return;
    g.agarre = salida;
    if (o.agarre_gira) g.agarre_gira = true;
    if (num(o.agarre_mezcla) && o.agarre_mezcla > 0) g.agarre_mezcla = Math.round(o.agarre_mezcla);
    if (o.padre !== undefined) E.aviso(donde, "agarre con padre: la mano manda mientras lo sostiene; suelto vuelve a seguir al padre");
    agarres.push({g, donde});
}

// las manos de los agarres existen (un grupo de la escena o "<instancia>::<parte>") y no son el objeto ni algo suyo
function validarAgarres(agarres, grupos, porNombre, assetDe, E) {
    if (!agarres.length) return;
    const mapa = new Map(grupos.map((g) => [g.nombre, g]));
    const dentroDe = (n, raiz) => { const vistos = new Set(); for (let x = mapa.get(n); x && !vistos.has(x.nombre); x = mapa.get(x.nodo_padre)) { if (x.nombre === raiz) return true; vistos.add(x.nombre); } return false; };
    for (const {g, donde} of agarres) {
        for (const k of g.agarre) {
            if (k.de === null) continue;
            if (k.de.includes(SEP_INSTANCIA)) {
                const [obj, parte] = k.de.split(SEP_INSTANCIA);
                const inst = porNombre.get(obj), a = inst ? assetDe.get(inst.nombre) : null;
                if (!a) E.error(donde, `agarre en t=${k.t}: "${obj}" no es una instancia de la escena (la mano "${k.de}")`);
                else if (Array.isArray(a.partes) && !a.partes.includes(parte)) E.error(donde, `agarre en t=${k.t}: el asset "${inst.instancia.nombre}" no tiene la parte "${parte}"`);
                else if (inst === g) E.error(donde, `agarre en t=${k.t}: un objeto no se sostiene a si mismo`);
                else k.de = `${inst.nombre}${SEP_INSTANCIA}${parte}`;
                continue;
            }
            const h = mapa.get(k.de) || porNombre.get(k.de);
            if (!h) E.error(donde, `agarre en t=${k.t}: no existe el grupo "${k.de}" (una parte de un dibujo, un objeto o "<instancia>::<parte>")`);
            else if (h === g || dentroDe(h.nombre, g.nombre)) E.error(donde, `agarre en t=${k.t}: "${k.de}" es el mismo objeto o una parte suya`);
            else k.de = h.nombre;
        }
    }
}

// IK: el segundo hueso es hijo directo, el objetivo existe y no es parte de la cadena.
function validarIk(grupos, E) {
    const mapa = new Map(grupos.map((g) => [g.nombre, g]));
    const dentroDe = (g, raiz) => { const vistos = new Set(); for (let x = g; x && !vistos.has(x.nombre); x = mapa.get(x.nodo_padre)) { if (x.nombre === raiz) return true; vistos.add(x.nombre); } return false; };
    for (const g of grupos) {
        const k = g.ik;
        if (!k) continue;
        const b = mapa.get(k.hasta), t = mapa.get(k.objetivo);
        if (!b) { E.error(g.nombre, `ik.hasta "${k.hasta}" no existe`); continue; }
        if (b.nodo_padre !== g.nombre) E.error(g.nombre, `ik.hasta "${k.hasta}" tiene que ser hijo directo de "${g.nombre}"`);
        if (!t) E.error(g.nombre, `ik.objetivo "${k.objetivo}" no existe`);
        else if (dentroDe(t, g.nombre)) E.error(g.nombre, `ik.objetivo "${k.objetivo}" no puede estar dentro de la cadena (se moveria con ella)`);
        if (k.orientar) { const c = mapa.get(k.orientar); if (!c || c.nodo_padre !== k.hasta) E.error(g.nombre, `ik.orientar "${k.orientar}" tiene que ser hijo directo de "${k.hasta}"`); }
        if (!g.transformacion) E.aviso(g.nombre, "ik sin pivote: el hueso gira sobre su origen (pone pivote: [x, y] en la articulacion)");
        if (b && !b.transformacion) E.aviso(k.hasta, "segundo hueso de ik sin pivote: gira sobre su origen (pone pivote: [x, y] en la articulacion)");
    }
}

// Las claves de forma nombran grupos que existen y se pueden interpolar con la parte.
function validarFormas(grupos, E) {
    const mapa = new Map(grupos.map((g) => [g.nombre, g]));
    for (const g of grupos) {
        const pista = g.claves && g.claves[PISTA_FORMA];
        if (!pista) continue;
        for (const c of pista) {
            if (!c.v || c.v === g.nombre) continue;
            const h = mapa.get(c.v);
            if (!h) { E.error(g.nombre, `la clave de forma en t=${c.t} nombra "${c.v}", que no existe`); continue; }
            if (!formasCompatibles(g.lista_figuras, h.lista_figuras)) {
                E.aviso(g.nombre, `la forma "${c.v}" no tiene las mismas figuras que la parte (${(h.lista_figuras || []).length} contra ${(g.lista_figuras || []).length}): salta en vez de transformarse`);
            }
        }
    }
}

// Globos de dialogo (planeacion_zorro_cuervo.md, fase 2): se validan y quien habla pasa a ser
// el nombre del grupo (el objeto puede haberse renombrado al compilar).
// Acciones de una instancia: [[t, "Evento", bucle?]] -> [{t, evento, bucle}] ordenadas por t.
function compilarAcciones(lista, asset, nombre, donde, E) {
    if (!Array.isArray(lista) || !lista.length) { E.error(donde, 'acciones es una lista de [t, "evento", bucle?]'); return null; }
    const salida = [];
    for (const [i, x] of lista.entries()) {
        if (!Array.isArray(x) || !num(x[0]) || typeof x[1] !== "string" || (x[2] !== undefined && typeof x[2] !== "boolean")) {
            E.error(`${donde} › acciones[${i}]`, 'cada accion es [t (ms), "evento", bucle? (true/false)]'); continue;
        }
        if (asset.eventos && !asset.eventos.includes(x[1])) {
            E.error(`${donde} › acciones[${i}]`, `el asset "${nombre}" no tiene el evento "${x[1]}" (tiene: ${asset.eventos.join(", ")})`); continue;
        }
        salida.push({t: x[0], evento: x[1], bucle: x[2] !== false});
    }
    for (let i = 1; i < salida.length; i++) {
        if (salida[i].t <= salida[i - 1].t) E.error(`${donde} › acciones`, "los tiempos tienen que ir en aumento");
    }
    return salida.length ? salida : null;
}

const ESTILOS_DIALOGO = ["dialogo", "grito", "pensamiento", "narrador", "texto"];
const CAMPOS_TEXTO = ["en", "tamano", "color", "fuente", "ancho", "alinear", "vertical", "cursor", "resplandor", "sombra", "entrada", "salida"];
function compilarDialogos(lista, porNombre, dur, E) {
    if (lista === undefined) return null;
    if (!Array.isArray(lista)) { E.error("dialogos", "dialogos es una lista de {quien, texto, desde, hasta}"); return null; }
    const salida = [];
    lista.forEach((d, i) => {
        const donde = `dialogos[${i}]`;
        if (!d || typeof d !== "object") { E.error(donde, "cada dialogo es {quien, texto, desde, hasta}"); return; }
        // (voz: false = sin voz; lo usa herramientas/voces.mjs, no se guarda)
        const conocidos = ["quien", "texto", "desde", "hasta", "estilo", "velocidad", "lado", "desplazar", "posicion", "parte", "voz", ...CAMPOS_TEXTO];
        const raros = Object.keys(d).filter((k) => !conocidos.includes(k));
        if (raros.length) E.error(donde, `campos desconocidos: ${raros.join(", ")} (validos: ${conocidos.join(", ")})`);
        const estilo = d.estilo === undefined ? "dialogo" : d.estilo;
        if (!ESTILOS_DIALOGO.includes(estilo)) E.error(donde, `estilo "${d.estilo}" desconocido (validos: ${ESTILOS_DIALOGO.join(", ")})`);
        if (typeof d.texto !== "string" || !d.texto.trim()) E.error(donde, "falta texto");
        if (!num(d.desde) || !num(d.hasta) || d.hasta <= d.desde) E.error(donde, "desde y hasta son ms, con hasta > desde");
        else if (num(dur) && d.desde >= dur) E.aviso(donde, `empieza en ${d.desde} ms, despues de que termina la escena (${dur} ms)`);
        if (d.velocidad !== undefined && !(num(d.velocidad) && d.velocidad >= 0)) E.error(donde, "velocidad es letras por segundo (0 = todo de una vez)");
        // que se alcance a leer: escribirse completo y quedar al menos 0,8 s (28 letras/s por defecto)
        else if (typeof d.texto === "string" && num(d.desde) && num(d.hasta)) {
            const vel = d.velocidad === undefined ? 28 : d.velocidad;
            const escribir = vel > 0 ? Array.from(d.texto).length / vel * 1000 + 110 : 0;
            if (escribir + 800 > d.hasta - d.desde) E.aviso(donde, `"${d.texto.slice(0, 24)}…" tarda ${Math.round(escribir)} ms en escribirse: dale mas tiempo (hasta) o mas velocidad`);
        }
        if (d.lado !== undefined && !["arriba", "abajo"].includes(d.lado)) E.error(donde, 'lado es "arriba" o "abajo"');
        if (d.posicion !== undefined && !["arriba", "abajo"].includes(d.posicion)) E.error(donde, 'posicion es "arriba" o "abajo" (solo narrador)');
        if (d.desplazar !== undefined && !par(d.desplazar)) E.error(donde, "desplazar es [dx, dy]");
        const esTexto = estilo === "texto";
        const ajenos = CAMPOS_TEXTO.filter((k) => d[k] !== undefined);
        if (!esTexto && ajenos.length) E.error(donde, `${ajenos.join(", ")} solo valen con estilo "texto"`);
        if (esTexto) {
            // (en: {cuadro} = pegado a la pantalla; ya validado en Formatos.js)
            if (!par(d.en) && !(d.en && typeof d.en === "object" && d.en.cuadro !== undefined)) E.error(donde, "texto: en es [x, y] (en el dibujo; con quien, relativo al centro de su caja) o {cuadro, desplazar?} (pegado a la pantalla)");
            if (d.vertical !== undefined && !["arriba", "centro", "abajo"].includes(d.vertical)) E.error(donde, "texto: vertical es \"arriba\" (cuelga del punto), \"centro\" o \"abajo\" (crece hacia arriba)");
            if (!(num(d.tamano) && d.tamano > 0)) E.error(donde, "texto: tamano es el alto de la letra en px del dibujo (> 0)");
            if (d.color !== undefined && typeof d.color !== "string") E.error(donde, "texto: color es un texto (\"#7dff9a\")");
            if (d.fuente !== undefined && !["sans", "serif", "mono"].includes(d.fuente)) E.error(donde, 'texto: fuente es "sans", "serif" o "mono"');
            if (d.ancho !== undefined && !(num(d.ancho) && d.ancho > 0)) E.error(donde, "texto: ancho es px del dibujo (> 0)");
            if (d.alinear !== undefined && !["izquierda", "centro", "derecha"].includes(d.alinear)) E.error(donde, 'texto: alinear es "izquierda", "centro" o "derecha"');
            if (d.cursor !== undefined && typeof d.cursor !== "boolean") E.error(donde, "texto: cursor es true o false");
            if (d.resplandor !== undefined && !(num(d.resplandor) && d.resplandor >= 0)) E.error(donde, "texto: resplandor es px (>= 0)");
            if (d.sombra !== undefined && typeof d.sombra !== "string") E.error(donde, "texto: sombra es un color (\"rgba(0,0,0,0.6)\")");
            if (d.entrada !== undefined && !(num(d.entrada) && d.entrada >= 0)) E.error(donde, "texto: entrada es el fundido de aparicion en ms (0 = de golpe)");
            if (d.salida !== undefined && !(num(d.salida) && d.salida >= 0)) E.error(donde, "texto: salida es el fundido final en ms (0 = desaparece de golpe; sirve para contadores)");
        }
        const g = d.quien !== undefined ? porNombre.get(d.quien) : null;
        if (esTexto && d.quien !== undefined && !g) E.error(donde, `quien "${d.quien}" no es un objeto de la escena`);
        if (estilo !== "narrador" && !esTexto && !g) E.error(donde, d.quien === undefined ? "falta quien (el objeto que habla)" : `quien "${d.quien}" no es un objeto de la escena`);
        const o = {quien: g ? g.nombre : null, texto: d.texto, desde: d.desde, hasta: d.hasta};
        if (estilo !== "dialogo") o.estilo = estilo;
        if (d.parte !== undefined && (typeof d.parte !== "string" || !d.parte.trim())) E.error(donde, "parte es el nombre de una parte de quien habla (por ejemplo \"cabeza\" o \"boca\")");
        for (const k of ["velocidad", "lado", "desplazar", "posicion", "parte", ...CAMPOS_TEXTO]) if (d[k] !== undefined) o[k] = d[k];
        if (o.quien === null) delete o.quien;
        salida.push(o);
    });
    return salida.length ? salida : null;
}

const grupoDefault = () => ({nombre: "default", nodo_padre: "root", visible: true, color: "#000000", cx: 0, cy: 0,
    capa: 0, clases: ["root"], lista_figuras: [], lista_pintado: [{color: "#0d67c8", visible: true, elementos: [[]]}]});

const eventoGeneral = (fin) => ({nombre: "EventoGeneral", nodo_padre: "Nodo_Default", visible: true, bucle: false,
    tiempo_bucle: 0, tiempo_inicio: 0, tiempo_final: fin, x: 0, y: 0, reposicionar: true, tiempo_relativo: 0,
    objetos: [], macros: [], script: null});

// ---------------- sonido (planeacion_sonido.md) ----------------
// Por NOMBRE de sonido del proyecto; buscarSonido(nombre) -> {id} | null.
//   sonidos: [{sonido, t?, volumen?, pan?, recorte?, bucle?, fundido?, evento?}]   (clips)
//   reacciones: {al_disparar: "Bang" | {sonido, volumen?, pan?, max?}, ...}
//   sonido: "lleva" | "no_lleva" (marca)          marcas: {<evento>: "lleva" | "no_lleva"}
//   audio: {volumen?, silencio?}  (instancias: ajuste del sonido heredado de su asset)
export const REACCIONES_VALIDAS = {explosion: ["al_detonar"], disparo: ["al_disparar", "al_impactar"], objeto: ["al_soltarse", "al_tocar_suelo"]};
const MARCAS_SONIDO = ["lleva", "no_lleva"];
const CAMPOS_CLIP = ["sonido", "t", "volumen", "pan", "recorte", "bucle", "fundido", "evento"];

class Sonidos {
    constructor(buscar, E) { this.buscar = buscar; this.E = E; this.n = 0; }
    id(nombre, donde) {
        if (!this.buscar) { this.E.error(donde, "hay sonidos pero no hay catalogo de sonidos (compilar con buscarSonido)"); return null; }
        const s = typeof nombre === "string" ? this.buscar(nombre) : null;
        if (!s) this.E.error(donde, `no existe el sonido "${nombre}" en el proyecto (subelo, o crealo pendiente: autoria.mjs sonido-pendiente "${nombre}")`);
        return s ? String(s.id) : null;
    }
    clips(lista, donde, dur) {
        if (lista === undefined) return [];
        if (!Array.isArray(lista)) { this.E.error(donde, "sonidos es una lista de clips [{sonido, t, ...}]"); return []; }
        const r = [];
        lista.forEach((c, i) => {
            const d = `${donde} › sonido #${i}`;
            if (!c || typeof c !== "object") { this.E.error(d, "cada clip es {sonido: <nombre>, t: <ms>, ...}"); return; }
            for (const k of Object.keys(c)) if (!CAMPOS_CLIP.includes(k)) this.E.aviso(d, `campo "${k}" desconocido (validos: ${CAMPOS_CLIP.join(", ")})`);
            const id = this.id(c.sonido, d);
            if (!id) return;
            const t = num(c.t) ? Math.round(c.t) : 0;
            if (dur && t > dur) this.E.aviso(d, `empieza en ${t} ms, despues del final (${dur} ms): no va a sonar`);
            const clip = {id: "s" + ++this.n, sonido: id, t};
            for (const k of ["volumen", "pan", "recorte", "bucle", "fundido"]) if (c[k] !== undefined) clip[k] = c[k];
            r.push({clip, evento: c.evento});
        });
        return r;
    }
    reacciones(obj, validas, donde) {
        if (!obj) return null;
        const r = {};
        for (const [k, v] of Object.entries(obj)) {
            if (!validas.includes(k)) { this.E.error(donde, `reaccion "${k}" no aplica aqui (validas: ${validas.join(", ") || "ninguna"})`); continue; }
            const x = typeof v === "string" ? {sonido: v} : v;
            const id = this.id(x && x.sonido, `${donde} › ${k}`);
            if (!id) continue;
            r[k] = {...x, sonido: id};
        }
        return Object.keys(r).length ? r : null;
    }
    marca(v, donde) {
        if (v === undefined) return null;
        if (!MARCAS_SONIDO.includes(v)) { this.E.error(donde, `sonido (marca) es "lleva" o "no_lleva", no "${v}"`); return null; }
        return v;
    }
    // clips a los eventos (clip.evento o el evento por defecto) y marcas por evento
    aEventos(eventos, clips, marcas, porDefecto, donde) {
        const ev = (n) => eventos.find((e) => e.nombre === n);
        for (const {clip, evento} of clips) {
            const e = ev(evento || porDefecto);
            if (!e) { this.E.error(donde, `no existe el evento "${evento}" (hay: ${eventos.map((x) => x.nombre).join(", ")})`); continue; }
            e.sonidos = [...(e.sonidos || []), clip];
        }
        for (const [n, m] of Object.entries(marcas || {})) {
            const e = ev(n);
            if (!e) { this.E.error(donde, `marcas: no existe el evento "${n}"`); continue; }
            const v = this.marca(m, donde);
            if (v) e.sonido_marca = v;
        }
    }
    // sonidos, reacciones y marca de un objeto o efecto
    grupo(g, o, validas, donde, dur) {
        const clips = this.clips(o.sonidos, donde, dur).map((x) => x.clip);
        const rx = this.reacciones(o.reacciones, validas, donde);
        if (clips.length || rx) g.sonidos = {...(clips.length ? {clips} : {}), ...(rx ? {reacciones: rx} : {})};
        const m = this.marca(o.sonido, donde);
        if (m) g.sonido_marca = m;
    }
}

// ---------------- asset ----------------
export function compilarAsset(def, buscarSonido) {
    const E = new Errores();
    // Fase A5: {generador: "casa", parametros: {...}} -> partes del generador
    if (def && def.generador) {
        const ex = expandirGenerador(def);
        if (!ex) {
            E.error("asset", `generador "${def.generador}" desconocido (validos: ${Object.keys(GENERADORES).join(", ")})`);
            return {ok: false, errores: E.errores, avisos: E.avisos, resultado: null};
        }
        const desconocidos = Object.keys(def.parametros || {}).filter((k) => !(k in GENERADORES[def.generador].parametros));
        for (const k of desconocidos) E.aviso("asset", `parametro "${k}" no existe en el generador ${def.generador} (validos: ${Object.keys(GENERADORES[def.generador].parametros).join(", ")})`);
        // parametros con valores fijos (opciones del generador)
        for (const [k, lista] of Object.entries(GENERADORES[def.generador].opciones || {})) {
            const v = (def.parametros || {})[k];
            if (v !== undefined && !lista.includes(v)) E.error("asset", `parametro "${k}" = "${v}" no es valido en el generador ${def.generador} (validos: ${lista.join(", ")})`);
        }
        if (E.errores.length) return {ok: false, errores: E.errores, avisos: E.avisos, resultado: null};
        const r = compilarAsset({...def, generador: undefined, partes: [...ex.partes, ...(def.partes || [])], duracion: ex.duracion}, buscarSonido);
        return {...r, avisos: [...E.avisos, ...r.avisos]};
    }
    if (!def || def.tipo !== "asset") E.error("asset", 'tipo debe ser "asset"');
    if (!def || !def.nombre) E.error("asset", "falta nombre");
    const grupos = [grupoDefault()];
    const nombres = new Set(["default"]);
    compilarPartes(def && def.partes, "root", E, nombres, grupos, "");
    if (grupos.length === 1) E.error("asset", "no tiene partes");
    validarFormas(grupos, E);
    validarIk(grupos, E);
    validarCintas(grupos, E);
    // sin duracion ni eventos: dura lo que tarden en cerrar todos sus bucles juntos (minimo comun multiplo), asi el
    // reinicio del asset no corta ninguno; si no hay bucles, o el multiplo es enorme, 1000 ms como antes
    const mcmBucles = def && !def.eventos && !num(def.duracion) ? mcm(periodosDeBucle(def.partes)) : 0;
    const dur = def && num(def.duracion) ? def.duracion : (mcmBucles && mcmBucles <= MAX_DURACION_BUCLES ? mcmBucles * Math.ceil(1000 / mcmBucles) : 1000);
    if (def && !def.eventos) avisarBuclesQueNoCierran(def.partes, dur, !num(def.duracion), E);
    const eventos = def && def.eventos ? JSON.parse(JSON.stringify(def.eventos)) : [eventoGeneral(dur)];
    const escena = {};
    if (def && (def.sonidos || def.marcas || def.reacciones)) {
        const S = new Sonidos(buscarSonido, E);
        S.aEventos(eventos, S.clips(def.sonidos, "asset", null), def.marcas, "EventoGeneral", "asset");
        const rx = S.reacciones(def.reacciones, REACCIONES_VALIDAS.objeto, "asset › reacciones");
        if (rx) escena.reacciones = rx;
    }
    const eng = compilarEnganches(def && def.enganches, grupos, E);
    if (eng) escena.enganches = eng;
    // caja del dibujo en reposo (pies en [0, 0]): la usan los planos de la escena (IA-5, Pasos.js)
    if (!E.errores.length) {
        try {
            const lim = limitesGrupos(prepararGrupos(grupos));
            if (lim) escena.caja = {x0: Math.round(lim.x0), y0: Math.round(lim.y0), x1: Math.round(lim.x1), y1: Math.round(lim.y1)};
        } catch (e) { /* sin caja: los planos suponen una */ }
    }
    return {ok: !E.errores.length, errores: E.errores, avisos: E.avisos,
        resultado: {nombre: def && def.nombre, grupos_figuras: grupos, eventos, escena}};
}

// Un asset sin eventos se reproduce en bucle con la duracion del asset (1000 ms por defecto). Una parte con claves en bucle
// cuyo periodo no entra un numero entero de veces en esa duracion se corta al reiniciarse el asset: salta (olas que
// "parpadean" al cerrar el bucle). Avisa con el periodo para que la duracion sea un multiplo.
const MAX_DURACION_BUCLES = 120000;
// periodo (ms, entero) del bucle de las claves de una parte, o 0 si no tiene bucle
function periodoDeBucle(p) {
    if (!p || !p.bucle || p.bucle === "mantener" || !p.claves || typeof p.claves !== "object") return 0;
    let t0 = Infinity, t1 = -Infinity;
    for (const l of Object.values(p.claves)) if (Array.isArray(l)) for (const k of l) if (Array.isArray(k) && num(k[0])) { t0 = Math.min(t0, k[0]); t1 = Math.max(t1, k[0]); }
    return t1 > t0 ? Math.round((p.bucle === "ida_vuelta" ? 2 : 1) * (t1 - t0)) : 0;
}
function periodosDeBucle(partes, lista = []) {
    for (const p of partes || []) {
        if (!p || typeof p !== "object") continue;
        const per = periodoDeBucle(p);
        if (per) lista.push(per);
        periodosDeBucle(p.partes, lista);
    }
    return lista;
}
const mcd = (a, b) => (b ? mcd(b, a % b) : a);
// minimo comun multiplo (0 si no hay periodos; corta en cuanto pasa del maximo)
function mcm(lista) {
    let m = 0;
    for (const p of lista) { m = m ? m / mcd(m, p) * p : p; if (m > MAX_DURACION_BUCLES) return m; }
    return m;
}
function avisarBuclesQueNoCierran(partes, dur, porDefecto, E, ruta = "") {
    for (const p of partes || []) {
        if (!p || typeof p !== "object") continue;
        const donde = ruta ? `${ruta} › ${p.nombre}` : `${p.nombre}`;
        const periodo = periodoDeBucle(p);
        if (periodo > 0 && (periodo > dur || dur % periodo !== 0))
            E.aviso(donde, `el bucle dura ${periodo} ms y no cierra con la duracion del asset (${dur} ms${porDefecto ? ", la de por defecto" : ""}): al reiniciarse el asset salta. Pone duracion: ${periodo} (o un multiplo)`);
        avisarBuclesQueNoCierran(p.partes, dur, porDefecto, E, donde);
    }
}

// IA-4: enganches de un asset {"<nombre>": {parte, en?: [x, y]}}: en es relativo al ORIGEN DE LA PARTE (como el
// en de sus partes hijas), asi que gira y se escala con ella.
function compilarEnganches(enganches, grupos, E) {
    if (enganches === undefined) return null;
    if (!enganches || typeof enganches !== "object" || Array.isArray(enganches)) { E.error("enganches", 'enganches es {"<nombre>": {parte, en?: [x, y]}}'); return null; }
    const partes = new Set(grupos.map((g) => g.nombre).filter((n) => n !== "default"));
    const r = {};
    for (const [nombre, e] of Object.entries(enganches)) {
        const donde = `enganches.${nombre}`;
        if (!e || typeof e.parte !== "string") { E.error(donde, "falta parte (el nombre de la parte que lo lleva, p. ej. \"mano\")"); continue; }
        if (!partes.has(e.parte)) { E.error(donde, `la parte "${e.parte}" no existe (hay: ${[...partes].join(", ")})`); continue; }
        if (e.en !== undefined && !par(e.en)) { E.error(donde, "en es [x, y] relativo al origen de la parte (como el en de una parte hija)"); continue; }
        r[nombre] = {parte: e.parte, en: e.en ? [e.en[0], e.en[1]] : [0, 0]};
    }
    return Object.keys(r).length ? r : null;
}

// Temblor de camara: sin claves x / y es la receta tal cual (alrededor del centro). Si la camara
// YA tiene claves x / y, el temblor se SUMA a ese movimiento (antes las reemplazaba y la camara
// quedaba quieta en el centro): fuera de la ventana del temblor quedan sus claves; dentro, cada
// clave del temblor vale "donde va la camara en ese instante" + la sacudida.
function temblorSobreClaves(claves, centro, temblor, sac = claveTemblor(centro, temblor)) {
    const r = {...claves};
    [["x", 0], ["y", 1]].forEach(([eje, i]) => {
        const propia = claves[eje];
        if (!Array.isArray(propia) || !propia.length || !propia.every((k) => Array.isArray(k) && num(k[0]) && num(k[1]))) { r[eje] = sac[eje]; return; }
        const pista = propia.map(([t, v, interp]) => ({t, v, interp: interp || "lineal"})).sort((a, b) => a.t - b.t);
        const desde = temblor.desde, hasta = temblor.hasta;
        const fuera = propia.filter(([t]) => t < desde || t > hasta);
        const dentro = sac[eje].filter(([t]) => t >= desde && t < hasta).map(([t, v]) => [t, Math.round((valorEn(pista, t) + v - centro[i]) * 10) / 10, "lineal"]);
        // al terminar, la camara vuelve a su pista con la interpolacion de la clave que rige ese tramo: con "mantener"
        // (cortes de plano) se queda quieta; antes la ultima clave del temblor era "lineal" y la camara se deslizaba
        // hasta la clave siguiente (el proximo plano, a miles de px)
        const rige = [...pista].reverse().find((k) => k.t <= hasta);
        const fin = [hasta, Math.round(valorEn(pista, hasta) * 10) / 10, rige ? rige.interp : "lineal"];
        // la ultima clave antes del temblor sigue con su interpolacion hasta el comienzo del temblor
        r[eje] = [...fuera.filter(([t]) => t !== hasta), ...dentro, fin].sort((a, b) => a[0] - b[0]).filter((k, j, l) => j === 0 || k[0] !== l[j - 1][0]);
    });
    return r;
}

// ---------------- escena ----------------
// buscarAsset(nombre) -> {id} | null  (lo da quien llama: la API o la herramienta)
// opciones.formato: el de def.formatos a usar (Formatos.js); sin el, la escena base
export function compilarEscena(def, buscarAsset, buscarSonido, opciones = {}) {
    const E = new Errores();
    // IA-3: formato elegido y posiciones relativas al cuadro (en: {cuadro}) -> formato simple de siempre
    const pf = prepararFormato(def, opciones.formato);
    pf.errores.forEach((x) => E.error("formato", x));
    def = pf.def;
    // IA-5: acciones de alto nivel (caminar, mirar, tomar, soltar, plano) -> claves, acciones y objetos
    const ps = expandirPasos(def, buscarAsset);
    ps.errores.forEach((x) => E.error("pasos", x));
    ps.avisos.forEach((x) => E.aviso("pasos", x));
    def = ps.def;
    // fase E2 de mejoras v2: estela -> copias atrasadas del objeto (Estela.js)
    const est = expandirEstelas(def && def.objetos);
    est.errores.forEach((x) => E.error("estela", x));
    if (est.copias.size) def = {...def, objetos: est.objetos};
    const S = new Sonidos(buscarSonido, E);
    if (!def || def.tipo !== "escena") E.error("escena", 'tipo debe ser "escena"');
    if (!def || !def.nombre) E.error("escena", "falta nombre");
    const dur = def && num(def.duracion) ? def.duracion : null;
    if (!dur) E.error("escena", "falta duracion (ms)");
    const grupos = [grupoDefault()];
    const nombres = new Set(["default"]);
    let capa = 1;
    const padres = [], porNombre = new Map(), assetDe = new Map(), agarres = [], miradas = [];   // assetDe: objeto -> datos de su asset (catalogo)
    const unico = (base) => { let n = base, k = 2; while (nombres.has(n)) n = `${base}_${k++}`; nombres.add(n); return n; };

    // camara
    const cam = (def && def.camara) || {};
    // tamano del cuadro (la forma del video): [1280, 720] horizontal; [720, 1280] vertical 9:16
    let tam = cam.tamano || [1280, 720];
    if (!par(tam) || !(tam[0] > 0 && tam[1] > 0)) { E.error("camara", "tamano es [ancho, alto] positivos (p. ej. [720, 1280] para vertical)"); tam = [1280, 720]; }
    const centro = cam.centro || [tam[0] / 2, tam[1] / 2];
    if (!par(centro)) E.error("camara", "centro es [x, y]");
    const gcam = {...grupoBase(unico(cam.nombre || "Cámara"), "root", centro[0], centro[1], num(cam.capa) ? cam.capa : 999), color: "#f0b429",
        clases: ["camara"], camara: {ancho: tam[0], alto: tam[1], zoom: num(cam.zoom) ? cam.zoom : 1}};
    // Fase A5: receta "temblor": {desde, hasta, amplitud?} -> claves de x / y de la camara
    // temblor: uno o una lista de {desde, hasta, amplitud?, entrada?, decae?, paso?} (si se pisan, se suman)
    const temblores = cam.temblor ? (Array.isArray(cam.temblor) ? cam.temblor : [cam.temblor]) : [];
    // fase E2 de mejoras v2: movimientos (acercar, alejar, paneo, grua) y camara en mano -> claves (Autoria/Camara.js)
    let claves_base = cam.claves;
    if (cam.movimientos !== undefined) {
        const mv = movimientosCamara(cam.claves || {}, centro, num(cam.zoom) ? cam.zoom : 1, cam.movimientos);
        mv.errores.forEach((x) => E.error("camara", x));
        claves_base = mv.claves;
    }
    if (cam.mano !== undefined && cam.mano !== false) {
        const {mano, error} = normalizarMano(cam.mano, dur || 0);
        if (error) E.error("camara", error);
        else claves_base = temblorSobreClaves(claves_base || {}, centro, {desde: mano.desde, hasta: mano.hasta}, claveMano(centro, mano));
    }
    const claves_cam = temblores.length ? temblores.reduce((cl, tb) => temblorSobreClaves(cl, centro, tb), claves_base || {}) : claves_base;
    if (temblores.some((tb) => !tb || !(num(tb.desde) && num(tb.hasta)) || tb.hasta <= tb.desde)) E.error("camara", "temblor es {desde, hasta, amplitud?, entrada?, decae?} en ms (o una lista de esos)");
    const ccam = compilarClaves(claves_cam, E, "camara");
    if (ccam) gcam.claves = ccam;
    if (cam.bucle && cam.bucle !== "mantener") gcam.claves_bucle = cam.bucle;
    camara3dDe(cam, gcam, E);
    grupos.push(gcam);

    const fisica = (f, donde) => {
        if (!f) return null;
        const o = typeof f === "string" ? {modo: f} : f;
        if (!MODOS_FISICA[o.modo]) { E.error(donde, `fisica "${o.modo}" desconocida (validas: ${Object.keys(MODOS_FISICA).join(", ")})`); return null; }
        return o.modo === "fijo" ? null : {nivel: 1, ...o};
    };

    ((def && def.objetos) || []).forEach((o, i) => {
        const donde = `objeto ${o && (o.nombre || o.instancia) ? (o.nombre || o.instancia) : "#" + i}`;
        if (!o || typeof o !== "object") { E.error(donde, "cada objeto es un objeto JSON"); return; }
        const en = o.en || [0, 0];
        if (!par(en)) E.error(donde, "en es [x, y] (donde quedan los pies)");
        const ancla = o.ancla || [0, 0];
        if (!par(ancla)) E.error(donde, "ancla es [x, y]");
        if (o.escala !== undefined && !num(o.escala) && !par(o.escala)) E.error(donde, "escala es un numero o [sx, sy]");
        const [esx, esy] = par(o.escala) ? o.escala : [num(o.escala) ? o.escala : 1, num(o.escala) ? o.escala : 1];
        const capa_o = num(o.capa) ? o.capa : capa;
        capa++;
        let g;
        if (o.instancia) {
            const a = buscarAsset ? buscarAsset(o.instancia) : null;
            if (!a) { E.error(donde, `no existe el asset "${o.instancia}"`); return; }
            g = grupoBase(unico(o.nombre || o.instancia.replace(/[^A-Za-z0-9_-]+/g, "_")), "root", en[0] - ancla[0], en[1] - ancla[1], capa_o);
            assetDe.set(g.nombre, a);
            g.instancia = {id_eventos: a.id, nombre: o.instancia, evento: o.evento || "EventoGeneral",
                bucle: o.bucle !== false, desfase: num(o.desfase) ? o.desfase : 0};
            if (o.version) g.instancia.version = o.version;
            if (a.eventos && o.evento && !a.eventos.includes(o.evento)) E.error(donde, `el asset "${o.instancia}" no tiene el evento "${o.evento}" (tiene: ${a.eventos.join(", ")})`);
            if (o.acciones !== undefined) {
                const acc = compilarAcciones(o.acciones, a, o.instancia, donde, E);
                if (acc) g.instancia.acciones = acc;
            }
            // claves propias de partes del asset en esta instancia: {"<parte>": {prop: [[t, v, interp?]], peso?: [...]}}
            if (o.claves_partes !== undefined) {
                if (!o.claves_partes || typeof o.claves_partes !== "object" || Array.isArray(o.claves_partes)) E.error(donde, "claves_partes es {\"<parte>\": {prop: [[t, v, interp?]], peso?: [[t, v]]}}");
                else {
                    const cp = {};
                    for (const parte of Object.keys(o.claves_partes)) {
                        const pistas = o.claves_partes[parte] || {};
                        for (const prop of Object.keys(pistas)) if (!["rotacion", "escala_x", "escala_y", "sesgo_x", "sesgo_y", "opacidad", "peso"].includes(prop)) E.error(`${donde} › claves_partes.${parte}`, `propiedad desconocida "${prop}" (rotacion, escala_x, escala_y, sesgo_x, sesgo_y, opacidad, peso)`);
                        const {peso, ...resto} = pistas, dd = `${donde} › claves_partes.${parte}`;
                        const cl = compilarClaves(resto, E, dd) || {};
                        if (peso) { const cw = compilarClaves({opacidad: peso}, E, dd + " › peso"); if (cw) cl.peso = cw.opacidad; }
                        if (Object.keys(cl).length) cp[parte] = cl;
                    }
                    if (Object.keys(cp).length) g.instancia.claves_partes = cp;
                }
            }
        } else if (o.partes || o.crudo !== undefined || o.solido !== undefined || o.clima !== undefined || FORMAS.some((f) => o[f] !== undefined)) {
            if (!o.nombre) { E.error(donde, "un objeto dibujado necesita nombre"); return; }
            if (nombres.has(o.nombre)) { E.error(donde, `nombre repetido "${o.nombre}"`); return; }
            nombres.add(o.nombre);
            g = grupoBase(o.nombre, "root", en[0] - ancla[0], en[1] - ancla[1], capa_o);
            if (o.clima !== undefined) compilarClima(g, o, E, donde);
            else aplicarForma(g, o, E, donde);
            const hijos = [];
            compilarPartes(o.partes, o.nombre, E, nombres, hijos, donde + " › ");
            grupos.push(g, ...hijos);
        } else {
            E.error(donde, "un objeto es una instancia (instancia: nombre del asset) o un dibujo (una forma y/o partes: [...])");
            return;
        }
        // fase C de mejoras v2: oscilar, ruido y parpadeo tambien en el objeto entero (cinta y expresiones son de partes)
        if (o.cinta !== undefined || o.expresiones !== undefined) E.error(donde, "cinta y expresiones van en partes (el objeto elige la expresion con expresion: [...])");
        else compilarOrganico(g, o, E, donde);
        for (const sk of ["sesgo_x", "sesgo_y"]) {
            if (o[sk] !== undefined && (!num(o[sk]) || o[sk] < -85 || o[sk] > 85)) E.error(donde, `${sk} es un angulo en grados entre -85 y 85`);
        }
        // fase B de mejoras v2: pivote propio (gira y escala sobre el, no sobre los pies); los pies quedan en g.pies
        let piv = ancla;
        if (o.pivote !== undefined) {
            if (!par(o.pivote)) E.error(donde, "pivote es [x, y] (en las coordenadas del dibujo, como ancla)");
            else if (o.pivote[0] !== ancla[0] || o.pivote[1] !== ancla[1]) { piv = o.pivote; g.pies = [ancla[0], ancla[1]]; }
        }
        g.transformacion = {rotacion: num(o.rotacion) ? o.rotacion : 0, escala_x: (o.espejo ? -1 : 1) * esx, escala_y: esy,
            ...(num(o.sesgo_x) && o.sesgo_x !== 0 ? {sesgo_x: o.sesgo_x} : {}),
            ...(num(o.sesgo_y) && o.sesgo_y !== 0 ? {sesgo_y: o.sesgo_y} : {}),
            ancla_x: piv[0], ancla_y: piv[1]};
        if (num(o.plano) && o.plano !== 0) g.plano = o.plano;
        aplicarEstilo(g, o, E, donde);
        aplicarZ(g, o, E, donde);
        soloCamara3d(o.claves, E, donde);
        const so = compilarSombra(o.sombra, en[1], E, donde);
        if (so) g.sombra = so;
        if (num(o.opacidad)) g.opacidad = o.opacidad;
        if (o.visible === false) g.visible = false;
        if (o.instancia && o.borde) g.color = o.borde;
        const f = fisica(o.fisica, donde);
        if (f) g.fisica = f;
        // claves de x / y en coordenadas de los pies -> origen del contenedor
        const ajuste = (prop, v) => (prop === "x" ? v - ancla[0] : prop === "y" ? v - ancla[1] : v);
        const cl = compilarClaves(o.claves, E, donde, ajuste);
        if (cl) {
            g.claves = cl;
            for (const p in cl) if (cl[p].some((k) => k.t > dur)) E.aviso(donde, `hay claves de ${p} despues del final de la escena (${dur} ms)`);
        }
        // morphing (formas / colores) tambien en objetos dibujados de la escena
        if (o.formas !== undefined || o.colores !== undefined) {
            if (o.instancia) E.error(donde, "formas y colores son de objetos dibujados o partes, no de instancias");
            else compilarFormas(g, o, E, nombres, grupos, donde);
        }
        if (o.repetir) {
            if (!MODOS_BUCLE[o.repetir]) E.error(donde, `repetir "${o.repetir}" desconocido`);
            else if (o.repetir !== "mantener") g.claves_bucle = o.repetir;
        }
        // paralaje (profundidad; GestionEvento._aplicarParalaje)
        if (o.paralaje !== undefined) {
            const pz = num(o.paralaje) ? {factor: o.paralaje} : o.paralaje;
            const malos = pz && typeof pz === "object" ? Object.keys(pz).filter((k) => !["factor", "centro"].includes(k)) : [];
            if (!pz || typeof pz !== "object" || !num(pz.factor) || pz.factor < 0 || pz.factor > 1) E.error(donde, "paralaje es un numero de 0 a 1 o {factor, centro?: [x, y]}");
            else if (malos.length) E.error(donde, `paralaje: campos desconocidos ${malos.join(", ")} (validos: factor, centro)`);
            else if (pz.centro !== undefined && !par(pz.centro)) E.error(donde, "paralaje.centro es [x, y] (en el dibujo)");
            else if (o.padre !== undefined) E.error(donde, "paralaje es de objetos sin padre (un hijo ya sigue a su padre)");
            else if (pz.factor > 0) g.paralaje = {factor: pz.factor, ...(pz.centro ? {centro: [pz.centro[0], pz.centro[1]]} : {})};
        }
        // fase A de mejoras v2: agarre (la mano que lo sostiene cambia con el tiempo; se valida al final)
        if (o.agarre !== undefined) compilarAgarre(g, o, E, donde, agarres);
        else if (o.agarre_gira !== undefined || o.agarre_mezcla !== undefined) E.error(donde, "agarre_gira y agarre_mezcla van con agarre");
        // fase C de mejoras v2: expresion de la cara y mirada (se valida al final)
        compilarCara(g, o, E, donde, miradas);
        // fase E1 de mejoras v2: distancia al plano de foco (camara.foco)
        if (o.distancia !== undefined) {
            if (!num(o.distancia)) E.error(donde, "distancia es un numero (0 = el plano del sujeto; mas = mas lejos; menos = mas cerca)");
            else g.distancia = o.distancia;
        }
        S.grupo(g, o, REACCIONES_VALIDAS.objeto, donde, dur);
        if (o.audio) {
            if (!o.instancia) E.aviso(donde, "audio (ajuste del sonido heredado) solo sirve en instancias");
            else g.instancia.audio = {...(num(o.audio.volumen) ? {volumen: o.audio.volumen} : {}), ...(o.audio.silencio ? {silencio: true} : {})};
        }
        if (o.instancia) grupos.push(g);
        if (o.padre !== undefined) padres.push({g, padre: o.padre, enganche: o.enganche, girar: o.girar, donde});
        else if (o.girar !== undefined) E.error(donde, "girar va con padre (lo colgado sigue o no el giro de su padre)");
        else if (o.enganche !== undefined) E.error(donde, "enganche va con padre (la instancia que lo lleva)");
        porNombre.set(g.nombre, g);
        if (o.nombre && o.nombre !== g.nombre) porNombre.set(o.nombre, g);
    });

    // Jerarquia: un objeto con `padre` va dentro de otro objeto; su `en` y sus claves
    // x / y son relativos al origen del padre, y hereda su movimiento, rotacion, escala,
    // opacidad y visibilidad. Se dibuja junto con el padre (no se reordena por profundidad
    // entre los demas objetos).
    for (const {g, padre, enganche, girar, donde} of padres) {
        if (girar !== undefined && typeof girar !== "boolean") E.error(donde, "girar es true o false");
        if (girar === false) g.sin_giro = true;        // sigue la posicion del padre, no su rotacion (un farol cuelga derecho)
        const p = typeof padre === "string" ? porNombre.get(padre) : null;
        if (!p) { E.error(donde, `padre "${padre}" no es un objeto de la escena`); continue; }
        if (p === g) { E.error(donde, "un objeto no puede ser su propio padre"); continue; }
        g.nodo_padre = p.nombre;
        g.clases = [...(g.clases || []), "objeto_hijo"];
        // IA-4: enganche a una parte de la instancia padre (la mano, la cabeza): sigue su movimiento y sus acciones
        if (enganche !== undefined) {
            const a = assetDe.get(p.nombre);
            if (!a) { E.error(donde, `enganche: el padre "${padre}" tiene que ser una instancia (de un asset)`); continue; }
            const decl = a.enganches || {};
            let parte, off = [0, 0];
            if (typeof enganche === "string") {
                if (!decl[enganche]) { E.error(donde, `el asset "${p.instancia.nombre}" no tiene el enganche "${enganche}" (tiene: ${Object.keys(decl).join(", ") || "ninguno"}; o usar {parte: "<parte>"})`); continue; }
                parte = decl[enganche].parte; off = decl[enganche].en || [0, 0];
            } else if (enganche && typeof enganche.parte === "string") parte = enganche.parte;
            else { E.error(donde, `enganche es el nombre de un enganche del asset o {parte: "<parte>"}`); continue; }
            if (Array.isArray(a.partes) && !a.partes.includes(parte)) { E.error(donde, `el asset "${p.instancia.nombre}" no tiene la parte "${parte}"`); continue; }
            g.nodo_padre = `${p.nombre}${SEP_INSTANCIA}${parte}`;
            g.cx += off[0]; g.cy += off[1];
        }
    }
    for (const {g, donde} of padres) {
        const vistos = new Set();
        let x = g;
        while (x && x.nodo_padre !== "root") {
            if (vistos.has(x.nombre)) { E.error(donde, "la cadena de padres forma un ciclo"); g.nodo_padre = "root"; break; }
            vistos.add(x.nombre);
            x = grupos.find((y) => y.nombre === x.nodo_padre);
        }
    }

    ((def && def.efectos) || []).forEach((ef, i) => {
        const donde = `efecto ${ef && (ef.nombre || ef.tipo) ? (ef.nombre || ef.tipo) : "#" + i}`;
        if (!ef || !TIPOS_EFECTO[ef.tipo]) { E.error(donde, `tipo de efecto desconocido "${ef && ef.tipo}" (validos: ${Object.keys(TIPOS_EFECTO).join(", ")})`); return; }
        const en = ef.en || [0, 0];
        if (!par(en)) E.error(donde, "en es [x, y]");
        const params = {...efectoDefecto(ef.tipo)};
        const validos = new Set(TIPOS_EFECTO[ef.tipo].params.map((p) => p[0]));
        if (ef.tipo === "particulas") { validos.add("vel_z"); validos.add("dispersion_z"); }
        for (const k of Object.keys(ef)) {
            if (["tipo", "nombre", "en", "claves", "repetir", "capa", "sonidos", "reacciones", "sonido", "z", "rot_x", "rot_y", "dorso", "cara", "reloj", "sin_niebla"].includes(k)) continue;
            if (!validos.has(k)) E.aviso(donde, `parametro "${k}" no existe en ${ef.tipo} (se ignora); validos: ${[...validos].join(", ")}`);
            else params[k] = ef[k];
        }
        // reloj propio de las particulas (Fisica.tiempoDeEfecto): [[t_escena, t_efecto], ...] para congelar o rebobinar
        if (ef.reloj !== undefined) {
            const rl = ef.reloj;
            if (ef.tipo !== "particulas") E.error(donde, "reloj es solo de las particulas");
            else if (!Array.isArray(rl) || !rl.length || !rl.every(par)) E.error(donde, "reloj es [[t de la escena, t del efecto], ...] (un tramo plano congela, uno que baja rebobina)");
            else if (rl.some((k, i) => i && k[0] <= rl[i - 1][0])) E.error(donde, "reloj: los tiempos de la escena tienen que ir en aumento");
            else params.reloj = rl.map(([a, b]) => [a, b]);
        }
        const g = {...grupoBase(unico(ef.nombre || TIPOS_EFECTO[ef.tipo].etiqueta), "root", en[0], en[1], num(ef.capa) ? ef.capa : capa),
            color: "#ff8a3d", clases: ["efecto"], efecto: params};
        const cl = compilarClaves(ef.claves, E, donde);
        if (cl) g.claves = cl;
        aplicarZ(g, ef, E, donde);
        soloCamara3d(ef.claves, E, donde);
        if (ef.repetir && ef.repetir !== "mantener") g.claves_bucle = ef.repetir;
        S.grupo(g, ef, REACCIONES_VALIDAS[ef.tipo] || [], donde, dur);
        capa++;
        grupos.push(g);
    });

    validarFormas(grupos, E);
    validarIk(grupos, E);
    validarAgarres(agarres, grupos, porNombre, assetDe, E);
    validarMiradas(miradas, grupos, porNombre, assetDe, E);
    validarCintas(grupos, E);
    validarSombras(grupos, E);
    // fase E2: marca las copias de la estela y guarda la estela en el original (para el descompilador)
    if (est.copias.size) for (const g of grupos) {
        if (est.copias.has(g.nombre)) g.estela_de = est.copias.get(g.nombre);
        if (est.estelas.has(g.nombre)) g.estela = est.estelas.get(g.nombre);
    }
    // Fase 3: camara.sigue (seguimiento suave 2D de un objeto de la escena)
    if (cam.sigue !== undefined) {
        const s = typeof cam.sigue === "string" ? {objeto: cam.sigue} : cam.sigue;
        if (!s || typeof s !== "object" || Array.isArray(s) || typeof s.objeto !== "string") {
            E.error("camara", 'sigue es "<objeto>" o {objeto, suavizado?, desplazar?: [dx, dy], limites?: [x0, y0, x1, y1]}');
        } else {
            const malos = Object.keys(s).filter((k) => !["objeto", "suavizado", "desplazar", "limites"].includes(k));
            if (malos.length) E.error("camara", `sigue: campos desconocidos ${malos.join(", ")} (validos: objeto, suavizado, desplazar, limites)`);
            const obj = porNombre.get(s.objeto);
            if (!obj) E.error("camara", `sigue: "${s.objeto}" no es un objeto de la escena`);
            const r = {objeto: obj ? obj.nombre : s.objeto};
            if (s.suavizado !== undefined) {
                if (!num(s.suavizado) || s.suavizado < 0) E.error("camara", "sigue.suavizado es un numero >= 0 (ms)");
                else if (s.suavizado > 0) r.suavizado = s.suavizado;
            }
            if (s.desplazar !== undefined) {
                if (!par(s.desplazar)) E.error("camara", "sigue.desplazar es [dx, dy]");
                else if (s.desplazar[0] || s.desplazar[1]) r.desplazar = [s.desplazar[0], s.desplazar[1]];
            }
            if (s.limites !== undefined) {
                if (!Array.isArray(s.limites) || s.limites.length !== 4 || !s.limites.every(num) || s.limites[2] <= s.limites[0] || s.limites[3] <= s.limites[1]) {
                    E.error("camara", "sigue.limites es [x0, y0, x1, y1] con x1 > x0 e y1 > y0");
                } else r.limites = [...s.limites];
            }
            gcam.camara.sigue = r;
        }
    }
    const escena = {};
    if (def && def.profundidad) escena.orden_profundidad = true;
    const tres_d = compilarEscena3d(def, gcam, porNombre, grupos, E);
    if (tres_d) escena.tres_d = tres_d;
    // precision de dibujo: "decimal" no redondea las coordenadas (figuras chicas con zoom o escala)
    // fase B de mejoras v2: desenfoque real por capa (conserva degradados y exporta mas rapido)
    // fase E1 de mejoras v2: profundidad de campo (camara.foco -> escena.foco; el motor desenfoca por distancia)
    if (def && def.camara && def.camara.foco !== undefined) {
        const fo = def.camara.foco, dd = "camara.foco";
        const malos = fo && typeof fo === "object" && !Array.isArray(fo) ? Object.keys(fo).filter((k) => !["plano", "fuerza", "max"].includes(k)) : [];
        if (!fo || typeof fo !== "object" || Array.isArray(fo)) E.error(dd, "foco es {plano: n | [[t, n, interp?]...], fuerza?, max?}");
        else if (malos.length) E.error(dd, `campos desconocidos ${malos.join(", ")} (validos: plano, fuerza, max)`);
        else if (fo.fuerza !== undefined && !(num(fo.fuerza) && fo.fuerza >= 0)) E.error(dd, "fuerza es px de desenfoque por unidad de distancia (0 o mas)");
        else if (fo.max !== undefined && !(num(fo.max) && fo.max > 0)) E.error(dd, "max es el desenfoque maximo en px (mas de 0)");
        else {
            let plano = fo.plano === undefined ? 0 : fo.plano;
            if (Array.isArray(plano)) { const cl = compilarClaves({opacidad: plano}, E, dd + ".plano"); plano = cl ? cl.opacidad : 0; }
            else if (!num(plano)) { E.error(dd, "plano es un numero o [[t, n, interp?], ...]"); plano = 0; }
            escena.foco = {plano, ...(fo.fuerza !== undefined ? {fuerza: fo.fuerza} : {}), ...(fo.max !== undefined ? {max: fo.max} : {})};
            if (def.desenfoque !== "capa") E.aviso(dd, "con desenfoque: \"capa\" en la escena el cambio de foco conserva los degradados y exporta mas rapido");
        }
    }
    if (def && def.desenfoque !== undefined) {
        if (def.desenfoque === "capa") escena.desenfoque = "capa";
        else if (def.desenfoque !== "sombra") E.error("escena", `desenfoque "${def.desenfoque}" desconocido (validos: capa, sombra)`);
    }
    if (def && def.precision !== undefined) {
        if (def.precision === "decimal") escena.precision = "decimal";
        else if (def.precision !== "entera") E.error("escena", `precision "${def.precision}" desconocida (validas: decimal, entera)`);
    }
    if (def && num(def.gravedad)) escena.fisica = {gravedad: def.gravedad};
    // stop-motion: la animacion avanza a saltos de 1/fps s (el video sigue a su fps)
    if (def && def.fps_animacion !== undefined) {
        if (num(def.fps_animacion) && def.fps_animacion >= 1 && def.fps_animacion <= 60) escena.fps_animacion = def.fps_animacion;
        else E.error("escena", "fps_animacion: de 1 a 60 cuadros por segundo");
    }
    const dialogos = compilarDialogos(def && def.dialogos, porNombre, dur, E);
    if (dialogos) escena.dialogos = dialogos;
    // zona segura (IA-3): la usan los textos pegados a la pantalla al dibujarse
    if (def && def.zona_segura !== undefined && dialogos && dialogos.some((d) => (d.en && !Array.isArray(d.en)) || d.estilo === "narrador")) escena.zona_segura = def.zona_segura;
    // estilo de imagen (Estilo.js): duotono con tramado, pixelado...
    if (def && def.estilo !== undefined) {
        const {estilo, errores} = normalizarEstilo(def.estilo);
        errores.forEach((x) => E.error("escena", x));
        if (estilo) escena.estilo = estilo;
    }
    const eventos = def && Array.isArray(def.eventos) ? JSON.parse(JSON.stringify(def.eventos)) : [eventoGeneral(dur || 1000)];
    // sonido: clips sin "evento" van a la pista de la escena; con "evento", a ese evento
    const clips = S.clips(def && def.sonidos, "escena", dur);
    const deEscena = clips.filter((c) => !c.evento).map((c) => c.clip);
    if (deEscena.length) escena.sonidos = deEscena;
    S.aEventos(eventos, clips.filter((c) => c.evento), def && def.marcas, "EventoGeneral", "escena");
    const m = S.marca(def && def.sonido, "escena");
    if (m) escena.sonido_marca = m;
    const rxa = S.reacciones(def && def.reacciones, REACCIONES_VALIDAS.objeto, "escena › reacciones");
    if (rxa) escena.reacciones = rxa;
    return {ok: !E.errores.length, errores: E.errores, avisos: E.avisos,
        resultado: {nombre: def && def.nombre, grupos_figuras: grupos, eventos, escena}};
}

// buscarSonido(nombre) -> {id} | null: solo hace falta si el documento usa sonidos
// opciones: {formato} (solo escenas, ver Formatos.js)
export function compilar(def, buscarAsset, buscarSonido, opciones = {}) {
    if (def && def.tipo === "asset") return compilarAsset(def, buscarSonido);
    if (def && def.tipo === "escena") return compilarEscena(def, buscarAsset, buscarSonido, opciones);
    return {ok: false, errores: ['tipo debe ser "asset" o "escena"'], avisos: [], resultado: null};
}
