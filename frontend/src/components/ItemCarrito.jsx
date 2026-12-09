import { formatearPrecio } from "@utils/formato";

/**
 * Fila del carrito con los datos de un producto y sus controles.
 * @method ItemCarrito
 * @param {object} props - Propiedades del componente.
 * @param {object} props.item - Producto del carrito.
 * @param {Function} props.alCambiarCantidad - Recibe el id y las unidades a sumar o restar.
 * @param {Function} props.alEliminar - Recibe el id del producto a quitar.
 * @return {JSX.Element} Contenido que se muestra en pantalla.
 */
const ItemCarrito = ({ item, alCambiarCantidad, alEliminar }) => {
  /**
   * Resta una unidad del producto.
   * @method restarUnidad
   * @return {void}
   */
  const restarUnidad = () => {
    alCambiarCantidad(item.id, -1);
  };

  /**
   * Suma una unidad del producto.
   * @method sumarUnidad
   * @return {void}
   */
  const sumarUnidad = () => {
    alCambiarCantidad(item.id, 1);
  };

  /**
   * Quita el producto del carrito.
   * @method eliminarProducto
   * @return {void}
   */
  const eliminarProducto = () => {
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
        <button type="button" aria-label="Restar una unidad" onClick={restarUnidad}>
          -
        </button>
        <span className="item-cantidad">{item.cantidad}</span>
        <button type="button" aria-label="Sumar una unidad" onClick={sumarUnidad}>
          +
        </button>
        <button type="button" className="boton-eliminar" onClick={eliminarProducto}>
          Eliminar
        </button>
      </div>
    </li>
  );
};

export default ItemCarrito;
