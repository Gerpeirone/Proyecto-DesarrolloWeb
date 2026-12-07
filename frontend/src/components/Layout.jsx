import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "@components/Header";
import Footer from "@components/Footer";
import VentanaAviso from "@components/VentanaAviso";
import {
  agregarItem,
  cambiarCantidadItem,
  contarArticulos,
  guardarCarrito,
  leerCarrito,
  quitarItem,
} from "@utils/carrito";

// Componente principal: muestra el encabezado, el pie y, entre ambos, la página de la ruta hija activa. Además administra el carrito y lo comparte con las páginas a través del contexto del Outlet.
const Layout = () => {
  const [carrito, setCarrito] = useState(leerCarrito);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    guardarCarrito(carrito);
  }, [carrito]);

  // Agrega un producto al carrito.
  const agregarAlCarrito = (item) => {
    setCarrito((actual) => agregarItem(actual, item));
  };

  // Suma o resta unidades de un producto del carrito.
  const cambiarCantidad = (id, variacion) => {
    setCarrito((actual) => cambiarCantidadItem(actual, id, variacion));
  };

  // Quita un producto del carrito.
  const eliminarDelCarrito = (id) => {
    setCarrito((actual) => quitarItem(actual, id));
  };

  // Elimina todos los productos del carrito.
  const vaciarCarrito = () => {
    setCarrito([]);
  };

  // Muestra un mensaje al usuario en la ventana de aviso.
  const mostrarAviso = (texto, tipo = "error") => {
    setAviso({ texto, tipo, textoBoton: "Aceptar", alConfirmar: null });
  };

  // Pregunta al usuario si quiere realizar una acción que no se puede deshacer. La acción solo se ejecuta si elige el botón de confirmar.
  const pedirConfirmacion = (texto, textoBoton, accion) => {
    setAviso({ texto, tipo: "confirmar", textoBoton, alConfirmar: accion });
  };

  // Responde al aviso actual: si el usuario confirmó una pregunta, realiza la acción, y después cierra la ventana.
  const responderAviso = (confirmado) => {
    if (confirmado && aviso.alConfirmar !== null) {
      aviso.alConfirmar();
    }
    document.getElementById("aviso").close();
  };

  // Quita el aviso actual cuando la ventana se cierra.
  const cerrarAviso = () => {
    setAviso(null);
  };

  return (
    <div className="pagina">
      <Header cantidad={contarArticulos(carrito)} />
      <main>
        <Outlet
          context={{
            carrito,
            agregarAlCarrito,
            cambiarCantidad,
            eliminarDelCarrito,
            vaciarCarrito,
            mostrarAviso,
            pedirConfirmacion,
          }}
        />
      </main>
      <Footer />
      <VentanaAviso aviso={aviso} alResponder={responderAviso} alCerrar={cerrarAviso} />
    </div>
  );
};

export default Layout;
