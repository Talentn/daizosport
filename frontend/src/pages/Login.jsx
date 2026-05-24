import { useState } from 'react'

export default function Login({ onLogin, onSignup, message }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (mode === 'login') {
      onLogin({ email, password }).catch((err) => setError(err.message))
    } else {
      if (!name) {
        setError('Veuillez entrer votre nom.')
        return
      }
      onSignup({ name, email, password, password_confirmation: password }).catch((err) => setError(err.message))
    }
  }

  return (
    <main className="page auth-page">
      <div className="auth-card">
        <div className="page-header" style={{ textAlign: 'center', marginBottom: 24 }}>
          <h2>{mode === 'login' ? 'Connexion' : 'Créer un compte'}</h2>
          <p className="muted" style={{ margin: '0 auto' }}>
            {mode === 'login' ? 'Accédez à votre espace Daizo Sport' : 'Rejoignez la communauté Daizo Sport'}
          </p>
        </div>
        <div className="auth-switch">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Connexion</button>
          <button type="button" className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>Inscription</button>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <label>
              Nom
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Mot de passe
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button type="submit" className="button">{mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
        </form>
        {message && <p className="message success">{message}</p>}
        {error && <p className="message error">{error}</p>}
      </div>
    </main>
  )
}
