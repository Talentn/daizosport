import { Link } from 'react-router-dom'

export default function Header({ user, cartCount, onLogout, onOpenCart }) {
  return (
    <header className="header">
      <div className="brand">
        <Link to="/">
          Daizo<span className="brand-accent"> Sport</span>
        </Link>
      </div>

      <div className="header-center">
        <nav className="nav-links">
          <Link to="/boutique">Boutique</Link>
          <Link to="/boutique">Nouveautés</Link>
          <Link to="/boutique">Promotions</Link>
        </nav>
        <div className="search">
          <input aria-label="Recherche" placeholder="Rechercher un produit..." />
        </div>
      </div>

      <div className="header-actions">
        <button type="button" className="cart-link" onClick={onOpenCart}>
          Panier
          {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
        </button>
        {user ? (
          <div className="user-menu">
            <span className="user-name">{user.name}</span>
            <button type="button" className="btn-ghost" onClick={onLogout}>Déconnexion</button>
          </div>
        ) : (
          <Link to="/connexion" className="btn-ghost">Connexion</Link>
        )}
      </div>
    </header>
  )
}
