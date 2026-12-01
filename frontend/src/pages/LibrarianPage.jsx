import { useState, useEffect } from 'react'
import apiClient from '../api/client'

const extractList = (data) => {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.results)) return data.results
  return []
}

const getAuthorLabel = (author) => {
  if (!author) return ''
  if (author.name) return author.name
  const fullName = `${author.first_name || ''} ${author.last_name || ''}`.trim()
  return fullName || `Autori #${author.id}`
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
    return 'Kjo fushe nuk mund te lihet bosh'
  }
  if (lower.includes('this field is required')) {
    return 'Kjo fushe eshte e detyrueshme'
  }
  if (lower.includes('invalid pk') || lower.includes('does not exist')) {
    return 'Vlera e zgjedhur nuk u gjet'
  }
  if (lower.includes('active loans') || lower.includes('on loan')) {
    return 'Veprimi u refuzua sepse libri ka huazime aktive'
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
  const [books, setBooks] = useState([])
  const [authors, setAuthors] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Shtim i ri
  const [authorFirstName, setAuthorFirstName] = useState('')
  const [authorLastName, setAuthorLastName] = useState('')
  const [authorBio, setAuthorBio] = useState('')
  const [genreName, setGenreName] = useState('')

  const [title, setTitle] = useState('')
  const [isbn, setIsbn] = useState('')
  const [authorId, setAuthorId] = useState('')
  const [selectedGenres, setSelectedGenres] = useState([])
  const [totalCopies, setTotalCopies] = useState(1)

  // Editim
  const [editingBookId, setEditingBookId] = useState(null)
  const [editBookForm, setEditBookForm] = useState({
    title: '',
    isbn: '',
    author: '',
    genres: [],
    total_copies: 1,
  })

  const [editingAuthorId, setEditingAuthorId] = useState(null)
  const [editAuthorForm, setEditAuthorForm] = useState({
    first_name: '',
    last_name: '',
    bio: '',
  })

  const [editingGenreId, setEditingGenreId] = useState(null)
  const [editGenreName, setEditGenreName] = useState('')

  const loadLibrarianData = async (preferredAuthorId = '') => {
    try {
      setError('')
      const [statsRes, booksRes, authorsRes, genresRes] = await Promise.all([
        apiClient.get('/stats/'),
        apiClient.get('/books/'),
        apiClient.get('/authors/'),
        apiClient.get('/genres/'),
      ])

      const booksList = extractList(booksRes.data)
      const authorsList = extractList(authorsRes.data)
      const genresList = extractList(genresRes.data)

      setStats(statsRes.data || null)
      setBooks(booksList)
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

  const toggleEditBookGenre = (genreId) => {
    setEditBookForm((prev) => ({
      ...prev,
      genres: prev.genres.includes(genreId)
        ? prev.genres.filter((id) => id !== genreId)
        : [...prev.genres, genreId],
    }))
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

  const startEditAuthor = (author) => {
    setEditingAuthorId(author.id)
    setEditAuthorForm({
      first_name: author.first_name || '',
      last_name: author.last_name || '',
      bio: author.bio || '',
    })
  }

  const handleUpdateAuthor = async (e, authorIdToEdit) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      await apiClient.patch(`/authors/${authorIdToEdit}/`, {
        first_name: editAuthorForm.first_name.trim(),
        last_name: editAuthorForm.last_name.trim(),
        bio: editAuthorForm.bio.trim(),
      })
      setEditingAuthorId(null)
      setSuccess('Autori u perditesua me sukses')
      await loadLibrarianData()
    } catch (err) {
      setError(getApiError(err, 'Perditesimi i autorit deshtoi'))
    }
  }

  const handleDeleteAuthor = async (authorIdToDelete) => {
    setError('')
    setSuccess('')

    try {
      await apiClient.delete(`/authors/${authorIdToDelete}/`)
      if (String(authorId) === String(authorIdToDelete)) {
        setAuthorId('')
      }
      setSuccess('Autori u fshi me sukses')
      await loadLibrarianData()
    } catch (err) {
      setError(getApiError(err, 'Fshirja e autorit deshtoi'))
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

  const startEditGenre = (genre) => {
    setEditingGenreId(genre.id)
    setEditGenreName(genre.name || '')
  }

  const handleUpdateGenre = async (e, genreIdToEdit) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      await apiClient.patch(`/genres/${genreIdToEdit}/`, {
        name: editGenreName.trim(),
      })
      setEditingGenreId(null)
      setEditGenreName('')
      setSuccess('Zhanri u perditesua me sukses')
      await loadLibrarianData()
    } catch (err) {
      setError(getApiError(err, 'Perditesimi i zhanrit deshtoi'))
    }
  }

  const handleDeleteGenre = async (genreIdToDelete) => {
    setError('')
    setSuccess('')

    try {
      await apiClient.delete(`/genres/${genreIdToDelete}/`)
      setSelectedGenres((prev) => prev.filter((id) => id !== genreIdToDelete))
      setSuccess('Zhanri u fshi me sukses')
      await loadLibrarianData()
    } catch (err) {
      setError(getApiError(err, 'Fshirja e zhanrit deshtoi'))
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

  const startEditBook = (book) => {
    const currentGenreIds = Array.isArray(book.genres)
      ? book.genres.map((g) => (typeof g === 'object' ? g.id : g))
      : []
    const currentAuthorId =
      typeof book.author === 'object' ? book.author?.id : book.author

    setEditingBookId(book.id)
    setEditBookForm({
      title: book.title || '',
      isbn: book.isbn || '',
      author: currentAuthorId ? String(currentAuthorId) : '',
      genres: currentGenreIds,
      total_copies: book.total_copies ?? 1,
    })
  }

  const handleUpdateBook = async (e, bookIdToEdit) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      await apiClient.patch(`/books/${bookIdToEdit}/`, {
        title: editBookForm.title.trim(),
        isbn: editBookForm.isbn.trim(),
        author: Number(editBookForm.author),
        genres: editBookForm.genres,
        total_copies: Number(editBookForm.total_copies),
      })
      setEditingBookId(null)
      setSuccess('Libri u perditesua me sukses')
      await loadLibrarianData()
    } catch (err) {
      setError(getApiError(err, 'Perditesimi i librit deshtoi'))
    }
  }

  const handleDeleteBook = async (bookIdToDelete) => {
    setError('')
    setSuccess('')

    try {
      await apiClient.delete(`/books/${bookIdToDelete}/`)
      setSuccess('Libri u fshi me sukses')
      await loadLibrarianData()
    } catch (err) {
      setError(getApiError(err, 'Fshirja e librit deshtoi'))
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
    padding: '8px 14px',
    fontWeight: '600',
    cursor: 'pointer',
  }

  const dangerBtnStyle = {
    backgroundColor: '#fdecec',
    color: '#842029',
    border: '1px solid #e6a2a8',
    borderRadius: '8px',
    padding: '8px 14px',
    fontWeight: '600',
    cursor: 'pointer',
  }

  const topBorrowed = Array.isArray(stats?.top_borrowed_books)
    ? stats.top_borrowed_books.slice(0, 5)
    : []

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
            {topBorrowed.length > 0 && (
              <div style={{ marginTop: '10px' }}>
                <strong>5 librat me te huazuar:</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: '20px' }}>
                  {topBorrowed.map((item, idx) => (
                    <li key={item.id ?? item.book_id ?? idx}>
                      {item.title || item.book_title || `Liber #${idx + 1}`}{' '}
                      {typeof item.loan_count !== 'undefined' || typeof item.borrow_count !== 'undefined'
                        ? `(${item.loan_count ?? item.borrow_count} huazime)`
                        : ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}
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
                    {getAuthorLabel(a)}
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

          <div style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0b3c6d' }}>Menaxho Librat</h3>
            {books.length === 0 ? (
              <p style={{ margin: 0 }}>Nuk ka libra te regjistruar</p>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {books.map((book) => (
                  <div
                    key={book.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #c8e1fa',
                      borderRadius: '8px',
                      padding: '12px',
                    }}
                  >
                    {editingBookId === book.id ? (
                      <form
                        onSubmit={(e) => handleUpdateBook(e, book.id)}
                        style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                      >
                        <input
                          type="text"
                          value={editBookForm.title}
                          onChange={(e) =>
                            setEditBookForm((prev) => ({ ...prev, title: e.target.value }))
                          }
                          required
                          style={inputStyle}
                        />
                        <input
                          type="text"
                          value={editBookForm.isbn}
                          onChange={(e) =>
                            setEditBookForm((prev) => ({ ...prev, isbn: e.target.value }))
                          }
                          required
                          style={inputStyle}
                        />
                        <select
                          value={editBookForm.author}
                          onChange={(e) =>
                            setEditBookForm((prev) => ({ ...prev, author: e.target.value }))
                          }
                          required
                          style={inputStyle}
                        >
                          <option value="">Zgjedh autorin</option>
                          {authors.map((a) => (
                            <option key={a.id} value={a.id}>
                              {getAuthorLabel(a)}
                            </option>
                          ))}
                        </select>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                          {genres.map((g) => (
                            <label key={g.id} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <input
                                type="checkbox"
                                checked={editBookForm.genres.includes(g.id)}
                                onChange={() => toggleEditBookGenre(g.id)}
                              />
                              {g.name}
                            </label>
                          ))}
                        </div>
                        <input
                          type="number"
                          min="1"
                          value={editBookForm.total_copies}
                          onChange={(e) =>
                            setEditBookForm((prev) => ({ ...prev, total_copies: e.target.value }))
                          }
                          required
                          style={inputStyle}
                        />
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <button type="submit" style={primaryBtnStyle}>
                            Ruaj Ndryshimet
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingBookId(null)}
                            style={secondaryBtnStyle}
                          >
                            Anulo
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '12px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <strong>{book.title}</strong> | ISBN: {book.isbn}
                          <div style={{ fontSize: '14px', marginTop: '2px' }}>
                            Kopje: {book.available_copies ?? book.total_copies} / {book.total_copies}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => startEditBook(book)}
                            style={secondaryBtnStyle}
                          >
                            Edito
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBook(book.id)}
                            style={dangerBtnStyle}
                          >
                            Fshi
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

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

          <div style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0b3c6d' }}>Menaxho Autoret</h3>
            {authors.length === 0 ? (
              <p style={{ margin: 0 }}>Nuk ka autore te regjistruar</p>
            ) : (
              <div style={{ display: 'grid', gap: '8px' }}>
                {authors.map((author) => (
                  <div
                    key={author.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #c8e1fa',
                      borderRadius: '8px',
                      padding: '10px 12px',
                    }}
                  >
                    {editingAuthorId === author.id ? (
                      <form
                        onSubmit={(e) => handleUpdateAuthor(e, author.id)}
                        style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                      >
                        <input
                          type="text"
                          value={editAuthorForm.first_name}
                          onChange={(e) =>
                            setEditAuthorForm((prev) => ({ ...prev, first_name: e.target.value }))
                          }
                          required
                          style={inputStyle}
                        />
                        <input
                          type="text"
                          value={editAuthorForm.last_name}
                          onChange={(e) =>
                            setEditAuthorForm((prev) => ({ ...prev, last_name: e.target.value }))
                          }
                          required
                          style={inputStyle}
                        />
                        <input
                          type="text"
                          value={editAuthorForm.bio}
                          onChange={(e) =>
                            setEditAuthorForm((prev) => ({ ...prev, bio: e.target.value }))
                          }
                          style={inputStyle}
                        />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="submit" style={primaryBtnStyle}>
                            Ruaj
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingAuthorId(null)}
                            style={secondaryBtnStyle}
                          >
                            Anulo
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span>{getAuthorLabel(author)}</span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => startEditAuthor(author)}
                            style={secondaryBtnStyle}
                          >
                            Edito
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAuthor(author.id)}
                            style={dangerBtnStyle}
                          >
                            Fshi
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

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

          <div style={cardStyle}>
            <h3 style={{ marginTop: 0, color: '#0b3c6d' }}>Menaxho Zhanret</h3>
            {genres.length === 0 ? (
              <p style={{ margin: 0 }}>Nuk ka zhanre te regjistruar</p>
            ) : (
              <div style={{ display: 'grid', gap: '8px' }}>
                {genres.map((genre) => (
                  <div
                    key={genre.id}
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #c8e1fa',
                      borderRadius: '8px',
                      padding: '10px 12px',
                    }}
                  >
                    {editingGenreId === genre.id ? (
                      <form
                        onSubmit={(e) => handleUpdateGenre(e, genre.id)}
                        style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
                      >
                        <input
                          type="text"
                          value={editGenreName}
                          onChange={(e) => setEditGenreName(e.target.value)}
                          required
                          style={{ ...inputStyle, flex: 1, minWidth: '180px' }}
                        />
                        <button type="submit" style={primaryBtnStyle}>
                          Ruaj
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingGenreId(null)}
                          style={secondaryBtnStyle}
                        >
                          Anulo
                        </button>
                      </form>
                    ) : (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span>{genre.name}</span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => startEditGenre(genre)}
                            style={secondaryBtnStyle}
                          >
                            Edito
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteGenre(genre.id)}
                            style={dangerBtnStyle}
                          >
                            Fshi
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}