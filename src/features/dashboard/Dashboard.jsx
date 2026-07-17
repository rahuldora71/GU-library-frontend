import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiBookOpen, FiBookmark, FiCalendar, FiClock, FiDollarSign, FiFileText, FiGrid, FiHeart, FiSearch, FiInfo } from 'react-icons/fi';
import { api, unwrap } from '../../services/api';
import { fetchBooks } from '../library/librarySlice';
import './dashboard.css';

const image = (book) => book?.coverImage?.url || `https://placehold.co/170x235/0f172a/f59e0b?text=${encodeURIComponent(book?.title || 'LibraryOS')}`;
const daysToDue = (date) => date ? Math.ceil((new Date(date).getTime() - Date.now()) / 86400000) : null;
const libraryTab = (tab) => ({ pathname: '/my-library', state: { tab } });

export default function Dashboard() {
  const dispatch = useDispatch();
  const { status } = useSelector((state) => state.library);
  const user = useSelector((state) => state.auth.user);
  
  const [account, setAccount] = useState({ issues: [], reservations: [], fines: [] });
  const [loadingAccount, setLoadingAccount] = useState(true);

  useEffect(() => { dispatch(fetchBooks()) }, [dispatch]);

  useEffect(() => {
    async function loadAccount() {
      if (!user?.userId) return;
      setLoadingAccount(true);
      try {
        const [issues, reservations, fines] = await Promise.all([
          api.get(`/issues/member/${user.userId}`), 
          api.get(`/reservations/member/${user.userId}`), 
          api.get(`/fines/member/${user.userId}`)
        ]);
        setAccount({ 
          issues: unwrap(issues) || [], 
          reservations: unwrap(reservations) || [], 
          fines: unwrap(fines) || [] 
        });
      } catch (error) {
        console.error("Ledger resolution error:", error);
      } finally { 
        setLoadingAccount(false); 
      }
    }
    loadAccount();
  }, [user?.userId]);

  const loans = account.issues.filter((issue) => !issue.returnedAt);
  const pendingReservations = account.reservations.filter((reservation) => !['CANCELLED', 'FULFILLED', 'EXPIRED'].includes(reservation.status));
  const unpaidFines = account.fines.filter((fine) => !fine.paid);
  const fineTotal = unpaidFines.reduce((total, fine) => total + (Number(fine.amount) || 0), 0);
  const nearestDue = loans.map((issue) => daysToDue(issue.dueDate)).filter((value) => value !== null).sort((a, b) => a - b)[0];
  const name = user?.fullName?.split(' ')[0] || 'Reader';

  const activities = [
    ...(nearestDue !== undefined ? [['Due Date Warning', nearestDue < 0 ? `${Math.abs(nearestDue)} day(s) overdue.` : `${nearestDue} day(s) until your next return statement terms.`, 'teal']] : []),
    ...(pendingReservations.length ? [['Hold Processing', `${pendingReservations.length} reservation queue items pending structural approval.`, 'orange']] : []),
    ...(unpaidFines.length ? [['Outstanding Balance Due', `₹${fineTotal} mapped pending ledger fines.`, 'red']] : []),
  ];

  return (
    <div className="pdf-dashboard max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 antialiased text-slate-900 bg-slate-50/30">
      
      {/* Primary Data Content Column Area */}
      <section className="dash-main lg:col-span-8 flex flex-col min-w-0">
        
        {/* Dynamic Hero Interface Banner Component */}
        <div className="pdf-hero relative overflow-hidden bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 text-white p-8 sm:p-10 rounded-3xl shadow-lg border border-slate-800 mb-6">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_120%,rgba(20,184,166,0.12),transparent_50%)] pointer-events-none" />
          <div className="relative z-10 max-w-lg">
            <span className="text-teal-400 font-bold tracking-wider text-xs uppercase block mb-2">Welcome Back, {name.toUpperCase()} 👋</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">Smart Library Hub.<br />Smarter Learning.</h1>
            <p className="text-slate-300 text-sm font-medium mb-6">Evaluate active materials, browse electronic whitepapers, and adjust holds seamlessly.</p>
            <Link to="/catalogue" className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl shadow-md hover:scale-[1.01] transition-all">
              <FiSearch className="text-sm" /> Search Catalogues
            </Link>
          </div>
        </div>

        {/* Dynamic Parameter Metrics Matrix Overview */}
        <section className="pdf-stats grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <Stat icon={FiBookOpen} value={loadingAccount ? '—' : loans.length} label="Active Loans" to={libraryTab('Loans')} />
          <Stat icon={FiBookmark} value={loadingAccount ? '—' : pendingReservations.length} label="Reservations Holds" tone="orange" to={libraryTab('Reservations')} />
          <Stat icon={FiCalendar} value={loadingAccount ? '—' : nearestDue === undefined ? '—' : nearestDue < 0 ? `${Math.abs(nearestDue)} late` : nearestDue} label="Days To Term" tone="green" to={libraryTab('Loans')} />
          <Stat icon={FiDollarSign} value={loadingAccount ? '—' : `₹${fineTotal}`} label="Ledger Balance" tone="red" to={libraryTab('Fine history')} />
        </section>

        {/* Current Active Loans List Table Display */}
        <section className="dash-panel bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 mb-6">
          <header className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
            <h2 className="text-base font-bold tracking-tight text-slate-900">Items Currently Checked Out</h2>
            <Link to={libraryTab('Loans')} className="text-teal-600 hover:text-teal-700 font-bold text-xs flex items-center gap-1 transition-colors">
              View All History <FiArrowRight />
            </Link>
          </header>
          
          <div className="borrow-grid grid grid-cols-1 md:grid-cols-3 gap-4">
            {loadingAccount || status === 'loading' ? (
              <p className="text-slate-400 text-xs font-medium py-6 text-center md:col-span-3">Resolving workspace streams…</p>
            ) : loans.length ? (
              loans.slice(0, 3).map((issue) => {
                const due = daysToDue(issue.dueDate);
                const book = issue.book || issue.bookId;
                return (
                  <article className="borrow-card border border-slate-200 rounded-xl p-3 flex gap-3 bg-slate-50/50 hover:border-slate-300 transition-colors" key={issue.issueId}>
                    <img src={image(book)} alt={`Cover of ${book?.title}`} className="w-16 aspect-[2/3] object-cover rounded-lg shrink-0 shadow-sm border border-slate-200/50" />
                    <div className="flex flex-col flex-1 min-w-0">
                      <h3 className="text-slate-900 font-bold text-xs truncate leading-snug mb-0.5">{book?.title || 'Catalog Asset'}</h3>
                      <p className="text-slate-400 text-[11px] truncate font-medium mb-3">{book?.author || 'Central Repository'}</p>
                      
                      <div className="mt-auto flex flex-col gap-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded-md self-start text-center ${
                          due <= 3 ? 'bg-rose-50 text-rose-700 border-rose-200/40 animate-pulse' : 'bg-emerald-50 text-emerald-700 border-emerald-200/40'
                        }`}>
                          {due < 0 ? `${Math.abs(due)}d Late` : `${due}d Rem.`}
                        </span>
                        <div className="text-[10px] text-slate-500 font-semibold mt-1">
                          Due: {new Date(issue.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })
            ) : (
              <p className="text-slate-400 text-xs font-medium py-8 text-center md:col-span-3">No active physical media distributions logged.</p>
            )}
          </div>
        </section>

        {/* Live Notification Streams Context */}
        <section className="dash-panel bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6">
          <header className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <h2 className="text-base font-bold tracking-tight text-slate-900">System Activity Broadcasts</h2>
          </header>
          {activities.length ? (
            <div className="divide-y divide-slate-100">
              {activities.map(([title, copy, tone]) => (
                <div className="activity-row flex items-center gap-4 py-3.5 first:pt-0 last:pb-0" key={title}>
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-base border ${
                    tone === 'red' ? 'bg-rose-50 text-rose-600 border-rose-100' : tone === 'orange' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-teal-50 text-teal-600 border-teal-100'
                  }`}>
                    <FiClock />
                  </span>
                  <div className="flex-1 min-w-0">
                    <b className="text-slate-800 font-bold text-sm block leading-tight mb-0.5">{title}</b>
                    <p className="text-slate-500 font-medium text-xs leading-normal">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-xs font-medium py-4 text-center">Your profile data constraints present clean matrices.</p>
          )}
        </section>
      </section>

      {/* Side Shortcut Desktop Columns Control Dashboard Layout Grid Area */}
      <aside className="dash-aside lg:col-span-4 flex flex-col gap-5 self-start">
        <CalendarCard due={nearestDue} />
        
        <section className="side-card bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5">
          <header className="border-b border-slate-100 pb-3 mb-3">
            <h2 className="text-sm font-bold tracking-tight text-slate-900">Quick Portal Shortcuts</h2>
          </header>
          <div className="flex flex-col gap-1">
            {[
              [FiGrid, 'Latest Acquisitions', 'Evaluate incoming storage titles', '/catalogue'], 
              [FiBookOpen, 'Active Loan Terminal', 'View completed distribution logs', libraryTab('Loans')], 
              [FiFileText, 'E-Media Vault', 'Browse direct PDF modules online', '/resources'], 
              [FiHeart, 'Hold Queue Registrations', 'Verify reservation queue parameters', libraryTab('Reservations')]
            ].map(([Icon, title, copy, to]) => (
              <Link to={to} key={title} className="quick-link flex items-center gap-3 py-3 px-2 border-b border-slate-50 last:border-0 hover:bg-slate-50 rounded-xl transition-all group">
                <span className="w-8 h-8 rounded-xl bg-slate-100 group-hover:bg-teal-50 text-slate-500 group-hover:text-teal-600 flex items-center justify-center text-sm transition-colors shrink-0">
                  <Icon />
                </span>
                <div className="flex-1 min-w-0">
                  <b className="text-slate-800 font-semibold text-xs block group-hover:text-teal-600 transition-colors truncate">{title}</b>
                  <small className="text-slate-400 font-medium text-[10px] block mt-0.5 truncate">{copy}</small>
                </div>
                <FiArrowRight className="text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all text-xs shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        <section className="help-box bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-100 rounded-2xl p-6 text-center flex flex-col items-center">
          <span className="w-10 h-10 bg-white border border-teal-200 text-teal-600 rounded-xl flex items-center justify-center text-lg shadow-sm mb-4">
            <FiInfo />
          </span>
          <h3 className="text-slate-800 font-bold text-sm tracking-tight mb-1">Knowledge Ecosystem</h3>
          <p className="text-slate-500 font-medium text-xs leading-relaxed max-w-xs mb-4">Initialize direct research pipelines or coordinate operational staff configurations online.</p>
          <Link to="/resources" className="w-full text-center bg-white border border-teal-200 hover:border-teal-500 hover:bg-teal-500 hover:text-slate-950 text-teal-700 font-bold text-xs py-2.5 rounded-xl shadow-sm transition-all">
            Explore Repository Materials
          </Link>
        </section>
      </aside>
    </div>
  );
}

function Stat({ icon: Icon, value, label, tone = 'teal', to }) {
  const colorMap = {
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    orange: 'bg-amber-50 text-amber-600 border-amber-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    red: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  return (
    <Link className="mini-stat stat-link bg-white border border-slate-200 p-4 rounded-2xl flex items-center gap-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all" to={to}>
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-lg border ${colorMap[tone] || colorMap.teal}`}>
        <Icon />
      </span>
      <div className="min-w-0 flex-1">
        <strong className="text-xl font-black text-slate-900 block tracking-tight leading-none mb-1">{value}</strong>
        <p className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider block leading-none truncate">{label}</p>
      </div>
    </Link>
  );
}

function CalendarCard({ due }) {
  return (
    <section className="side-card bg-white border border-slate-200/80 rounded-2xl shadow-sm p-5 flex flex-col gap-4">
      <header className="border-b border-slate-100 pb-3">
        <h2 className="text-sm font-bold tracking-tight text-slate-900">Term Statements</h2>
      </header>
      <div className="due-summary flex items-start gap-4 p-3 bg-slate-50 border border-slate-200 rounded-xl shadow-inner">
        <span className="w-9 h-9 bg-white text-teal-600 rounded-lg shadow-sm flex items-center justify-center text-lg shrink-0 border border-slate-100">
          <FiCalendar />
        </span>
        <div className="min-w-0 flex-1">
          <b className="text-slate-800 font-bold text-xs block leading-tight mb-1">
            {due === undefined ? 'Clear Account Statements' : due < 0 ? `${Math.abs(due)}d Past Term Bounds` : `${due}d Available Timeline`}
          </b>
          <small className="text-slate-400 font-medium text-[10px] leading-normal block">
            {due === undefined ? 'Acquire structural repository copies online.' : 'Track inventory details at the desk before parameter lockouts.'}
          </small>
        </div>
      </div>
    </section>
  );
}