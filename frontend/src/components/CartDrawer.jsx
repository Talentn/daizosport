import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { formatPrice } from '../utils/productVisual'

export default function CartDrawer({ open, onClose, cart, onUpdateQuantity, onRemoveItem }) {
  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity * item.price_cents, 0),
    [cart]
  )

  useEffect(() => {
    if (!open) return undefined

    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  return (
    <>
      <div
        className={`cart-drawer-overlay ${open ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        className={`cart-drawer ${open ? 'is-open' : ''}`}
        aria-hidden={!open}
        aria-label="Panier"
        role="dialog"
      >
        <div className="cart-drawer__header">
          <h3>Panier {cart.length > 0 && `(${cart.reduce((n, i) => n + i.quantity, 0)})`}</h3>
          <button type="button" className="cart-drawer__close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </div>

        <div className="cart-drawer__body">
          {cart.length === 0 ? (
            <div className="cart-drawer__empty">
              <p>Votre panier est vide</p>
              <button type="button" className="button-outline button-sm" onClick={onClose}>
                Continuer mes achats
              </button>
            </div>
          ) : (
            <ul className="cart-drawer__items">
              {cart.map((item, index) => (
                <li key={`${item.id}-${item.size}-${item.color}-${index}`} className="cart-drawer__item">
                  <div className="cart-drawer__item-info">
                    <strong>{item.name}</strong>
                    <span>{item.size} · {item.color}</span>
                    <span className="price">{formatPrice(item.price_cents * item.quantity)}</span>
                  </div>
                  <div className="cart-actions">
                    <button type="button" onClick={() => onUpdateQuantity(index, item.quantity - 1)} aria-label="Diminuer">−</button>
                    <span>{item.quantity}</span>
                    <button type="button" onClick={() => onUpdateQuantity(index, item.quantity + 1)} aria-label="Augmenter">+</button>
                    <button type="button" className="btn-remove" onClick={() => onRemoveItem(index)} aria-label="Supprimer">×</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-drawer__footer">
            <div className="cart-drawer__total">
              <span>Total</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            <Link to="/panier" className="button" onClick={onClose}>
              Voir le panier complet
            </Link>
            <button type="button" className="button-outline cart-drawer__continue" onClick={onClose}>
              Continuer mes achats
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
