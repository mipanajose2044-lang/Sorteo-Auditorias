console.log("JS cargado correctamente");
let datosExcel = [];
let listaResultados = [];
let indiceActual = 0;
let fase = "giro"; 
let sonidoRuleta = new Audio("AudioRuleta2.mp3");

function procesarExcel() {
    const fileInput = document.getElementById("fileInput");
    const file = fileInput.files[0];

    if (!file) {
        alert("Por favor selecciona un archivo Excel");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(e) {
        const data = new Uint8Array(e.target.result);

        const workbook = XLSX.read(data, { type: "array" });

        const hoja = workbook.Sheets[workbook.SheetNames[0]];

        const jsonData = XLSX.utils.sheet_to_json(hoja);

        datosExcel = jsonData;

        prepararDatos();

        console.log(datosExcel);

        mostrarPantalla("pantallaInicio");
    };

    reader.readAsArrayBuffer(file);
}
let escuelas = [];
let escuelas_estado = {};
let escuelas_nombre = {};
let escuelas_siglas = {};
let auditoria_pasada = {};

function prepararDatos() {

    escuelas = [];
    escuelas_estado = {};
    escuelas_nombre = {};
    escuelas_siglas = {};
    auditoria_pasada = {};

    datosExcel.forEach(fila => {

        let num = fila["Numero_Escuela"];

        escuelas.push(num);

        escuelas_estado[num] = fila["Estado_Escuela"];
        escuelas_nombre[num] = fila["Nombre_Escuela"];
        escuelas_siglas[num] = fila["Siglas_Escuela"];

        if (fila["Auditoria_2025"] !== undefined && fila["Auditoria_2025"] !== "") {
            auditoria_pasada[num] = parseInt(fila["Auditoria_2025"]);
        }
    });

    console.log("Escuelas:", escuelas);
    console.log("Estados:", escuelas_estado);
    console.log("Auditoría pasada:", auditoria_pasada);
    crearRuleta("ruletaAuditora");
    crearRuleta("ruletaAuditada");
}
function esValida(asignacion) {

    for (let auditor in asignacion) {

        let auditada = asignacion[auditor];

        if (auditor == auditada) return false;

        if (escuelas_estado[auditor] == escuelas_estado[auditada]) return false;

        if (asignacion[auditada] == auditor) return false;

        if (auditoria_pasada[auditor] == auditada) return false;
    }

    return true;
}
function generarAsignacion() {

    while (true) {

        let posibles = [...escuelas];

        posibles.sort(() => Math.random() - 0.5);

        let asignacion = {};

        for (let i = 0; i < escuelas.length; i++) {
            asignacion[escuelas[i]] = posibles[i];
        }

        if (esValida(asignacion)) {
            return asignacion;
        }
    }
}
function probarAsignacion() {

    let resultado = generarAsignacion();

    console.log("Asignación final:", resultado);

    listaResultados = [];

    for (let auditor in resultado) {
        listaResultados.push({
            auditor: auditor,
            auditada: resultado[auditor]
        });
    }

    mezclarLista(listaResultados);

    indiceActual = 0;
    fase = "giro";

    console.log("Lista mezclada:", listaResultados);

    document.querySelector("#tablaResultados tbody").innerHTML = "";
    document.getElementById("contador").innerText = "Asignación: 0 de " + listaResultados.length;
    document.getElementById("resultadoActual").innerText = "";
    actualizarBoton();
    limpiarTexto();
}
function mostrarResultados(asignacion) {

    let tbody = document.querySelector("#tablaResultados tbody");

    tbody.innerHTML = "";

    for (let auditor in asignacion) {

        let auditada = asignacion[auditor];

        let fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${auditor}</td>
            <td>${escuelas_nombre[auditor]}</td>
            <td>${escuelas_nombre[auditada]}</td>
        `;

        tbody.appendChild(fila);
    }
}
function siguientePaso() {

    if (indiceActual >= listaResultados.length) {

    let boton = document.getElementById("btnSiguiente");
    boton.innerText = "Mostrar resumen de la asignación";

    boton.onclick = mostrarResumen;

    return;
    }

    if (indiceActual >= listaResultados.length) {
        alert("Sorteo terminado");
        return;
    }

    let actual = listaResultados[indiceActual];

    if (fase === "giro") {

        console.log("Girando...");

        limpiarTexto();

        sonidoRuleta.currentTime = 0;
        sonidoRuleta.play();

        girarRuleta("ruletaAuditora", actual.auditor);
        girarRuleta("ruletaAuditada", actual.auditada); 

        fase = "mostrar";
        actualizarBoton();

    } else {

        console.log("Mostrando resultado");
       
        mostrarTexto(actual);
        agregarFila(actual);
        actualizarContador();

        indiceActual++;
        fase = "giro";
        actualizarBoton();
    }
}
function agregarFila(actual) {

    let tbody = document.querySelector("#tablaResultados tbody");

    let fila = document.createElement("tr");

    fila.innerHTML = `
        <td>${actual.auditor}</td>
        <td>${escuelas_nombre[actual.auditor]}</td>
        <td>${escuelas_nombre[actual.auditada]}</td>
    `;

    tbody.appendChild(fila);
}
function crearRuleta(idContenedor) {

    let contenedor = document.getElementById(idContenedor);
    contenedor.innerHTML = "";

    contenedor.style.background = generarGradiente();

    let total = escuelas.length;
    let angulo = 360 / total;
    let radio = 120;

    escuelas.forEach((escuela, index) => {

        let elemento = document.createElement("div");
        elemento.className = "elemento";

        let anguloActual = index * angulo + angulo / 2;

        let radioTexto = 160;

        let ajuste = angulo / 3;

        elemento.style.transform = `
            rotate(${anguloActual}deg)
            translate(${radio}px)
        `;

        elemento.innerText = escuelas_siglas[escuela];

        contenedor.appendChild(elemento);
    });

    let centro = document.createElement("div");
    centro.className = "circulo-centro";
    contenedor.appendChild(centro);
}
function girarRuleta(idContenedor, escuelaObjetivo) {
    
    let ruleta = document.getElementById(idContenedor);

    let total = escuelas.length;
    let anguloPorElemento = 360 / total;

    let index = escuelas.indexOf(parseInt(escuelaObjetivo));

    let anguloObjetivo = index * anguloPorElemento;

    let vueltas = 360 * 5;

    let rotacionFinal = vueltas - anguloObjetivo - (anguloPorElemento / 2);

    ruleta.style.transform = `rotate(${rotacionFinal}deg)`;
    ruleta.style.transition = "none";
    ruleta.style.transform = "rotate(0deg)";

    setTimeout(() => {
    ruleta.style.transition = "transform 3s ease-out";
    ruleta.style.transform = `rotate(${rotacionFinal}deg)`;
    }, 50);
}
function mezclarLista(lista) {
    for (let i = lista.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));

        // Intercambiar
        let temp = lista[i];
        lista[i] = lista[j];
        lista[j] = temp;
    }
}
function actualizarContador() {
    let total = listaResultados.length;
    let actual = indiceActual + 1;

    document.getElementById("contador").innerText =
        `Asignación: ${actual} de ${total}`;
}
function mostrarTexto(actual) {

    let auditorNombre = escuelas_nombre[actual.auditor];
    let auditadaNombre = escuelas_nombre[actual.auditada];

    document.getElementById("resultadoActual").innerText =
        `${auditorNombre} audita a ${auditadaNombre}`;
}
function actualizarBoton() {
    let boton = document.getElementById("btnSiguiente");

    if (fase === "giro") {
        boton.innerText = "Girar ruleta";
    } else {
        boton.innerText = "Mostrar resultado";
    }
}
function limpiarTexto() {
    document.getElementById("resultadoActual").innerText = "";
}
function obtenerColor(index, total) {
    let hue = (index * 360) / total;
    return `hsl(${hue}, 70%, 60%)`;
}
function generarGradiente() {
    let total = escuelas.length;
    let angulo = 360 / total;

    let partes = [];

    for (let i = 0; i < total; i++) {
        let inicio = i * angulo;
        let fin = (i + 1) * angulo;

        let color = `hsl(${(i * 360) / total}, 70%, 60%)`;

        partes.push(`${color} ${inicio}deg ${fin}deg`);
    }

    return `conic-gradient(${partes.join(",")})`;
}
function mostrarPantalla(id) {

    document.querySelectorAll(".pantalla").forEach(p => {
        p.classList.remove("activa");
    });

    document.getElementById(id).classList.add("activa");
}
function iniciarSorteo() {

    probarAsignacion(); 

    mostrarPantalla("pantallaRuleta");
}
function mostrarResumen() {

    llenarTablaResumen();
    llenarTablaOrdenada();

    mostrarPantalla("pantallaResumen");
}
function llenarTablaResumen() {

    let tbody = document.querySelector("#tablaResumen tbody");
    tbody.innerHTML = "";

    listaResultados.forEach(actual => {

        let fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${actual.auditor}</td>
            <td>${escuelas_nombre[actual.auditor]}</td>
            <td>${escuelas_nombre[actual.auditada]}</td>
        `;

        tbody.appendChild(fila);
    });
}
function llenarTablaOrdenada() {

    let tbody = document.querySelector("#tablaOrdenada tbody");
    tbody.innerHTML = "";

    let asignacion = {};

    listaResultados.forEach(item => {
        asignacion[item.auditor] = item.auditada;
    });

    let ordenadas = [...escuelas].sort((a, b) => a - b);

    ordenadas.forEach(auditor => {

        let fila = document.createElement("tr");

        fila.innerHTML = `
            <td>${auditor}</td>
            <td>${escuelas_nombre[auditor]}</td>
            <td>${escuelas_nombre[asignacion[auditor]]}</td>
        `;

        tbody.appendChild(fila);
    });
}
function generarHoja1() {

    let asignacion = {};

    listaResultados.forEach(item => {
        asignacion[item.auditor] = item.auditada;
    });

    let ordenadas = [...escuelas].sort((a, b) => a - b);

    let datos = [];

    ordenadas.forEach(auditor => {

        let auditada = asignacion[auditor];
        let pasada = auditoria_pasada[auditor] || "";

        datos.push({
            N1: auditor,
            UN1: escuelas_nombre[auditor],
            E1: escuelas_estado[auditor],

            N2: auditada,
            UN2: escuelas_nombre[auditada],
            E2: escuelas_estado[auditada],

            N2A: pasada,
            UN2A: pasada ? escuelas_nombre[pasada] : ""
        });
    });

    return datos;
}
function generarHoja2() {

    let datos = [];

    listaResultados.forEach(item => {

        let auditor = parseInt(item.auditor);
        let auditada = parseInt(item.auditada);
        let pasada = auditoria_pasada[auditor] || "";

        datos.push({
            N1: auditor,
            UN1: escuelas_nombre[auditor],
            E1: escuelas_estado[auditor],

            N2: auditada,
            UN2: escuelas_nombre[auditada],
            E2: escuelas_estado[auditada],

            N2A: pasada,
            UN2A: pasada ? escuelas_nombre[pasada] : ""
        });
    });

    return datos;
}
function generarHoja3() {

    let datos = [];

    listaResultados.forEach(item => {

        datos.push({
            "No. Auditora": item.auditor,
            "Auditora": escuelas_nombre[item.auditor],
            "Auditada": escuelas_nombre[item.auditada]
        });
    });

    return datos;
}
function descargarExcel() {

    let wb = XLSX.utils.book_new();

    let ws1 = XLSX.utils.json_to_sheet(generarHoja1());
    XLSX.utils.book_append_sheet(wb, ws1, "Orden_Oficial");

    let ws2 = XLSX.utils.json_to_sheet(generarHoja2());
    XLSX.utils.book_append_sheet(wb, ws2, "Orden_Sorteo");

    let ws3 = XLSX.utils.json_to_sheet(generarHoja3());
    XLSX.utils.book_append_sheet(wb, ws3, "Tabla_Resultados");

    XLSX.writeFile(wb, "Resultados_Sorteo.xlsx");
}
document.addEventListener("keydown", function(event) {

    if (event.code === "Space" || event.code === "Enter") {

        event.preventDefault();

        let pantallaRuleta = document.getElementById("pantallaRuleta");

        if (pantallaRuleta.classList.contains("activa")) {

            let boton = document.getElementById("btnSiguiente");

            if (boton) {
                boton.click();
            }
        }
    }
});