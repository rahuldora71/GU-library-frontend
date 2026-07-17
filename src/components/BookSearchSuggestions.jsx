import { useEffect, useRef, useState } from 'react'
import { FiBookOpen, FiSearch, FiX } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { api, unwrap } from '../services/api'

const asList = (payload) => Array.isArray(payload) ? payload : payload?.books || payload?.items || []

export default function BookSearchSuggestions() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    const close = (event) => { if (!wrapperRef.current?.contains(event.target)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) return undefined
    
    const timer = setTimeout(async () => {
      setLoading(true)
      try { 
        const response = await api.get(`/books/search?keyword=${encodeURIComponent(term)}`)
        setResults(asList(unwrap(response)).slice(0, 6)) 
      } catch { 
        setResults([]) 
      } finally { 
        setLoading(false) 
      }
    }, 280)
    
    return () => clearTimeout(timer)
  }, [query])

  function goToCatalogue(book) {
    setOpen(false)
    navigate('/catalogue', { state: { query: book?.title || query } })
  }

  function updateQuery(value) { 
    setQuery(value)
    setOpen(true)
    if (value.trim().length < 2) { 
      setResults([])
      setLoading(false) 
    } 
  }

  return (
    <div ref={wrapperRef} className="relative w-full max-w-md">
      {/* Search Input Bar Container */}
      <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-3 text-slate-400 focus-within:border-indigo-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all shadow-inner">
        <FiSearch className="shrink-0 text-base" />
        <input 
          value={query} 
          onFocus={() => setOpen(true)} 
          onChange={(event) => updateQuery(event.target.value)} 
          onKeyDown={(event) => { if (event.key === 'Enter') goToCatalogue() }} 
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 font-medium" 
          placeholder="Search books, authors, or ISBN..." 
          aria-label="Search books" 
        />
        {query && (
          <button type="button" className="rounded-lg p-1 hover:bg-slate-200 text-slate-500 transition-colors" onClick={() => { setQuery(''); setResults([]) }} aria-label="Clear search">
            <FiX className="text-sm" />
          </button>
        )}
      </div>

      {/* Flyout Popover Suggestions Dropdown Panel */}
      {open && query.trim().length >= 2 && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-2xl animate-fade-in">
          {loading && <p className="px-4 py-3.5 text-xs font-semibold text-slate-400 tracking-wide">Searching library catalogue…</p>}
          
          {!loading && results.map((book) => (
            <button 
              type="button" 
              key={book.bookId || book._id} 
              onClick={() => goToCatalogue(book)} 
              className="flex w-full items-center gap-3.5 px-4 py-2.5 text-left hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 group"
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600 shrink-0 text-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <FiBookOpen />
              </span>
              <span className="min-w-0 flex-1">
                <b className="block truncate text-sm font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors leading-tight mb-0.5">{book.title}</b>
                <small className="block truncate text-xs font-medium text-slate-400">{book.author} · <span className="text-slate-500 font-semibold">{book.subject || 'General'}</span></small>
              </span>
            </button>
          ))}
          
          {!loading && !results.length && (
            <p className="px-4 py-4 text-xs font-medium text-slate-400">No matching titles registered inside the inventory indexes.</p>
          )}
          
          <button 
            type="button" 
            onClick={() => goToCatalogue()} 
            className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-3 text-left text-xs font-bold text-indigo-600 hover:bg-indigo-50/70 transition-colors"
          >
            <FiSearch className="text-sm" /> View all structural results
          </button>
        </div>
      )}
    </div>
  )
}