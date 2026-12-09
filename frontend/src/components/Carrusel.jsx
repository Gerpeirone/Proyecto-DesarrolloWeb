import { PROMOCIONES } from "@data/tienda";

/**
 * Carrusel de promociones de la página de inicio.
 * @method Carrusel
 * @return {JSX.Element} Contenido que se muestra en pantalla.
 */
const Carrusel = () => {
  return (
    <section className="carrusel" aria-label="Ofertas destacadas">
      <div className="slides">
        {PROMOCIONES.map((promocion) => (
          <img key={promocion.imagen} src={promocion.imagen} alt={promocion.texto} />
        ))}
      </div>
    </section>
  );
};

export default Carrusel;
