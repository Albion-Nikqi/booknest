import { useState, useEffect } from 'react'
import apiClient from '../api/client'
import { useAuth } from '../context/AuthContext'

const translateBorrowError = (msg) => {
  const clean = String(msg).trim()
  const lower = clean.toLowerCase()

  if (lower.includes('3 active loans') || lower.includes('maximum') || lower.includes('at most 3')) {
    return 'Keni arritur limitin maksimal prej 3 huazimesh aktive'
  }
  if (lower.includes('overdue')) {
    return 'Nuk mund te huazoni libra derisa te ktheni huazimin e vonuar'
  }
  if (lower.includes('already borrowed') || lower.includes('same book') || lower.includes('active loan')) {
    return 'E keni tashme kete liber te huazuar aktiv'
  }
  if (lower.includes('no available') || lower.includes('not available') || lower.includes('no copies')) {
    return 'Nuk ka kopje te lira per kete liber'
  }
  if (lower.includes('authentication') || lower.includes('credentials')) {
    return 'Duhet te kyqeni per te huazuar nje liber'
  }

  return clean
}

export function BooksPage() {
  const [books, setBooks] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [borrowingId, setBorrowingId] = useState(null)
  const [pageInfo, setPageInfo] = useState({ count: 0, next: null, previous: null })

  const { isAuthenticated } = useAuth()

  const fetchBooks = async (url = '/books/', searchQuery = search) => {
    try {
      setLoading(true)
      setError('')

      let requestUrl = url
      const trimmed = searchQuery.trim()
      if (url === '/books/' && trimmed) {
        requestUrl = `/books/?search=${encodeURIComponent(trimmed)}`
      }

      const res = await apiClient.get(requestUrl)

      if (Array.isArray(res.data)) {
        setBooks(res.data)
        setPageInfo({ count: res.data.length, next: null, previous: null })
      } else {
        setBooks(Array.isArray(res.data?.results) ? res.data.results : [])
        setPageInfo({
          count: res.data?.count ?? 0,
          next: res.data?.next ?? null,
          previous: res.data?.previous ?? null,
        })
      }
    } catch (err) {
      setError('Nuk u arrit te ngarkohen librat')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBooks('/books/', '')
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks('/books/', search)
    }, 300)

    return () => clearTimeout(timer)
  }, [search])

  const handleBorrow = async (bookId) => {
    setError('')
    setSuccess('')
    setBorrowingId(bookId)

    try {
      await apiClient.post('/loans/', { book: bookId })
      setSuccess('Libri u huazua me sukses. Afati i kthimit eshte 14 dite')
      await fetchBooks('/books/', search)
    } catch (err) {
      const data = err.response?.data
      if (typeof data === 'string') {
        if (data.trim().startsWith('<!DOCTYPE') || data.includes('<html')) {
          setError('Huazimi deshtoi')
        } else {
          setError(translateBorrowError(data))
        }
      } else if (data && typeof data === 'object') {
        const firstMsg =
          data.detail ||
          (Array.isArray(data.non_field_errors) && data.non_field_errors[0]) ||
          Object.values(data).flat()[0]
        setError(firstMsg ? translateBorrowError(firstMsg) : 'Huazimi deshtoi')
      } else {
        setError('Huazimi deshtoi')
      }
    } finally {
      setBorrowingId(null)
    }
  }

  const cardStyle = {
    backgroundColor: '#f4f9ff',
    border: '1px solid #b8d8f8',
    padding: '16px',
    borderRadius: '10px',
    boxShadow: '0 2px 8px rgba(24, 90, 157, 0.06)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '14px',
    flexWrap: 'wrap',
  }

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#0f2942',
    border: '1px solid #8ec0ee',
    borderRadius: '8px',
    padding: '10px 12px',
    marginBottom: '16px',
  }

  const primaryBtnStyle = {
    backgroundColor: '#1976d2',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '9px 16px',
    fontWeight: '600',
    cursor: 'pointer',
  }

  const disabledBtnStyle = {
    backgroundColor: '#c9dff5',
    color: '#4a6b8a',
    border: '1px solid #a6c9ec',
    borderRadius: '8px',
    padding: '9px 16px',
    fontWeight: '600',
    cursor: 'not-allowed',
  }

  const pageBtnStyle = {
    backgroundColor: '#d6ebff',
    color: '#0f2942',
    border: '1px solid #7fb7eb',
    borderRadius: '8px',
    padding: '8px 14px',
    fontWeight: '600',
    cursor: 'pointer',
  }

  if (loading) {
    return (
      <div style={{ backgroundColor: '#e8f3ff', minHeight: '100vh', padding: '24px' }}>
        <p style={{ padding: '20px', color: '#0f2942' }}>Duke u ngarkuar librat...</p>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#e8f3ff', minHeight: '100vh', padding: '24px 0' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 20px', color: '#0f2942' }}>
        <h2 style={{ marginTop: 0, color: '#0b3c6d' }}>Katalogu i Librave</h2>

        <input
          type="text"
          placeholder="Kerko sipas titullit, autorit ose ISBN"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />

        {success && (
          <p
            style={{
              color: '#146c43',
              backgroundColor: '#d1e7dd',
              padding: '10px 14px',
              borderRadius: '8px',
            }}
          >
            {success}
          </p>
        )}
        {error && (
          <p
            style={{
              color: '#842029',
              backgroundColor: '#f8d7da',
              padding: '10px 14px',
              borderRadius: '8px',
            }}
          >
            {error}
          </p>
        )}

        {books.length === 0 ? (
          <div style={cardStyle}>
            <p style={{ margin: 0 }}>Nuk u gjet asnje liber</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {books.map((book) => {
              const isUnavailable = book.available_copies <= 0
              const isBorrowing = borrowingId === book.id

              return (
                <div key={book.id} style={cardStyle}>
                  <div>
                    <h3 style={{ margin: '0 0 6px 0', color: '#0b3c6d' }}>{book.title}</h3>
                    <p style={{ margin: '2px 0' }}>
                      <strong>Autori:</strong> {book.author_name || book.author} |{' '}
                      <strong>ISBN:</strong> {book.isbn}
                    </p>
                    {Array.isArray(book.genre_names) && book.genre_names.length > 0 && (
                      <p style={{ margin: '2px 0' }}>
                        <strong>Zhanret:</strong> {book.genre_names.join(', ')}
                      </p>
                    )}
                    <p style={{ margin: '4px 0 0 0' }}>
                      <strong>Kopje te lira:</strong> {book.available_copies} / {book.total_copies}
                    </p>
                  </div>

                  <div>
                    {isAuthenticated ? (
                      <button
                        type="button"
                        disabled={isUnavailable || isBorrowing}
                        onClick={() => handleBorrow(book.id)}
                        style={isUnavailable || isBorrowing ? disabledBtnStyle : primaryBtnStyle}
                      >
                        {isBorrowing
                          ? 'Duke huazuar...'
                          : isUnavailable
                            ? 'Pa kopje'
                            : 'Huazo'}
                      </button>
                    ) : (
                      <span style={{ color: '#4a6b8a', fontWeight: '500' }}>
                        Kyqu per te huazuar
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {(pageInfo.previous || pageInfo.next) && (
          <div style={{ display: 'flex', gap: '10px', marginTop: '18px', alignItems: 'center' }}>
            <button
              type="button"
              disabled={!pageInfo.previous || loading}
              onClick={() => fetchBooks(pageInfo.previous, search)}
              style={pageBtnStyle}
            >
              Faqja e meparshme
            </button>
            <span>Totali: {pageInfo.count}</span>
            <button
              type="button"
              disabled={!pageInfo.next || loading}
              onClick={() => fetchBooks(pageInfo.next, search)}
              style={pageBtnStyle}
            >
              Faqja tjeter
            </button>
          </div>
        )}
      </div>
    </div>
  )
}