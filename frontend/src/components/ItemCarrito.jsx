import { formatearPrecio } from "@utils/formato";

// Fila del carrito con los datos de un producto y sus controles.
const ItemCarrito = ({ item, alCambiarCantidad, alEliminar }) => {
  // Resta una unidad del producto.
  const restar = () => {
    alCambiarCantidad(item.id, -1);
  };

  // Suma una unidad del producto.
  const sumar = () => {
    alCambiarCantidad(item.id, 1);
  };

  // Quita el producto del carrito.
  const eliminar = () => {
    alEliminar(item.id);
  };

  return (
    <li className="carrito-item">
      <img src={item.imagen} alt={item.nombre} />
      <div className="item-info">
        <h3>{item.nombre}</h3>
        <p>
          {formatearPrecio(item.precio)} x {item.cantidad} ={" "}
          <strong>{formatearPrecio(item.precio * item.cantidad)}</strong>
        </p>
      </div>
      <div className="item-controles">
        <button type="button" aria-label="Restar una unidad" onClick={restar}>
          -
        </button>
        <span className="item-cantidad">{item.cantidad}</span>
        <button type="button" aria-label="Sumar una unidad" onClick={sumar}>
          +
        </button>
        <button type="button" className="boton-eliminar" onClick={eliminar}>
          Eliminar
        </button>
      </div>
    </li>
  );
};

export default ItemCarrito;
