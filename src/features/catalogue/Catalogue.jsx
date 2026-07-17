/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { FiBookOpen, FiFilter, FiSearch, FiX } from 'react-icons/fi'
import { api, unwrap } from '../../services/api'
import { fetchBooks } from '../library/librarySlice'
import { BookCard, EmptyState, LoadingState, PageHeader } from '../../components/ui'
import './catalogue-extra.css'

const asList = (data) => Array.isArray(data) ? data : data?.books || data?.items || []

export default function Catalogue() {
  const dispatch = useDispatch()
  const location = useLocation()
  const { books, status, error } = useSelector(s => s.library)
  const user = useSelector(s => s.auth.user)
  
  const [query, setQuery] = useState(location.state?.query || '')
  const [suggestions, setSuggestions] = useState([])
  const [suggesting, setSuggesting] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [subject, setSubject] = useState('ALL')
  const [availability, setAvailability] = useState('ALL')
  const [selected, setSelected] = useState(null)
  const [notice, setNotice] = useState('')
  const searchRef = useRef(null)

  useEffect(() => {
    const close = e => { if (!searchRef.current?.contains(e.target)) setShowSuggestions(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])

  useEffect(() => {
    const value = location.state?.query || ''
    setQuery(value)
    dispatch(fetchBooks(value))
  }, [dispatch, location.state?.query])

  useEffect(() => {
    const term = query.trim().toLowerCase()
    if (!term) {
      setSuggestions([])
      setSuggesting(false)
      return undefined
    }
    const local = books.filter(book => `${book.title} ${book.author} ${book.isbn} ${book.subject}`.toLowerCase().includes(term)).slice(0, 6)
    if (term.length === 1) {
      setSuggestions(local)
      setSuggesting(false)
      return undefined
    }
    let active = true
    const timer = setTimeout(async () => {
      setSuggesting(true)
      try {
        const response = await api.get(`/books/search?keyword=${encodeURIComponent(term)}`)
        if (active) {
          const remote = asList(unwrap(response))
          setSuggestions(remote.length ? remote.slice(0, 6) : local)
        }
      } catch {
        if (active) setSuggestions(local)
      } finally {
        if (active) setSuggesting(false)
      }
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query, books])

  function submit(e) {
    e.preventDefault()
    setShowSuggestions(false)
    dispatch(fetchBooks(query))
  }

  function choose(book) {
    setQuery(book.title)
    setShowSuggestions(false)
    dispatch(fetchBooks(book.title))
  }

  async function reserve(book) {
    try {
      await api.post(`/reservations/${book.bookId}`)
      setNotice(`Reservation hold request for "${book.title}" generated successfully.`)
    } catch (e) {
      setNotice(e.response?.data?.message || 'Unable to authorize reserve parameters.')
    }
  }

  const subjects = useMemo(() => ['ALL', ...new Set(books.map(b => b.subject).filter(Boolean))], [books])
  const filtered = books.filter(b => (subject === 'ALL' || b.subject === subject) && (availability === 'ALL' || (availability === 'AVAILABLE' ? b.availableCopies > 0 : b.availableCopies === 0)))

  return (
    <div className="page-shell catalogue-page max-w-7xl mx-auto px-4 sm:px-6 py-8 antialiased text-slate-900 bg-slate-50/50 min-h-screen">
      <PageHeader eyebrow="DISCOVERY DESK" title="Browse Library Catalogue" />
      
      {/* Centered Search Complex Interface Wrapper */}
      <div ref={searchRef} className="catalogue-search-wrap max-w-2xl relative mb-6">
        <form className="flex h-12 items-center gap-2 rounded-2xl border border-slate-200/90 bg-white px-4 text-slate-400 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/10 transition-all shadow-sm" onSubmit={submit}>
          <FiSearch className="shrink-0 text-lg text-slate-400" />
          <input 
            value={query} 
            onFocus={() => setShowSuggestions(true)} 
            onChange={e => { setQuery(e.target.value); setShowSuggestions(true) }} 
            placeholder="Search by title, author, ISBN or subject..."
            className="w-full bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400 text-slate-800"
          />
          <button className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs px-5 py-2 rounded-xl shadow-sm transition-all shrink-0">
            Search Catalogue
          </button>
        </form>

        {/* Suggestions Flyout Panel Grid */}
        {showSuggestions && query.trim().length >= 1 && (
          <div className="catalogue-suggestions absolute top-[calc(100%+8px)] left-0 right-0 z-50 overflow-hidden border border-slate-200 bg-white/95 backdrop-blur-md py-1 shadow-2xl rounded-2xl animate-fade-in">
            {suggesting ? (
              <p className="px-4 py-3.5 text-xs font-semibold text-slate-400 tracking-wide">Evaluating criteria matches...</p>
            ) : suggestions.length ? (
              <div className="divide-y divide-slate-50">
                {suggestions.map(book => (
                  <button type="button" key={book.bookId || book._id} onClick={() => choose(book)} className="flex w-full items-center gap-3.5 px-4 py-2.5 text-left hover:bg-slate-50/80 transition-colors group">
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-teal-50 text-teal-600 shrink-0 text-sm group-hover:bg-teal-500 group-hover:text-white transition-colors">
                      <FiBookOpen />
                    </span>
                    <div className="min-w-0 flex-1">
                      <b className="block truncate text-sm font-semibold text-slate-800 group-hover:text-teal-600 transition-colors leading-tight mb-0.5">{book.title}</b>
                      <small className="block truncate text-xs font-medium text-slate-400">{book.author} · <span className="text-slate-500 font-semibold">{book.subject || 'General'}</span></small>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="px-4 py-3.5 text-xs font-medium text-slate-400">No catalogue index references match details.</p>
            )}
          </div>
        )}
      </div>

      {/* Control Filters Toolbar Container Component */}
      <div className="catalogue-filters bg-white border border-slate-200/70 shadow-sm px-4 py-3 rounded-2xl flex flex-wrap items-center gap-3 mb-8">
        <div className="flex items-center gap-2 text-slate-400 text-sm shrink-0">
          <FiFilter className="text-base text-slate-500" />
          <span className="font-semibold text-xs uppercase tracking-wider text-slate-500">Filters:</span>
        </div>
        
        <select value={subject} onChange={e => setSubject(e.target.value)} className="bg-slate-50 border border-slate-250 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-teal-500 transition-all text-slate-700 cursor-pointer">
          {subjects.map(x => <option key={x} value={x}>{x === 'ALL' ? 'All Subjects / Classes' : x}</option>)}
        </select>
        
        <select value={availability} onChange={e => setAvailability(e.target.value)} className="bg-slate-50 border border-slate-250 rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-teal-500 transition-all text-slate-700 cursor-pointer">
          <option value="ALL">All Availabilities</option>
          <option value="AVAILABLE">Available Now In Repository</option>
          <option value="OUT">Out On Circulation Loan</option>
        </select>
        
        <span className="ml-auto text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-xl">
          {filtered.length} material matches
        </span>
      </div>

      {notice && (
        <div className="student-notice p-4 mb-6 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium flex items-center justify-between shadow-sm">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-teal-600 hover:text-teal-900 font-bold ml-3 text-xs">Dismiss</button>
        </div>
      )}

      {/* Operational Response Conditional Rendering Blocks */}
      {status === 'loading' ? (
        <LoadingState />
      ) : error ? (
        <EmptyState title="Catalogue Stream Rejection" copy={error} />
      ) : filtered.length ? (
        <div className="book-grid catalogue-grid grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
          {filtered.map(book => (
            <BookCard 
              key={book.bookId || book._id} 
              book={book} 
              onSelect={setSelected} 
              onReserve={user?.role === 'STUDENT' ? reserve : undefined}
            />
          ))}
        </div>
      ) : (
        <EmptyState title="No metrics match filtering boundaries" copy="Try broadening subject classifications or availability vectors." />
      )}

      {/* Abstract Overlay Panel Details Modal Sheet */}
      {selected && (
        <Details 
          book={selected} 
          canReserve={user?.role === 'STUDENT'} 
          onReserve={reserve} 
          onClose={() => setSelected(null)} 
        />
      )}
    </div>
  )
}

function Details({ book, canReserve, onReserve, onClose }) {
  return (
    <div className="reader-overlay fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm p-4 flex items-center justify-center animate-fade-in">
      <section className="book-detail-modal relative bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 w-full max-w-3xl shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start max-h-[92vh] overflow-y-auto">
        <button className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl p-1.5 hover:bg-slate-100 rounded-lg transition-colors" onClick={onClose}>
          <FiX />
        </button>
        
        <div className="md:col-span-4 flex justify-center md:block">
          <img 
            src={book.coverImage?.url || 'https://placehold.co/480x640/0f172a/f59e0b?text=Book'} 
            alt={`Detailed cover representation graphic of ${book.title}`}
            className="w-48 md:w-full aspect-[3/4] object-cover rounded-2xl shadow-md border border-slate-100"
          />
        </div>
        
        <div className="md:col-span-8 flex flex-col h-full text-left">
          <span className="text-[10px] font-bold tracking-wider text-teal-600 bg-teal-50 border border-teal-100/50 rounded px-2.5 py-0.5 self-start mb-3 uppercase">
            {book.subject || 'General'}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 mb-1 leading-snug">{book.title}</h2>
          <p className="text-slate-500 font-semibold text-sm mb-5">by <span className="text-slate-800 font-bold">{book.author}</span></p>
          
          <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 mb-5 shadow-inner">
            <dl className="grid grid-cols-3 gap-y-2.5 gap-x-2 text-xs font-medium">
              <dt className="text-slate-400 font-bold uppercase tracking-wider">Publisher</dt>
              <dd className="text-slate-700 font-bold col-span-2">{book.publisher || '—'}</dd>
              <dt className="text-slate-400 font-bold uppercase tracking-wider">Edition</dt>
              <dd className="text-slate-700 font-bold col-span-2">{book.edition || '—'}</dd>
              <dt className="text-slate-400 font-bold uppercase tracking-wider">ISBN Code</dt>
              <dd className="text-slate-700 font-mono font-bold col-span-2">{book.isbn || '—'}</dd>
              <dt className="text-slate-400 font-bold uppercase tracking-wider">Storage Shelf</dt>
              <dd className="text-teal-700 font-black col-span-2">{book.shelfLocation || 'Consult Central Desk Staff'}</dd>
            </dl>
          </div>
          
          <p className="text-slate-600 font-medium text-xs leading-relaxed mb-6 border-l-2 border-slate-200 pl-3">
            {book.description || 'No digital metadata summaries provided for this catalogue record asset instances.'}
          </p>
          
          {canReserve && (
            <button 
              className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm px-6 py-3 rounded-xl shadow-md hover:scale-[1.01] transition-all self-start mt-auto w-full sm:w-auto text-center"
              onClick={() => { onReserve(book); onClose(); }}
            >
              Authorize Reservation Request
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
