emailjs.init("C21HFfydsvsgsHvO7"); // Tu ID de EmailJS

const artista = "BTS K-pop";
const fechaEvento = "26 Febrero 2026";

let seleccionActual = [];
let ventasTotales = [];
let compradores = {};

const configAsientos = [
    { fila: "A", zona:"VIP", precio:1500 },
    { fila: "B", zona:"VIP", precio:1500 },
    { fila: "C", zona:"General", precio:800 },
    { fila: "D", zona:"General", precio:800 },
    { fila: "E", zona:"Balcon", precio:500 },
    { fila: "F", zona:"Balcon", precio:500 }
];

// Crear asientos
function inicializarMapa() {
    const cont = document.getElementById("mapaAsientos");
    configAsientos.forEach(conf => {
        for (let i=1;i<=10;i++){
            const id = `${conf.fila}${i}`;
            const div = document.createElement("div");
            div.id = id;
            div.className = `asiento ${conf.zona}`;
            div.innerText = i; // Número de asiento
            div.onclick = () => alternarAsiento(id, conf);
            div.onmouseover = (e) => mostrarTooltip(e, id);
            div.onmouseout = () => ocultarTooltip();
            cont.appendChild(div);
        }
    });
}

// Selección de asiento
function alternarAsiento(id, conf){
    const el = document.getElementById(id);
    if(el.classList.contains("ocupado")) return;

    const index = seleccionActual.findIndex(a=>a.id===id);
    if(index>-1){
        seleccionActual.splice(index,1);
        el.classList.remove("seleccionado");
    }else{
        if(seleccionActual.length>=8){ alert("Máximo 8 boletos"); return; }
        seleccionActual.push({id:id,zona:conf.zona,precio:conf.precio});
        el.classList.add("seleccionado");
    }
    actualizarResumen();
}

function actualizarResumen(){
    const txtAsientos = document.getElementById("listaAsientosTexto");
    const txtTotal = document.getElementById("totalPrecio");
    const btn = document.getElementById("btnComprar");
    const msgDesc = document.getElementById("mensajeDescuento");

    if(seleccionActual.length===0){
        txtAsientos.innerText="Ninguno";
        txtTotal.innerText="$0";
        msgDesc.innerText="";
        btn.disabled=true;
    }else{
        txtAsientos.innerText=seleccionActual.map(a=>a.id).join(", ");
        let subtotal = seleccionActual.reduce((sum,a)=>sum+a.precio,0);
        if(seleccionActual.length>5){
            let descuento = subtotal*0.1;
            txtTotal.innerText = `$${(subtotal-descuento).toFixed(2)} (10% OFF)`;
            msgDesc.innerText = `Ahorraste: $${descuento.toFixed(2)}`;
        }else{
            txtTotal.innerText = `$${subtotal}`;
            msgDesc.innerText = "";
        }
        btn.disabled=false;
    }
}

// Tooltip
function mostrarTooltip(e,id){
    const tooltip = document.getElementById("tooltip");
    if(!compradores[id]) return;
    tooltip.style.display="block";
    tooltip.style.left=e.pageX+10+"px";
    tooltip.style.top=e.pageY+10+"px";
    tooltip.innerHTML = `
        <img src="${compradores[id].foto}">
        <strong>${compradores[id].nombre}</strong><br>
        Asiento: ${id}<br>
        Precio: $${compradores[id].precio}<br>
        Hora: ${compradores[id].hora}<br>
        Artista: ${compradores[id].artista}
    `;
}

function ocultarTooltip(){ document.getElementById("tooltip").style.display="none"; }

// Comprar
function procesarCompra(){
    const nombre = document.getElementById("nombreCliente").value.trim();
    const correo = document.getElementById("correoCliente").value.trim();
    const foto = document.getElementById("fotoCliente").files[0];

    if(nombre.length<3 || correo.length<5){ alert("Completa datos"); return; }

    const hora = new Date().toLocaleString();

    seleccionActual.forEach(a=>{
        const el = document.getElementById(a.id);
        el.classList.replace("seleccionado","ocupado");
        el.onclick = null;
        const reader = new FileReader();
        reader.onload = (e)=>{
            compradores[a.id]={nombre:nombre,foto:e.target.result,precio:a.precio,hora:hora,artista:artista};
        };
        if(foto) reader.readAsDataURL(foto);
        ventasTotales.push({id:a.id,cliente:nombre,asiento:a.id,zona:a.zona,precio:a.precio,hora:hora});
    });

    enviarCorreoCompra(nombre,correo);

    seleccionActual=[];
    document.getElementById("nombreCliente").value="";
    document.getElementById("correoCliente").value="";
    document.getElementById("fotoCliente").value="";
    actualizarResumen();
    renderizarTabla();
}

// Renderizar historial
function renderizarTabla(){
    const tbody = document.getElementById("listaVentas");
    tbody.innerHTML="";
    ventasTotales.forEach((v,i)=>{
        const tr = document.createElement("tr");
        tr.innerHTML=`
            <td>${v.asiento}</td>
            <td>${v.cliente}</td>
            <td>${v.asiento}</td>
            <td>${v.zona}</td>
            <td>$${v.precio}</td>
            <td><button onclick="cancelar(${i})">Cancelar</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// Cancelar boleto
function cancelar(index){
    const v = ventasTotales[index];
    if(!confirm(`Cancelar asiento ${v.asiento}?`)) return;
    const el = document.getElementById(v.asiento);
    el.classList.remove("ocupado");
    el.onclick = () => alternarAsiento(v.asiento,{zona:v.zona,precio:v.precio});
    enviarCorreoCancelacion(v.cliente,"correo@ejemplo.com"); // cambiar dinámico
    ventasTotales.splice(index,1);
    renderizarTabla();
}

// EmailJS
function enviarCorreoCompra(nombre, correo){
    emailjs.send("service_2j6nfjj","template_compra_kpop",{
        nombre:nombre,
        artista:artista,
        fecha_evento:fechaEvento,
        asiento: seleccionActual.map(a=>a.id).join(", "),
        precio: seleccionActual.reduce((sum,a)=>sum+a.precio,0),
        fecha_compra: new Date().toLocaleString(),
        estado:"Compra realizada",
        to_email:correo
    });
}

function enviarCorreoCancelacion(nombre, correo){
    emailjs.send("service_2j6nfjj","template_cancelacion_kpo",{
        nombre:nombre,
        artista:artista,
        fecha_evento:fechaEvento,
        asiento:"(cancelado)",
        precio:"0",
        fecha_compra: new Date().toLocaleString(),
        estado:"Compra cancelada",
        to_email:correo
    });
}

// Inicio
inicializarMapa();