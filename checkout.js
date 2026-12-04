const compra = JSON.parse(
    sessionStorage.getItem("checkout-pokemon") || "null"
);

const formulario = document.getElementById("checkout");
const pasos = document.querySelectorAll("[data-paso]");
const resultado = document.getElementById("resultado");


function mostrarPaso(numero) {
    pasos.forEach(paso => {
        paso.hidden = Number(paso.dataset.paso) !== numero;
    });
}


function validarPaso(numero) {
    const campos = numero === 1
        ? ["nombre", "celular", "direccion", "distrito"]
        : ["entrega", "pago"];

    let valido = true;

    campos.forEach(id => {
        const campo = document.getElementById(id);

        const correcto = id === "celular"
            ? /^\d{9}$/.test(campo.value.trim())
            : campo.value.trim() !== "";

        campo.classList.toggle("is-invalid", !correcto);

        document.getElementById("error-" + id).textContent =
            correcto ? "" : "Completa correctamente este campo.";

        if (!correcto) {
            valido = false;
        }
    });

    return valido;
}


function mostrarResumen() {

    const envio = document.getElementById("entrega").value === "recojo"
        ? 0 : compra.envio;

    const total = compra.subtotal
        + envio
        - compra.descuento;

    const resumen = document.getElementById("resumen");

    resumen.style.whiteSpace = "pre-line";

    resumen.textContent = compra.productos.map(p =>
        `${p.nombre} x${p.cantidad} — S/ ${(p.precio * p.cantidad).toFixed(2)}`
    ).join("\n") +

        `\n\nSubtotal: S/ ${compra.subtotal.toFixed(2)}` +
        `\nIGV incluido (18%): S/ ${compra.igv.toFixed(2)}` +
        `\nEnvío: S/ ${envio.toFixed(2)}` +
        `\nDescuento: S/ ${compra.descuento.toFixed(2)}` +
        `\nTotal: S/ ${total.toFixed(2)}`;
}


document.querySelectorAll("[data-ir]").forEach(boton => {

    boton.addEventListener("click", () => {

        if (!compra || !compra.productos.length) return;

        const destino = Number(boton.dataset.ir);

        const actual = Number(
            boton.closest("[data-paso]").dataset.paso
        );

        if (boton.hasAttribute("data-validar")) {

            if (!validarPaso(actual)) return;

        }

        if (destino === 3) {
            mostrarResumen();
        }

        mostrarPaso(destino);
    });

});


formulario.addEventListener("submit", evento => {

    evento.preventDefault();

    if (!compra || !compra.productos.length) return;

    if (document.querySelector('[data-paso="3"]').hidden) return;

    if (!validarPaso(1)) {
        mostrarPaso(1);
        return;
    }

    if (!validarPaso(2)) {
        mostrarPaso(2);
        return;
    }

    
const numero = "PED-" + Date.now();
const envio = document.getElementById("entrega").value === "recojo" ? 0 : compra.envio;

const pedido = {
    ...compra,
    numero,
    envio,
    total: compra.subtotal + envio - compra.descuento
};

try {
    const pedidos = JSON.parse(localStorage.getItem("pedidos-pokemon") || "[]");
    pedidos.push(pedido);
    localStorage.setItem("pedidos-pokemon", JSON.stringify(pedidos));
} catch (error) {
    alert("No se pudo guardar el pedido.");
    console.error(error);
    return;
}

localStorage.removeItem("carrito-pokemon");
sessionStorage.removeItem("checkout-pokemon");

formulario.hidden = true;

resultado.textContent = `¡Gracias por tu compra! Pedido ${numero} confirmado.`;
resultado.className = "alert alert-success";


document.getElementById("numeroPedido").textContent = numero;

const modalPedido = new bootstrap.Modal(
    document.getElementById("modalPedido")
);

modalPedido.show();

});


if (!compra || !compra.productos.length) {

    formulario.hidden = true;

    resultado.textContent =
        "Tu carrito está vacío. Regresa a la tienda.";

    resultado.className = "alert alert-warning";

} else {

    mostrarPaso(1);

}
