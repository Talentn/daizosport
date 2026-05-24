import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Cart from './pages/Cart'
import Login from './pages/Login'
import Admin from './pages/Admin'
import { fetchProducts, fetchMe, loginUser, signupUser } from './api'
import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('daizo_cart') || '[]'))
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState('')
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    fetchProducts().then(setProducts).catch(() => {})
    fetchMe()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
  }, [])

  useEffect(() => {
    localStorage.setItem('daizo_cart', JSON.stringify(cart))
  }, [cart])

  const addToCart = (product, size, color, maxStock) => {
    const existingQty = cart.find((item) => item.id === product.id && item.size === size && item.color === color)?.quantity || 0
    const limit = typeof maxStock === 'number' ? maxStock : Infinity

    if (existingQty >= limit) {
      setMessage(`Stock limité : ${limit} disponible(s) pour cette variante.`)
      window.setTimeout(() => setMessage(''), 3000)
      return
    }

    setCart((current) => {
      const existingIndex = current.findIndex((item) => item.id === product.id && item.size === size && item.color === color)
      if (existingIndex >= 0) {
        const next = [...current]
        next[existingIndex].quantity += 1
        return next
      }
      return [...current, { id: product.id, name: product.name, price_cents: product.price_cents, quantity: 1, size, color }]
    })
    setMessage(`Produit ajouté au panier : ${product.name}`)
    setCartOpen(true)
    window.setTimeout(() => setMessage(''), 3000)
  }

  const updateQuantity = (index, quantity) => {
    setCart((current) => {
      const next = [...current]
      if (quantity < 1) {
        next.splice(index, 1)
      } else {
        next[index].quantity = quantity
      }
      return next
    })
  }

  const removeItem = (index) => {
    setCart((current) => current.filter((_, i) => i !== index))
  }

  const handleLogin = async ({ email, password }) => {
    const data = await loginUser(email, password)
    localStorage.setItem('daizo_token', data.token)
    setUser(data.user)
    setMessage('Connecté avec succès.')
    return data
  }

  const handleSignup = async ({ name, email, password, password_confirmation }) => {
    const data = await signupUser(name, email, password, password_confirmation)
    localStorage.setItem('daizo_token', data.token)
    setUser(data.user)
    setMessage('Compte créé et connecté.')
    return data
  }

  const handleLogout = () => {
    localStorage.removeItem('daizo_token')
    setUser(null)
    setMessage('Déconnecté.')
  }

  const clearCart = () => setCart([])

  const reloadProducts = () => fetchProducts().then(setProducts).catch(() => {})

  return (
    <BrowserRouter>
      <Header
        user={user}
        cartCount={cart.reduce((total, item) => total + item.quantity, 0)}
        onLogout={handleLogout}
        onOpenCart={() => setCartOpen(true)}
      />
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
      />
      {message && <div className="flash-message">{message}</div>}
      <Routes>
        <Route path="/" element={<Home products={products} onAddToCart={addToCart} />} />
        <Route path="/boutique" element={<Shop products={products} onAddToCart={addToCart} />} />
        <Route path="/produit/:id" element={<Product onAddToCart={addToCart} />} />
        <Route path="/panier" element={<Cart cart={cart} onUpdateQuantity={updateQuantity} onRemoveItem={removeItem} onOrderComplete={clearCart} />} />
        <Route path="/connexion" element={<Login onLogin={handleLogin} onSignup={handleSignup} message={message} />} />
        <Route path="/admin" element={<Admin user={user} onProductsUpdated={reloadProducts} />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
        <Footer />
    </BrowserRouter>
  )
}

export default App
