import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'

export default function Home({ products, onAddToCart }) {
  return (
    <>
      <section className="hero">
        <div className="hero__bg" aria-hidden />
        <div className="hero__glow" aria-hidden />
        <div className="hero__content">
          <span className="hero__eyebrow">Collection 2026</span>
          <h1>
            Poussez vos
            <span>limites</span>
          </h1>
          <p className="hero__desc">
            Vêtements et accessoires de sport conçus pour la performance. Commandez en invité ou connectez-vous pour suivre vos commandes.
          </p>
          <div className="hero__actions">
            <Link className="button" to="/boutique">Explorer la boutique</Link>
            <Link className="button-outline" to="/boutique">Voir les nouveautés</Link>
          </div>
          <div className="hero__stats">
            <div className="hero__stat">
              <strong>100%</strong>
              <span>Qualité sport</span>
            </div>
            <div className="hero__stat">
              <strong>48h</strong>
              <span>Livraison express</span>
            </div>
            <div className="hero__stat">
              <strong>30j</strong>
              <span>Retours gratuits</span>
            </div>
          </div>
        </div>
      </section>

      <main className="page">
        <section className="section">
          <div className="section-header">
            <h2>Catégories</h2>
            <Link to="/boutique" className="section-link">Tout voir →</Link>
          </div>
          <div className="category-grid">
            <Link to="/boutique" className="category-card">
              <div className="category-card__bg category-card__bg--vetements" />
              <span className="category-card__arrow">→</span>
              <div className="category-card__content">
                <h3>Vêtements</h3>
                <p>T-shirts, sweats &amp; shorts</p>
              </div>
            </Link>
            <Link to="/boutique" className="category-card">
              <div className="category-card__bg category-card__bg--accessoires" />
              <span className="category-card__arrow">→</span>
              <div className="category-card__content">
                <h3>Accessoires</h3>
                <p>Équipement &amp; essentiels</p>
              </div>
            </Link>
            <Link to="/boutique" className="category-card">
              <div className="category-card__bg category-card__bg--promo" />
              <span className="category-card__arrow">→</span>
              <div className="category-card__content">
                <h3>Promotions</h3>
                <p>Offres limitées</p>
              </div>
            </Link>
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2>Nos produits</h2>
            <Link to="/boutique" className="section-link">Boutique complète →</Link>
          </div>
          <div className="product-grid">
            {products.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
            ))}
          </div>
        </section>

        <section className="section">
          <div className="features-strip">
            <div className="feature-item">
              <div className="feature-item__icon">📦</div>
              <h3>Livraison rapide</h3>
              <p>Expédition sous 48h partout en Tunisie.</p>
            </div>
            <div className="feature-item">
              <div className="feature-item__icon">🔒</div>
              <h3>Commande invité</h3>
              <p>Passez commande sans créer de compte. Simple et sécurisé.</p>
            </div>
            <div className="feature-item">
              <div className="feature-item__icon">✦</div>
              <h3>Variantes multiples</h3>
              <p>Chaque produit disponible en plusieurs tailles et couleurs.</p>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="cta-banner">
            <div className="cta-banner__glow" aria-hidden />
            <h2>Prêt à performer ?</h2>
            <p>Rejoignez des milliers d'athlètes qui choisissent Daizo Sport pour leur équipement.</p>
            <Link className="button" to="/boutique">Commencer mes achats</Link>
          </div>
        </section>
      </main>
    </>
  )
}
