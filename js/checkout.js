const COSTOS_ENVIO = { domicilio: 2500, express: 6000, local: 0 };
const PROVINCIA_EXPRESS = "Córdoba";

// Devuelve el método de envío elegido en el formulario.
const obtenerMetodoEnvio = () => {
  return document.querySelector('input[name="envio"]:checked')?.value ?? "domicilio";
};

// Calcula el costo de envío; si no hay productos el envío no tiene costo.
const calcularEnvio = (metodo, subtotal) => {
  return subtotal > 0 ? COSTOS_ENVIO[metodo] : 0;
};

// Dibuja el resumen de la compra y calcula subtotal, envío y total a pagar.
const actualizarTotales = () => {
  const carrito = leerCarrito();
  let contenido = "";

  if (carrito.length === 0) {
    contenido = '<li class="carrito-vacio">Tu carrito está vacío.</li>';
  }

  carrito.forEach((item) => {
    contenido += `<li>
        <span>${item.nombre} x ${item.cantidad}</span>
        <strong>${formatearPrecio(item.precio * item.cantidad)}</strong>
      </li>`;
  });
  document.getElementById("checkout-lista").innerHTML = contenido;

  const subtotal = calcularSubtotal(carrito);
  const envio = calcularEnvio(obtenerMetodoEnvio(), subtotal);
  const total = subtotal + envio;

  document.getElementById("checkout-subtotal").innerText = "Subtotal: " + formatearPrecio(subtotal);
  document.getElementById("checkout-envio").innerText = "Envío: " + formatearPrecio(envio);
  document.getElementById("checkout-total").innerText = "Total: " + formatearPrecio(total);
  return total;
};

// Pregunta si se quiere vaciar el carrito desde la página de compra y, si el usuario confirma, lo vacía y actualiza el resumen.
const vaciarCompra = () => {
  confirmarVaciarCarrito(() => {
    vaciarCarrito();
    actualizarTotales();
  });
};

// Avisa al usuario de un valor incorrecto y blanquea el campo.
const informarError = (campo, mensaje) => {
  mostrarAviso(mensaje);
  campo.value = "";
  return false;
};

// Comprueba que un campo obligatorio no esté vacío.
const validarObligatorio = (id, mensaje) => {
  const campo = document.getElementById(id);
  return campo.value.trim() === "" ? informarError(campo, mensaje) : true;
};

// Comprueba que un campo, si tiene contenido, solo tenga letras y espacios.
const validarSoloLetras = (id, etiqueta) => {
  const campo = document.getElementById(id);
  if (soloContiene(campo.value.trim(), LETRAS)) {
    return true;
  }
  return informarError(campo, `${etiqueta} solo puede contener letras.`);
};

// Comprueba que un campo, si tiene contenido, sea un número con una cantidad de dígitos permitida.
const validarNumero = (id, minimo, maximo, sinCeroInicial, mensaje) => {
  const campo = document.getElementById(id);
  const valor = campo.value.trim();
  if (valor === "") {
    return true;
  }
  const largoCorrecto = valor.length >= minimo && valor.length <= maximo;
  const empiezaConCero = sinCeroInicial && valor[0] === "0";
  if (soloContiene(valor, NUMEROS) && largoCorrecto && !empiezaConCero) {
    return true;
  }
  return informarError(campo, mensaje);
};

// Comprueba que el DNI tenga solo números, de 7 u 8 dígitos y sin ceros a la izquierda.
const validarDni = () => {
  return validarNumero("dni", 7, 8, true, "Ingresá un DNI válido: solo números, 7 u 8 dígitos.");
};

// Comprueba que el número de la dirección sea un entero mayor a cero, de hasta 5 dígitos.
const validarNumeroCalle = () => {
  return validarNumero("numero", 1, 5, true, "Ingresá un número de calle válido: entero mayor a cero.");
};

// Comprueba que el código postal tenga exactamente 4 dígitos.
const validarCodigoPostal = () => {
  return validarNumero("codigo-postal", 4, 4, true, "Ingresá un código postal válido de 4 dígitos.");
};

// Comprueba que el envío express solo se use para la provincia habilitada.
const validarEnvioExpress = () => {
  const provincia = document.getElementById("provincia").value;
  if (obtenerMetodoEnvio() !== "express" || provincia === PROVINCIA_EXPRESS) {
    return true;
  }
  mostrarAviso(`El envío express está disponible solo para la provincia de ${PROVINCIA_EXPRESS}.`);
  document.getElementById("envio-domicilio").checked = true;
  actualizarTotales();
  return false;
};

const validarLargoDeCampos = () => {
  const campos = document.querySelectorAll('input[type="text"][maxlength], textarea[maxlength]');
  for (const campo of campos) {
    if (campo.value.length > campo.maxLength) {
      const etiqueta = campo.labels[0].textContent.trim();
      return informarError(campo, etiqueta + " admite hasta " + campo.maxLength + " caracteres.");
    }
  }
  return true;
};

// Valida todos los datos del formulario de compra, en orden.
const validarFormulario = () => {
  return (
    validarObligatorio("nombre", "El nombre es obligatorio.") &&
    validarSoloLetras("nombre", "El nombre") &&
    validarObligatorio("apellido", "El apellido es obligatorio.") &&
    validarSoloLetras("apellido", "El apellido") &&
    validarObligatorio("dni", "El DNI es obligatorio.") &&
    validarDni() &&
    validarObligatorio("genero", "Seleccioná tu género.") &&
    validarObligatorio("calle", "La calle es obligatoria.") &&
    validarSoloLetras("calle", "La calle") &&
    validarObligatorio("numero", "El número de la dirección es obligatorio.") &&
    validarNumeroCalle() &&
    validarNumero("piso", 1, 2, false, "El piso debe ser un número de hasta 2 dígitos.") &&
    validarObligatorio("codigo-postal", "El código postal es obligatorio.") &&
    validarCodigoPostal() &&
    validarObligatorio("ciudad", "La ciudad es obligatoria.") &&
    validarSoloLetras("ciudad", "La ciudad") &&
    validarObligatorio("provincia", "Seleccioná una provincia.") &&
    validarLargoDeCampos() &&
    validarEnvioExpress()
  );
};

// Procesa el envío del formulario: valida, informa el total y vacía el carrito. Al aceptar el aviso de compra realizada, vuelve a la página de inicio.
const confirmarCompra = () => {
  if (leerCarrito().length === 0) {
    mostrarAviso("Tu carrito está vacío. Agregá productos antes de confirmar la compra.");
    return false;
  }

  if (!validarFormulario()) {
    return false;
  }

  const total = actualizarTotales();
  vaciarCarrito();
  actualizarTotales();
  mostrarAviso(`¡Gracias por tu compra! El total a pagar es ${formatearPrecio(total)}.`, "exito", "index.html");
  return false;
};

actualizarTotales();
