import OperacionesGrupo from "./OperacionesGrupo";

class GestionAnimacion{
    meta_figuras = [
    ]

    meta_movimientos = [
    ]
    id_animacion = "12hh21j"
    nombre_animacion = "automovil"

    constructor() {
        this.grupos_figuras = [
        ];

        this.grupo_movimientos = [
        ];

        this.lista_imagenes = [];
    }

    version = 0;

    getDatosAnimacion(){
        return {
            id_animacion: this.id_animacion,
            nombre_animacion: this.nombre_animacion,
            meta_figuras: this.meta_figuras,
            meta_movimiento: this.meta_movimientos,
            grupos_figuras: this.grupos_figuras,
            grupo_movimientos: this.grupo_movimientos,
            lista_imagenes: this.lista_imagenes
        }
    }

    getMetaFigura(tipo_figura){
        const fig = this.meta_figuras.filter((f)=>{
            return f.nombre === tipo_figura
        })
        if(fig.length>0){
            return fig[0];
        }
        return null;
    }

    borrar_grupo(nombre){
        const tam_lista = this.grupos_figuras.length;
        this.grupos_figuras = this.grupos_figuras.filter((g)=>{
            if(g.nombre != nombre){
                return true;
            }
            return false;
        })
        if(tam_lista>this.grupos_figuras.length){
            this.cambiar_dependencias_nombre_grupo(nombre, "root")
        }
    }

    borrar_figura(nombre_grupo, nombre_figura){
        this.grupos_figuras = this.grupos_figuras.map((g)=>{
            if(g.nombre === nombre_grupo){
                g.lista_figuras = g.lista_figuras.filter((fig)=>{
                    return fig.nombre !== nombre_figura
                })
            }
            return g;
        })
    }

    crear_grupo(nombre){
        const lista_nombre = this.get_lista_nombres_grupos();
        if(!lista_nombre.includes(nombre)){
            return {
                nombre: nombre,
                nodo_padre: "root",
                //tiempo_inicial: 0,
                //tiempo_final: 5000,
                //ciclo: 0,
                color: "#000000",
                cx: 0,
                cy: 0,
                capa: 0,
                //grupo_movimientos: [],
                visible: true,

                lista_figuras: [
                ],
                lista_pintado:[
                    {
                        color: "#000000",
                        visible: true,
                        elementos: //[]//{nombre: f1, componente: punto2}
                        [
                            [
                            ],
                        ]
                    }
                ],
                clases:[]
            }
        }
        return null;
    }

    agregar_pintado_grupo(nombre_grupo){
        const grupo_ = this.getGrupo(nombre_grupo)
        if(grupo_ !== null){
            grupo_.lista_pintado.push({
                color: "#000000",
                visible: true,
                elementos: []
            })
        }
    }

    crear_id_figura(nombre_grupo, tipo_figura){
        const grupos = this.grupos_figuras.filter((g)=>{
            return g.nombre === nombre_grupo
        })
        if(grupos.length>0){
            const grupo = grupos[0]
            const lista_nombre_fig = grupo.lista_figuras.map((f)=>f.nombre)
            let id_encontrado = false;
            let id_temp = ""
            const prefix=tipo_figura.toLowerCase().substr(0, 3)
            let contador=0;
            while(!id_encontrado){
                id_temp = "f"+prefix+contador;
                if(!lista_nombre_fig.includes(id_temp)){
                    return id_temp;
                }
                contador+=1;
                if(contador>1000)
                    break;
            }
            return null
        }
    }

    crear_id_grupo(){
        const lis_nombre_grupos = this.grupos_figuras.map((g)=>g.nombre)
        let id_temp = ""
        let id_encontrado = false;
        let contador=0;
        while(!id_encontrado){
            id_temp = "grup_"+contador;
            if(!lis_nombre_grupos.includes(id_temp)){
                return id_temp;
            }
            contador+=1;
            if(contador>1000)
                break;
        }
        return null
    }

    crear_figura(nombre_grupo, tipo_figura){
        const id_figura = this.crear_id_figura(nombre_grupo, tipo_figura)
        let figura = {
            nombre: id_figura,
            'tipo_figura': tipo_figura,
            atributos:{}
        };

        const des_fig = this.meta_figuras.filter((f)=>f.nombre===tipo_figura)[0]

        des_fig.atributos.map((attr)=>{
            figura.atributos[attr.nombre] = attr.valor_defecto;
        })
        //console.log(figura)
        this.agregar_figura_grupo(nombre_grupo, figura);
        return figura;
    }

    agregar_figura_grupo(nombre_grupo, figura){
        this.grupos_figuras = this.grupos_figuras.map((g)=>{
            if(g.nombre === nombre_grupo){
                g.lista_figuras.push(figura)
                return g
            }
            return g;
        })
    }

    get_figura(nombre_grupo, nombre_figura, clonar = false) {
        // .find() devuelve directamente el elemento o undefined si no lo encuentra
        const grupo = this.grupos_figuras.find(g => g.nombre === nombre_grupo);
        if (grupo) {
            const figura = grupo.lista_figuras.find(f => f.nombre === nombre_figura);
            if (figura) {
                // Si 'clonar' es true, devuelve una copia profunda. Si no, devuelve el original.
                return clonar ? structuredClone(figura) : figura;
            }
        }
        return null;
    }

    set_figura(nombre_grupo, figura_) {
        this.grupos_figuras = this.grupos_figuras.map((g) => {
            if (g.nombre === nombre_grupo) {
                // Asignamos el nuevo array devuelto por .map() a g.lista_figuras
                g.lista_figuras = g.lista_figuras.map((figura) => {
                    if (figura.nombre === figura_.nombre) {
                        if (figura_.tipo_figura === "RECTA") {
                            return this.set_recta(figura_);
                        }
                        return this.duplicar_figura(figura_);
                    }
                    return figura; // Retorna la figura intacta si no es la buscada
                });
                return g; // Ahora sí retornamos 'g' con su lista actualizada
            }
            return g;
        });
    }

    duplicar_figuras_id_figuras(nombre_grupo, lista_id_figuras){
        let lista_figuras = this.get_lista_figuras_duplicadas(nombre_grupo, lista_id_figuras);
        for (let i = 0; i < lista_figuras.length; i++) {
            lista_figuras[i].nombre = this.crear_id_figura(nombre_grupo, lista_figuras[i].tipo_figura)
            this.agregar_figura_grupo(nombre_grupo, lista_figuras[i])
        }
    }

    get_lista_figuras_duplicadas(nombre_grupo, lista_id_figuras){
        const grupo = this.getGrupo(nombre_grupo);
        const lista_figuras = grupo.lista_figuras.filter((e)=>lista_id_figuras.includes(e.nombre));
        return lista_figuras.map((f)=>{
            return this.duplicar_figura(f)
        })
    }

    duplicar_figura(figura){
        return JSON.parse(JSON.stringify(figura))
    }

    set_recta(recta){
        return normalizar_recta(recta)
    }

    set_atributo_figura(nombre_grupo, nombre_figura, nombre_atributo, valor){
        this.grupos_figuras = this.grupos_figuras.map((g)=>{
            if(g.nombre === nombre_grupo){
                g.lista_figuras.map((figura)=>{
                    if(figura.nombre === nombre_figura){
                        figura.atributos[nombre_atributo] = parseInt(valor);
                    }
                    return figura;
                })
                return g;
            }
            return g;
        })
    }

    agregar_grupo_nuevo(nombre){
        const grupo_ = this.crear_grupo(nombre)
        if(grupo_ != null){
            this.grupos_figuras.push(grupo_);
            return true;
        }
        return false
    }

    cambiar_dependencias_nombre_grupo(nombre_actual, nombre_nuevo){
        this.grupos_figuras = this.grupos_figuras.map((grupo)=>{
            if(grupo.nodo_padre === nombre_actual){
                return {...grupo, nodo_padre:nombre_nuevo};
            }
            return grupo;
        })
    }

    set_atributo_grupo(nombre, atributo, valor){
        if(atributo === "nombre"){
            this.cambiar_dependencias_nombre_grupo(nombre, valor);
        }
        this.grupos_figuras = this.grupos_figuras.map((g) => {
            if(g.nombre === nombre){
                return { ...g, [atributo]: valor}
            }
            return g;
        })
    }

    get_lista_nombres_grupos(){
        return this.grupos_figuras.reduce((anterior, actual) =>anterior.concat(actual.nombre), [])
    }

    // Indice por nombre y por padre, solo durante una pasada de dibujo (conIndice). Sin el,
    // getGrupo y get_grupos_hijos recorren toda la lista en cada llamada, y un cuadro las
    // llama una o mas veces por grupo: con ~800 grupos eran ~70 ms de cada cuadro. Mientras
    // se dibuja la estructura (nombres, padres, orden) no cambia; si la lista se reemplaza
    // o cambia de largo, el indice se descarta y se vuelve a la busqueda normal.
    conIndice(fn){
        const antes = this._indice;
        this._indice = {arr: this.grupos_figuras, largo: this.grupos_figuras.length, nombre: null, hijos: null};
        try { return fn(); } finally { this._indice = antes; }
    }

    _indiceVigente(){
        const x = this._indice;
        if(!x || x.arr !== this.grupos_figuras || x.largo !== this.grupos_figuras.length) return null;
        if(!x.nombre){
            x.nombre = new Map(); x.hijos = new Map();
            for(const g of x.arr){
                if(!x.nombre.has(g.nombre)) x.nombre.set(g.nombre, g);   // el primero, como filter()[0]
                let l = x.hijos.get(g.nodo_padre);
                if(!l) x.hijos.set(g.nodo_padre, l = []);
                l.push(g);
            }
        }
        return x;
    }

    getGrupo(nombre_grupo){
        const x = this._indiceVigente();
        if(x) return x.nombre.get(nombre_grupo) || null;
        const grupo = this.grupos_figuras.filter((g)=>{
            return g.nombre===nombre_grupo
        })
        if(grupo.length>0){
            return grupo[0]
        }
        return null;
    }

    get_nombres_grupos_hijos(nombre_grupo){
        let lista = this.grupos_figuras.filter((grupo)=>grupo.nodo_padre===nombre_grupo)
        let lista_nombres = lista.map((g)=>g.nombre)
        return lista_nombres
    }

    get_nombres_grupos_hijos1(nombre_grupo) {
        let lista_nombres = [];

        // 1. Encontramos los hijos directos del nodo actual
        let hijos_directos = this.grupos_figuras.filter((grupo) => grupo.nodo_padre === nombre_grupo);

        // 2. Iteramos sobre cada hijo directo encontrado
        hijos_directos.forEach((hijo) => {
            // Agregamos el nombre del hijo a la lista
            lista_nombres.push(hijo.nombre);

            // 3. Llamada recursiva: buscamos los hijos de este hijo y los concatenamos a la lista
            let descendientes = this.get_nombres_grupos_hijos(hijo.nombre);
            lista_nombres = lista_nombres.concat(descendientes);
        });

        return lista_nombres;
    }

    estructura_arbol_grupos1(nombre_grupo){
        //console.log(nombre_grupo)
        let lista_grupo = this.get_nombres_grupos_hijos(nombre_grupo)
        let lista_nodos = []
        //console.log(lista_grupo)
        if(lista_grupo.length===0){
            return {
                text: nombre_grupo
            }
        }
        for (let i=0; i<lista_grupo.length; i++){
            lista_nodos.push(this.estructura_arbol_grupos1(lista_grupo[i]))
        }

        return {
            text:nombre_grupo,
            nodes: lista_nodos
        }

        if(nombre_grupo === "root"){
            return {
                text:nombre_grupo,
                nodes: lista_nodos
            }
        }else{
            return {
                text:nombre_grupo,
                nodes: lista_nodos
            }
        }

    }

    estructura_arbol_grupos(){
        return this.estructura_arbol_grupos1("root")
    }

    get_grupos_hijos(nombre_grupo){
        const x = this._indiceVigente();
        if(x) return (x.hijos.get(nombre_grupo) || []).slice();
        return this.grupos_figuras.filter((grupo)=>grupo.nodo_padre===nombre_grupo)
    }

    get_grupos_padre_ehijos(nombre_grupo){
        return this.grupos_figuras.filter((grupo)=>{
            return grupo.nodo_padre===nombre_grupo || grupo.nombre === nombre_grupo;
        })
    }


    procesarPosicionFinalFiguras(nombre_grupo="root"){
        const grupo_padre = this.getGrupo(nombre_grupo);
        const lista_grupos = this.get_grupos_hijos(nombre_grupo)

        for(let i=0; i<lista_grupos.length; i++){
            const grupo_ = lista_grupos[i];
            // (precision decimal: ver numPos)
            if(nombre_grupo === "root"){
                grupo_.cx_solid = numPos(grupo_.cx, grupo_);
                grupo_.cy_solid = numPos(grupo_.cy, grupo_);
            }else{
                grupo_.cx_solid = numPos(grupo_.cx, grupo_) +
                    numPos(grupo_padre.cx_solid, grupo_);
                grupo_.cy_solid = numPos(grupo_.cy, grupo_) +
                    numPos(grupo_padre.cy_solid, grupo_);
            }
            this.procesarPosicionFinalFiguras(grupo_.nombre)
        }
    }

    listaOrdenadasGrupos(lista_ordenada, nombre_grupo="root"){
        const lista_grupos = this.get_grupos_hijos(nombre_grupo)
        lista_grupos.sort((a, b)=>{
            var capaA = Number(a.capa);
            var capaB = Number(b.capa);

            if (capaA < capaB) {
                return -1;
            }
            if (capaA > capaB) {
                return 1;
            }

            return 0; // Las capas son iguales
        })

        for(let i=0; i<lista_grupos.length; i++){
            const grupo_ = lista_grupos[i]
            lista_ordenada.push(grupo_);
            this.listaOrdenadasGrupos(lista_ordenada, grupo_.nombre)
        }
    }

    moverListaGrupos(lista_nombres_grupos, deltax, deltay){
        for(let i=0; i<lista_nombres_grupos.length; i++){
            const grupo_ = this.getGrupo(lista_nombres_grupos[i])
            this.set_atributo_grupo(grupo_.nombre, "cx",grupo_.cx+deltax)
            this.set_atributo_grupo(grupo_.nombre, "cy",grupo_.cy+deltay)
        }
    }

    get_lista_grupos_by_IDs(lista_nombres_grupos){
        return this.grupos_figuras.filter((g)=>{
            return lista_nombres_grupos.includes(g.nombre);
        })
    }

    duplicar_grupo(nombre_grupo){
        const grupo_ = this.getGrupo(nombre_grupo)
        const grupo_duplicado = JSON.parse(JSON.stringify(grupo_))
        return grupo_duplicado;
    }

    duplicar_lista_grupos(lista_nombres_grupos){
        return lista_nombres_grupos.map((nombre)=>this.duplicar_grupo(nombre))
    }

    duplicar_internamente_lista_grupos_(lista_nombres_grupos){
        const lista_duplicada = lista_nombres_grupos.map((nombre)=>this.duplicar_grupo(nombre))
        const lista_orinal = lista_duplicada.map((g)=>g.nombre)

        for (let i=0; i<lista_duplicada.length; i++){
            const id_grupo_ = this.crear_id_grupo();
            lista_duplicada[i].nombre = id_grupo_;
            this.grupos_figuras.push(lista_duplicada[i]);
        }

        for(let i=0; i<lista_orinal.length; i++)
        {
            const grupo_= lista_duplicada[i];
            if(lista_orinal.includes(grupo_.nodo_padre)){
                const index = lista_orinal.findIndex((nombre)=>{
                    return grupo_.nodo_padre === nombre;
                })
                grupo_.nodo_padre = lista_duplicada[index].nombre;
            }
        }
        return lista_duplicada.map((g)=>g.nombre)
    }

    eliminar_imagen(id_imagen){
        this.lista_imagenes = this.lista_imagenes.filter((img)=>{
            return img._id !== id_imagen;
        })
    }

    moverGruposEfectoEspejo(copia_lista_grupos, espejo_sentido_reflejo, reflejo_original_vert, reflejo_original_horz){
        const mover_centros=OperacionesGrupo.calcularCentroGruposSeleccionados(copia_lista_grupos.map(
            (g)=>this.getGrupo(g.nombre)
        ));
        for (let i=0; i<copia_lista_grupos.length; i++){
            const grupo_copia = copia_lista_grupos[i]
            const grupo_ =this.getGrupo(grupo_copia.nombre);
            let centrox = mover_centros.centro_x;
            let centroy = mover_centros.centro_y;
            for (let j = 0; j < grupo_.lista_figuras.length; j++) {
                const figura = grupo_.lista_figuras[j];
                const f_copia = grupo_copia.lista_figuras[j];
                OperacionesGrupo.espejo_figura(figura, f_copia, grupo_copia,centrox, centroy, espejo_sentido_reflejo,
                    reflejo_original_vert, reflejo_original_horz)
            }
        }
    }

    moverGruposInflar(copia_lista_grupos, porcentaje, centro_x, centro_y ){
        for (let i=0; i<copia_lista_grupos.length; i++){
            const grupo_copia = copia_lista_grupos[i]
            const grupo_ =this.getGrupo(grupo_copia.nombre);

            for (let j = 0; j < grupo_.lista_figuras.length; j++) {
                let figura = grupo_.lista_figuras[j];
                if (true){//(this.lista_id_figuras.includes(figura.nombre)){
                    let f_copia = grupo_copia.lista_figuras[j];

                    OperacionesGrupo.inflar_figura(figura, f_copia, grupo_, centro_x,
                        centro_y, porcentaje)
                }
            }
        }
    }

    moverGruposCentroLienzo(copia_lista_grupos,orig_x, orig_y, des_x,  des_y){
        for (let i=0; i<copia_lista_grupos.length; i++){
            const grupo_copia = copia_lista_grupos[i]
            const grupo_ =this.getGrupo(grupo_copia.nombre);
            OperacionesGrupo.moverGrupo(grupo_, grupo_copia, orig_x, orig_y, des_x,  des_y)
        }
    }

    moverGruposRotacionLienzo(copia_lista_grupos, angulo_rotacion){
        const mover_centros=OperacionesGrupo.calcularCentroGruposSeleccionados(copia_lista_grupos)
        this.rotacionLienzoPivote(copia_lista_grupos, angulo_rotacion, mover_centros.centro_x, mover_centros.centro_y)
    }

    moverGruposRotacionLienzoPivote(copia_lista_grupos, angulo_rotacion, pivote_rotacion_x, pivote_rotacion_y){
        this.rotacionLienzoPivote(copia_lista_grupos, angulo_rotacion, pivote_rotacion_x, pivote_rotacion_y)
    }

    rotacionLienzoPivote(copia_lista_grupos, angulo_rotacion, pivote_rotacion_x, pivote_rotacion_y){
        for (let i=0; i<copia_lista_grupos.length; i++){
            const grupo_copia = copia_lista_grupos[i]
            const grupo_ =this.getGrupo(grupo_copia.nombre);

            for (let j = 0; j < grupo_.lista_figuras.length; j++) {
                let figura = grupo_.lista_figuras[j];

                let f_copia = grupo_copia.lista_figuras[j];
                let f_nuevo=OperacionesGrupo.rotar_figura(figura, f_copia, grupo_copia,angulo_rotacion,
                    pivote_rotacion_x, pivote_rotacion_y)
            }
        }
    }

}

function normalizar_recta(recta1){
    const x1 = parseInt(recta1.atributos.x1);
    const y1 = parseInt(recta1.atributos.y1);
    const x2 = parseInt(recta1.atributos.x2);
    const y2 = parseInt(recta1.atributos.y2);

    const cx_ = parseInt((x1 + x2)/2)
    const cy_ = parseInt((y1 + y2)/2)

    const x1_ = x1 - cx_;
    const y1_ = y1 - cy_;
    const x2_ = x2 - cx_;
    const y2_ = y2 - cy_;
    //let recta_nueva = this.duplicar_figura(recta)
    //recta_nueva["atributos"]={...(recta.atributos)}
    let recta = {
        nombre:recta1.nombre,
        tipo_figura: recta1.tipo_figura,
        atributos: {}
    }
    recta.atributos["x1"] = x1_;
    recta.atributos["y1"] = y1_;
    recta.atributos["x2"] = x2_;
    recta.atributos["y2"] = y2_;
    recta.atributos["cx"] = parseInt(recta1.atributos.cx)+cx_;
    recta.atributos["cy"] = parseInt(recta1.atributos.cy)+cy_;
    //console.log(recta_nueva)
    return recta
}

// Coordenadas de dibujo. Por defecto se redondean a enteros (como siempre). Un grupo marcado
// `_decimal` (escena con precision "decimal", ver GestionEvento._aplicarPrecision) las usa
// con decimales: las figuras chicas no se escalonan con zoom o escala.
export function numPos(v, grupo){
    return grupo && grupo._decimal ? parseFloat(v) : parseInt(v);
}

function getCoorRecta(figura, grupo){
    const n = (v) => numPos(v, grupo);
    return {
        x1 : n(figura.atributos.x1) + n(figura.atributos.cx) + n(grupo.cx_solid),
        y1 : n(figura.atributos.y1) + n(figura.atributos.cy) + n(grupo.cy_solid),
        x2 : n(figura.atributos.x2) + n(figura.atributos.cx) + n(grupo.cx_solid),
        y2 : n(figura.atributos.y2) + n(figura.atributos.cy) + n(grupo.cy_solid)
    }
}

function getCoorPunto(figura, grupo){
    return {
        x: numPos(figura.atributos.cx, grupo) + numPos(grupo.cx_solid, grupo),
        y: numPos(figura.atributos.cy, grupo) + numPos(grupo.cy_solid, grupo)
    }
}

export {GestionAnimacion, normalizar_recta, getCoorRecta, getCoorPunto}