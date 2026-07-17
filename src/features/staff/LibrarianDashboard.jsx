// import { useEffect,useState } from 'react'
// import { Link } from 'react-router-dom'
// import { FiBookOpen,FiClock,FiDollarSign,FiRotateCcw,FiUsers } from 'react-icons/fi'
// import { api,unwrap } from '../../services/api'
// import { LoadingState,StatCard } from '../../components/ui'
// import './librarian-dashboard.css'
// export default function LibrarianDashboard(){const [summary,setSummary]=useState(null);const [issues,setIssues]=useState([]);useEffect(()=>{Promise.all([api.get('/reports/summary'),api.get('/issues')]).then(([s,i])=>{setSummary(unwrap(s));setIssues(unwrap(i)||[])}).catch(()=>setSummary({}))},[]);if(!summary)return <LoadingState/>;return <div className="librarian-dashboard"><section className="librarian-hero"><span>LIBRARIAN WORKSPACE</span><h1>Good morning, librarian.</h1><p>Manage circulation, member activity, and the library collection from one operations desk.</p><div><Link to="/staff">Open circulation desk</Link><Link to="/catalogue">Browse catalogue</Link></div></section><div className="librarian-stats"><StatCard icon={FiBookOpen} label="Catalogue titles" value={summary.totalBooks||0} detail={`${summary.availableCopies||0} copies available`} tone="purple"/><StatCard icon={FiUsers} label="Active members" value={summary.totalMembers||0} detail="Library users" tone="blue"/><StatCard icon={FiClock} label="Books issued" value={summary.activeIssues||0} detail="Active circulation" tone="orange"/><StatCard icon={FiDollarSign} label="Unpaid fines" value={`₹${summary.unpaidFineAmount||0}`} detail="Needs attention" tone="green"/></div><section className="librarian-columns"><article><header><h2>Recent circulation</h2><Link to="/staff">View all</Link></header>{issues.slice(0,5).map(issue=><div className="circulation-row" key={issue.issueId}><span><FiRotateCcw/></span><div><b>{issue.book?.title||issue.bookId?.title||'Library book'}</b><small>Member: {issue.member?.fullName||issue.memberId?.fullName||issue.memberId?.userId||'Library member'}</small></div><em>{issue.returnedAt?'Returned':'Issued'}</em></div>)}{!issues.length&&<p>No current circulation records.</p>}</article><aside><h2>Priority actions</h2><Link to="/staff">Issue a book <FiBookOpen/></Link><Link to="/staff">Process return <FiRotateCcw/></Link><Link to="/staff">Collect pending fines <FiDollarSign/></Link></aside></section></div>}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBookOpen, FiClock, FiDollarSign, FiRotateCcw, FiUsers, FiArrowRight } from 'react-icons/fi';
import { api, unwrap } from '../../services/api';
import { LoadingState, StatCard } from '../../components/ui';
import './librarian-dashboard.css';

export default function LibrarianDashboard() {
  const [summary, setSummary] = useState(null);
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/reports/summary'), api.get('/issues')])
      .then(([s, i]) => {
        setSummary(unwrap(s));
        setIssues(unwrap(i) || []);
      })
      .catch(() => setSummary({}));
  }, []);

  if (!summary) return <LoadingState />;

  return (
    <div className="librarian-dashboard max-w-7xl mx-auto px-4 sm:px-6 py-8 antialiased text-slate-900 bg-slate-50/50 min-h-screen">
      
      {/* Hero Banner Banner Section */}
      <section className="librarian-hero relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-800 mb-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_120%,rgba(99,102,241,0.15),transparent_50%)] pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <span className="text-indigo-400 font-bold tracking-wider text-xs uppercase block mb-2">Librarian Workspace</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">Good morning, Librarian.</h1>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
            Manage circulation workflows, track registration systems, process balances, and evaluate live inventories from your central console.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/staff" className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm px-5 py-2.5 rounded-xl shadow-md hover:scale-[1.01] transition-all">
              Open Circulation Desk
            </Link>
            <Link to="/catalogue" className="bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm px-5 py-2.5 rounded-xl transition-all">
              Browse Catalogue
            </Link>
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <div className="librarian-stats grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiBookOpen} label="Catalogue Titles" value={summary.totalBooks || 0} detail={`${summary.availableCopies || 0} available`} tone="purple" />
        <StatCard icon={FiUsers} label="Active Members" value={summary.totalMembers || 0} detail="Registered profiles" tone="blue" />
        <StatCard icon={FiClock} label="Books Issued" value={summary.activeIssues || 0} detail="Active circulation" tone="orange" />
        <StatCard icon={FiDollarSign} label="Unpaid Fines" value={`₹${summary.unpaidFineAmount || 0}`} detail="Needs evaluation" tone="green" />
      </div>

      {/* Data Layout Columns Split */}
      <section className="librarian-columns grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Feed */}
        <article className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
          <header className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">Recent Circulation Activity</h2>
            <Link to="/staff" className="text-indigo-600 hover:text-indigo-700 font-semibold text-xs flex items-center gap-1 transition-colors">
              View All Logged
            </Link>
          </header>
          
          {issues.length ? (
            <div className="divide-y divide-slate-100">
              {issues.slice(0, 5).map(issue => (
                <div className="circulation-row flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0" key={issue.issueId}>
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 text-base">
                      <FiRotateCcw />
                    </span>
                    <div className="min-w-0">
                      <b className="text-slate-800 font-semibold text-sm block truncate">{issue.book?.title || issue.bookId?.title || 'Library Asset'}</b>
                      <small className="text-slate-500 font-medium text-xs block mt-0.5 truncate">
                        Member: {issue.member?.fullName || issue.memberId?.fullName || issue.memberId?.userId || 'System Profile'}
                      </small>
                    </div>
                  </div>
                  <em className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border not-italic shrink-0 ${
                    issue.returnedAt 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50' 
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200/50'
                  }`}>
                    {issue.returnedAt ? 'Returned' : 'Issued'}
                  </em>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-slate-400 text-sm font-medium py-12">No recent circulation events registered.</p>
          )}
        </article>

        {/* Priority Actions Panels */}
        <aside className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col gap-4 self-start">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 border-b border-slate-100 pb-4">Priority Actions</h2>
          <div className="flex flex-col gap-2.5">
            <Link to="/staff" className="flex items-center justify-between border border-slate-200 hover:border-indigo-500/40 hover:bg-slate-50 text-slate-700 hover:text-indigo-600 rounded-xl p-4 font-semibold text-sm transition-all group">
              <span className="flex items-center gap-3"><FiBookOpen className="text-slate-400 group-hover:text-indigo-600 transition-colors" /> Issue Material</span>
              <FiArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-600" />
            </Link>
            <Link to="/staff" className="flex items-center justify-between border border-slate-200 hover:border-indigo-500/40 hover:bg-slate-50 text-slate-700 hover:text-indigo-600 rounded-xl p-4 font-semibold text-sm transition-all group">
              <span className="flex items-center gap-3"><FiRotateCcw className="text-slate-400 group-hover:text-indigo-600 transition-colors" /> Process Return</span>
              <FiArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-600" />
            </Link>
            <Link to="/staff" className="flex items-center justify-between border border-slate-200 hover:border-indigo-500/40 hover:bg-slate-50 text-slate-700 hover:text-indigo-600 rounded-xl p-4 font-semibold text-sm transition-all group">
              <span className="flex items-center gap-3"><FiDollarSign className="text-slate-400 group-hover:text-indigo-600 transition-colors" /> Collect Overdue Fines</span>
              <FiArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-600" />
            </Link>
          </div>
        </aside>

      </section>
    </div>
  );
}