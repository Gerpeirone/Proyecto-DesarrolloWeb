const CLAVE_CARRITO = "crewlab_carrito";
const CANTIDAD_MAXIMA = 10;
const NUMEROS = "0123456789";
const LETRAS = "abcdefghijklmnñopqrstuvwxyzáéíóúü ";

const TIPOS_AVISO = {
  error: { titulo: "Atención", icono: "!" },
  exito: { titulo: "¡Listo!", icono: "✓" },
  confirmar: { titulo: "¿Estás seguro?", icono: "?" },
};

let accionConfirmada = null;
let destinoAviso = "";

// Da formato de moneda argentina a un número, sin decimales.
const moneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

const formatearPrecio = (valor) => moneda.format(valor);

// Indica si todos los caracteres de un texto están dentro de los permitidos.
const soloContiene = (texto, permitidos) => {
  for (let i = 0; i < texto.length; i++) {
    if (!permitidos.includes(texto[i].toLowerCase())) {
      return false;
    }
  }
  return true;
};

// Borra de un campo los caracteres que no están permitidos.
const filtrarCampo = (campo, permitidos) => {
  let limpio = "";
  for (let i = 0; i < campo.value.length; i++) {
    if (permitidos.includes(campo.value[i].toLowerCase())) {
      limpio += campo.value[i];
    }
  }
  campo.value = limpio;
};

// Deja en un campo solo los números que escribió el usuario.
const dejarSoloNumeros = (campo) => {
  filtrarCampo(campo, NUMEROS);
};

// Deja en un campo solo las letras y espacios que escribió el usuario.
const dejarSoloLetras = (campo) => {
  filtrarCampo(campo, LETRAS);
};

// Muestra un mensaje al usuario en la ventana de aviso (dialog) de CrewLab.
const mostrarAviso = (mensaje, tipo = "error", destino = "") => {
  const aviso = document.getElementById("aviso");
  aviso.classList.toggle("ventana-aviso-exito", tipo === "exito");
  document.getElementById("aviso-icono").innerText = TIPOS_AVISO[tipo].icono;
  document.getElementById("aviso-titulo").innerText = TIPOS_AVISO[tipo].titulo;
  document.getElementById("aviso-texto").innerText = mensaje;
  document.getElementById("aviso-aceptar").innerText = "Aceptar";
  document.getElementById("aviso-cancelar").classList.add("oculto");
  destinoAviso = destino;
  accionConfirmada = null;
  if (!aviso.open) {
    aviso.showModal();
  }
};

// Pregunta al usuario si quiere realizar una acción que no se puede deshacer. La acción solo se ejecuta si elige el botón de confirmar.
const pedirConfirmacion = (mensaje, textoBoton, accion) => {
  mostrarAviso(mensaje, "confirmar");
  document.getElementById("aviso-aceptar").innerText = textoBoton;
  const cancelar = document.getElementById("aviso-cancelar");
  cancelar.classList.remove("oculto");
  cancelar.focus();
  accionConfirmada = accion;
};

// Cierra la ventana de aviso. Si el usuario confirmó, realiza la acción pendiente y, si el aviso tenía una página de destino, la abre.
const responderAviso = (confirmado) => {
  document.getElementById("aviso").close();
  if (confirmado && accionConfirmada !== null) {
    accionConfirmada();
  }
  accionConfirmada = null;
  if (confirmado && destinoAviso !== "") {
    window.location.href = destinoAviso;
  }
};

// Indica si un elemento guardado en el carrito tiene datos correctos.
const esItemValido = (item) => {
  return item !== null && item.nombre !== undefined && item.precio > 0 && item.cantidad > 0;
};

// Lee el carrito guardado en el navegador y descarta los datos inválidos.
const leerCarrito = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
    return Array.isArray(guardado) ? guardado.filter(esItemValido) : [];
  } catch {
    return [];
  }
};

// Calcula la suma de precio por cantidad de todos los productos.
const calcularSubtotal = (carrito) => {
  let suma = 0;
  carrito.forEach((item) => {
    suma += item.precio * item.cantidad;
  });
  return suma;
};

// Muestra en el encabezado la cantidad de artículos del carrito.
const actualizarContador = () => {
  const contador = document.getElementById("carrito-contador");
  if (contador === null) {
    return;
  }
  let cantidad = 0;
  leerCarrito().forEach((item) => {
    cantidad += item.cantidad;
  });
  contador.innerText = cantidad > 0 ? cantidad : "";
};

// Guarda el carrito en el navegador y actualiza el contador del encabezado.
const guardarCarrito = (carrito) => {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  actualizarContador();
};

// Dibuja la lista de productos y el total dentro de la ventana del carrito.
const dibujarCarrito = () => {
  const lista = document.getElementById("carrito-lista");
  if (lista === null) {
    return;
  }

  const carrito = leerCarrito();
  let contenido = "";

  if (carrito.length === 0) {
    contenido = '<li class="carrito-vacio">Tu carrito está vacío.</li>';
  }

  carrito.forEach((item, indice) => {
    contenido += `<li class="carrito-item">
        <span class="item-info">${item.nombre} - ${formatearPrecio(item.precio * item.cantidad)}</span>
        <span class="item-controles">
          <button type="button" value="${indice}" onclick="cambiarCantidad(this.value, -1)" aria-label="Restar una unidad">-</button>
          <span class="item-cantidad">${item.cantidad}</span>
          <button type="button" value="${indice}" onclick="cambiarCantidad(this.value, 1)" aria-label="Sumar una unidad">+</button>
          <button type="button" class="boton-eliminar" value="${indice}" onclick="eliminarDelCarrito(this.value)" aria-label="Eliminar del carrito">✕</button>
        </span>
      </li>`;
  });

  lista.innerHTML = contenido;
  document.getElementById("carrito-total").innerText = "Total: " + formatearPrecio(calcularSubtotal(carrito));
};

// Deja una cantidad dentro del rango permitido, entre 1 y el máximo por producto.
const ajustarCantidad = (cantidad) => {
  if (cantidad < 1) {
    return 1;
  }
  if (cantidad > CANTIDAD_MAXIMA) {
    return CANTIDAD_MAXIMA;
  }
  return cantidad;
};

// Agrega un producto al carrito; si ya estaba, suma la cantidad sin superar el máximo.
const agregarAlCarrito = (item) => {
  const carrito = leerCarrito();
  let encontrado = false;

  carrito.forEach((guardado) => {
    if (guardado.nombre === item.nombre) {
      guardado.cantidad = ajustarCantidad(guardado.cantidad + item.cantidad);
      encontrado = true;
    }
  });

  if (!encontrado) {
    carrito.push(item);
  }

  guardarCarrito(carrito);
  dibujarCarrito();
};

// Suma o resta unidades de un producto del carrito, entre 1 y el máximo permitido.
const cambiarCantidad = (posicion, variacion) => {
  const carrito = leerCarrito();
  const item = carrito[Number(posicion)];
  if (item === undefined) {
    return;
  }
  item.cantidad = ajustarCantidad(item.cantidad + variacion);
  guardarCarrito(carrito);
  dibujarCarrito();
};

// Pregunta si se quiere quitar un producto del carrito y, si el usuario confirma, lo quita.
const eliminarDelCarrito = (posicion) => {
  const item = leerCarrito()[Number(posicion)];
  if (item === undefined) {
    return;
  }
  pedirConfirmacion(`¿Querés quitar "${item.nombre}" del carrito?`, "Eliminar", () => {
    const carrito = leerCarrito();
    carrito.splice(Number(posicion), 1);
    guardarCarrito(carrito);
    dibujarCarrito();
  });
};

// Elimina todos los productos del carrito.
const vaciarCarrito = () => {
  guardarCarrito([]);
  dibujarCarrito();
};

// Pregunta si se quiere vaciar el carrito y, si el usuario confirma, lo vacía. Si el carrito ya está vacío no pregunta nada.
const confirmarVaciarCarrito = (alVaciar = vaciarCarrito) => {
  if (leerCarrito().length === 0) {
    return;
  }
  pedirConfirmacion("Se van a quitar todos los productos del carrito.", "Vaciar carrito", alVaciar);
};

// Oculta la ventana del carrito.
const cerrarCarrito = () => {
  document.getElementById("carrito-modal").classList.add("oculto");
};

// Muestra u oculta la ventana del carrito con su contenido actualizado.
const alternarCarrito = () => {
  dibujarCarrito();
  document.getElementById("carrito-modal").classList.toggle("oculto");
};

// Abre o cierra el menú de navegación.
const alternarMenu = () => {
  document.getElementById("menu").classList.toggle("activo");
};

// Lleva a la página de compra si el carrito tiene productos; si no, avisa al usuario.
const irAlCheckout = () => {
  if (leerCarrito().length === 0) {
    mostrarAviso("Tu carrito está vacío. Agregá un producto antes de continuar.");
    return;
  }
  window.location.href = "checkout.html";
};

actualizarContador();
