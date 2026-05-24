export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="page">
        <div className="footer-grid">
          <div>
            <h4>Daizo Sport</h4>
            <p className="footer-brand-desc">
              Vitrine e‑commerce d'articles de sport en Tunisie. Performance, style et qualité — conçu pour les athlètes exigeants.
            </p>
          </div>
          <div>
            <h4>Aide</h4>
            <ul>
              <li>Livraison</li>
              <li>Retours</li>
              <li>Contact</li>
            </ul>
          </div>
          <div>
            <h4>Réseaux</h4>
            <ul>
              <li>Instagram</li>
              <li>Facebook</li>
            </ul>
          </div>
        </div>
        <div className="copyright">© {new Date().getFullYear()} Daizo Sport — Tous droits réservés.</div>
      </div>
    </footer>
  )
}
