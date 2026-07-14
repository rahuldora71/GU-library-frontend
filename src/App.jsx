import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  ArrowRight, BookMarked, BookOpen, CalendarDays, Check, ChevronRight, CircleUserRound,
  Download, GraduationCap, Heart, Library, LoaderCircle, LockKeyhole,
  Menu, Search, Sparkles, X
} from 'lucide-react'
import './App.css'

const API = 'https://gu-library-backend.onrender.com/api'
const client = axios.create({ baseURL: API, withCredentials: true })

function getData(response) { return response.data?.data ?? response.data }
function cover(book) { return book.coverImage?.url || `https://placehold.co/480x640/12264a/f6a82b?text=${encodeURIComponent(book.title?.slice(0, 18) || 'GU Library')}` }

function App() {
  const [books, setBooks] = useState([])
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [view, setView] = useState('home')
  const [selected, setSelected] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('gu-user') || 'null'))
  const [token, setToken] = useState(() => localStorage.getItem('gu-token') || '')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (token) client.defaults.headers.common.Authorization = `Bearer ${token}`
    else delete client.defaults.headers.common.Authorization
  }, [token])

  useEffect(() => { loadCatalog() }, [])
  async function loadCatalog() {
    setLoading(true)
    try {
      const [bookResponse, resourceResponse] = await Promise.allSettled([client.get('/books?limit=50&sort=newest'), client.get('/resources')])
      if (bookResponse.status === 'fulfilled') setBooks(getData(bookResponse.value) || [])
      if (resourceResponse.status === 'fulfilled') setResources(getData(resourceResponse.value) || [])
    } catch { setNotice('The library service is temporarily unavailable. Please try again.') }
    finally { setLoading(false) }
  }

  async function search(value = query) {
    setQuery(value); setView('catalog'); setSelected(null)
    if (!value.trim()) return loadCatalog()
    setLoading(true)
    try { const response = await client.get(`/books/search?keyword=${encodeURIComponent(value)}`); setBooks(getData(response) || []) }
    catch { setNotice('Search could not be completed. Please try again.') }
    finally { setLoading(false) }
  }
  function persistSession(data) {
    const nextUser = data.user; const nextToken = data.accessToken
    setUser(nextUser); setToken(nextToken)
    localStorage.setItem('gu-user', JSON.stringify(nextUser)); localStorage.setItem('gu-token', nextToken)
  }
  function signOut() { localStorage.removeItem('gu-user'); localStorage.removeItem('gu-token'); setUser(null); setToken(''); setView('home'); setNotice('You have been signed out.') }
  async function reserve(book) {
    if (!user) { setAuthMode('login'); setAuthOpen(true); return }
    try { await client.post(`/reservations/${book.bookId}`); setNotice(`“${book.title}” is reserved. We’ll notify you when it is ready.`) }
    catch (error) { setNotice(error.response?.data?.message || 'We could not reserve this book.') }
  }
  const filteredBooks = useMemo(() => books.filter(b => !query || `${b.title} ${b.author} ${b.subject}`.toLowerCase().includes(query.toLowerCase())), [books, query])

  const navigate = (next) => { setView(next); setSelected(null); setMenuOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  return <div className="app-shell">
    <Header user={user} view={view} onNavigate={navigate} menuOpen={menuOpen} setMenuOpen={setMenuOpen} onAuth={() => { setAuthMode('login'); setAuthOpen(true) }} onSignOut={signOut} />
    {notice && <div className="notice"><Check size={17}/><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss message"><X size={18}/></button></div>}
    <main>
      {view === 'home' && <Home books={books} loading={loading} query={query} setQuery={setQuery} onSearch={search} onCatalog={() => navigate('catalog')} onSelect={setSelected} />}
      {view === 'catalog' && <Catalog books={filteredBooks} loading={loading} query={query} setQuery={setQuery} onSearch={search} onSelect={setSelected} />}
      {view === 'resources' && <Resources resources={resources} loading={loading} onAuth={() => { setAuthMode('login'); setAuthOpen(true) }} />}
      {view === 'library' && <MyLibrary user={user} onAuth={() => { setAuthMode('login'); setAuthOpen(true) }} />}
      {view === 'staff' && <Staff user={user} onAuth={() => { setAuthMode('login'); setAuthOpen(true) }} />}
    </main>
    <Footer onNavigate={navigate} />
    {selected && <BookDrawer book={selected} onClose={() => setSelected(null)} onReserve={reserve} />}
    {authOpen && <AuthModal mode={authMode} setMode={setAuthMode} onClose={() => setAuthOpen(false)} onSuccess={(data) => { persistSession(data); setAuthOpen(false); setNotice(`Welcome to LibraryOS, ${data.user.fullName?.split(' ')[0] || 'reader'}!`) }} />}
  </div>
}

function Header({ user, view, onNavigate, menuOpen, setMenuOpen, onAuth, onSignOut }) {
  const links = [['home', 'Discover'], ['catalog', 'Catalogue'], ['resources', 'E-Resources'], ['library', 'My Library']]
  if (user?.role === 'ADMIN' || user?.role === 'LIBRARIAN') links.push(['staff', 'Staff Desk'])
  return <header className="topbar"><div className="nav-wrap">
    <button className="brand" onClick={() => onNavigate('home')}><span className="brand-mark"><GraduationCap size={24}/></span><span><b>Library</b><em>OS</em><small>GEETA UNIVERSITY</small></span></button>
    <nav className={menuOpen ? 'nav-links open' : 'nav-links'}>{links.map(([key, label]) => <button key={key} className={view === key ? 'active' : ''} onClick={() => onNavigate(key)}>{label}</button>)}</nav>
    <div className="nav-actions">{user ? <div className="profile-menu"><span className="avatar">{user.fullName?.[0] || 'U'}</span><span className="profile-name">{user.fullName?.split(' ')[0]}</span><button className="signout" onClick={onSignOut}>Sign out</button></div> : <button className="login-button" onClick={onAuth}><CircleUserRound size={18}/> Sign in</button>}<button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X/> : <Menu/>}</button></div>
  </div></header>
}

function Home({ books, loading, query, setQuery, onSearch, onCatalog, onSelect }) {
  const featured = books.slice(0, 4)
  return <><section className="hero"><div className="container hero-grid"><div className="hero-copy"><span className="eyebrow"><Sparkles size={15}/> GEETA UNIVERSITY CENTRAL LIBRARY</span><h1>Discover your next<br/><i>great idea.</i></h1><p>Explore books, research, and learning resources curated for the Geeta University community.</p><SearchBox query={query} setQuery={setQuery} onSearch={onSearch}/><div className="hero-tags"><span><BookOpen size={17}/> 10,000+ books</span><span><Library size={17}/> Smart reservations</span></div></div><div className="hero-art"><div className="orb orb-a"/><div className="orb orb-b"/><div className="quote-card"><span>“</span><p>A reader lives a thousand lives before they die.</p><small>— George R.R. Martin</small></div><div className="book-stack"><div/><div/><div/><BookOpen className="stack-icon" size={52}/></div></div></div></section>
  <section className="container stats"><div><b>24/7</b><span>Digital access</span></div><div><b>10K<span>+</span></b><span>Books & journals</span></div><div><b>12</b><span>Subject collections</span></div><div><b>1</b><span>Campus library</span></div></section>
  <section className="content-section container"><div className="section-heading"><div><span className="eyebrow orange">EXPLORE THE COLLECTION</span><h2>Fresh on the shelves</h2></div><button className="text-button" onClick={onCatalog}>View catalogue <ArrowRight size={18}/></button></div><BookGrid books={featured} loading={loading} onSelect={onSelect}/></section>
  <section className="subjects"><div className="container"><div className="section-heading"><div><span className="eyebrow orange">FIND YOUR FIELD</span><h2>Browse by subject</h2></div></div><div className="subject-grid">{['Computer Science', 'Engineering', 'Management', 'Science', 'Humanities', 'Research'].map((subject, index) => <button className={`subject-card ${['blue','orange','violet','teal','rose','slate'][index]}`} key={subject} onClick={() => { setQuery(subject); onSearch(subject) }}><span>{['⌘','⚙','◫','⌬','✦','◌'][index]}</span><b>{subject}</b><ChevronRight size={18}/></button>)}</div></div></section></>
}

function SearchBox({ query, setQuery, onSearch }) { return <form className="search-box" onSubmit={(e) => { e.preventDefault(); onSearch() }}><Search size={21}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by title, author, ISBN or subject"/><button type="submit">Search <ArrowRight size={17}/></button></form> }

function Catalog({ books, loading, query, setQuery, onSearch, onSelect }) { return <section className="page container"><span className="eyebrow orange">GU LIBRARY CATALOGUE</span><h1 className="page-title">Find your next read</h1><p className="page-intro">Search the complete collection and see availability in real time.</p><SearchBox query={query} setQuery={setQuery} onSearch={onSearch}/><div className="catalog-meta"><span>{loading ? 'Loading books…' : `${books.length} titles found`}</span><div className="filter-pills"><button className="selected">All books</button><button>Available now</button><button>Newest</button></div></div><BookGrid books={books} loading={loading} onSelect={onSelect}/></section> }

function BookGrid({ books, loading, onSelect }) { if (loading) return <div className="loading"><LoaderCircle className="spin" size={30}/> Loading the collection…</div>; if (!books.length) return <div className="empty"><BookOpen size={34}/><h3>No books found</h3><p>Try a different title, author, or subject.</p></div>; return <div className="book-grid">{books.map(book => <article className="book-card" key={book.bookId || book._id}><button className="book-cover" onClick={() => onSelect(book)}><img src={cover(book)} alt={`Cover of ${book.title}`} /><span className="availability">{book.availableCopies > 0 ? `${book.availableCopies} available` : 'On loan'}</span></button><div className="book-info"><span className="subject-label">{book.subject || 'General'}</span><h3>{book.title}</h3><p>{book.author}</p><button className="details-link" onClick={() => onSelect(book)}>View details <ArrowRight size={16}/></button></div></article>)}</div> }

function BookDrawer({ book, onClose, onReserve }) { return <div className="modal-backdrop" onMouseDown={onClose}><aside className="book-drawer" onMouseDown={e => e.stopPropagation()}><button className="close-btn" onClick={onClose}><X/></button><img className="drawer-cover" src={cover(book)} alt={`Cover of ${book.title}`}/><div className="drawer-content"><span className="subject-label">{book.subject}</span><h2>{book.title}</h2><p className="byline">by {book.author}</p><div className="available-box"><span className={book.availableCopies ? 'dot success' : 'dot'}/>{book.availableCopies ? `${book.availableCopies} copies available now` : 'All copies are currently on loan'}</div><dl><div><dt>Publisher</dt><dd>{book.publisher || '—'}</dd></div><div><dt>Edition</dt><dd>{book.edition || '—'}</dd></div><div><dt>Shelf</dt><dd>{book.shelfLocation || 'Ask at the desk'}</dd></div><div><dt>ISBN</dt><dd>{book.isbn || '—'}</dd></div></dl>{book.description && <p className="description">{book.description}</p>}<button className="primary-btn reserve" onClick={() => onReserve(book)}><BookMarked size={19}/>{book.availableCopies ? 'Reserve this book' : 'Join reservation queue'}</button></div></aside></div> }

function Resources({ resources, loading, onAuth }) { return <section className="page container"><span className="eyebrow orange">ONLINE COLLECTION</span><h1 className="page-title">E-resources for every subject</h1><p className="page-intro">Access notes, journals, question papers, and scholarly material from anywhere.</p>{loading ? <div className="loading"><LoaderCircle className="spin"/> Loading resources…</div> : resources.length ? <div className="resource-list">{resources.map(resource => <article className="resource-card" key={resource.resourceId || resource._id}><div className="resource-icon"><BookOpen/></div><div><span className="subject-label">{resource.category?.replace('_',' ') || 'RESOURCE'}</span><h3>{resource.title}</h3><p>{resource.description || 'Digital learning resource from Geeta University Library.'}</p></div><a className="download-link" href={resource.file?.url || resource.fileUrl || '#'} onClick={(e) => { if (!(resource.file?.url || resource.fileUrl)) { e.preventDefault(); onAuth() } }} target="_blank" rel="noreferrer"><Download size={18}/> Download</a></article>)}</div> : <div className="empty"><Library size={34}/><h3>Resources are being prepared</h3><p>Digital material will appear here as soon as it is uploaded.</p></div>}</section> }

function MyLibrary({ user, onAuth }) { if (!user) return <Gate icon={<LockKeyhole size={31}/>} title="Your personal library awaits" copy="Sign in to see issued books, reservations, return dates, and fines." action="Sign in to My Library" onAction={onAuth}/>; return <section className="page container"><span className="eyebrow orange">MY LIBRARY</span><h1 className="page-title">Hello, {user.fullName?.split(' ')[0]}.</h1><div className="member-cards"><div><CalendarDays/><b>Books issued</b><strong>—</strong><small>Your active loans will appear here.</small></div><div><Heart/><b>Reservations</b><strong>—</strong><small>Track books in your queue.</small></div><div><BookMarked/><b>Fine balance</b><strong>₹0</strong><small>There are no pending fines.</small></div></div><div className="empty"><BookOpen size={34}/><h3>Your borrowing history is ready</h3><p>Choose a book from the catalogue to reserve it.</p></div></section> }

function Staff({ user, onAuth }) { if (!user || !['ADMIN','LIBRARIAN'].includes(user.role)) return <Gate icon={<LockKeyhole size={31}/>} title="Staff access required" copy="Sign in with a librarian or administrator account to manage the library." action="Staff sign in" onAction={onAuth}/>; return <section className="page container"><span className="eyebrow orange">LIBRARY OPERATIONS</span><h1 className="page-title">Staff desk</h1><div className="staff-grid">{[['Issue a book','Issue books to a verified member.'],['Return a book','Process a return and calculate dues.'],['Manage catalogue','Add, edit, or update copy counts.'],['Reports','Review circulation and collection insight.']].map(([title, text]) => <button className="staff-card" key={title}><BookMarked/><h3>{title}</h3><p>{text}</p><ArrowRight size={19}/></button>)}</div></section> }

function Gate({ icon, title, copy, action, onAction }) { return <section className="gate"><div>{icon}<h1>{title}</h1><p>{copy}</p><button className="primary-btn" onClick={onAction}> {action} <ArrowRight size={18}/></button></div></section> }

function AuthModal({ mode, setMode, onClose, onSuccess }) { const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'STUDENT' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const isRegister = mode === 'register'; async function submit(e) { e.preventDefault(); setError(''); setBusy(true); try { const res = await client.post(isRegister ? '/auth/register' : '/auth/login', isRegister ? form : { email: form.email, password: form.password }); onSuccess(getData(res)) } catch (err) { setError(err.response?.data?.message || 'Unable to continue. Please check your details.') } finally { setBusy(false) } } return <div className="modal-backdrop" onMouseDown={onClose}><div className="auth-modal" onMouseDown={e => e.stopPropagation()}><button className="close-btn" onClick={onClose}><X/></button><span className="brand-mark"><GraduationCap size={25}/></span><h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2><p>{isRegister ? 'Join the Geeta University digital library.' : 'Sign in to manage your library journey.'}</p><form onSubmit={submit}>{isRegister && <label>Full name<input required minLength="3" value={form.fullName} onChange={e => setForm({...form, fullName:e.target.value})}/></label>}<label>University email<input required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/></label><label>Password<input required type="password" minLength="8" value={form.password} onChange={e => setForm({...form, password:e.target.value})}/></label>{isRegister && <label>Account type<select value={form.role} onChange={e => setForm({...form, role:e.target.value})}><option value="STUDENT">Student</option><option value="LIBRARIAN">Librarian</option></select></label>}{error && <p className="form-error">{error}</p>}<button className="primary-btn" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={18}/></button></form><p className="auth-switch">{isRegister ? 'Already registered?' : 'New to LibraryOS?'} <button onClick={() => setMode(isRegister ? 'login' : 'register')}>{isRegister ? 'Sign in' : 'Create account'}</button></p></div></div> }

function Footer({ onNavigate }) { return <footer><div className="container footer-inner"><button className="brand"><span className="brand-mark"><GraduationCap size={22}/></span><span><b>Library</b><em>OS</em><small>GEETA UNIVERSITY</small></span></button><p>Making knowledge more accessible, one book at a time.</p><div><button onClick={() => onNavigate('catalog')}>Catalogue</button><button onClick={() => onNavigate('resources')}>E-resources</button></div></div></footer> }

export default App
