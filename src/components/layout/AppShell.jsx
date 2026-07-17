/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'; 
import { useDispatch, useSelector } from 'react-redux'; 
import { NavLink, useNavigate } from 'react-router-dom';
import { FiBell, FiBookOpen, FiBox, FiCalendar, FiChevronRight, FiGrid, FiLogOut, FiMenu, FiShield, FiUsers, FiX } from 'react-icons/fi';
import { logout } from '../../features/auth/authSlice';
import BookSearchSuggestions from '../BookSearchSuggestions';
import { api, unwrap } from '../../services/api';

const links = [
  ['/dashboard', 'Dashboard', FiGrid],
  ['/catalogue', 'Catalogue', FiBookOpen],
  ['/resources', 'E-Resources', FiBox],
  ['/my-library', 'My Library', FiCalendar],
  ['/staff', 'Staff Desk', FiShield],
  ['/staff/users/new', 'Add Student', FiUsers],
  ['/admin', 'Administration', FiShield],
  ['/admin/users/new', 'Add User', FiUsers]
];

export default function AppShell({ children }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const name = user?.fullName || 'Guest Reader';
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [reservations, setReservations] = useState([]);
  
  const visibleLinks = links.filter(([path]) => 
    (path !== '/staff' && path !== '/staff/users/new' || ['ADMIN', 'LIBRARIAN'].includes(user?.role)) && 
    (!path.startsWith('/admin') || user?.role === 'ADMIN')
  );

  function sessionAction() {
    dispatch(logout());
    navigate('/login', { replace: true });
  }

  useEffect(() => {
    if (!['ADMIN', 'LIBRARIAN'].includes(user?.role)) { setReservations([]); return undefined; }
    let active = true;
    const loadReservations = async () => {
      try { const response = await api.get('/reservations/pending'); if (active) setReservations(unwrap(response) || []); }
      catch { if (active) setReservations([]); }
    };
    loadReservations();
    const interval = setInterval(loadReservations, 30000);
    return () => { active = false; clearInterval(interval); };
  }, [user?.role]);

  function openReservations() { setNotificationsOpen(false); navigate('/staff'); }

  const navClass = ({ isActive }) => 
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
      isActive 
        ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/10 scale-[1.01]' 
        : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex antialiased font-sans">
      
      {/* Side Control Desk Drawer Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-900 border-r border-slate-800 px-5 py-6 shadow-2xl transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="mb-8 flex items-center gap-3 px-1 text-white">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500 text-slate-950 text-xl shadow-lg shadow-amber-500/10">
            <FiBookOpen />
          </span>
          <div>
            <b className="text-xl tracking-tight block text-white">Library<span className="text-amber-400">OS</span></b>
            <small className="block text-[9px] font-bold tracking-[0.2em] text-slate-500 uppercase mt-0.5">Geeta University</small>
          </div>
          <button 
            className="ml-auto rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden border border-slate-800 transition-colors" 
            onClick={() => setOpen(false)} 
            aria-label="Close navigation"
          >
            <FiX />
          </button>
        </div>

        <p className="mb-3 px-4 text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase">Workspace</p>
        
        <nav className="space-y-1.5 flex-1 overflow-y-auto scrollbar-none">
          {visibleLinks.map(([path, label, Icon]) => (
            <NavLink onClick={() => setOpen(false)} to={path} className={navClass} key={path}>
              <Icon className="text-lg shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              <FiChevronRight className="text-xs opacity-60 shrink-0" />
            </NavLink>
          ))}
        </nav>

        {/* Footer Support Hub Component Card */}
        <div className="mt-6 rounded-2xl bg-slate-800/40 border border-slate-800/60 p-4 text-sm text-slate-400">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-amber-500/10 text-amber-400 text-xs font-bold">?</span>
            <b className="text-white font-semibold">Need assistance?</b>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed mb-4">Access manuals or get administrative support here.</p>
          <button onClick={sessionAction} className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors">
            Sign Out
          </button>
        </div>
      </aside>

      {/* Screen Dim Backdrop overlay for mobile screens */}
      {open && (
        <button 
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm transition-opacity lg:hidden" 
          aria-label="Close navigation" 
          onClick={() => setOpen(false)} 
        />
      )}

      {/* Primary Layout Section Frame */}
      <section className="min-w-0 flex-1 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 sm:px-6 shadow-sm">
          <button 
            className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 lg:hidden border border-slate-200/40 transition-colors" 
            onClick={() => setOpen(true)} 
            aria-label="Open navigation"
          >
            <FiMenu className="text-lg" />
          </button>
          
          <div className="flex-1 max-w-md">
            <BookSearchSuggestions />
          </div>

          <div className="ml-auto flex items-center gap-3">
            <div className="relative"><button onClick={() => setNotificationsOpen((value) => !value)} className="relative grid h-10 w-10 place-items-center rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/60 transition-colors" aria-label="Notifications">
              <FiBell className="text-lg" />
              {reservations.length > 0 && <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950 ring-2 ring-white">{reservations.length > 9 ? '9+' : reservations.length}</span>}
            </button>{notificationsOpen && <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-slate-100 px-4 py-3"><b className="text-sm text-slate-800">Reservation alerts</b><span className="text-xs font-bold text-amber-600">{reservations.length} pending</span></div>{reservations.length ? <div className="max-h-80 overflow-y-auto">{reservations.slice(0, 5).map((reservation) => <button type="button" className="w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-amber-50" key={reservation.reservationId} onClick={openReservations}><b className="block truncate text-sm text-slate-800">{reservation.book?.title || reservation.bookId?.title || 'Reserved book'}</b><small className="block truncate pt-1 text-xs text-slate-500">Requested by {reservation.member?.fullName || reservation.memberId?.fullName || reservation.memberId?.userId || 'a student'}</small></button>)}</div> : <p className="px-4 py-6 text-center text-sm text-slate-500">No pending reservations.</p>}<button type="button" onClick={openReservations} className="w-full bg-slate-50 px-4 py-3 text-sm font-bold text-teal-700 hover:bg-teal-50">Open reservation queue</button></div>}</div>
            
            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-sm font-bold text-white shadow-sm">
                {name[0].toUpperCase()}
              </span>
              <span className="hidden text-sm font-bold text-slate-800 sm:block max-w-[120px] truncate">{name}</span>
            </div>

            <button 
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all shadow-sm" 
              onClick={sessionAction}
            >
              <FiLogOut className="text-sm" /> 
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Dynamic Inner Component Framework Layout */}
        <main className="flex-1 bg-slate-50/50">
          {children}
        </main>

        <footer className="px-4 py-5 text-center sm:text-left text-xs text-slate-400 font-medium sm:px-8 border-t border-slate-200/50 bg-white">
          © 2026 Geeta University Central Library · Powered by LibraryOS Terminal
        </footer>
      </section>
    </div>
  );
}
