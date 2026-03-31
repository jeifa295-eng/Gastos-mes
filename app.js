function login() {
    const user = document.getElementById("user").value;

    if (!user) {
        alert("Ingresa un usuario");
        return;
    }

    localStorage.setItem("user", user);
    window.location = "dashboard.html";
}

function guardar() {
    let gastos = JSON.parse(localStorage.getItem("gastos")) || [];

    let montoVal = parseFloat(document.getElementById("monto").value);
    let categoriaVal = document.getElementById("categoria").value;
    let descVal = document.getElementById("desc").value;

    if (!montoVal || montoVal <= 0) {
        alert("Monto inválido");
        return;
    }

    if (!categoriaVal) {
        alert("Categoría requerida");
        return;
    }

    let nuevo = {
        id: Date.now(),
        monto: montoVal,
        categoria: categoriaVal,
        desc: descVal,
        fecha: new Date().toISOString().slice(0,10)
    };

    gastos.push(nuevo);
    localStorage.setItem("gastos", JSON.stringify(gastos));

    limpiarInputs();
    cargar();
}

function eliminar(id) {
    let gastos = JSON.parse(localStorage.getItem("gastos")) || [];
    gastos = gastos.filter(g => g.id !== id);
    localStorage.setItem("gastos", JSON.stringify(gastos));
    cargar();
}

function limpiarTodo() {
    if (confirm("¿Seguro que quieres borrar todo?")) {
        localStorage.removeItem("gastos");
        cargar();
    }
}

function limpiarInputs() {
    document.getElementById("monto").value = "";
    document.getElementById("categoria").value = "";
    document.getElementById("desc").value = "";
}

function cargar() {
    let gastos = JSON.parse(localStorage.getItem("gastos")) || [];

    let total = 0;
    let resumen = {};
    let lista = document.getElementById("lista");

    if (lista) lista.innerHTML = "";

    gastos.forEach(g => {
        total += g.monto;

        let mes = g.fecha.slice(0,7);
        resumen[mes] = (resumen[mes] || 0) + g.monto;

        if (lista) {
            let li = document.createElement("li");
            li.innerHTML = `
                ${g.fecha} - $${g.monto} (${g.categoria})
                <button class="delete-btn" onclick="eliminar(${g.id})">❌</button>
            `;
            lista.appendChild(li);
        }
    });

    let saldo = document.getElementById("saldo");
    if (saldo) saldo.textContent = "$" + total;

    if (document.getElementById("grafica")) {
        if (window.chart) window.chart.destroy();

        window.chart = new Chart(document.getElementById("grafica"), {
            type: "bar",
            data: {
                labels: Object.keys(resumen),
                datasets: [{
                    label: "Gastos",
                    data: Object.values(resumen)
                }]
            }
        });
    }
}

window.onload = cargar;