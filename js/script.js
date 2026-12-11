const CLAVE_CARRITO = "crewlab_carrito";
const CANTIDAD_MAXIMA = 10;
const NUMEROS = "0123456789";
const LETRAS = "abcdefghijklmnñopqrstuvwxyzáéíóúü ";

/**
 * Da formato de moneda argentina a un número, sin decimales.
 * @method formatearPrecio
 * @param {number} valor - Importe a mostrar.
 * @return {string} Importe con el signo $ y separador de miles.
 */
const formatearPrecio = (valor) => {
  const formato = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  });
  return formato.format(valor);
};

/**
 * Indica si todos los caracteres de un texto están dentro de los permitidos.
 * @method soloContiene
 * @param {string} texto - Texto a revisar o escrito por el usuario.
 * @param {string} permitidos - Caracteres aceptados, por ejemplo NUMEROS o LETRAS.
 * @return {boolean} true si el texto no tiene ningún carácter fuera de los permitidos.
 */
const soloContiene = (texto, permitidos) => {
  for (let i = 0; i < texto.length; i++) {
    if (!permitidos.includes(texto[i].toLowerCase())) {
      return false;
    }
  }
  return true;
};

/**
 * Indica si un elemento guardado en el carrito tiene datos correctos.
 * @method esItemValido
 * @param {object} item - Producto del carrito, con nombre, precio y cantidad.
 * @return {boolean} true si tiene datos correctos.
 */
const esItemValido = (item) => {
  return item !== null && item.nombre !== undefined && item.precio > 0 && item.cantidad > 0;
};

/**
 * Lee el carrito guardado en el navegador y descarta los datos inválidos.
 * @method leerCarrito
 * @return {Array<object>} Productos del carrito.
 */
const leerCarrito = () => {
  const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
  if (guardado === null) {
    return [];
  }
  return guardado.filter(esItemValido);
};

/**
 * Calcula la suma de precio por cantidad de todos los productos.
 * @method calcularSubtotal
 * @param {Array<object>} carrito - Productos del carrito.
 * @return {number} Importe total de los productos.
 */
const calcularSubtotal = (carrito) => {
  let suma = 0;
  carrito.forEach((item) => {
    suma += item.precio * item.cantidad;
  });
  return suma;
};

/**
 * Muestra en el encabezado la cantidad de artículos del carrito.
 * @method actualizarContador
 * @return {void}
 */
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

/**
 * Guarda el carrito en el navegador y actualiza el contador del encabezado.
 * @method guardarCarrito
 * @param {Array<object>} carrito - Productos del carrito.
 * @return {void}
 */
const guardarCarrito = (carrito) => {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  actualizarContador();
};

/**
 * Dibuja la lista de productos y el total dentro de la ventana del carrito.
 * @method dibujarCarrito
 * @return {void}
 */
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

/**
 * Deja una cantidad dentro del rango permitido, entre 1 y el máximo por producto.
 * @method ajustarCantidad
 * @param {number} cantidad - Cantidad pedida.
 * @return {number} Cantidad dentro del rango permitido.
 */
const ajustarCantidad = (cantidad) => {
  if (cantidad < 1) {
    return 1;
  }
  if (cantidad > CANTIDAD_MAXIMA) {
    return CANTIDAD_MAXIMA;
  }
  return cantidad;
};

/**
 * Agrega un producto al carrito; si ya estaba, suma la cantidad sin superar el máximo.
 * @method agregarAlCarrito
 * @param {object} item - Producto del carrito, con nombre, precio y cantidad.
 * @return {void}
 */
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

/**
 * Suma o resta unidades de un producto del carrito, entre 1 y el máximo permitido.
 * @method cambiarCantidad
 * @param {string} posicion - Posición del producto dentro del carrito (valor del botón presionado).
 * @param {number} variacion - Unidades a sumar (positivo) o restar (negativo).
 * @return {void}
 */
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

/**
 * Quita un producto del carrito.
 * @method eliminarDelCarrito
 * @param {string} posicion - Posición del producto dentro del carrito (valor del botón presionado).
 * @return {void}
 */
const eliminarDelCarrito = (posicion) => {
  const carrito = leerCarrito();
  carrito.splice(Number(posicion), 1);
  guardarCarrito(carrito);
  dibujarCarrito();
};

/**
 * Elimina todos los productos del carrito.
 * @method vaciarCarrito
 * @return {void}
 */
const vaciarCarrito = () => {
  guardarCarrito([]);
  dibujarCarrito();
};

/**
 * Oculta la ventana del carrito.
 * @method cerrarCarrito
 * @return {void}
 */
const cerrarCarrito = () => {
  document.getElementById("carrito-modal").classList.add("oculto");
};

/**
 * Muestra u oculta la ventana del carrito con su contenido actualizado.
 * @method abrirOCerrarCarrito
 * @return {void}
 */
const abrirOCerrarCarrito = () => {
  dibujarCarrito();
  document.getElementById("carrito-modal").classList.toggle("oculto");
};

/**
 * Abre o cierra el menú de navegación.
 * @method abrirOCerrarMenu
 * @return {void}
 */
const abrirOCerrarMenu = () => {
  document.getElementById("menu").classList.toggle("activo");
};

/**
 * Lleva a la página de compra si el carrito tiene productos; si no, avisa al usuario.
 * @method irAlCheckout
 * @return {void}
 */
const irAlCheckout = () => {
  if (leerCarrito().length === 0) {
    alert("Tu carrito está vacío. Agregá un producto antes de continuar.");
    return;
  }
  window.location.href = "checkout.html";
};

actualizarContador();
