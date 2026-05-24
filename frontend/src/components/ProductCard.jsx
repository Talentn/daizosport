import { Link } from 'react-router-dom'
import { formatPrice, getStock, getTotalStock } from '../utils/productVisual'
import ProductMedia from './ProductMedia'

export default function ProductCard({ product, onAddToCart, compact = false }) {
  const defaultSize = product.sizes?.[0]
  const defaultColor = product.colors?.[0]
  const defaultStock = getStock(product, defaultSize, defaultColor)
  const totalStock = getTotalStock(product)

  return (
    <article className={`product-card ${compact ? 'product-card--compact' : ''}`}>
      <Link to={`/produit/${product.id}`} className="product-card__media">
        <ProductMedia product={product} />
        <span className="product-card__badge">Nouveau</span>
      </Link>
      <div className="product-card__body">
        <Link to={`/produit/${product.id}`} className="product-card__title">
          <h3>{product.name}</h3>
        </Link>
        {!compact && <p className="product-card__desc">{product.description}</p>}
        {totalStock <= 5 && (
          <p className={`product-card__stock ${totalStock === 0 ? 'product-card__stock--out' : ''}`}>
            {totalStock === 0 ? 'Rupture de stock' : `Plus que ${totalStock} en stock`}
          </p>
        )}
        <div className="product-card__footer">
          <span className="price">{formatPrice(product.price_cents)}</span>
          <div className="product-card__actions">
            <Link to={`/produit/${product.id}`} className="button-outline button-sm">
              Voir
            </Link>
            <button
              type="button"
              className="button button-sm"
              disabled={!defaultSize || !defaultColor || defaultStock < 1}
              onClick={() => onAddToCart(product, defaultSize, defaultColor, defaultStock)}
            >
              Ajouter
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
