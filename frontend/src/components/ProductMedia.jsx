import { getPhotosForColor, getProductVisual } from '../utils/productVisual'

export default function ProductMedia({ product, large = false, className = '', color = null }) {
  const displayColor = color || product.colors?.[0]
  const colorPhotos = displayColor ? getPhotosForColor(product, displayColor) : product.photos || []
  const photoUrl = colorPhotos[0]?.url
  const visual = getProductVisual(product.name)

  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt={product.name}
        className={`product-photo ${large ? 'product-photo--large' : ''} ${className}`.trim()}
      />
    )
  }

  return (
    <div
      className={`product-visual product-visual--${visual} ${large ? 'product-visual--large' : ''} ${className}`.trim()}
      aria-hidden
    >
      <span className="product-visual__label">{product.name.split(' ').slice(-1)[0]}</span>
    </div>
  )
}
