import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchProduct } from '../api'
import { formatPrice, getPhotosForColor, getProductVisual, getStock } from '../utils/productVisual'

export default function Product({ onAddToCart }) {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [size, setSize] = useState('')
  const [color, setColor] = useState('')
  const [activePhoto, setActivePhoto] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProduct(id)
      .then((data) => {
        setProduct(data)
        setSize(data.sizes?.[0] || '')
        setColor(data.colors?.[0] || '')
        setActivePhoto(0)
      })
      .catch(() => setError('Produit introuvable.'))
  }, [id])

  const colorPhotos = useMemo(() => (product ? getPhotosForColor(product, color) : []), [product, color])
  const currentStock = product ? getStock(product, size, color) : 0
  const visual = getProductVisual(product?.name || '')

  useEffect(() => {
    setActivePhoto(0)
  }, [color])

  if (!product) {
    return (
      <main className="page">
        <div className="empty-state">
          <p>{error || 'Chargement...'}</p>
        </div>
      </main>
    )
  }

  const handleAddToCart = () => {
    if (currentStock < 1) return
    onAddToCart(product, size, color, currentStock)
  }

  return (
    <main className="page">
      <div className="product-detail-grid">
        <div className="gallery">
          {colorPhotos.length > 0 ? (
            <>
              <img
                src={colorPhotos[activePhoto]?.url}
                alt={`${product.name} - ${color}`}
                className="product-photo product-photo--large"
              />
              {colorPhotos.length > 1 && (
                <div className="product-gallery__thumbs">
                  {colorPhotos.map((photo, index) => (
                    <button
                      key={photo.id}
                      type="button"
                      className={`product-gallery__thumb ${index === activePhoto ? 'is-active' : ''}`}
                      onClick={() => setActivePhoto(index)}
                    >
                      <img src={photo.url} alt={`${product.name} ${color} ${index + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className={`product-visual product-visual--${visual} product-visual--large`} aria-hidden>
              <span className="product-visual__label">{product.name.split(' ').slice(-1)[0]}</span>
            </div>
          )}
        </div>

        <div className="meta">
          <span className="hero__eyebrow">Daizo Sport</span>
          <h2>{product.name}</h2>
          <p className="muted">{product.description}</p>
          <div className="price-large">{formatPrice(product.price_cents)}</div>

          <div className="variant-section">
            <span className="variant-section__label">Couleur</span>
            <div className="color-swatches">
              {(product.colors || []).map((option) => {
                const optionPhotos = getPhotosForColor(product, option)
                const preview = optionPhotos[0]?.url
                return (
                  <button
                    key={option}
                    type="button"
                    className={`color-swatch ${color === option ? 'is-active' : ''}`}
                    onClick={() => setColor(option)}
                    title={option}
                  >
                    {preview ? (
                      <img src={preview} alt={option} />
                    ) : (
                      <span className="color-swatch__fallback">{option.slice(0, 1)}</span>
                    )}
                    <span className="color-swatch__name">{option}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="variant-row">
            <label>
              Taille
              <select value={size} onChange={(e) => setSize(e.target.value)}>
                {(product.sizes || []).map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
          </div>

          <div className={`stock-badge ${currentStock === 0 ? 'stock-badge--out' : currentStock <= 5 ? 'stock-badge--low' : ''}`}>
            {currentStock > 0 ? `${currentStock} en stock` : 'Rupture de stock'}
          </div>

          <div className="product-actions-row">
            <button type="button" onClick={handleAddToCart} className="button" disabled={currentStock < 1}>
              {currentStock < 1 ? 'Indisponible' : 'Ajouter au panier'}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
