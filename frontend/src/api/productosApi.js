import datos from "@data/productos.json";

const URL_API = import.meta.env.VITE_API_URL;

// Pide datos al servicio simulado (json-server).
const pedirAlServicio = async (ruta) => {
  const respuesta = await fetch(`${URL_API}${ruta}`);
  if (!respuesta.ok) {
    throw new Error("No se pudo consultar el servicio de productos.");
  }
  return respuesta.json();
};

// Obtiene los productos del catálogo, opcionalmente filtrados por categoría. Usa el servicio simulado si está configurado; si no, los datos locales.
export const obtenerProductos = async (categoria) => {
  if (URL_API) {
    return pedirAlServicio(categoria ? `/productos?categoria=${categoria}` : "/productos");
  }
  return categoria
    ? datos.productos.filter((producto) => producto.categoria === categoria)
    : datos.productos;
};

// Obtiene un producto del catálogo por su identificador.
export const obtenerProductoPorId = async (id) => {
  const productos = await obtenerProductos();
  return productos.find((producto) => Number(producto.id) === Number(id)) ?? null;
};
