import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const translateRegisterError = (field, msg) => {
  const lower = String(msg).toLowerCase()
  const fieldNames = {
    username: 'Emri i përdoruesit',
    email: 'Email',
    password: 'Fjalëkalimi',
  }
  const label = fieldNames[field] || field

  if (lower.includes('already exists') || lower.includes('a user with that username')) {
    return `${label}: Ky regjistrim ekziston tashmë`
  }
  if (lower.includes('this field may not be blank')) {
    return `${label}: Kjo fushë nuk mund të lihet bosh`
  }
  if (lower.includes('this field is required')) {
    return `${label}: Kjo fushë është e detyrueshme`
  }
  if (lower.includes('enter a valid email')) {
    return `${label}: Shkruaj një email të vlefshëm`
  }
  if (lower.includes('too short') || lower.includes('at least')) {
    return `${label}: Fjalëkalimi është shumë i shkurtër`
  }

  return `${label}: ${msg}`
}

export function RegisterPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await register(username.trim(), email.trim(), password)
      navigate('/login')
    } catch (err) {
      const data = err.response?.data
      if (data && typeof data === 'object') {
        const messages = Object.entries(data)
          .map(([field, msgs]) => {
            const list = Array.isArray(msgs) ? msgs : [msgs]
            return list.map((m) => translateRegisterError(field, m)).join(', ')
          })
          .join(' | ')
        setError(messages || 'Regjistrimi dështoi')
      } else {
        setError('Regjistrimi dështoi')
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
          Regjistrohu si Anëtar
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
              Email
            </label>
            <input
              type="email"
              placeholder="Shkruaj email-in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
            {submitting ? 'Duke u regjistruar...' : 'Regjistrohu'}
          </button>
        </form>

        <p style={{ marginTop: '16px', marginBottom: 0, textAlign: 'center', color: '#0f2942', fontSize: '14px' }}>
          Ke tashmë llogari?{' '}
          <Link to="/login" style={{ color: '#1976d2', fontWeight: '600', textDecoration: 'none' }}>
            Kyçu këtu
          </Link>
        </p>
      </div>
    </div>
  )
}