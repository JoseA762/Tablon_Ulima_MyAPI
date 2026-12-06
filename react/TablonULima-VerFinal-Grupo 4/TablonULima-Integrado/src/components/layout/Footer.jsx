// Pie de página compartido (en todas las vistas).
export default function Footer() {
  return (
    <footer className="site-footer">
      <span>Universidad de Lima · Campus Monterrico · Av. Javier Prado Este 4600</span>
      <nav aria-label="Enlaces del pie">
        <a href="mailto:tablon@ulima.edu.pe?subject=Normas%20del%20tabl%C3%B3n">Normas del tablón</a>
        <a href="mailto:tablon@ulima.edu.pe?subject=Mesa%20de%20ayuda">Mesa de ayuda</a>
        <a href="mailto:tablon@ulima.edu.pe">tablon@ulima.edu.pe</a>
      </nav>
    </footer>
  );
}
