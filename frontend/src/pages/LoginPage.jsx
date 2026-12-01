import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login(username.trim(), password)
      navigate('/')
    } catch (err) {
      const detail = err.response?.data?.detail
      if (detail && String(detail).toLowerCase().includes('no active account')) {
        setError('Emri i përdoruesit ose fjalëkalimi është gabim')
      } else {
        setError(detail || 'Emri i përdoruesit ose fjalëkalimi është gabim')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const cardStyle = {
    backgroundColor: '#f4f9ff',
    border: '1px solid #b8d8f8',
    padding: '24px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(24, 90, 157, 0.06)',
    maxWidth: '420px',
    margin: '0 auto',
  }

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#0f2942',
    border: '1px solid #8ec0ee',
    borderRadius: '8px',
    padding: '10px 12px',
    marginTop: '4px',
  }

  const primaryBtnStyle = {
    backgroundColor: '#1976d2',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '11px 16px',
    fontWeight: '600',
    cursor: submitting ? 'not-allowed' : 'pointer',
    opacity: submitting ? 0.75 : 1,
  }

  return (
    <div style={{ backgroundColor: '#e8f3ff', minHeight: '100vh', padding: '40px 20px' }}>
      <div style={cardStyle}>
        <h2 style={{ marginTop: 0, color: '#0b3c6d', textAlign: 'center' }}>
          Kyçu në BookNest
        </h2>

        {error && (
          <p
            style={{
              color: '#842029',
              backgroundColor: '#f8d7da',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '14px',
            }}
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ color: '#0f2942', fontWeight: '500', fontSize: '14px' }}>
              Emri i përdoruesit
            </label>
            <input
              type="text"
              placeholder="Shkruaj emrin e përdoruesit"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label style={{ color: '#0f2942', fontWeight: '500', fontSize: '14px' }}>
              Fjalëkalimi
            </label>
            <input
              type="password"
              placeholder="Shkruaj fjalëkalimin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={inputStyle}
            />
          </div>

          <button type="submit" disabled={submitting} style={primaryBtnStyle}>
            {submitting ? 'Duke u kyçur...' : 'Kyçu'}
          </button>
        </form>

        <p style={{ marginTop: '16px', marginBottom: 0, textAlign: 'center', color: '#0f2942', fontSize: '14px' }}>
          Nuk ke llogari?{' '}
          <Link to="/register" style={{ color: '#1976d2', fontWeight: '600', textDecoration: 'none' }}>
            Regjistrohu këtu
          </Link>
        </p>
      </div>
    </div>
  )
}