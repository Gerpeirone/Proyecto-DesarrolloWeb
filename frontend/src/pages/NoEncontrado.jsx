import Aviso from "@components/Aviso";

// Página que se muestra cuando la ruta no existe.
const NoEncontrado = () => {
  return (
    <Aviso
      titulo="Página no encontrada"
      texto="La dirección que ingresaste no existe."
      destino="/"
      etiqueta="Volver al inicio"
    />
  );
};

export default NoEncontrado;
