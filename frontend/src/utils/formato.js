// Da formato de moneda argentina a un número, sin decimales.
const moneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export const formatearPrecio = (valor) => moneda.format(valor);
