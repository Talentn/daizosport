import ProductCard from '../components/ProductCard'

export default function Shop({ products, onAddToCart }) {
  return (
    <main className="page">
      <div className="shop-hero">
        <h2>Boutique</h2>
        <p className="muted">Découvrez notre collection complète de vêtements et accessoires de sport.</p>
        <div className="shop-meta">
          <span>{products.length} produit{products.length !== 1 ? 's' : ''}</span>
          <span>Livraison 48h</span>
          <span>Retours 30j</span>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <p>Aucun produit disponible pour le moment.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
          ))}
        </div>
      )}
    </main>
  )
}
