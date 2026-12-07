import { CANTIDAD_MAXIMA, METODOS_ENVIO } from "@data/tienda";

const CLAVE_CARRITO = "crewlab_carrito_react";

// Indica si un elemento guardado en el carrito tiene datos correctos.
const esItemValido = (item) => {
  return (
    item !== null &&
    item.id !== undefined &&
    item.nombre !== undefined &&
    item.precio > 0 &&
    item.cantidad > 0
  );
};

// Lee el carrito guardado en el navegador y descarta los datos inválidos.
export const leerCarrito = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
    return Array.isArray(guardado) ? guardado.filter(esItemValido) : [];
  } catch {
    return [];
  }
};

// Guarda el carrito en el navegador para conservarlo al recargar la página.
export const guardarCarrito = (carrito) => {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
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

// Agrega un producto al carrito; si ya estaba, suma la cantidad.
export const agregarItem = (carrito, item) => {
  const existe = carrito.some((guardado) => guardado.id === item.id);
  if (!existe) {
    return [...carrito, item];
  }
  return cambiarCantidadItem(carrito, item.id, item.cantidad);
};

// Suma o resta unidades de un producto del carrito.
export const cambiarCantidadItem = (carrito, id, variacion) => {
  return carrito.map((item) =>
    item.id === id ? { ...item, cantidad: ajustarCantidad(item.cantidad + variacion) } : item
  );
};

// Quita un producto del carrito.
export const quitarItem = (carrito, id) => {
  return carrito.filter((item) => item.id !== id);
};

// Calcula la suma de precio por cantidad de todos los productos.
export const calcularSubtotal = (carrito) => {
  let suma = 0;
  carrito.forEach((item) => {
    suma += item.precio * item.cantidad;
  });
  return suma;
};

// Cuenta las unidades que hay en el carrito.
export const contarArticulos = (carrito) => {
  let cantidad = 0;
  carrito.forEach((item) => {
    cantidad += item.cantidad;
  });
  return cantidad;
};

// Calcula el costo de envío; si no hay productos el envío no tiene costo.
export const calcularEnvio = (metodo, subtotal) => {
  const elegido = METODOS_ENVIO.find((envio) => envio.id === metodo);
  return subtotal > 0 && elegido ? elegido.costo : 0;
};
