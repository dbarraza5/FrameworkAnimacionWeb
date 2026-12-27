import {getCoorPunto, getCoorRecta, numPos} from "./GestionAnimacion";
import {aplicarEnCanvas, cadenaTransformaciones, mapaGrupos, transformarPunto} from "./TransformacionInstancia";
import {ContextoProyectado} from "../Tres/ContextoProyectado";
import {Rasterizador3d} from "../Tres/Rasterizador";
import {grupoEsEfecto} from "../EditorEvento/Fisica";

// Un grupo se dibuja solo si el y todos sus ancestros estan visibles.
function visibleEfectivo(grupo, mapa) {
    const vistos = new Set();
    let g = grupo;
    while (g && !vistos.has(g.nombre)) {
        if (g.visible === false) return false;
        vistos.add(g.nombre);
        g = g.nodo_padre && g.nodo_padre !== "root" ? mapa.get(g.nodo_padre) : null;
    }
    return true;
}

// Fase 7: opacidad heredada (0..1), producto de la del grupo y sus ancestros.
function opacidadEfectiva(grupo, mapa) {
    const vistos = new Set();
    let g = grupo, a = 1;
    while (g && !vistos.has(g.nombre)) {
        if (g.opacidad !== undefined && g.opacidad !== null) a *= Math.max(0, Math.min(1, Number(g.opacidad)));
        vistos.add(g.nombre);
        g = g.nodo_padre && g.nodo_padre !== "root" ? mapa.get(g.nodo_padre) : null;
    }
    return Number.isFinite(a) ? a : 1;
}

// Estilo de dibujo heredado: el valor del grupo o del ancestro mas cercano que lo tenga.
// Lo usan "mezcla" (modo de fusion) y "desenfoque" (px). Sin el campo, no cambia nada.
function heredado(grupo, mapa, campo) {
    const vistos = new Set();
    let g = grupo;
    while (g && !vistos.has(g.nombre)) {
        if (g[campo] !== undefined && g[campo] !== null) return g[campo];
        vistos.add(g.nombre);
        g = g.nodo_padre && g.nodo_padre !== "root" ? mapa.get(g.nodo_padre) : null;
    }
    return null;
}

// ---------------- Fase 4 de planeacion_capacidades.md: sombras proyectadas ----------------
// Un objeto con `sombra: [{luz?, angulo?, piso, largo?, aplastar?, opacidad?, desenfoque?, color?}]`
// proyecta su silueta (todas sus partes) sobre el piso y = piso:
//   - luz: [x, y] (punto fijo) o "<nombre de un grupo>" (su origen, cada cuadro: luces que se
//     mueven); sin luz, `angulo` (grados desde la vertical; 0 = luz justo arriba).
//   - alcance (con luz): a esa distancia horizontal de la luz la sombra ya no se ve.
//   - aplastar: alto de la sombra respecto del objeto (0.3); negativo = la sombra cae hacia
//     adelante (luz detras del objeto). largo multiplica la inclinacion.
//   - si el objeto se despega del piso (salta), la sombra se aclara y se desenfoca.
// La silueta se arma en un lienzo aparte (asi las partes superpuestas no oscurecen el doble)
// y se pega con su opacidad. Se dibuja justo antes del primer objeto de su plano.
const numS = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };

function lienzoAparte(ctx) {
    const c = ctx && ctx.canvas;
    if (!c || !c.width || !c.height) return null;
    try {
        if (typeof document !== "undefined" && document.createElement) {
            const o = document.createElement("canvas");
            o.width = c.width; o.height = c.height;
            return o;
        }
        return new c.constructor(c.width, c.height);
    } catch (e) {
        return null;
    }
}

// Fase 2 (planeacion_mejoras_motor.md): pool reutilizable de lienzos offscreen por ranura
// ("sombra", "zbuf_capa", "zbuf_blur") para evitar instanciar <canvas> en cada objeto/cuadro.
const POOL_LIENZOS = new Map();
let POOL_CREACIONES = 0;
function lienzoTemporal(ctx, ranura = "sombra") {
    const c = ctx && ctx.canvas;
    if (!c || !c.width || !c.height) return null;
    const w = c.width, h = c.height;
    const esDom = typeof document !== "undefined" && !!document.createElement;
    let entry = POOL_LIENZOS.get(ranura);
    if (entry && (esDom || entry.ctor === c.constructor)) {
        const o = entry.canvas, octx = entry.ctx;
        if (o.width !== w || o.height !== h) {
            o.width = w; o.height = h;
        } else {
            octx.setTransform(1, 0, 0, 1, 0, 0);
            octx.globalAlpha = 1;
            octx.globalCompositeOperation = "source-over";
            octx.shadowBlur = 0;
            octx.shadowOffsetX = 0;
            octx.shadowOffsetY = 0;
            octx.clearRect(0, 0, w, h);
        }
        return o;
    }
    const o = lienzoAparte(ctx);
    if (!o) return null;
    POOL_CREACIONES++;
    POOL_LIENZOS.set(ranura, {canvas: o, ctx: o.getContext("2d"), ctor: c.constructor});
    return o;
}

// Fase B de planeacion_mejoras_animacion.md: lienzo del pool con un tamano propio (la capa borrosa
// se dibuja a resolucion reducida, solo en la caja que ocupa)
function lienzoTamano(ctx, ranura, w, h) {
    const c = ctx && ctx.canvas;
    if (!c || w < 1 || h < 1) return null;
    const esDom = typeof document !== "undefined" && !!document.createElement;
    let entry = POOL_LIENZOS.get(ranura);
    if (!entry || !(esDom || entry.ctor === c.constructor)) {
        let o = null;
        try { o = esDom ? document.createElement("canvas") : new c.constructor(w, h); } catch (e) { return null; }
        if (!o) return null;
        POOL_CREACIONES++;
        entry = {canvas: o, ctx: o.getContext("2d"), ctor: c.constructor};
        POOL_LIENZOS.set(ranura, entry);
    }
    const o = entry.canvas, octx = entry.ctx;
    if (o.width < w || o.height < h) { o.width = Math.max(o.width, w); o.height = Math.max(o.height, h); }
    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.globalAlpha = 1;
    octx.globalCompositeOperation = "source-over";
    octx.shadowBlur = 0;
    octx.clearRect(0, 0, w, h);
    return entry;
}

// Desenfoque de caja de 3 pasadas (aproxima uno gaussiano de desvio `sigma` px) sobre una zona de
// un lienzo, en alfa PREMULTIPLICADO (sin halos oscuros en los bordes transparentes). Determinista:
// da lo mismo en el navegador y en node-canvas (el editor y la exportacion se ven igual).
export function desenfocarZona(octx, w, h, sigma) {
    if (!(sigma > 0.3) || w < 1 || h < 1) return;
    const img = octx.getImageData(0, 0, w, h), d = img.data, n = w * h;
    const r = Math.max(1, Math.round((Math.sqrt(4 * sigma * sigma + 1) - 1) / 2));
    const A = new Float32Array(n * 4), B = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
        const a = d[i * 4 + 3] / 255;
        A[i * 4] = d[i * 4] * a; A[i * 4 + 1] = d[i * 4 + 1] * a; A[i * 4 + 2] = d[i * 4 + 2] * a; A[i * 4 + 3] = d[i * 4 + 3];
    }
    const k = 1 / (2 * r + 1);
    // una pasada horizontal (de src a dst) con ventana deslizante; los bordes repiten transparente
    const pasada = (src, dst, ancho, alto, paso, salto) => {
        for (let fila = 0; fila < alto; fila++) {
            const base = fila * salto;
            for (let c = 0; c < 4; c++) {
                let s = 0;
                for (let j = -r; j <= r; j++) if (j >= 0 && j < ancho) s += src[(base + j * paso) * 4 + c];
                for (let x = 0; x < ancho; x++) {
                    dst[(base + x * paso) * 4 + c] = s * k;
                    const sale = x - r, entra = x + r + 1;
                    if (sale >= 0) s -= src[(base + sale * paso) * 4 + c];
                    if (entra < ancho) s += src[(base + entra * paso) * 4 + c];
                }
            }
        }
    };
    for (let p = 0; p < 3; p++) {
        pasada(A, B, w, h, 1, w);        // horizontal: filas de w
        pasada(B, A, h, w, w, 1);        // vertical: columnas de h (paso w)
    }
    for (let i = 0; i < n; i++) {
        const a = A[i * 4 + 3];
        if (a <= 0.01) { d[i * 4 + 3] = 0; continue; }
        const inv = 255 / a;
        d[i * 4] = Math.min(255, A[i * 4] * inv); d[i * 4 + 1] = Math.min(255, A[i * 4 + 1] * inv); d[i * 4 + 2] = Math.min(255, A[i * 4 + 2] * inv);
        d[i * 4 + 3] = Math.min(255, a);
    }
    octx.putImageData(img, 0, 0);
}

function esDescendiente(g, raiz, mapa) {
    const vistos = new Set();
    for (let x = g; x && !vistos.has(x.nombre); x = x.nodo_padre && x.nodo_padre !== "root" ? mapa.get(x.nodo_padre) : null) {
        if (x.nombre === raiz) return true;
        vistos.add(x.nombre);
    }
    return false;
}

// caja de una lista de puntos y si dos cajas se tocan (3D, orden de caras paralelas)
function cajaPuntos(pts) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    return {x0, y0, x1, y1};
}
const seTocan = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

// objeto de primer nivel que contiene a g
function raizDeGrupo(g, mapa) {
    const vistos = new Set();
    let x = g;
    while (x && x.nodo_padre && x.nodo_padre !== "root" && !vistos.has(x.nombre)) {
        vistos.add(x.nombre);
        const p = mapa.get(x.nodo_padre);
        if (!p) break;
        x = p;
    }
    return x.nombre;
}

function origenVisto(g, mapa, ax = 0, ay = 0) {
    return transformarPunto(cadenaTransformaciones(g, mapa), {x: numS(g.cx_solid, numS(g.cx, 0)) + ax, y: numS(g.cy_solid, numS(g.cy, 0)) + ay});
}

// Modos de mezcla (nombres del formato simple -> canvas).
export const MODOS_MEZCLA = {
    normal: "source-over", suma: "lighter", pantalla: "screen", multiplicar: "multiply",
    superponer: "overlay", aclarar: "lighten", oscurecer: "darken",
};

// Relleno de un pintado: color plano, o degradado (lineal / radial) en coordenadas del
// grupo. degradado: {tipo: "lineal", de: [x,y], a: [x,y], colores: [[pos, color]...]}
//              o    {tipo: "radial", centro: [x,y], radio, radio_ini?, colores}
function rellenoDe(ctx, pintura, ox, oy) {
    const d = pintura.degradado;
    if (!d || !Array.isArray(d.colores) || d.colores.length < 2) return pintura.color;
    let gr;
    try {
        if (d.tipo === "radial") {
            const c = d.centro || [0, 0];
            gr = ctx.createRadialGradient(ox + c[0], oy + c[1], Math.max(0, Number(d.radio_ini) || 0), ox + c[0], oy + c[1], Math.max(1, Number(d.radio) || 1));
        } else {
            const a = d.de || [0, 0], b = d.a || [0, 1];
            gr = ctx.createLinearGradient(ox + a[0], oy + a[1], ox + b[0], oy + b[1]);
        }
        for (const [p, col] of d.colores) gr.addColorStop(Math.max(0, Math.min(1, Number(p) || 0)), col);
    } catch (e) {
        return pintura.color;
    }
    return gr;
}


class ImprimirAnimacion{
  animacion_=null;
  configuracion_lienzo=null;
  ctx=null;
  seccion_pintar = false;
  id_canvas = null;
  constructor(animacion_, config_lienzo, id_canvas) {
      this.animacion_ = animacion_;
      this.configuracion_lienzo = config_lienzo;
      this.id_canvas = id_canvas;
  }

  imprimirListaGrupoPintado(lista_grupo_root){
      this.seccion_pintar = false;
      if(this.ctx === null){
          const canvas = document.getElementById(this.id_canvas);
          this.ctx = canvas.getContext('2d');
      }


      for (let i = 0; i < lista_grupo_root.length; i++) {
          const grupo = lista_grupo_root[i]

          if(!grupo.visible){
              continue;
          }

          for(let j = 0; j<grupo.lista_pintado.length; j++){
              const pintura = grupo.lista_pintado[j];
              this.pintarGrupoAnimacion(grupo, pintura, true)
          }
      }
  }


  imprimirListaGrupos(lista_grupo_root, id_grupo_selec, id_figura_selec, lista_id_figuras,
                                 p_centro, p1_recta, p2_recta, p_circulo, pintado){
      this.seccion_pintar = false;
      if(this.ctx === null){
          const canvas = document.getElementById(this.id_canvas);
          this.ctx = canvas.getContext('2d');
      }


        // Transformacion de instancia (Fase 1): cada grupo se dibuja con la
        // transformacion de sus contenedores aplicada al canvas (ver
        // TransformacionInstancia.js). Sin transformaciones no cambia nada.
        // (dentro de una capa borrosa se dibuja una parte de la lista: el mapa es el de la lista entera)
        const mapa = this._mapa_forzado || mapaGrupos(lista_grupo_root);
        const ox = !this.seccion_pintar ? this.configuracion_lienzo.x_delta_original : 0;
        const oy = !this.seccion_pintar ? this.configuracion_lienzo.y_delta_original : 0;
        // 3D proyectado: la proyeccion del cuadro (la pone el motor de la escena; null en 2D)
        const proy = pintado && this.proyeccion ? this.proyeccion : null;
        // Fase 1A: Z-buffer por software (opt-in con escena.tres_d.zbuffer: true)
        if(proy && proy.zbuffer && this.imprimirConZBuffer(lista_grupo_root, mapa, ox, oy, proy, pintado)){
            return;
        }
        const solidos_hechos = new Set();              // objetos cuyos solidos ya se dibujaron

        // fase 4 de capacidades: objetos que proyectan sombra (se dibujan antes que su plano)
        // Cada sombra va justo despues del ultimo objeto de un plano mas atras (el piso, el fondo),
        // y nunca despues del propio objeto.
        const plano = (g) => parseInt(g.plano, 10) || 0;
        const raiz = (g) => !g.nodo_padre || g.nodo_padre === "root";
        const turno_sombras = new Map();                    // indice -> objetos cuya sombra va antes de el
        if(pintado && !this._en_capa){
            lista_grupo_root.forEach((c, i_c) => {
                if(!raiz(c) || !Array.isArray(c.sombra) || !c.sombra.length) return;
                let ultimo_atras = -1;
                lista_grupo_root.forEach((g, i) => { if(raiz(g) && plano(g) < plano(c)) ultimo_atras = i; });
                let pos = Math.min(i_c, ultimo_atras + 1);
                while(pos < i_c && !raiz(lista_grupo_root[pos])) pos++;          // no en medio de las partes de otro
                if(!turno_sombras.has(pos)) turno_sombras.set(pos, []);
                turno_sombras.get(pos).push(c);
            });
        }
        // 3D, fase 4: sombras sobre el piso (tres_d.sombra). Todas juntas, justo despues del ultimo
        // objeto que hace de piso (y de sus partes); si no hay piso, antes del primer objeto con sombra
        let turno_sombras3d = -1, con_sombra3d = [];
        if(proy){
            con_sombra3d = lista_grupo_root.filter((g) => raiz(g) && g.tres_d && g.tres_d.sombra);
            if(con_sombra3d.length){
                let pos = -1;
                lista_grupo_root.forEach((g, i) => { if(proy.esPiso(g)) pos = i; });
                if(pos >= 0){
                    pos++;
                    while(pos < lista_grupo_root.length && !raiz(lista_grupo_root[pos])) pos++;
                } else pos = Math.min(...con_sombra3d.map((g) => lista_grupo_root.indexOf(g)));
                turno_sombras3d = pos;
            }
        }
        const sombras3d = () => { for(const c of con_sombra3d) this.dibujarSombra3d(c, lista_grupo_root, mapa, ox, oy, proy); };

        // Fase 3 (planeacion_mejoras_motor.md): pila de mascaras de recorte activas (grupo.recortar === true).
        // Cada mascara recorta mediante ctx.clip() a todos sus descendientes y se cierra al salir de su subarbol.
        const pila_recorte = [];
        const cerrarRecortesHasta = (g) => {
            while(pila_recorte.length && (!g || !esDescendiente(g, pila_recorte[pila_recorte.length - 1], mapa))){
                pila_recorte.pop();
                this.ctx.restore();
            }
        };
        const abrirRecorte = (grupo, cadena) => {
            const ctx = this.ctx;
            if(!ctx || typeof ctx.clip !== "function" || typeof ctx.getTransform !== "function") return;
            const base = ctx.getTransform();
            if(!base || !Number.isFinite(base.a)) return;
            const pint = (grupo.lista_pintado || []).filter((p) => p && p.visible !== false);
            if(!pint.length) return;
            ctx.save();
            if(proy) proy.aplicarEnCanvas(ctx, grupo, ox, oy);
            if(cadena.length) aplicarEnCanvas(ctx, cadena, ox, oy);
            ctx.beginPath();
            let tieneContorno = false;
            for(const p of pint){
                for(const elems of p.elementos || []){
                    const pts = obtenerPuntosContorno(grupo, elems);
                    if(pts.length < 3) continue;
                    tieneContorno = true;
                    ctx.moveTo(pts[0].x + ox, pts[0].y + oy);
                    for(let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x + ox, pts[k].y + oy);
                    ctx.closePath();
                }
            }
            if(!tieneContorno){ ctx.restore(); return; }
            // (una mascara con huecos recorta tambien con huecos)
            if(pint.some((p) => p.huecos)) ctx.clip("evenodd"); else ctx.clip();
            // restaurar matriz base manteniendo la region de recorte activa para que cada hijo aplique su propia cadena
            ctx.setTransform(base.a, base.b, base.c, base.d, base.e, base.f);
            pila_recorte.push(grupo.nombre);
        };

        try {
        for (let i = 0; i < lista_grupo_root.length; i++) {
            const grupo = lista_grupo_root[i]
            if(pila_recorte.length) cerrarRecortesHasta(grupo);
            if(i === turno_sombras3d) sombras3d();
            if(turno_sombras.has(i)){
                for(const c of turno_sombras.get(i)){
                    // 3D proyectado: la sombra va con la proyeccion de su objeto
                    if(proy){
                        this.ctx.save();
                        if(proy.aplicarEnCanvas(this.ctx, c, ox, oy)) this.dibujarSombras(c, lista_grupo_root, mapa, ox, oy);
                        this.ctx.restore();
                    } else this.dibujarSombras(c, lista_grupo_root, mapa, ox, oy);
                }
            }
            // visibilidad heredada: un grupo oculto oculta tambien a sus descendientes
            if(!visibleEfectivo(grupo, mapa)){
                continue;
            }
            /*for(let j = 0; j<grupo.lista_pintado.length; j++){
                const pintura = grupo.lista_pintado[j];
                this.pintarGrupoAnimacion(grupo, pintura, true)
            }*/

            const cadena = cadenaTransformaciones(grupo, mapa);
            // Fase 3: al "entrar" a un objeto, lo que queda fuera se dibuja atenuado
            const atenuado = !!(this.atenuados && this.atenuados.has(grupo.nombre));
            const alfa = opacidadEfectiva(grupo, mapa) * (atenuado ? 0.25 : 1);
            if(alfa <= 0.001){
                continue;
            }
            const mezcla = heredado(grupo, mapa, "mezcla");
            // dentro de una capa borrosa (fase B): sin mezcla ni desenfoque propios (los pone la capa al pegarse)
            const modo = !this._en_capa && mezcla && mezcla !== "normal" && MODOS_MEZCLA[mezcla] ? MODOS_MEZCLA[mezcla] : null;
            const desenfoque = this._en_capa ? 0 : Math.max(0, Number(heredado(grupo, mapa, "desenfoque")) || 0);
            // 3D proyectado (Tres/Proyeccion.js): lo que queda detras de la camara no se dibuja
            if(proy && proy.oculto(grupo)){
                continue;
            }
            // Fase B de mejoras v2 (escena.desenfoque: "capa"): el grupo que empieza a desenfocarse se dibuja
            // con todo lo suyo en un lienzo aparte, que se desenfoca entero (conserva degradados) y se pega
            if(desenfoque > 0 && pintado && !proy && this.desenfoque_capa){
                const padre = grupo.nodo_padre && grupo.nodo_padre !== "root" ? mapa.get(grupo.nodo_padre) : null;
                const del_padre = padre ? Math.max(0, Number(heredado(padre, mapa, "desenfoque")) || 0) : 0;
                if(del_padre !== desenfoque){
                    let j = i + 1;
                    while(j < lista_grupo_root.length && esDescendiente(lista_grupo_root[j], grupo.nombre, mapa)) j++;
                    if(this.dibujarCapaBorrosa(lista_grupo_root.slice(i, j), mapa, grupo, desenfoque, modo, ox, oy)){
                        i = j - 1;
                        continue;
                    }
                }
            }
            // Fase 1A: particulas integradas en el orden de profundidad 3D
            if(proy && grupoEsEfecto(grupo)){
                if(this.dibujarEfecto3d) this.dibujarEfecto3d(this.ctx, grupo, ox, oy, proy, null);
                continue;
            }
            // 3D, fase 3: solidos. Las caras de todos los solidos de un mismo objeto se juntan y se
            // ordenan entre si (por ejemplo, la carroceria y las ruedas de un auto)
            if(proy && proy.esSolido(grupo)){
                const r = raizDeGrupo(grupo, mapa);
                if(!solidos_hechos.has(r)){
                    solidos_hechos.add(r);
                    this.dibujarSolidos(r, lista_grupo_root, mapa, ox, oy, proy);
                }
                continue;
            }
            const con_estado = cadena.length > 0 || alfa < 1 || !!modo || desenfoque > 0 || !!proy;
            // 3D, fase 2: girado en X o Y -> cada punto pasa por la proyeccion (contexto proyectado)
            const por_puntos = !!(proy && proy.porPuntos(grupo));
            const ctx_real = this.ctx;
            if(con_estado){
                this.ctx.save();
                if(por_puntos){
                    // la cadena 2D y la proyeccion se aplican a cada punto (no al canvas), con recorte contra `cerca`
                    const conCad = !proy.usaMat4(grupo) && cadena.length > 0;
                    this.ctx = new ContextoProyectado(ctx_real, (x, y) => {
                        const q = conCad ? transformarPunto(cadena, {x: x - ox, y: y - oy}) : {x: x - ox, y: y - oy};
                        const r = proy.transformarPunto(grupo, q);
                        return r ? {x: r.x + ox, y: r.y + oy} : null;
                    }, proy.escala(grupo), {
                        aCamara: (x, y) => proy.aCamara(grupo, conCad ? transformarPunto(cadena, {x: x - ox, y: y - oy}) : {x: x - ox, y: y - oy}),
                        deCamara: (c) => { const q = proy.deCamara(c); return {x: q.x + ox, y: q.y + oy}; },
                        cerca: proy.cerca,
                    });
                } else {
                    // la proyeccion va por fuera de todo (es la camara)
                    if(proy) proy.aplicarEnCanvas(this.ctx, grupo, ox, oy);
                    if(cadena.length) aplicarEnCanvas(this.ctx, cadena, ox, oy);
                }
                if(alfa < 1) this.ctx.globalAlpha = alfa;
                if(modo) this.ctx.globalCompositeOperation = modo;
            }
            this._desenfoque = desenfoque;

            if(pintado){
                for(let j = 0; j<grupo.lista_pintado.length; j++){
                    const pintura = grupo.lista_pintado[j];
                    this.pintarGrupoAnimacion(grupo, pintura, true)
                }
            }

            // desenfocado: sin las lineas nitidas del contorno
            const n_figuras = (desenfoque > 0 || this._en_capa) && pintado ? 0 : grupo.lista_figuras.length;
            for (let j = 0; j < n_figuras; j++) {
                const figura = grupo.lista_figuras[j];
                let seleccion = null;
                let color_figura = grupo.color;

                seleccion = grupo.nombre === id_grupo_selec && figura.nombre === id_figura_selec;
                if(lista_id_figuras.includes(figura.nombre) && id_grupo_selec === grupo.nombre){
                    color_figura = "#ff00a1";
                }
                if (figura.tipo_figura === "RECTA") {
                    this.imprimir_recta(figura, grupo, color_figura,p1_recta, p2_recta, p_centro,
                        seleccion);
                }

                if (figura.tipo_figura === "PUNTO") {
                    this.imprimir_punto(figura, grupo, color_figura, p_centro, seleccion);
                }

                if (figura.tipo_figura === "CIRCULO") {
                    this.imprimir_circulo(figura, grupo, color_figura, p_circulo, p_centro, seleccion);
                }

            }

            // 3D (tres_d.luz.cartones y tres_d.niebla): oscurecer con la luz y fundir con la niebla (en modo pintor)
            if(proy && pintado && desenfoque <= 0 && modo !== "lighter" && modo !== "screen"){
                const k = proy.luzCarton(grupo);
                if(k !== null && k < 0.995){
                    const silueta_antes = this._silueta;
                    this._silueta = `rgba(0,0,0,${(1 - k).toFixed(3)})`;
                    try {
                        for(const pintura of grupo.lista_pintado) if(pintura.visible !== false) this.pintarGrupoAnimacion(grupo, pintura, true);
                    } finally { this._silueta = silueta_antes; }
                }
                const nb = proy.nieblaCarton(grupo);
                if(nb){
                    const silueta_antes = this._silueta;
                    this._silueta = `rgba(${nb.r},${nb.g},${nb.b},${nb.f.toFixed(3)})`;
                    try {
                        for(const pintura of grupo.lista_pintado) if(pintura.visible !== false) this.pintarGrupoAnimacion(grupo, pintura, true);
                    } finally { this._silueta = silueta_antes; }
                }
            }

            this._desenfoque = 0;
            this.ctx = ctx_real;
            if(con_estado){
                this.ctx.restore();
            }
            if(pintado && grupo.recortar === true && !por_puntos){
                abrirRecorte(grupo, cadena);
            }
        }
        } finally {
            cerrarRecortesHasta(null);
        }
        // (el ultimo piso era lo ultimo de la lista)
        if(turno_sombras3d >= lista_grupo_root.length) sombras3d();
    }

    // Fase 1A: render 3D con Z-buffer por software (profundidad por pixel, 1/rz exacto).
    // Devuelve true si pudo ejecutarse (requiere getImageData/getTransform reales), false si
    // corresponde caer al pintor clasico (p. ej. contextos simulados de reporte.mjs).
    imprimirConZBuffer(lista_grupo_root, mapa, ox, oy, proy, pintado){
        const ctx = this.ctx;
        if(!ctx || typeof ctx.getImageData !== "function" || typeof ctx.getTransform !== "function") return false;
        const canvas = ctx.canvas;
        if(!canvas || !canvas.width || !canvas.height) return false;
        const base = ctx.getTransform();
        if(!base || !Number.isFinite(base.a)) return false;

        const W = canvas.width, H = canvas.height;
        const rast = new Rasterizador3d(ctx, proy.niebla);
        const raiz = (g) => !g.nodo_padre || g.nodo_padre === "root";

        const solidos_opacos = [], solidos_transp = [], cartones_opacos = [], cartones_transp = [];
        const efectos = [], en_pantalla = [], con_sombra3d = [];

        for(const grupo of lista_grupo_root){
            if(raiz(grupo) && grupo.tres_d && grupo.tres_d.sombra && visibleEfectivo(grupo, mapa)) con_sombra3d.push(grupo);
            if(!visibleEfectivo(grupo, mapa)) continue;
            const atenuado = !!(this.atenuados && this.atenuados.has(grupo.nombre));
            const alfa = opacidadEfectiva(grupo, mapa) * (atenuado ? 0.25 : 1);
            if(alfa <= 0.001) continue;
            if(proy.oculto(grupo)) continue;
            const mezcla = heredado(grupo, mapa, "mezcla");
            const modo = mezcla && mezcla !== "normal" && MODOS_MEZCLA[mezcla] ? MODOS_MEZCLA[mezcla] : null;
            const desenfoque = Math.max(0, Number(heredado(grupo, mapa, "desenfoque")) || 0);
            if(proy.enPantalla(grupo)){
                en_pantalla.push({grupo, alfa, modo, desenfoque});
                continue;
            }
            if(grupoEsEfecto(grupo)){
                efectos.push(grupo);
                continue;
            }
            if(proy.esSolido(grupo)){
                if(alfa >= 0.999 && !modo) solidos_opacos.push(grupo);
                else solidos_transp.push({grupo, alfa, modo});
                continue;
            }
            const tieneDibujo = (pintado && (grupo.lista_pintado || []).some((p) => (p.elementos || []).some((e) => e.length)))
                || ((desenfoque <= 0 || !pintado) && (grupo.lista_figuras || []).length > 0);
            if(!tieneDibujo) continue;
            const item = {grupo, alfa, modo, desenfoque};
            if(alfa >= 0.999 && !modo && desenfoque <= 0) cartones_opacos.push(item);
            else cartones_transp.push(item);
        }

        // Pasada 1: todos los solidos opacos (de todos los objetos juntos) con profundidad exacta por pixel
        const aristas_opacas = [];
        for(const g of solidos_opacos){
            const cd = proy.carasDe(g);
            for(const c of cd.caras){
                rast.dibujarPoligono(c.pts, c.invZs, c.color, 1, null, true, ox, oy, c.sinNiebla);
            }
            if(cd.aristas && cd.aristas.length) aristas_opacas.push(...cd.aristas);
        }
        // Contorno cel opcional sobre solidos opacos (probado contra zbuf para quedar tapado por objetos mas cercanos)
        for(const a of aristas_opacas){
            rast.dibujarLinea(a.p0, a.p1, a.invZ0, a.invZ1, a.color, a.grosor, 1, ox, oy, a.sinNiebla);
        }

        // Lienzos offscreen reutilizados del pool (Fase 2: sin instanciar <canvas> en cada cuadro)
        let off = null, octx = null, offBlur = null, octxBlur = null;
        const asegurarOff = () => {
            if(!off){ off = lienzoTemporal(ctx, "zbuf_capa"); if(off) octx = off.getContext("2d"); }
            return octx;
        };
        const asegurarOffBlur = () => {
            if(!offBlur){ offBlur = lienzoTemporal(ctx, "zbuf_blur"); if(offBlur) octxBlur = offBlur.getContext("2d"); }
            return octxBlur;
        };

        // Pasada 2: sombras 3D sobre el plano del piso, probadas contra zbuf (con ligero sesgo hacia la camara)
        const esc_vista = Math.sqrt(Math.abs(base.a * base.d - base.b * base.c)) || 1;
        for(const objeto of con_sombra3d){
            const s = objeto.tres_d.sombra || {};
            const opacidad = Math.max(0, Math.min(1, numS(s.opacidad, 0.35))) * opacidadEfectiva(objeto, mapa);
            if(opacidad <= 0.002) continue;
            if(!asegurarOff()) continue;
            octx.setTransform(1, 0, 0, 1, 0, 0);
            octx.clearRect(0, 0, W, H);
            octx.setTransform(base.a, base.b, base.c, base.d, base.e, base.f);
            const color = s.color || "#000000", piso = proy.pisoDe(objeto);
            const partes = lista_grupo_root.filter((g) => esDescendiente(g, objeto.nombre, mapa) && visibleEfectivo(g, mapa));
            this._dibujarSiluetaSombra3d(octx, partes, mapa, ox, oy, proy, piso, color);
            const blur = Math.max(0, numS(s.desenfoque, 3));
            let fuente = octx;
            if(blur > 0.2 && asegurarOffBlur()){
                octxBlur.setTransform(1, 0, 0, 1, 0, 0);
                octxBlur.clearRect(0, 0, W, H);
                const LEJOS = 20000;
                octxBlur.save();
                octxBlur.shadowColor = color;
                octxBlur.shadowBlur = 2 * blur * esc_vista;
                octxBlur.shadowOffsetX = LEJOS;
                octxBlur.drawImage(off, -LEJOS, 0);
                octxBlur.restore();
                fuente = octxBlur;
            }
            const pl = proy.planoPiso(piso);
            const invZEn = rast.planoInvZ(proy.camara, pl.nCam, pl.d, 1e-3, ox, oy);
            rast.componerCapa(fuente.getImageData(0, 0, W, H), invZEn, {x0: 0, y0: 0, alfa: opacidad, modo: null, escribirZ: false, sinNiebla: true});
        }

        // Pasada 3: cartones 2D (opacos escriben zbuf; transparentes/mezcla/desenfoque leen zbuf)
        const componerCarton = ({grupo, alfa, modo, desenfoque}, escribirZ) => {
            if(!asegurarOff()) return;
            const cadena = cadenaTransformaciones(grupo, mapa);
            const por_puntos = proy.porPuntos(grupo);
            // caja ajustada en pixeles para evitar leer todo el lienzo en cartones chicos sin giro ni desenfoque
            let bx0 = 0, by0 = 0, bw = W, bh = H;
            if(!por_puntos && desenfoque <= 0 && (grupo.lista_figuras || []).length){
                let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
                const meter = (wx, wy) => {
                    const q = cadena.length ? transformarPunto(cadena, {x: wx, y: wy}) : {x: wx, y: wy};
                    const pr = proy.transformarPunto(grupo, q);
                    if(!pr) return;
                    const px = rast.aPixel(pr.x + ox, pr.y + oy);
                    if(px.x < x0) x0 = px.x; if(px.x > x1) x1 = px.x;
                    if(px.y < y0) y0 = px.y; if(px.y > y1) y1 = px.y;
                };
                for(const f of grupo.lista_figuras){
                    if(f.tipo_figura === "RECTA"){
                        const c = getCoorRecta(f, grupo);
                        meter(c.x1, c.y1); meter(c.x2, c.y2);
                    } else if(f.tipo_figura === "PUNTO"){
                        const c = getCoorPunto(f, grupo);
                        meter(c.x, c.y);
                    } else if(f.tipo_figura === "CIRCULO"){
                        const cx = numPos(f.atributos.cx, grupo) + numPos(grupo.cx_solid, grupo);
                        const cy = numPos(f.atributos.cy, grupo) + numPos(grupo.cy_solid, grupo);
                        const rx = numPos(f.atributos.radiox, grupo), ry = numPos(f.atributos.radioy, grupo);
                        meter(cx - rx, cy - ry); meter(cx + rx, cy + ry);
                    }
                }
                if(x0 <= x1 && y0 <= y1){
                    const mg = 4;
                    bx0 = Math.max(0, Math.floor(x0 - mg));
                    by0 = Math.max(0, Math.floor(y0 - mg));
                    const bx1 = Math.min(W, Math.ceil(x1 + mg));
                    const by1 = Math.min(H, Math.ceil(y1 + mg));
                    bw = bx1 - bx0; bh = by1 - by0;
                    if(bw <= 0 || bh <= 0) return;
                }
            }
            octx.setTransform(1, 0, 0, 1, 0, 0);
            octx.clearRect(bx0, by0, bw, bh);
            octx.save();
            octx.setTransform(base.a, base.b, base.c, base.d, base.e, base.f);
            const ctx_real = this.ctx;
            if(por_puntos){
                const conCad = !proy.usaMat4(grupo) && cadena.length > 0;
                this.ctx = new ContextoProyectado(octx, (x, y) => {
                    const q = conCad ? transformarPunto(cadena, {x: x - ox, y: y - oy}) : {x: x - ox, y: y - oy};
                    const r = proy.transformarPunto(grupo, q);
                    return r ? {x: r.x + ox, y: r.y + oy} : null;
                }, proy.escala(grupo), {
                    aCamara: (x, y) => proy.aCamara(grupo, conCad ? transformarPunto(cadena, {x: x - ox, y: y - oy}) : {x: x - ox, y: y - oy}),
                    deCamara: (c) => { const q = proy.deCamara(c); return {x: q.x + ox, y: q.y + oy}; },
                    cerca: proy.cerca,
                });
            } else {
                this.ctx = octx;
                proy.aplicarEnCanvas(octx, grupo, ox, oy);
                if(cadena.length) aplicarEnCanvas(octx, cadena, ox, oy);
            }
            this._desenfoque = desenfoque;
            try {
                if(pintado){
                    for(let j = 0; j < grupo.lista_pintado.length; j++){
                        this.pintarGrupoAnimacion(grupo, grupo.lista_pintado[j], true);
                    }
                }
                const n_figuras = desenfoque > 0 && pintado ? 0 : grupo.lista_figuras.length;
                for(let j = 0; j < n_figuras; j++){
                    const figura = grupo.lista_figuras[j];
                    if(figura.tipo_figura === "RECTA") this.imprimir_recta(figura, grupo, grupo.color, null, null, null, false);
                    else if(figura.tipo_figura === "PUNTO") this.imprimir_punto(figura, grupo, grupo.color, null, false);
                    else if(figura.tipo_figura === "CIRCULO") this.imprimir_circulo(figura, grupo, grupo.color, null, null, false);
                }
                if(pintado && desenfoque <= 0 && modo !== "lighter" && modo !== "screen"){
                    const k = proy.luzCarton(grupo);
                    if(k !== null && k < 0.995){
                        const silueta_antes = this._silueta;
                        this._silueta = `rgba(0,0,0,${(1 - k).toFixed(3)})`;
                        try {
                            for(const pintura of grupo.lista_pintado) if(pintura.visible !== false) this.pintarGrupoAnimacion(grupo, pintura, true);
                        } finally { this._silueta = silueta_antes; }
                    }
                }
            } finally {
                this._desenfoque = 0;
                this.ctx = ctx_real;
                octx.restore();
            }
            const pl = proy.planoGrupo(grupo);
            const invZEn = rast.planoInvZ(proy.camara, pl.nCam, pl.d, 0, ox, oy);
            rast.componerCapa(octx.getImageData(bx0, by0, bw, bh), invZEn, {x0: bx0, y0: by0, alfa, modo, escribirZ, sinNiebla: proy.sinNiebla(grupo)});
        };
        for(const item of cartones_opacos) componerCarton(item, true);
        for(const item of cartones_transp) componerCarton(item, false);

        // Pasada 4: particulas 3D probadas pixel a pixel contra zbuf
        if(this.dibujarEfecto3d){
            for(const g of efectos) this.dibujarEfecto3d(ctx, g, ox, oy, proy, rast);
        }

        // Pasada 5: solidos semitransparentes o con mezcla, de lejos a cerca, leen zbuf sin escribirlo
        if(solidos_transp.length){
            const carasT = [], aristasT = [];
            for(const {grupo, alfa, modo} of solidos_transp){
                const cd = proy.carasDe(grupo);
                for(const c of cd.caras) carasT.push({c, alfa, modo});
                if(cd.aristas && cd.aristas.length) for(const a of cd.aristas) aristasT.push({a, alfa});
            }
            carasT.sort((a, b) => b.c.prof - a.c.prof);
            for(const {c, alfa, modo} of carasT){
                rast.dibujarPoligono(c.pts, c.invZs, c.color, alfa, modo, false, ox, oy, c.sinNiebla);
            }
            for(const {a, alfa} of aristasT){
                rast.dibujarLinea(a.p0, a.p1, a.invZ0, a.invZ1, a.color, a.grosor, alfa, ox, oy, a.sinNiebla);
            }
        }

        // Volcar Z-buffer al canvas real
        rast.volcar();

        // Pasada 6: objetos en pantalla (pantalla: true), encima de todo sin camara 3D
        for(const {grupo, alfa, modo, desenfoque} of en_pantalla){
            const cadena = cadenaTransformaciones(grupo, mapa);
            ctx.save();
            proy.aplicarEnCanvas(ctx, grupo, ox, oy);
            if(cadena.length) aplicarEnCanvas(ctx, cadena, ox, oy);
            if(alfa < 1) ctx.globalAlpha = alfa;
            if(modo) ctx.globalCompositeOperation = modo;
            this._desenfoque = desenfoque;
            try {
                if(pintado){
                    for(let j = 0; j < grupo.lista_pintado.length; j++){
                        this.pintarGrupoAnimacion(grupo, grupo.lista_pintado[j], true);
                    }
                }
                const n_figuras = desenfoque > 0 && pintado ? 0 : grupo.lista_figuras.length;
                for(let j = 0; j < n_figuras; j++){
                    const figura = grupo.lista_figuras[j];
                    if(figura.tipo_figura === "RECTA") this.imprimir_recta(figura, grupo, grupo.color, null, null, null, false);
                    else if(figura.tipo_figura === "PUNTO") this.imprimir_punto(figura, grupo, grupo.color, null, false);
                    else if(figura.tipo_figura === "CIRCULO") this.imprimir_circulo(figura, grupo, grupo.color, null, null, false);
                }
            } finally {
                this._desenfoque = 0;
                ctx.restore();
            }
        }
        return true;
    }

    // Dibuja la silueta proyectada sobre y = piso de las partes de un objeto (compartido por pintor y Z-buffer)
    _dibujarSiluetaSombra3d(octx, partes, mapa, ox, oy, proy, piso, color){
        for(const g of partes){
            if(proy.esSolido(g)){
                octx.fillStyle = color; octx.strokeStyle = color; octx.lineWidth = 1;
                for(const pts of proy.carasEnSuelo(g, piso)){
                    octx.beginPath();
                    pts.forEach((p, k) => (k ? octx.lineTo(p.x + ox, p.y + oy) : octx.moveTo(p.x + ox, p.y + oy)));
                    octx.closePath();
                    octx.fill();
                    octx.stroke();
                }
                continue;
            }
            if(!(g.lista_pintado || []).length) continue;
            const cad = cadenaTransformaciones(g, mapa);
            const conCad = !proy.usaMat4(g) && cad.length > 0;
            const ctx_antes = this.ctx, silueta_antes = this._silueta;
            this.ctx = new ContextoProyectado(octx, (x, y) => {
                const q = conCad ? transformarPunto(cad, {x: x - ox, y: y - oy}) : {x: x - ox, y: y - oy};
                const r = proy.aSuelo(g, q, piso);
                return r ? {x: r.x + ox, y: r.y + oy} : null;
            }, 1, {
                aCamara: (x, y) => proy.aSueloCamara(g, conCad ? transformarPunto(cad, {x: x - ox, y: y - oy}) : {x: x - ox, y: y - oy}, piso),
                deCamara: (c) => { const q = proy.deCamara(c); return {x: q.x + ox, y: q.y + oy}; },
                cerca: proy.cerca,
            });
            this._silueta = color;
            try {
                for(const pintura of g.lista_pintado) if(pintura.visible !== false) this.pintarGrupoAnimacion(g, pintura, true);
            } finally {
                this.ctx = ctx_antes;
                this._silueta = silueta_antes;
            }
        }
    }

    // 3D, fase 4: sombra de un objeto sobre el piso, segun la luz de la escena (Tres/Proyeccion.js
    // aSuelo, carasEnSuelo). Como las sombras 2D: la silueta (todas sus partes, y todas las caras
    // de sus solidos) se arma en un lienzo aparte y se pega con su opacidad y desenfoque.
    dibujarSombra3d(objeto, lista, mapa, ox, oy, proy){
        const ctx = this.ctx;
        if(!ctx || typeof ctx.getTransform !== "function" || !visibleEfectivo(objeto, mapa)) return;
        const s = objeto.tres_d.sombra || {};
        const opacidad = Math.max(0, Math.min(1, numS(s.opacidad, 0.35))) * opacidadEfectiva(objeto, mapa);
        if(opacidad <= 0.002) return;
        const base = ctx.getTransform();
        if(!base || !Number.isFinite(base.a)) return;          // (contextos de prueba, como el del reporte)
        const o = lienzoTemporal(ctx, "sombra3d");
        if(!o) return;
        const octx = o.getContext("2d");
        octx.setTransform(base.a, base.b, base.c, base.d, base.e, base.f);
        const color = s.color || "#000000", piso = proy.pisoDe(objeto);
        const partes = lista.filter((g) => esDescendiente(g, objeto.nombre, mapa) && visibleEfectivo(g, mapa));
        this._dibujarSiluetaSombra3d(octx, partes, mapa, ox, oy, proy, piso, color);
        const blur = Math.max(0, numS(s.desenfoque, 3));
        const esc_vista = Math.sqrt(Math.abs(base.a * base.d - base.b * base.c)) || 1;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = opacidad;
        if(blur > 0.2){
            const LEJOS = 20000;
            ctx.shadowColor = color;
            ctx.shadowBlur = 2 * blur * esc_vista;
            ctx.shadowOffsetX = LEJOS;
            ctx.drawImage(o, -LEJOS, 0);
        } else {
            ctx.drawImage(o, 0, 0);
        }
        ctx.restore();
    }

    imprimir_recta(figura, grupo, color_, p1_recta, p2_recta, p_centro,
                            seleccion = false,color_seleccion = "#39ff14" ) {
        const x_delta_original_ = !this.seccion_pintar? this.configuracion_lienzo.x_delta_original : 0;
        const y_delta_original_ = !this.seccion_pintar? this.configuracion_lienzo.y_delta_original : 0;

        const coor = getCoorRecta(figura, grupo)
        const x1_ = coor.x1+x_delta_original_;
        const y1_ = coor.y1+y_delta_original_;
        const x2_ = coor.x2+x_delta_original_;
        const y2_ = coor.y2+y_delta_original_;

        dibujar_linea(this.ctx, color_, x1_, y1_, x2_, y2_)

        if (seleccion) {
            const xp1_ = p1_recta.x+x_delta_original_;
            const xp2_ = p2_recta.x+x_delta_original_;
            const xpc_ = p_centro.x+x_delta_original_;
            const yp1_ = p1_recta.y+y_delta_original_;
            const yp2_ = p2_recta.y+y_delta_original_;
            const ypc_ = p_centro.y+y_delta_original_;
            dibujar_rectangulo(this.ctx, color_seleccion, xp1_, yp1_,
                p1_recta.w, p1_recta.h)

            dibujar_rectangulo(this.ctx, color_seleccion, xp2_, yp2_,
                p2_recta.w, p2_recta.h)

            dibujar_rectangulo(this.ctx, color_seleccion, xpc_, ypc_,
                p_centro.w, p_centro.h)
        }
    }

    imprimir_circulo(figura, grupo, color_, p_circulo, p_centro, seleccion = false,
                              color_seleccion = "#39ff14") {
        // Mismo offset de pan que imprimir_recta/imprimir_punto -- faltaba aca, asi que
        // los CIRCULO nunca se movian al arrastrar el lienzo aunque el resto de la
        // figura si.
        const x_delta_original_ = !this.seccion_pintar? this.configuracion_lienzo.x_delta_original : 0;
        const y_delta_original_ = !this.seccion_pintar? this.configuracion_lienzo.y_delta_original : 0;

        const x = numPos(figura.atributos.cx, grupo) + numPos(grupo.cx_solid, grupo) + x_delta_original_;
        const y = numPos(figura.atributos.cy, grupo) + numPos(grupo.cy_solid, grupo) + y_delta_original_;
        const rx = numPos(figura.atributos.radiox, grupo);
        const ry = numPos(figura.atributos.radioy, grupo);
        dibujar_circulo(this.ctx, color_, x, y, rx, ry);

        if (seleccion) {
            dibujar_rectangulo(this.ctx, color_seleccion, p_circulo.x, p_circulo.y,
                p_circulo.w, p_circulo.h)
            dibujar_rectangulo(this.ctx, color_seleccion, p_centro.x, p_centro.y,
                p_centro.w, p_centro.h)
        }

    }

    imprimir_punto(figura, grupo, color_, p_centro,
                            seleccion = false, color_seleccion = "#39ff14") {
        const x_delta_original_ = !this.seccion_pintar? this.configuracion_lienzo.x_delta_original : 0;
        const y_delta_original_ = !this.seccion_pintar? this.configuracion_lienzo.y_delta_original : 0;

        const coor = getCoorPunto(figura, grupo)
        const x = coor.x+x_delta_original_;
        const y = coor.y+y_delta_original_;

        dibujar_punto(this.ctx, color_, x, y, 2)
        if (seleccion) {
            const xpc_ = p_centro.x+x_delta_original_;
            const ypc_ = p_centro.y+y_delta_original_;
            //this.actualizarPuntoCentro(figura, grupo)
            dibujar_rectangulo(this.ctx, color_seleccion, xpc_, ypc_,
                p_centro.w, p_centro.h)
        }
    }

    // 3D, fase 3: caras de los solidos del objeto `raiz` (el y sus partes), de lejos a cerca, cada
    // una con su luz (Tres/Proyeccion.js carasDe). Respeta visibilidad, opacidad y mezcla.
    dibujarSolidos(raiz, lista, mapa, ox, oy, proy){
        const ctx = this.ctx, caras = [], aristas = [];
        for(const g of lista){
            if(!proy.esSolido(g) || !esDescendiente(g, raiz, mapa) || !visibleEfectivo(g, mapa)) continue;
            const atenuado = !!(this.atenuados && this.atenuados.has(g.nombre));
            const alfa = opacidadEfectiva(g, mapa) * (atenuado ? 0.25 : 1);
            if(alfa <= 0.001) continue;
            const mezcla = heredado(g, mapa, "mezcla");
            const modo = mezcla && mezcla !== "normal" && MODOS_MEZCLA[mezcla] ? MODOS_MEZCLA[mezcla] : null;
            const cd = proy.carasDe(g);
            for(const c of cd.caras) caras.push({c, alfa, modo, caja: cajaPuntos(c.pts)});
            if(cd.aristas && cd.aristas.length) for(const a of cd.aristas) aristas.push({a, alfa});
        }
        // de lejos a cerca por el centro de cada cara; pero dos caras paralelas que se tapan (una hoja
        // sobre una pagina, una ventana sobre una pared) van por su altura sobre ese plano: la que esta
        // mas afuera (hacia donde mira su normal, que es hacia la camara) se dibuja despues. Comparar
        // solo los centros hacia saltar el orden al mover la camara (parpadeo).
        caras.sort((a, b) => {
            const A = a.c, B = b.c;
            if(A.n && B.n && A.n[0] * B.n[0] + A.n[1] * B.n[1] + A.n[2] * B.n[2] > 0.995 && seTocan(a.caja, b.caja)){
                const db = A.n[0] * B.m.x + A.n[1] * B.m.y + A.n[2] * B.m.z;
                if(Math.abs(db - A.plano) > 0.01) return A.plano - db;
            }
            return B.prof - A.prof;
        });
        if(!caras.length) return;
        ctx.save();
        ctx.lineWidth = 1;
        let alfaActual = ctx.globalAlpha, modoActual = ctx.globalCompositeOperation || "source-over";
        for(const {c, alfa, modo} of caras){
            const m = modo || "source-over";
            if(alfa !== alfaActual){ ctx.globalAlpha = alfa; alfaActual = alfa; }
            if(m !== modoActual){ ctx.globalCompositeOperation = m; modoActual = m; }
            ctx.beginPath();
            c.pts.forEach((p, k) => (k ? ctx.lineTo(p.x + ox, p.y + oy) : ctx.moveTo(p.x + ox, p.y + oy)));
            ctx.closePath();
            ctx.fillStyle = c.color;
            ctx.fill();
            // borde del mismo color: tapa las rendijas entre caras vecinas
            ctx.strokeStyle = c.color;
            ctx.stroke();
        }
        if(aristas.length){
            ctx.lineCap = "round";
            ctx.globalCompositeOperation = "source-over";
            for(const {a, alfa} of aristas){
                ctx.globalAlpha = alfa;
                ctx.strokeStyle = a.color;
                ctx.lineWidth = a.grosor;
                ctx.beginPath();
                ctx.moveTo(a.p0.x + ox, a.p0.y + oy);
                ctx.lineTo(a.p1.x + ox, a.p1.y + oy);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    // Sombras proyectadas de un objeto (ver arriba "Fase 4"). `lista`: todos los grupos en
    // orden de dibujo; `mapa`: nombre -> grupo.
    dibujarSombras(objeto, lista, mapa, ox, oy){
        const ctx = this.ctx;
        if(!ctx || typeof ctx.getTransform !== "function" || !visibleEfectivo(objeto, mapa)) return;
        const alfa_objeto = opacidadEfectiva(objeto, mapa);
        if(alfa_objeto <= 0.001) return;
        const partes = lista.filter((g) => esDescendiente(g, objeto.nombre, mapa) && visibleEfectivo(g, mapa) && (g.lista_pintado || []).length);
        if(!partes.length) return;
        const base = ctx.getTransform();
        if(!base || !Number.isFinite(base.a)) return;          // (contextos de prueba, como el del reporte)
        const esc_vista = Math.sqrt(Math.abs(base.a * base.d - base.b * base.c)) || 1;
        const t = objeto.transformacion || {};
        const pies = Array.isArray(objeto.pies) ? objeto.pies : [t.ancla_x, t.ancla_y];      // (pivote propio: fase B v2)
        const pie = origenVisto(objeto, mapa, numS(pies[0], 0), numS(pies[1], 0));
        for(const s of objeto.sombra){
            if(!s) continue;
            const P = numS(s.piso, pie.y);
            // inclinacion: desde la luz (punto o grupo) o con un angulo fijo
            let k, lejania = 1;
            if(typeof s.luz === "string" || Array.isArray(s.luz)){
                let L = null;
                if(Array.isArray(s.luz)) L = {x: numS(s.luz[0], 0), y: numS(s.luz[1], 0)};
                else { const gl = mapa.get(s.luz); if(gl) L = origenVisto(gl, mapa); }
                if(!L || P - L.y < 1) continue;                  // luz perdida o por debajo del piso
                k = (pie.x - L.x) / (P - L.y);
                // alcance: lejos de la luz la sombra se desvanece (farolas)
                const alcance = numS(s.alcance, 0);
                if(alcance > 0) lejania = Math.max(0, 1 - Math.abs(pie.x - L.x) / alcance);
            } else {
                k = Math.tan(numS(s.angulo, 0) * Math.PI / 180);
            }
            k *= numS(s.largo, 1);
            const aplastar = numS(s.aplastar, 0.3);
            const altura = Math.max(0, P - pie.y);              // se despego del piso (salto)
            const opacidad = Math.max(0, Math.min(1, numS(s.opacidad, 0.35))) * alfa_objeto * Math.max(0.15, 1 - altura / 300) * lejania;
            const blur = Math.max(0, numS(s.desenfoque, 4)) + altura * 0.06;
            if(opacidad <= 0.002) continue;
            const o = lienzoTemporal(ctx, "sombra2d");
            if(!o) return;
            const octx = o.getContext("2d");
            octx.setTransform(base.a, base.b, base.c, base.d, base.e, base.f);
            const Pp = P + oy;
            // x' = x + k (P - y) ;  y' = P - (P - y) aplastar
            octx.transform(1, 0, -k, aplastar, k * Pp, Pp * (1 - aplastar));
            // Fase 2: caja ajustada de la silueta en pixeles para evitar pasar todo el lienzo WxH por shadowBlur
            const ms = octx.getTransform();
            let sx0 = Infinity, sy0 = Infinity, sx1 = -Infinity, sy1 = -Infinity;
            const meterS = (wx, wy) => {
                const px = ms.a * (wx + ox) + ms.c * (wy + oy) + ms.e;
                const py = ms.b * (wx + ox) + ms.d * (wy + oy) + ms.f;
                if(px < sx0) sx0 = px; if(px > sx1) sx1 = px;
                if(py < sy0) sy0 = py; if(py > sy1) sy1 = py;
            };
            const ctx_antes = this.ctx, silueta_antes = this._silueta;
            this.ctx = octx;
            this._silueta = s.color || "#000000";
            try {
                for(const g of partes){
                    const cad = cadenaTransformaciones(g, mapa);
                    for(const f of g.lista_figuras || []){
                        if(f.tipo_figura === "RECTA"){
                            const c = getCoorRecta(f, g);
                            const q1 = cad.length ? transformarPunto(cad, {x: c.x1, y: c.y1}) : {x: c.x1, y: c.y1};
                            const q2 = cad.length ? transformarPunto(cad, {x: c.x2, y: c.y2}) : {x: c.x2, y: c.y2};
                            meterS(q1.x, q1.y); meterS(q2.x, q2.y);
                        } else if(f.tipo_figura === "PUNTO"){
                            const c = getCoorPunto(f, g);
                            const q = cad.length ? transformarPunto(cad, c) : c;
                            meterS(q.x, q.y);
                        } else if(f.tipo_figura === "CIRCULO"){
                            const cx = numPos(f.atributos.cx, g) + numPos(g.cx_solid, g);
                            const cy = numPos(f.atributos.cy, g) + numPos(g.cy_solid, g);
                            const rx = numPos(f.atributos.radiox, g), ry = numPos(f.atributos.radioy, g);
                            for(const [dx, dy] of [[-rx, -ry], [rx, -ry], [rx, ry], [-rx, ry]]){
                                const q = cad.length ? transformarPunto(cad, {x: cx + dx, y: cy + dy}) : {x: cx + dx, y: cy + dy};
                                meterS(q.x, q.y);
                            }
                        }
                    }
                    octx.save();
                    if(cad.length) aplicarEnCanvas(octx, cad, ox, oy);
                    for(const pintura of g.lista_pintado) if(pintura.visible !== false) this.pintarGrupoAnimacion(g, pintura, true);
                    octx.restore();
                }
            } finally {
                this.ctx = ctx_antes;
                this._silueta = silueta_antes;
            }
            const mg = 4;
            const bx0 = sx0 <= sx1 ? Math.max(0, Math.floor(sx0 - mg)) : 0;
            const by0 = sy0 <= sy1 ? Math.max(0, Math.floor(sy0 - mg)) : 0;
            const bx1 = sx0 <= sx1 ? Math.min(o.width, Math.ceil(sx1 + mg)) : o.width;
            const by1 = sy0 <= sy1 ? Math.min(o.height, Math.ceil(sy1 + mg)) : o.height;
            const bw = bx1 - bx0, bh = by1 - by0;
            if(bw <= 0 || bh <= 0) continue;
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = opacidad;
            if(blur > 0.2){
                const LEJOS = 20000;
                ctx.shadowColor = s.color || "#000000";
                ctx.shadowBlur = 2 * blur * esc_vista;
                ctx.shadowOffsetX = LEJOS;
                ctx.drawImage(o, bx0, by0, bw, bh, bx0 - LEJOS, by0, bw, bh);
            } else {
                ctx.drawImage(o, bx0, by0, bw, bh, bx0, by0, bw, bh);
            }
            ctx.restore();
        }
    }

    // Fase B de mejoras v2: capa borrosa. `sub`: el grupo y todos sus descendientes (seguidos en la lista).
    // Se dibujan en un lienzo del pool a resolucion reducida (factor segun el desenfoque), solo en la caja
    // que ocupan, se desenfoca de verdad (desenfocarZona) y se pega con la mezcla del grupo. Devuelve false
    // si no se puede (contexto sin getTransform): entonces se dibuja como antes.
    dibujarCapaBorrosa(sub, mapa, grupo, desenfoque, modo, ox, oy){
        const ctx = this.ctx;
        if(!ctx || typeof ctx.getTransform !== "function" || typeof ctx.getImageData !== "function") return false;
        const m = ctx.getTransform();
        if(!m || !Number.isFinite(m.a)) return false;
        const cw = ctx.canvas && ctx.canvas.width, ch = ctx.canvas && ctx.canvas.height;
        if(!cw || !ch) return false;
        // desenfoque en pixeles del lienzo: el del dibujo por la escala de la vista y de la cadena del grupo
        const cad = cadenaTransformaciones(grupo, mapa);
        let k = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
        for(const e of cad) k *= Math.sqrt(Math.abs((Number(e.t.escala_x) || 1) * (Number(e.t.escala_y) || 1)));
        const sigma = desenfoque * k;
        // caja (en pixeles del lienzo) de todo lo que se dibuja, mas 3 sigma
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for(const g of sub){
            if(!g.lista_pintado || !g.lista_pintado.length) continue;
            const cg = cadenaTransformaciones(g, mapa);
            for(const p of g.lista_pintado){
                if(!p || p.visible === false) continue;
                for(const el of p.elementos || []){
                    for(const q of obtenerPuntosContorno(g, el)){
                        const w = cg.length ? transformarPunto(cg, q) : q;
                        const X = m.a * (w.x + ox) + m.c * (w.y + oy) + m.e, Y = m.b * (w.x + ox) + m.d * (w.y + oy) + m.f;
                        if(X < x0) x0 = X; if(X > x1) x1 = X; if(Y < y0) y0 = Y; if(Y > y1) y1 = Y;
                    }
                }
            }
        }
        if(!(x1 > -Infinity)) return true;                               // nada que dibujar
        const margen = 3 * sigma + 2;
        // (la zona sigue hasta un margen FUERA del lienzo: lo que queda justo afuera tambien entra en el
        // promedio; si no, el borde del cuadro sale mas claro, como si alli terminara el dibujo)
        x0 = Math.max(-Math.ceil(margen), Math.floor(x0 - margen)); y0 = Math.max(-Math.ceil(margen), Math.floor(y0 - margen));
        x1 = Math.min(cw + Math.ceil(margen), Math.ceil(x1 + margen)); y1 = Math.min(ch + Math.ceil(margen), Math.ceil(y1 + margen));
        if(x1 <= x0 || y1 <= y0 || x1 <= 0 || y1 <= 0 || x0 >= cw || y0 >= ch) return true;   // fuera del lienzo
        // factor de reduccion: el desenfoque queda en >= 3 px del lienzo chico (mas grande = mas rapido)
        const f = Math.max(1, Math.min(8, Math.floor(sigma / 3)));
        const w = Math.ceil((x1 - x0) / f), h = Math.ceil((y1 - y0) / f);
        const entrada = lienzoTamano(ctx, "capa_borrosa", w, h);
        if(!entrada) return false;
        const octx = entrada.ctx;
        octx.setTransform(m.a / f, m.b / f, m.c / f, m.d / f, (m.e - x0) / f, (m.f - y0) / f);
        const antes = {ctx: this.ctx, en_capa: this._en_capa, mapa: this._mapa_forzado, proy: this.proyeccion};
        this.ctx = octx; this._en_capa = true; this._mapa_forzado = mapa; this.proyeccion = null;
        try {
            this.imprimirListaGrupos(sub, [], [], [], null, null, null, null, true);
        } finally {
            this.ctx = antes.ctx; this._en_capa = antes.en_capa; this._mapa_forzado = antes.mapa; this.proyeccion = antes.proy;
        }
        octx.setTransform(1, 0, 0, 1, 0, 0);
        desenfocarZona(octx, w, h, sigma / f);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = modo || "source-over";
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(entrada.canvas, 0, 0, w, h, x0, y0, w * f, h * f);
        ctx.restore();
        return true;
    }

    pintarGrupoAnimacion(grupo_, pintura, relleno=false){
        const grupo_elementos = pintura.elementos
        // desenfoque (px del dibujo): la forma se dibuja muy lejos y queda solo su sombra
        // borrosa en el lugar (funciona igual en el navegador y en node-canvas)
        // (contextos de prueba, como el del reporte, pueden no tener getTransform)
        const m = relleno && !this._silueta && this._desenfoque > 0 && typeof this.ctx.getTransform === "function" ? this.ctx.getTransform() : null;
        const blur = m && Number.isFinite(m.a) ? this._desenfoque : 0;
        const contornos = grupo_elementos.map((elementos) => obtenerPuntosContorno(grupo_, elementos));
        if(blur){
            const esc = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
            // LEJOS sale de la figura: con un numero fijo, lo que estaba justo LEJOS px a la derecha
            // del cuadro (otro lugar de la escena) se veia nitido adentro (Vuelo 143, escena 3, 2026-12-24)
            const dx = this.configuracion_lienzo.x_delta_original, dy = this.configuracion_lienzo.y_delta_original;
            let x0 = Infinity, x1 = -Infinity;
            for(const lista of contornos) for(const p of lista){
                const X = m.a * (p.x + dx) + m.c * (p.y + dy) + m.e;
                if(X < x0) x0 = X;
                if(X > x1) x1 = X;
            }
            const margen = 3 * blur * esc;
            const ancho = this.ctx.canvas && this.ctx.canvas.width;
            if(!(x1 > -Infinity) || (ancho && (x0 > ancho + margen || x1 < -margen))) return;   // su sombra no cae en el lienzo
            const LEJOS = Math.max(20000, Math.ceil(x1 + margen) + 100);
            this.ctx.save();
            this.ctx.setTransform(m.a, m.b, m.c, m.d, m.e - LEJOS, m.f);
            this.ctx.shadowColor = pintura.color;
            this.ctx.shadowBlur = 2 * blur * esc;
            this.ctx.shadowOffsetX = LEJOS;
            this.ctx.shadowOffsetY = 0;
        }
        const avanzado = relleno && this._silueta ? this._silueta : relleno && pintura.degradado && !blur
            ? rellenoDe(this.ctx, pintura, (numPos(grupo_.cx_solid, grupo_) || 0) + this.configuracion_lienzo.x_delta_original, (numPos(grupo_.cy_solid, grupo_) || 0) + this.configuracion_lienzo.y_delta_original)
            : null;

        // fase B de mejoras v2: huecos (todos los contornos en un solo trazo, relleno par-impar) y contorno
        // suave (curvas cuadraticas por los puntos medios de cada lado: pasa cerca de los puntos, sin picos)
        if(relleno && (pintura.huecos || pintura.suave)){
            const dx = this.configuracion_lienzo.x_delta_original, dy = this.configuracion_lienzo.y_delta_original;
            const ctx = this.ctx;
            ctx.beginPath();
            for(const lista of contornos){
                let pts = lista.filter((q) => Number.isFinite(q.x) && Number.isFinite(q.y)).map((q) => ({x: q.x + dx, y: q.y + dy}));
                if(pts.length > 2 && pts[0].x === pts[pts.length - 1].x && pts[0].y === pts[pts.length - 1].y) pts = pts.slice(0, -1);
                if(pts.length < 3) continue;
                if(pintura.suave){
                    const n = pts.length, med = (a, b) => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});
                    const ini = med(pts[n - 1], pts[0]);
                    ctx.moveTo(ini.x, ini.y);
                    for(let i = 0; i < n; i++){
                        const fin = med(pts[i], pts[(i + 1) % n]);
                        ctx.quadraticCurveTo(pts[i].x, pts[i].y, fin.x, fin.y);
                    }
                } else {
                    ctx.moveTo(pts[0].x, pts[0].y);
                    for(let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
                }
                ctx.closePath();
            }
            ctx.fillStyle = avanzado || pintura.color;
            if(pintura.huecos) ctx.fill("evenodd"); else ctx.fill();
            if(blur) ctx.restore();
            return;
        }

        for (let i_elementos=0; i_elementos<grupo_elementos.length; i_elementos++){
            const lista_puntos = contornos[i_elementos];
            //console.log(lista_puntos)
            this.ctx.beginPath();
            if(relleno){
                this.ctx.strokeStyle = avanzado || pintura.color;//'black';
                this.ctx.fillStyle = avanzado || pintura.color; // Color de relleno (rojo semitransparente en este caso)
                this.ctx.lineWidth = 0; // Grosor de la línea de contorno
            }


            for (let i=0; i<lista_puntos.length-1; i++){
                const p1 = lista_puntos[i]
                const p2 = lista_puntos[i+1]

                p1.x+=this.configuracion_lienzo.x_delta_original;
                p1.y+=this.configuracion_lienzo.y_delta_original;

                //if(i===){
                p2.x+=this.configuracion_lienzo.x_delta_original;
                p2.y+=this.configuracion_lienzo.y_delta_original;
                //}
                if(relleno){
                    if (i === 0) {
                        this.ctx.moveTo(p1.x, p1.y);
                        this.ctx.lineTo(p2.x, p2.y);
                    } else {
                        //this.ctx.lineTo(p1.x, p1.y);
                        this.ctx.lineTo(p2.x, p2.y);
                    }
                }else{
                    dibujar_linea_segmentada(this.ctx, "#39ff14", p1.x, p1.y, p2.x, p2.y)
                }
            }
            if(relleno){
                this.ctx.stroke();
                if(lista_puntos.length>2){
                    const p1 = lista_puntos[0];
                    //p1.x+=this.configuracion_lienzo.x_delta_original;
                    //p1.y+=this.configuracion_lienzo.y_delta_original;
                    //this.ctx.lineTo(p1.x, p1.y);
                    this.ctx.fill();
                }
                this.ctx.closePath();
            }
        }
        if(blur) this.ctx.restore();
    }

    pintarDimensionGrupo(grupo_, pintura, relleno=false){
        const grupo_elementos = pintura.elementos

        for (let i_elementos=0; i_elementos<grupo_elementos.length; i_elementos++){
            const elementos = grupo_elementos[i_elementos];
            const lista_puntos = obtenerPuntosContorno(grupo_, elementos);
            //console.log(lista_puntos)
            this.ctx.beginPath();
            if(relleno){
                this.ctx.strokeStyle = 'black';
                this.ctx.fillStyle = pintura.color; // Color de relleno (rojo semitransparente en este caso)
                this.ctx.lineWidth = 2; // Grosor de la línea de contorno
            }


            for (let i=0; i<lista_puntos.length-1; i++){
                const p1 = lista_puntos[i]
                const p2 = lista_puntos[i+1]

                if(relleno){
                    if (i === 0) {
                        this.ctx.moveTo(p1.x, p1.y);
                        this.ctx.lineTo(p2.x, p2.y);
                    } else {
                        this.ctx.lineTo(p1.x, p1.y);
                        this.ctx.lineTo(p2.x, p2.y);
                    }
                }else{
                    dibujar_linea_segmentada(this.ctx, "#39ff14", p1.x, p1.y, p2.x, p2.y)
                }
            }
            if(relleno){
                this.ctx.stroke();
                if(lista_puntos.length>2){
                    const p1 = lista_puntos[0];
                    this.ctx.lineTo(p1.x, p1.y);
                    this.ctx.fill();
                }
                this.ctx.closePath();
            }
        }
    }

    imprimirGrupoPintado(gestion_pintado){
        const grupo = gestion_pintado.grupo_copia

        if(gestion_pintado.indice_seleccion_pintado !== -1){
            if(gestion_pintado.pintar_todo){
                for(let i = 0; i<grupo.lista_pintado.length; i++){
                    const pintura = grupo.lista_pintado[i];
                    this.pintarDimensionGrupo(grupo, pintura, gestion_pintado.relleno_pintura)
                }
            }else{
                if(gestion_pintado.indice_seleccion_pintado>-1){
                    const pintura = grupo.lista_pintado[gestion_pintado.indice_seleccion_pintado]
                    this.pintarDimensionGrupo(grupo, pintura, gestion_pintado.relleno_pintura)
                }
            }
        }

        this.seccion_pintar = true;
        if(gestion_pintado.indice_seleccion_pintado !== -1)
            for (let j = 0; j < grupo.lista_figuras.length; j++) {
                const figura = grupo.lista_figuras[j];
                let seleccion = null;
                let color_figura = grupo.color;


                const pintura_ = grupo.lista_pintado[gestion_pintado.indice_seleccion_pintado];
                //const grupo_pintura = pintura_[gestion_pintado.indice_seleccion_grupo_pintado];
                let validar_p1 = null, validar_p2 = null;
                let validar_punto = null;
                for(let k=0; k<pintura_.elementos.length; k++ ){
                    const componente_g = gestion_pintado.figuraSeleccionada(figura.nombre,
                        gestion_pintado.indice_seleccion_pintado, k);


                    if (figura.tipo_figura === "RECTA") {
                        if(validar_p1 == null && componente_g === null){
                            validar_p1 = false;
                        }else
                        if(validar_p1 == null && componente_g !== null){
                            validar_p1 = componente_g.includes("PUNTO1")
                        }else
                        if(validar_p1 === false && componente_g !== null){
                            validar_p1 = componente_g.includes("PUNTO1")
                        }

                        if(validar_p2 == null && componente_g === null){
                            validar_p2 = false;
                        }else
                        if(validar_p2 == null && componente_g !== null){
                            validar_p2 = componente_g.includes("PUNTO2")
                        }else
                        if(validar_p2 === false && componente_g !== null){
                            validar_p2= componente_g.includes("PUNTO2")
                        }

                        const coor = getCoorRecta(figura, grupo)

                        const color_cr1 = validar_p1? "#008000"  : "#ff0000";

                        dibujar_rectangulo(this.ctx, color_cr1, coor.x1-4, coor.y1-4, 9, 9, true);

                        const color_cr2 = validar_p2? "#008000"  : "#ff0000";
                        dibujar_rectangulo(this.ctx, color_cr2, coor.x2-4, coor.y2-4, 9, 9, true);
                        this.imprimir_recta(figura, grupo, color_figura);
                        //console.log("dibujar_circulo");

                        if(gestion_pintado.list_comp_select.includes(figura.nombre+"|"+"PUNTO1")){
                            dibujar_circulo(this.ctx, "#008000", coor.x1, coor.y1, 11, 11)
                        }

                        if(gestion_pintado.list_comp_select.includes(figura.nombre+"|"+"PUNTO2")){
                            dibujar_circulo("#008000", coor.x2, coor.y2, 11, 11)
                        }

                    }

                    if (figura.tipo_figura === "PUNTO") {
                        if(validar_punto == null && componente_g === null){
                            validar_punto = false;
                        }else
                        if(validar_punto == null && componente_g !== null){
                            validar_punto = componente_g.includes("PUNTO_C")
                        }else
                        if(validar_punto === false && componente_g !== null){
                            validar_punto= componente_g.includes("PUNTO_C")
                        }

                        const coor = getCoorPunto(figura, grupo)
                        const color_p = validar_punto? "#008000" : "#FF0000";

                        dibujar_rectangulo(this.ctx, color_p, coor.x-4, coor.y-4, 9, 9, true);
                        this.imprimir_punto(figura, grupo, color_figura);

                        if(gestion_pintado.list_comp_select.includes(figura.nombre+"|"+"PUNTO_C")){
                            dibujar_circulo(this.ctx, "#008000", coor.x, coor.y, 11, 11)
                        }

                    }

                    if (figura.tipo_figura === "CIRCULO") {
                        this.imprimir_circulo(figura, grupo, color_figura);
                    }
                }
            }

        this.seccion_pintar = false;
    }
};



function obtenerPuntosGrupo(grupo){
    let x, y;
    let lista_puntos = [];
    for (let j = 0; j < grupo.lista_figuras.length; j++) {
        const figura = grupo.lista_figuras[j];

        if (figura.tipo_figura === "PUNTO") {
            x = numPos(figura.atributos.cx, grupo) + numPos(grupo.cx_solid, grupo);
            y = numPos(figura.atributos.cy, grupo) + numPos(grupo.cy_solid, grupo);
        }

        /*if (figura.tipo_figura === "PUNTO") {
            imprimir_punto(ctx, figura, grupo, color_figura, seleccion);
        }

        if (figura.tipo_figura === "CIRCULO") {
            imprimir_circulo(ctx, figura, grupo, color_figura, seleccion);
        }*/
        lista_puntos.push({
            x: x,
            y: y
        })
    }
    return lista_puntos;
}

function pintarGrupo(ctx, grupo) {
    const lista_puntos = obtenerPuntosGrupo(grupo)
    const color = grupo.color;

    ctx.strokeStyle = 'black';
    ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'; // Color de relleno (rojo semitransparente en este caso)
    ctx.lineWidth = 2; // Grosor de la línea de contorno


    for(let i = 0; i < lista_puntos.length; i++){
        const punto_act = lista_puntos[i];
        //dibujar_linea(ctx, color, punto_act.x, punto_act.y, punto_sig.x, punto_sig.y )
        if (i === 0) {
            ctx.moveTo(punto_act.x, punto_act.y);
        } else {
            ctx.lineTo(punto_act.x, punto_act.y);
        }
    }

    ctx.closePath();
    ctx.stroke();

// Rellenar el interior con otro color
    ctx.fill();
}




// Fase 2 (planeacion_mejoras_motor.md): indice Map nombre -> figura cacheado por WeakMap sobre
// lista_figuras (invalidado automaticamente si cambia la referencia o el largo), evitando el
// filter() O(n) por cada vertice de cada poligono en cada cuadro.
const INDICE_FIGURAS = new WeakMap();
function indiceFigurasDe(lista) {
    if (!Array.isArray(lista)) return null;
    let entry = INDICE_FIGURAS.get(lista);
    if (!entry || entry.len !== lista.length) {
        const mapa = new Map();
        for (let i = 0; i < lista.length; i++) {
            const f = lista[i];
            if (f && !mapa.has(f.nombre)) mapa.set(f.nombre, f);
        }
        entry = {len: lista.length, mapa};
        INDICE_FIGURAS.set(lista, entry);
    }
    return entry.mapa;
}

function obtenerPuntosContorno(grupo_, elementos){
    const lista_coor = [];
    const figs = grupo_.lista_figuras;
    const mapa = indiceFigurasDe(figs);
    if (!mapa) return lista_coor;
    for (let i = 0; i < elementos.length; i++) {
        const e = elementos[i];
        let figura = mapa.get(e.nombre);
        if (!figura || figura.nombre !== e.nombre) {
            figura = figs.find((f) => f && f.nombre === e.nombre);
            if (figura) mapa.set(e.nombre, figura);
        }
        let x, y;
        if (figura) {
            if (figura.tipo_figura === "RECTA"){
                const coor = getCoorRecta(figura, grupo_);
                if(e.componente === "PUNTO1"){
                    x = coor.x1;
                    y = coor.y1;
                }
                if(e.componente === "PUNTO2"){
                    x = coor.x2;
                    y = coor.y2;
                }
            }
            if (figura.tipo_figura === "PUNTO"){
                const coor = getCoorPunto(figura, grupo_);
                if(e.componente === "PUNTO_C"){
                    x = coor.x;
                    y = coor.y;
                }
            }
            lista_coor.push({
                x: x,
                y: y
            });
        }
    }
    return lista_coor;
}





function dibujar_punto(ctx, color, x, y, size = 1) {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.fillRect(x, y, size, size);
    //ctx.stroke();
}

function dibujar_circulo(ctx, color, xc, yc, rx, ry) {
    let x = 0;
    let y = ry;
    const rx2 = Math.pow(rx, 2);
    const ry2 = Math.pow(ry, 2);
    let p1 = ry2 - (rx2 * ry) + (0.25 * rx2);
    while ((ry2 * x) < (rx2 * y)) {
        if (p1 < 0) {
            x++;
            p1 = p1 + (2 * ry2 * x) + ry2;
        } else {
            x++;
            y--;
            p1 = p1 + (2 * ry2 * x) - (2 * rx2 * y) + ry2;
        }
        dibujar_punto(ctx, color, xc + x, yc + y)
        dibujar_punto(ctx, color, xc - x, yc + y)
        dibujar_punto(ctx, color, xc + x, yc - y)
        dibujar_punto(ctx, color, xc - x, yc - y)
        /*grupoPixeles.push_back(unPixel(xc+x, yc+y));
        grupoPixeles.push_back(unPixel(xc-x, yc+y));
        grupoPixeles.push_back(unPixel(xc+x, yc-y));
        grupoPixeles.push_back(unPixel(xc-x, yc-y));*/
    }
    let p2 = (ry2) * Math.pow((x + 0.5), 2) + (rx2) * Math.pow((y - 1), 2) - (rx2 * ry2);
    while (y > 0) {
        if (p2 > 0) {
            y--;
            p2 = p2 - (2 * rx2 * y) + rx2;
        } else {
            x++;
            y--;
            p2 = p2 + (2 * ry2 * x) - (2 * rx2 * y) + rx2;
        }
        dibujar_punto(ctx, color, xc + x, yc + y)
        dibujar_punto(ctx, color, xc - x, yc + y)
        dibujar_punto(ctx, color, xc + x, yc - y)
        dibujar_punto(ctx, color, xc - x, yc - y)
    }

    function zoomLocalizacion() {
        const canvas = document.getElementById(this.id_canvas);
        const ctx = canvas.getContext('2d');
    }
}

function dibujar_linea(ctx, color, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.stroke();
}

function dibujar_linea_segmentada(ctx, color, x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.setLineDash([5, 15]);
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.setLineDash([]);
}

function dibujar_rectangulo(ctx, color, x, y, w, h, relleno=false) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.rect(x, y, w, h);
    ctx.stroke();
    if(relleno){
        ctx.fillStyle = color;
        ctx.fill()
    }

}


function dibujar_rec_transparencia(ctx, colorBorde, colorRelleno, x, y, w, h, alpha = 0.4) {
    ctx.beginPath();

    // 1. Dibujar el borde primero
    ctx.strokeStyle = colorBorde;
    ctx.lineWidth = 2; // Opcional: grosor del borde
    ctx.rect(x, y, w, h);
    ctx.stroke();

    // 2. Dibujar el relleno con transparencia
    // Guardamos el estado actual para no afectar otros dibujos posteriores
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colorRelleno;
    ctx.fill();
    ctx.restore(); // Restauramos el estado original (alpha = 1.0)
}


export function estadisticasPoolLienzos() {
    return {ranuras: POOL_LIENZOS.size, creaciones: POOL_CREACIONES};
}

export {pintarGrupo,
    dibujar_punto, dibujar_circulo, dibujar_linea, dibujar_rectangulo, dibujar_linea_segmentada,dibujar_rec_transparencia, ImprimirAnimacion};