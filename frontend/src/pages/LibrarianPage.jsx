import { useState, useEffect } from 'react'
import apiClient from '../api/client'

const extractList = (data) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

const translateApiMessage = (msg) => {
  const clean = String(msg).trim()
  const lower = clean.toLowerCase()

  if (lower.includes('genre with this name already exists')) {
    return 'Ky zhaner ekziston tashme'
  }
  if (lower.includes('book with this isbn already exists')) {
    return 'Nje liber me kete ISBN ekziston tashme'
  }
  if (lower.includes('already exists')) {
    return 'Ky regjistrim ekziston tashme'
  }
  if (lower.includes('this field may not be blank')) {
    return 'Kjo fushe nuk mund të lihet bosh'
  }
  if (lower.includes('this field is required')) {
    return 'Kjo fushe eshte e detyrueshme'
  }
  if (lower.includes('invalid pk') || lower.includes('does not exist')) {
    return 'Vlera e zgjedhur nuk u gjet'
  }

  return clean
}

const getApiError = (err, fallback) => {
  const data = err.response?.data
  if (typeof data === 'string') {
    if (data.trim().startsWith('<!DOCTYPE') || data.includes('<html')) {
      return fallback
    }
    return translateApiMessage(data)
  }
  if (data && typeof data === 'object') {
    const firstMsg =
      data.detail ||
      (Array.isArray(data.non_field_errors) && data.non_field_errors[0]) ||
      Object.values(data).flat()[0]
    if (firstMsg) return translateApiMessage(firstMsg)
  }
  return fallback
}

export function LibrarianPage() {
  const [stats, setStats] = useState(null)
  const [authors, setAuthors] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [authorFirstName, setAuthorFirstName] = useState('')
  const [authorLastName, setAuthorLastName] = useState('')
  const [authorBio, setAuthorBio] = useState('')
  const [genreName, setGenreName] = useState('')

  const [title, setTitle] = useState('')
  const [isbn, setIsbn] = useState('')
  const [authorId, setAuthorId] = useState('')
  const [selectedGenres, setSelectedGenres] = useState([])
  const [totalCopies, setTotalCopies] = useState(1)

  const loadLibrarianData = async (preferredAuthorId = '') => {
    try {
      setError('')
      const [statsRes, authorsRes, genresRes] = await Promise.all([
        apiClient.get('/stats/'),
        apiClient.get('/authors/'),
        apiClient.get('/genres/'),
      ])

      const authorsList = extractList(authorsRes.data)
      const genresList = extractList(genresRes.data)

      setStats(statsRes.data || null)
      setAuthors(authorsList)
      setGenres(genresList)

      if (preferredAuthorId) {
        setAuthorId(String(preferredAuthorId))
      } else if (authorsList.length > 0) {
        setAuthorId((prev) => prev || String(authorsList[0].id))
      }
    } catch (err) {
      setError(getApiError(err, 'Nuk u arrit te ngarkohen te dhenat e bibliotekarit'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadLibrarianData()
  }, [])

  const toggleGenre = (genreId) => {
    setSelectedGenres((prev) =>
      prev.includes(genreId) ? prev.filter((id) => id !== genreId) : [...prev, genreId]
    )
  }

  const handleAddAuthor = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      const res = await apiClient.post('/authors/', {
        first_name: authorFirstName.trim(),
        last_name: authorLastName.trim(),
        bio: authorBio.trim(),
      })
      const createdId = res.data?.id ? String(res.data.id) : ''
      setAuthorFirstName('')
      setAuthorLastName('')
      setAuthorBio('')
      setSuccess('Autori u shtua me sukses')
      await loadLibrarianData(createdId)
    } catch (err) {
      setError(getApiError(err, 'Shtimi i autorit deshtoi'))
    }
  }

  const handleAddGenre = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      await apiClient.post('/genres/', { name: genreName.trim() })
      setGenreName('')
      setSuccess('Zhanri u shtua me sukses')
      await loadLibrarianData()
    } catch (err) {
      setError(getApiError(err, 'Shtimi i zhanrit deshtoi'))
    }
  }

  const handleAddBook = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      await apiClient.post('/books/', {
        title: title.trim(),
        isbn: isbn.trim(),
        author: Number(authorId),
        genres: selectedGenres,
        total_copies: Number(totalCopies),
      })
      setTitle('')
      setIsbn('')
      setSelectedGenres([])
      setTotalCopies(1)
      setSuccess('Libri u shtua me sukses ne katalog')
      await loadLibrarianData()
    } catch (err) {
      setError(getApiError(err, 'Shtimi i librit deshtoi'))
    }
  }

  const cardStyle = {
    backgroundColor: '#f4f9ff',
    border: '1px solid #b8d8f8',
    padding: '16px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(24, 90, 157, 0.06)',
  }

  const inputStyle = {
    backgroundColor: '#ffffff',
    color: '#0f2942',
    border: '1px solid #8ec0ee',
    borderRadius: '8px',
    padding: '9px 12px',
  }

  const primaryBtnStyle = {
    backgroundColor: '#1976d2',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 16px',
    fontWeight: '600',
    cursor: 'pointer',
  }

  const secondaryBtnStyle = {
    backgroundColor: '#d6ebff',
    color: '#0f2942',
    border: '1px solid #7fb7eb',
    borderRadius: '8px',
    padding: '10px 16px',
    fontWeight: '600',
    cursor: 'pointer',
  }

  if (loading) {
    return (
      <div style={{ backgroundColor: '#e8f3ff', minHeight: '100vh', padding: '24px' }}>
        <p style={{ padding: '20px', color: '#0f2942' }}>Duke u ngarkuar paneli i bibliotekarit</p>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#e8f3ff', minHeight: '100vh', padding: '24px 0' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 20px', color: '#0f2942' }}>
        <h2 style={{ marginTop: 0, color: '#0b3c6d' }}>Paneli i Bibliotekarit</h2>

        {success && (
          <p style={{ color: '#146c43', backgroundColor: '#d1e7dd', padding: '10px 14px', borderRadius: '8px' }}>
            {success}
          </p>
        )}
        {error && (
          <p style={{ color: '#842029', backgroundColor: '#f8d7da', padding: '10px 14px', borderRadius: '8px' }}>
            {error}
          </p>
        )}

        {stats && (
          <div style={{ ...cardStyle, marginBottom: '20px' }}>
            <h3 style={{ marginTop: 0, color: '#0b3c6d' }}>Statistikat</h3>
            <p style={{ margin: '4px 0' }}>
              <strong>Totali i librave</strong> {stats.total_books ?? '-'} |{' '}
              <strong>Anetare</strong> {stats.total_members ?? stats.available_copies ?? '-'}
            </p>
            <p style={{ margin: '4px 0' }}>
              <strong>Huazime aktive</strong> {stats.active_loans ?? '-'} |{' '}
              <strong>Huazime te vonuara</strong> {stats.overdue_loans ?? '-'}
            </p>
          </div>
        )}

        <div style={{ display: 'grid', gap: '20px' }}>
          <form onSubmit={handleAddBook} style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0b3c6d' }}>Shto Liber te Ri</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder="Titulli i librit"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="ISBN"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                required
                style={inputStyle}
              />
              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                required
                style={inputStyle}
              >
                <option value="">Zgjedh autorin</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name || `${a.first_name || ''} ${a.last_name || ''}`.trim() || `Autori #${a.id}`}
                  </option>
                ))}
              </select>

              <div>
                <strong>Zhanret</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '6px' }}>
                  {genres.map((g) => (
                    <label key={g.id} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <input
                        type="checkbox"
                        checked={selectedGenres.includes(g.id)}
                        onChange={() => toggleGenre(g.id)}
                      />
                      {g.name}
                    </label>
                  ))}
                </div>
              </div>

              <input
                type="number"
                min="1"
                placeholder="Numri i kopjeve"
                value={totalCopies}
                onChange={(e) => setTotalCopies(e.target.value)}
                required
                style={inputStyle}
              />
              <button type="submit" style={primaryBtnStyle}>
                Ruaj Librin
              </button>
            </div>
          </form>

          <form onSubmit={handleAddAuthor} style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0b3c6d' }}>Shto Autor</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder="Emri i autorit"
                value={authorFirstName}
                onChange={(e) => setAuthorFirstName(e.target.value)}
                required
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Mbiemri i autorit"
                value={authorLastName}
                onChange={(e) => setAuthorLastName(e.target.value)}
                required
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Biografi e shkurter opsionale"
                value={authorBio}
                onChange={(e) => setAuthorBio(e.target.value)}
                style={inputStyle}
              />
              <button type="submit" style={primaryBtnStyle}>
                Shto Autorin
              </button>
            </div>
          </form>

          <form onSubmit={handleAddGenre} style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0b3c6d' }}>Shto Zhaner</h3>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Emri i zhanrit"
                value={genreName}
                onChange={(e) => setGenreName(e.target.value)}
                required
                style={{ ...inputStyle, flex: 1, minWidth: '200px' }}
              />
              <button type="submit" style={secondaryBtnStyle}>
                Shto Zhanrin
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}