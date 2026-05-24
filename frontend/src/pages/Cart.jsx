import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { createOrder } from '../api'
import { formatPrice } from '../utils/productVisual'

export default function Cart({ cart, onUpdateQuantity, onRemoveItem, onOrderComplete }) {
  const [details, setDetails] = useState({ guest_email: '', first_name: '', last_name: '', address: '', city: '', zip: '', phone: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const total = useMemo(() => cart.reduce((sum, item) => sum + item.quantity * item.price_cents, 0), [cart])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (!details.first_name || !details.last_name || !details.address || !details.city || !details.zip || !details.phone || !details.guest_email) {
      setError('Veuillez remplir tous les champs du formulaire.')
      return
    }

    try {
      const items = cart.map((item) => ({ product_id: item.id, quantity: item.quantity, size: item.size, color: item.color }))
      const order = await createOrder(items, details)
      setMessage('Commande enregistrée avec succès. Statut : ' + order.status)
      onOrderComplete()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="page">
      <div className="page-header">
        <h2>Panier</h2>
        <p className="muted">{cart.length} article{cart.length !== 1 ? 's' : ''} dans votre panier</p>
      </div>

      {cart.length === 0 ? (
        <div className="empty-state">
          <p>Votre panier est vide. Rendez-vous dans la boutique pour ajouter des produits.</p>
          <Link className="button" to="/boutique">Découvrir la boutique</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item, index) => (
              <div key={`${item.id}-${item.size}-${item.color}-${index}`} className="cart-item">
                <div>
                  <strong>{item.name}</strong>
                  <p>{item.size} · {item.color}</p>
                  <p className="price">{formatPrice(item.price_cents)}</p>
                </div>
                <div className="cart-actions">
                  <button type="button" onClick={() => onUpdateQuantity(index, item.quantity - 1)} aria-label="Diminuer">−</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => onUpdateQuantity(index, item.quantity + 1)} aria-label="Augmenter">+</button>
                  <button type="button" className="btn-remove" onClick={() => onRemoveItem(index)}>Supprimer</button>
                </div>
              </div>
            ))}
          </div>
          <div className="checkout-panel">
            <h3>Total · {formatPrice(total)}</h3>
            <form onSubmit={handleSubmit} className="checkout-form">
              <label>
                Email
                <input type="email" value={details.guest_email} onChange={(e) => setDetails({ ...details, guest_email: e.target.value })} required />
              </label>
              <label>
                Prénom
                <input type="text" value={details.first_name} onChange={(e) => setDetails({ ...details, first_name: e.target.value })} required />
              </label>
              <label>
                Nom
                <input type="text" value={details.last_name} onChange={(e) => setDetails({ ...details, last_name: e.target.value })} required />
              </label>
              <label>
                Adresse
                <input type="text" value={details.address} onChange={(e) => setDetails({ ...details, address: e.target.value })} required />
              </label>
              <label>
                Ville
                <input type="text" value={details.city} onChange={(e) => setDetails({ ...details, city: e.target.value })} required />
              </label>
              <label>
                Code postal
                <input type="text" value={details.zip} onChange={(e) => setDetails({ ...details, zip: e.target.value })} required />
              </label>
              <label>
                Téléphone
                <input type="tel" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} required />
              </label>
              <button type="submit" className="button">Valider la commande</button>
            </form>
            {message && <p className="message success">{message}</p>}
            {error && <p className="message error">{error}</p>}
          </div>
        </div>
      )}
    </main>
  )
}
