import { useEffect, useState } from 'react'
import { fetchAdminOrders, fetchAdminProducts, updateOrderStatus, deleteAdminProduct } from '../api'
import AdminProductForm from '../components/AdminProductForm'
import { formatPrice, getTotalStock } from '../utils/productVisual'

const statusLabels = {
  en_attente: 'En attente',
  confirme: 'Confirmée',
  livre: 'Livrée',
}

export default function Admin({ user, onProductsUpdated }) {
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [showProductForm, setShowProductForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  const loadOrders = () => {
    fetchAdminOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
  }

  const loadProducts = () => {
    fetchAdminProducts()
      .then(setProducts)
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    if (!user?.admin) return
    loadOrders()
    loadProducts()
  }, [user])

  const handleStatus = async (orderId, status) => {
    setError('')
    setMessage('')
    try {
      await updateOrderStatus(orderId, status)
      setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status } : order)))
      setMessage('État de la commande mis à jour.')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleProductSaved = () => {
    setShowProductForm(false)
    setEditingProduct(null)
    setMessage('Produit enregistré avec succès.')
    loadProducts()
    onProductsUpdated?.()
  }

  const handleEditProduct = (product) => {
    setEditingProduct(product)
    setShowProductForm(true)
    setTab('products')
  }

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Supprimer ce produit ?')) return
    setError('')
    try {
      await deleteAdminProduct(productId)
      setMessage('Produit supprimé.')
      loadProducts()
      onProductsUpdated?.()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!user?.admin) {
    return (
      <main className="page">
        <div className="page-header">
          <h2>Administration</h2>
          <p className="muted">Vous devez être connecté en tant qu'administrateur pour voir ce tableau.</p>
        </div>
      </main>
    )
  }

  return (
    <main className="page">
      <div className="page-header">
        <h2>Tableau de bord admin</h2>
        <p className="muted">Gérez les commandes et les produits de la boutique.</p>
      </div>

      <div className="admin-tabs">
        <button type="button" className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
          Commandes
        </button>
        <button type="button" className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}>
          Produits
        </button>
      </div>

      {message && <p className="message success">{message}</p>}
      {error && <p className="message error">{error}</p>}

      {tab === 'orders' && (
        orders.length === 0 ? (
          <p className="muted">Aucune commande pour le moment.</p>
        ) : (
          <div className="admin-table">
            {orders.map((order) => (
              <div key={order.id} className="admin-order-card">
                <div>
                  <strong>Commande #{order.id}</strong>
                  <p>{order.first_name} {order.last_name} · {order.guest_email || 'client connecté'}</p>
                  <p>{order.address}, {order.city} - {order.zip}</p>
                  <p>Téléphone : {order.phone}</p>
                </div>
                <div>
                  <p>Statut actuel : <strong>{statusLabels[order.status] || order.status}</strong></p>
                  <div className="admin-buttons">
                    {['en_attente', 'confirme', 'livre'].map((status) => (
                      <button key={status} type="button" onClick={() => handleStatus(order.id, status)}>
                        {statusLabels[status]}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h4>Articles</h4>
                  <ul>
                    {order.order_items.map((item) => (
                      <li key={item.id}>{item.product_name} ({item.size}, {item.color}) x{item.quantity}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'products' && (
        <>
          {!showProductForm && (
            <div className="admin-products-toolbar">
              <button
                type="button"
                className="button"
                onClick={() => {
                  setEditingProduct(null)
                  setShowProductForm(true)
                }}
              >
                + Ajouter un produit
              </button>
            </div>
          )}

          {showProductForm && (
            <AdminProductForm
              product={editingProduct}
              onSave={handleProductSaved}
              onCancel={() => {
                setShowProductForm(false)
                setEditingProduct(null)
              }}
            />
          )}

          {!showProductForm && (
            products.length === 0 ? (
              <p className="muted">Aucun produit. Cliquez sur « Ajouter un produit » pour commencer.</p>
            ) : (
              <div className="admin-products-list">
                {products.map((product) => (
                  <article key={product.id} className="admin-product-card">
                    <div className="admin-product-card__media">
                      {product.photos?.[0]?.url ? (
                        <img src={product.photos[0].url} alt={product.name} />
                      ) : (
                        <div className="admin-product-card__placeholder">Sans photo</div>
                      )}
                    </div>
                    <div className="admin-product-card__body">
                      <strong>{product.name}</strong>
                      <p className="muted">{product.description}</p>
                      <p className="price">{formatPrice(product.price_cents)}</p>
                      <p className="admin-product-meta">
                        Tailles : {(product.sizes || []).join(', ')} · Couleurs : {(product.colors || []).join(', ')}
                      </p>
                      <p className="admin-product-meta">
                        Stock total : {getTotalStock(product)} · {product.photos?.length || 0} photo(s) · {product.active ? 'Actif' : 'Inactif'}
                      </p>
                      <div className="admin-buttons">
                        <button type="button" onClick={() => handleEditProduct(product)}>Modifier</button>
                        <button type="button" className="btn-danger" onClick={() => handleDeleteProduct(product.id)}>Supprimer</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )
          )}
        </>
      )}
    </main>
  )
}
