import { useState, useEffect } from 'react'
import apiClient from '../api/client'

const translateReturnError = (msg) => {
  const clean = String(msg).trim()
  const lower = clean.toLowerCase()

  if (lower.includes('already returned') || lower.includes('returned')) {
    return 'Ky liber eshte kthyer tashme'
  }
  if (lower.includes('permission') || lower.includes('not allowed') || lower.includes('own loan')) {
    return 'Nuk keni te drejte te ktheni kete huazim'
  }
  if (lower.includes('not found') || lower.includes('does not exist')) {
    return 'Huazimi nuk u gjet'
  }

  return clean
}

export function LoansPage() {
  const [loans, setLoans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [returningId, setReturningId] = useState(null)
  const [pageInfo, setPageInfo] = useState({ count: 0, next: null, previous: null })

  const fetchLoans = async (url = '/loans/') => {
    try {
      setLoading(true)
      setError('')
      const res = await apiClient.get(url)

      if (Array.isArray(res.data)) {
        setLoans(res.data)
        setPageInfo({ count: res.data.length, next: null, previous: null })
      } else {
        setLoans(Array.isArray(res.data?.results) ? res.data.results : [])
        setPageInfo({
          count: res.data?.count ?? 0,
          next: res.data?.next ?? null,
          previous: res.data?.previous ?? null,
        })
      }
    } catch (err) {
      setError('Nuk u arrit te ngarkohen huazimet')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLoans()
  }, [])

  const handleReturn = async (loanId) => {
    setError('')
    setSuccess('')
    setReturningId(loanId)

    try {
      await apiClient.post(`/loans/${loanId}/return/`)
      setSuccess('Libri u kthye me sukses')
      await fetchLoans()
    } catch (err) {
      const data = err.response?.data
      if (typeof data === 'string') {
        if (data.trim().startsWith('<!DOCTYPE') || data.includes('<html')) {
          setError('Kthimi i librit deshtoi')
        } else {
          setError(translateReturnError(data))
        }
      } else if (data && typeof data === 'object') {
        const firstMsg =
          data.error ||
          data.detail ||
          (Array.isArray(data.non_field_errors) && data.non_field_errors[0]) ||
          Object.values(data).flat()[0]
        setError(firstMsg ? translateReturnError(firstMsg) : 'Kthimi i librit deshtoi')
      } else {
        setError('Kthimi i librit deshtoi')
      }
    } finally {
      setReturningId(null)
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
        <p style={{ padding: '20px', color: '#0f2942' }}>Duke u ngarkuar huazimet...</p>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#e8f3ff', minHeight: '100vh', padding: '24px 0' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 20px', color: '#0f2942' }}>
        <h2 style={{ marginTop: 0, color: '#0b3c6d' }}>Huazimet</h2>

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

        {loans.length === 0 ? (
          <div style={cardStyle}>
            <p style={{ margin: 0 }}>Nuk ka asnje huazim per te shfaqur</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '12px' }}>
            {loans.map((loan) => {
              const isReturned = Boolean(loan.returned_at) || loan.status === 'returned'
              const isOverdue = !isReturned && loan.status === 'overdue'
              const borrowerName = loan.member_username || loan.user_username
              const isReturning = returningId === loan.id

              return (
                <div key={loan.id} style={cardStyle}>
                  <div>
                    <h3 style={{ margin: '0 0 6px 0', color: '#0b3c6d' }}>
                      {loan.book_title || `Libri #${loan.book}`}
                    </h3>
                    {borrowerName && (
                      <p style={{ margin: '2px 0' }}>
                        <strong>Perdoruesi:</strong> {borrowerName}
                      </p>
                    )}
                    <p style={{ margin: '2px 0' }}>
                      <strong>Afati i kthimit:</strong> {loan.due_date || '-'}
                    </p>
                    <p style={{ margin: '4px 0 0 0' }}>
                      <strong>Statusi:</strong>{' '}
                      {isReturned ? (
                        `Kthyer${loan.returned_at ? ` (${loan.returned_at})` : ''}`
                      ) : isOverdue ? (
                        <span style={{ color: '#842029', fontWeight: '600' }}>I vonuar</span>
                      ) : (
                        <span style={{ color: '#0b5ed7', fontWeight: '600' }}>Aktiv</span>
                      )}
                    </p>
                  </div>

                  <div>
                    {!isReturned ? (
                      <button
                        type="button"
                        disabled={isReturning}
                        onClick={() => handleReturn(loan.id)}
                        style={isReturning ? disabledBtnStyle : primaryBtnStyle}
                      >
                        {isReturning ? 'Duke kthyer...' : 'Kthe librin'}
                      </button>
                    ) : (
                      <span style={{ color: '#4a6b8a', fontWeight: '500' }}>I mbyllur</span>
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
              onClick={() => fetchLoans(pageInfo.previous)}
              style={pageBtnStyle}
            >
              Faqja e meparshme
            </button>
            <span>Totali: {pageInfo.count}</span>
            <button
              type="button"
              disabled={!pageInfo.next || loading}
              onClick={() => fetchLoans(pageInfo.next)}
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