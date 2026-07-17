import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiArrowRight, FiBookOpen, FiBook, FiChevronDown, FiFileText, FiHeart, FiMonitor, FiMoreHorizontal, FiSearch, FiUsers, FiClock, FiMapPin, FiMail, FiPhone, FiCompass } from 'react-icons/fi';
import { api, unwrap } from '../../services/api';
import './landing.css';

const subjectIcons = [FiMonitor, FiBook, FiBookOpen, FiFileText, FiHeart];
const asList = (payload, key) => Array.isArray(payload) ? payload : payload?.[key] || payload?.items || [];

const coverColors = [
  'linear-gradient(135deg, #1e3a8a, #3b82f6)',
  'linear-gradient(135deg, #115e59, #14b8a6)',
  'linear-gradient(135deg, #7c2d12, #f97316)',
  'linear-gradient(135deg, #581c87, #a855f7)',
  'linear-gradient(135deg, #065f46, #10b981)',
  'linear-gradient(135deg, #9f1239, #f43f5e)'
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [books, setBooks] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    Promise.all([api.get('/books?limit=100&sort=newest'), api.get('/resources')])
      .then(([bookResponse, resourceResponse]) => {
        setBooks(asList(unwrap(bookResponse), 'books'));
        setResources(asList(unwrap(resourceResponse), 'resources'));
      })
      .catch(() => {
        setBooks([]);
        setResources([]);
      })
      .finally(() => setLoading(false));
  }, []);
  
  const collections = useMemo(() => Object.entries(books.reduce((groups, book) => {
    const name = book.subject?.trim() || 'General';
    groups[name] = (groups[name] || 0) + 1;
    return groups;
  }, {})).sort((a, b) => b[1] - a[1]), [books]);  

  const categories = collections.map(([name]) => name);
  const featured = useMemo(() => books.filter((book) => !category || book.subject === category)
    .filter((book) => !query.trim() || `${book.title} ${book.author} ${book.isbn} ${book.subject}`.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 6), [books, category, query]);
  
  const availableCopies = books.reduce((total, book) => total + (Number(book.availableCopies) || 0), 0);
  
  function search(event) {
    event.preventDefault();
    document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  
  function browseSubject(subject) {
    setCategory(subject);
    document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <main className="landing-page bg-slate-50 text-slate-900 font-sans antialiased selection:bg-teal-500 selection:text-white">
      <header className="landing-nav backdrop-blur-md bg-slate-900/95 sticky top-0 z-50 border-b border-slate-800 transition-all">
        <Link className="landing-brand group" to="/">
          <span className="group-hover:scale-105 transition-transform"><img src="/favicon.png" alt="" /></span>
          <b>Library<em>OS</em><small className="text-slate-400 font-medium">Geeta University</small></b>
        </Link>
        <nav className="hidden md:flex">
          <a href="#home" className="hover:text-teal-400 transition-colors">Home</a>
          <a href="#subjects" className="hover:text-teal-400 transition-colors">Browse Books <FiChevronDown className="inline ml-1" /></a>
          <a href="#resources" className="hover:text-teal-400 transition-colors">E-Resources</a>
          <a href="#about" className="hover:text-teal-400 transition-colors">About Us</a>
          <a href="#contact" className="hover:text-teal-400 transition-colors">Contact</a>
        </nav>
        <div className="landing-actions items-center">
          <Link className="landing-login hover:bg-slate-800 transition-all text-center" to="/login">Login</Link>
          <Link className="landing-signup shadow-lg shadow-teal-500/20 hover:shadow-teal-500/40 hover:brightness-110 transition-all text-center" to="/signup">Sign Up</Link>
        </div>
      </header>

      <section id="home" className="landing-hero relative items-center gap-12 py-20 lg:py-32 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white border-b border-slate-800 px-6 md:px-16 grid grid-cols-1 lg:grid-cols-12">
        <div className="hero-copy lg:col-span-7 flex flex-col justify-center max-w-2xl pt-0">
          <span className="text-teal-400 font-semibold tracking-wider text-sm uppercase mb-3">Welcome to Geeta University Library</span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight mb-6">
            Discover. Learn.<br className="hidden sm:inline"/> Succeed.
          </h1>
          <p className="text-lg text-slate-300 leading-relaxed mb-8 max-w-xl">
            Search, reserve, and track library assets seamlessly online. Your intelligent campus library hub is accessible anytime, anywhere.
          </p>
          <div className="flex flex-wrap gap-4">
            <a className="hero-primary bg-teal-500 hover:bg-teal-400 text-slate-950 font-semibold shadow-lg shadow-teal-500/20 hover:scale-[1.02] transition-all px-6 py-3.5 rounded-xl flex items-center gap-2" href="#featured">
              Browse Catalogue <FiArrowRight />
            </a>
            <a className="hero-secondary border border-slate-700 hover:border-teal-500/50 hover:bg-slate-800 text-slate-200 hover:text-white transition-all px-6 py-3.5 rounded-xl flex items-center gap-2" href="#resources">
              Explore E-Resources <FiFileText />
            </a>
          </div>
        </div>
        <div className="hero-visual lg:col-span-5 hidden lg:flex relative items-center justify-center min-h-[400px] rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-tr from-slate-800/80 to-slate-700/40 border border-slate-700/60 p-8 backdrop-blur-sm">
          <div className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-30 pointer-events-none" style={{ backgroundImage: 'url("/img1.jpg")' }} />
          <div className="university-mark text-center select-none relative z-10 animate-fade-in">
            <img src="/Gu-logo.png" alt="University Logo" className="w-32 h-32 mx-auto mb-4" />
          </div>
        </div>
      </section>
      
      <form className="landing-search shadow-xl shadow-slate-200/50 border border-slate-200 bg-white p-6 rounded-2xl max-w-6xl mx-auto -mt-10 relative z-20 flex flex-col md:flex-row gap-4 items-center" onSubmit={search}>
        <div className="flex items-center gap-3 w-full md:flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-teal-500/20 focus-within:border-teal-500 transition-all">
          <FiSearch className="text-slate-400 text-xl shrink-0" />
          <input 
            value={query} 
            onChange={(event) => setQuery(event.target.value)} 
            placeholder="Search by title, author, subject or ISBN..." 
            className="w-full bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 font-medium"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto shrink-0">
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Category" className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all min-w-[160px]">
            <option value="">All Categories</option>
            {categories.map((name) => <option value={name} key={name}>{name}</option>)}
          </select>
          <select aria-label="Format" className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all min-w-[150px]">
            <option>All Formats</option>
            <option>Physical books</option>
          </select>
          <button className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-8 py-3 rounded-xl shadow-md hover:shadow-lg hover:scale-[1.01] transition-all w-full sm:w-auto shrink-0">
            Search
          </button>
        </div>
      </form>
      
      <section className="landing-stats grid grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto py-16 px-6 bg-transparent">
        <Stat icon={FiBookOpen} value={loading ? '…' : books.length.toLocaleString()} label="Book titles" />
        <Stat icon={FiUsers} value={loading ? '…' : availableCopies.toLocaleString()} label="Available copies" />
        <Stat icon={FiBook} value={loading ? '…' : collections.length.toLocaleString()} label="Subjects" tone="orange" />
        <Stat icon={FiFileText} value={loading ? '…' : resources.length.toLocaleString()} label="E-Resources" />
      </section>

      <section id="subjects" className="live-subjects max-w-6xl mx-auto px-6 pb-20">
        <div className="collection-heading flex items-end justify-between border-b border-slate-200 pb-4 mb-8">
          <div>
            <span className="text-teal-600 font-bold tracking-wider text-xs uppercase block mb-1">Explore Collections</span>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Browse by Subject</h2>
          </div>
          <button onClick={() => { setCategory(''); document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' }) }} className="group text-teal-600 hover:text-teal-700 font-bold text-sm flex items-center gap-2 transition-colors">
            View all subjects <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {collections.slice(0, 7).map(([name, count], index) => {
            const Icon = subjectIcons[index % subjectIcons.length];
            return (
              <button onClick={() => browseSubject(name)} className="flex flex-col items-start p-5 bg-white border border-slate-200/80 rounded-2xl hover:border-teal-500/40 hover:shadow-xl hover:shadow-slate-100/80 hover:-translate-y-1 transition-all text-left group" key={name}>
                <span className="p-3 bg-teal-50 text-teal-600 rounded-xl mb-4 group-hover:bg-teal-500 group-hover:text-white transition-all"><Icon className="text-xl" /></span>
                <b className="text-slate-800 text-base font-semibold group-hover:text-teal-600 transition-colors mb-1">{name}</b>
                <small className="text-slate-500 text-xs font-medium">{count} volume{count === 1 ? '' : 's'}</small>
              </button>
            );
          })}
          {collections.length > 7 && (
            <button className="flex flex-col items-start p-5 bg-white border border-slate-200/80 rounded-2xl hover:border-teal-500/40 hover:shadow-xl hover:shadow-slate-100/80 hover:-translate-y-1 transition-all text-left group" onClick={() => { setCategory(''); document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' }) }}>
              <span className="p-3 bg-slate-100 text-slate-600 rounded-xl mb-4 group-hover:bg-slate-800 group-hover:text-white transition-all"><FiMoreHorizontal className="text-xl" /></span>
              <b className="text-slate-800 text-base font-semibold group-hover:text-teal-600 transition-colors mb-1">More subjects</b>
              <small className="text-slate-500 text-xs font-medium">Explore all categories</small>
            </button>
          )}
        </div>
        {!loading && !collections.length && <p className="text-center text-slate-500 py-12 font-medium">No catalogue subjects are available yet.</p>}
      </section>

      <section id="featured" className="bg-slate-900 text-white py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <span className="text-teal-400 font-bold tracking-wider text-xs uppercase block mb-1">CURATED LIST</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-white">{category ? `${category} Picks` : "Editors' Picks This Month"}</h2>
          </div>
          {loading ? (
            <p className="text-slate-400 text-center py-12 font-medium">Loading items from catalogue…</p>
          ) : featured.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {featured.map((book, index) => (
                <article className="group flex flex-col h-full" key={book.bookId || book._id}>
                  <button 
                    className="w-full aspect-[2/3] rounded-xl p-4 text-left flex flex-col justify-between relative overflow-hidden transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:shadow-teal-500/10 border border-slate-800" 
                    onClick={() => navigate('/catalogue')} 
                    style={{ background: book.coverImage?.url ? `linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.75)), center/cover url(${book.coverImage.url})` : coverColors[index % coverColors.length] }}
                  >
                    <span className="text-[10px] font-bold tracking-widest text-teal-300 uppercase opacity-90 backdrop-blur-md bg-black/20 px-2 py-0.5 rounded-md inline-block self-start">{book.subject || 'Catalogue'}</span>
                    <div className="mt-auto">
                      <b className="font-serif text-base text-white leading-tight block mb-1 drop-shadow-md line-clamp-2">{book.title}</b>
                      <small className="text-slate-300 text-[11px] block opacity-95 line-clamp-1">{book.author}</small>
                    </div>
                  </button>
                  <h3 className="text-slate-200 font-semibold text-sm mt-4 mb-1 line-clamp-1 group-hover:text-teal-400 transition-colors">{book.title}</h3>
                  <p className="text-slate-400 text-xs mb-3 line-clamp-1">{book.author}</p>
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold mt-auto ${book.availableCopies > 0 ? 'text-teal-400' : 'text-rose-400'}`}>
                    <span className={`w-2 h-2 rounded-full ${book.availableCopies > 0 ? 'bg-teal-400' : 'bg-rose-400'}`} />
                    {book.availableCopies > 0 ? `${book.availableCopies} available` : 'Borrowed'}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-center py-12 font-medium">No books match your parameters. Try a different title or subject.</p>
          )}
        </div>
      </section>

      <section id="resources" className="max-w-6xl mx-auto px-6 my-20">
        <div className="bg-gradient-to-r from-teal-600 to-cyan-700 rounded-3xl p-8 md:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_-20%,rgba(255,255,255,0.15),transparent_50%)] pointer-events-none" />
          <div className="relative z-10 max-w-xl text-center md:text-left">
            <span className="text-teal-200 font-bold tracking-wider text-xs uppercase block mb-2">DIGITAL PORTAL</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">Study Wherever You Are.</h2>
            <p className="text-teal-50/90 text-base md:text-lg leading-relaxed">
              {resources.length ? `${resources.length} active e-resource${resources.length === 1 ? '' : 's'} are configured and ready.` : 'Instant access to e-books, premium research databases, and class publications via your single campus ID.'}
            </p>
          </div>
          <Link to="/resources" className="relative z-10 shrink-0 bg-white hover:bg-teal-50 text-slate-900 font-bold px-6 py-3.5 rounded-xl shadow-lg hover:scale-[1.03] transition-all flex items-center gap-2">
            Explore E-Resources <FiArrowRight className="text-teal-600" />
          </Link>
        </div>
      </section>

      <section id="about" className="max-w-6xl mx-auto px-6 py-20 border-t border-slate-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <span className="text-teal-600 font-bold tracking-wider text-xs uppercase block mb-1">OUR FOUNDATION</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-6">About Geeta University Central Library</h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-4">
              The Central Library stands as the academic gateway of Geeta University, supporting discovery, critical thinking, and innovation across fields of research and learning.
            </p>
            <p className="text-slate-600 text-sm leading-relaxed">
              Powered by <b>LibraryOS</b>, we provide smart tracking systems, digital distribution networks, and an enriched physical catalog designed to deliver frictionless access to global knowledge resources.
            </p>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
              <span className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center text-lg mb-4"><FiCompass /></span>
              <h3 className="text-slate-900 font-bold text-sm mb-2">Modern Spaces</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Spacious reading centers, high-speed digital zones, and dedicated collaboration booths.</p>
            </div>
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
              <span className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center text-lg mb-4"><FiClock /></span>
              <h3 className="text-slate-900 font-bold text-sm mb-2">24/7 Connectivity</h3>
              <p className="text-slate-500 text-xs leading-relaxed">Manage locks, renew holds, and download premium scientific whitepapers anytime online.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Modernized Contact Section with Embedded Google Form Iframe Viewport */}
      <section id="contact" className="bg-slate-100/60 border-t border-slate-200 py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <span className="text-teal-600 font-bold tracking-wider text-xs uppercase block mb-1">GET IN TOUCH</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-6">Contact Us</h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-8">
              Have questions regarding physical holds, balance updates, or institutional resource accounts? Fill out your parameters directly inside our verified support dashboard form workspace.
            </p>
            <div className="space-y-4 font-medium text-xs text-slate-700">
              <div className="flex items-center gap-3">
                <FiMapPin className="text-teal-600 text-base shrink-0" />
                <span>Central Library Building, Geeta University Campus, HR</span>
              </div>
              <div className="flex items-center gap-3">
                <FiMail className="text-teal-600 text-base shrink-0" />
                <a href="mailto:library@geetauniversity.edu" className="hover:text-teal-600 transition-colors">library@geetauniversity.edu</a>
              </div>
              <div className="flex items-center gap-3">
                <FiPhone className="text-teal-600 text-base shrink-0" />
                <span>+91 1800-XXX-XXXX</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200 p-2 rounded-2xl shadow-sm overflow-hidden h-[680px]">
              <iframe 
                src="https://docs.google.com/forms/d/e/1FAIpQLSftaVKaM18_VE7n7eVyHHVfLgVS8472rz0cpm_Y8OLr_YxxZg/viewform?embedded=true" 
                width="100%" 
                height="100%" 
                className="border-0 rounded-xl"
                title="Google Form Support Channel Viewport"
              >
                Loading support interface parameters…
              </iframe>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 bg-teal-500 text-slate-950 font-bold rounded-xl flex items-center justify-center text-xl"><FiBookOpen /></span>
            <b className="text-xl text-white tracking-wide font-bold">Library<em className="text-teal-400 not-italic">OS</em></b>
          </div>
          <p className="text-sm font-medium text-slate-500">© 2026 Geeta University Central Library. All rights reserved.</p>
          <a href="mailto:library@geetauniversity.edu" className="text-teal-400 hover:text-teal-300 font-semibold transition-colors text-sm">Contact Administration</a>
        </div>
      </footer>
    </main>
  );
}

function Stat({ icon: Icon, value, label, tone = '' }) {
  return (
    <article className="bg-white border border-slate-200/60 shadow-sm p-6 rounded-2xl flex items-center gap-5 transition-all hover:shadow-md">
      <span className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-xl font-bold ${tone === 'orange' ? 'bg-amber-50 text-amber-600' : 'bg-teal-50 text-teal-600'}`}>
        <Icon />
      </span>
      <div>
        <b className="text-2xl font-bold text-slate-900 tracking-tight block leading-none mb-1.5">{value}</b>
        <small className="text-slate-500 font-medium text-xs uppercase tracking-wide block">{label}</small>
      </div>
    </article>
  );
}