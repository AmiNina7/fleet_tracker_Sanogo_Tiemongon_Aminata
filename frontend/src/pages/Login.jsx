import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [focusUser, setFocusUser] = useState(false)
  const [focusPass, setFocusPass] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await axios.post('http://localhost:3000/api/auth/login', { username, password })
      localStorage.setItem('user', JSON.stringify(response.data.user))
      navigate('/dashboard')
    } catch {
      setError('Identifiants incorrects. Réessayez.')
    }
    setLoading(false)
  }

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#d9dde2',
      fontFamily: "'Segoe UI', sans-serif"
    }}>
      <div style={{
        background: 'white',
        borderRadius: '24px',
        padding: '52px 44px',
        width: '100%',
        maxWidth: '400px',
        boxShadow: '0 8px 40px rgba(0,0,0,0.1)',
        border: '1px solid #e9ecef'
      }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{
            fontSize: '22px', fontWeight: '800',
            color: '#212529', margin: '0 0 8px',
            letterSpacing: '-0.3px'
          }}>Fleet Tracker</h1>
          <p style={{ color: '#adb5bd', fontSize: '14px', margin: 0 }}>
            Connectez-vous à votre espace
          </p>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: '#fff5f5',
            border: '1px solid #ffc9c9',
            color: '#c92a2a',
            padding: '12px 16px',
            borderRadius: '12px',
            fontSize: '14px',
            marginBottom: '20px'
          }}>⚠️ {error}</div>
        )}

        {/* Username */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{
            display: 'block', fontSize: '13px',
            fontWeight: '600', color: '#495057', marginBottom: '8px'
          }}>Nom d'utilisateur</label>
          <input
            type="text"
            placeholder="Votre nom d'utilisateur"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onFocus={() => setFocusUser(true)}
            onBlur={() => setFocusUser(false)}
            style={{
              width: '100%', padding: '13px 16px',
              borderRadius: '12px',
              border: `2px solid ${focusUser ? '#495057' : '#dee2e6'}`,
              fontSize: '15px', color: '#212529',
              background: '#f8f9fa',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'border 0.2s'
            }}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom: '28px' }}>
          <label style={{
            display: 'block', fontSize: '13px',
            fontWeight: '600', color: '#495057', marginBottom: '8px'
          }}>Mot de passe</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onFocus={() => setFocusPass(true)}
            onBlur={() => setFocusPass(false)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            style={{
              width: '100%', padding: '13px 16px',
              borderRadius: '12px',
              border: `2px solid ${focusPass ? '#495057' : '#dee2e6'}`,
              fontSize: '15px', color: '#212529',
              background: '#f8f9fa',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'border 0.2s'
            }}
          />
        </div>

        {/* Button */}
        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: '100%', padding: '14px',
            background: loading ? '#adb5bd' : '#212529',
            color: 'white', border: 'none',
            borderRadius: '12px', fontSize: '15px',
            fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
            letterSpacing: '0.3px',
            boxSizing: 'border-box'
          }}
        >
          {loading ? '⏳ Connexion...' : 'Se connecter →'}
        </button>
      </div>
    </div>
  )
}
