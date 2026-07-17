import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Navigate, Link } from 'react-router-dom'
import { FiAlertCircle, FiBookOpen, FiCalendar, FiDollarSign, FiUserPlus, FiUsers, FiArrowRight } from 'react-icons/fi'
import { api, unwrap } from '../../services/api'
import { EmptyState, LoadingState, PageHeader, StatCard } from '../../components/ui'
import './admin.css'

export default function AdminDashboard() {
  const user = useSelector((state) => state.auth.user)
  const [data, setData] = useState(null)
  const [topBooks, setTopBooks] = useState([])
  const [error, setError] = useState('')

  useEffect(() => { 
    if (!user) return
    Promise.all([
      api.get('/reports/summary'), 
      api.get('/reports/top-books?limit=5')
    ])
      .then(([summary, books]) => { 
        setData(unwrap(summary))
        setTopBooks(unwrap(books) || []) 
      })
      .catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load the admin report.')) 
  }, [user])

  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" replace />
  if (!data && !error) return <LoadingState />

  return (
    <div className="page-shell max-w-7xl mx-auto px-4 sm:px-6 py-8 antialiased text-slate-900 bg-slate-50/50 min-h-screen">
      <PageHeader eyebrow="ADMINISTRATIVE DESK" title="System Dashboard Overviews">
        <Link className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all" to="/admin/users/new">
          <FiUserPlus className="text-lg" /> Create User Profile
        </Link>
      </PageHeader>

      {error ? (
        <EmptyState title="Administrative Report Unavailable" copy={error} />
      ) : (
        <>
          {/* Core Metrics Grid Setup */}
          <div className="stat-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard icon={FiBookOpen} label="Total Assets Inventory" value={data.totalBooks} detail={`${data.availableCopies} items available`} tone="purple" />
            <StatCard icon={FiUsers} label="Registered Profiles" value={data.totalMembers} detail="Active member accounts" tone="blue" />
            <StatCard icon={FiCalendar} label="Active System Loans" value={data.activeIssues} detail={`${data.pendingReservations} holds waiting`} tone="orange" />
            <StatCard icon={FiDollarSign} label="Ledger Fine Balances" value={`₹${data.unpaidFineAmount}`} detail={`${data.unpaidFineCount} statements unresolved`} tone="green" />
          </div>

          {/* Operational Insights Section Split */}
          <div className="dashboard-grid grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Borrow Statistics Columns Section */}
            <section className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="panel-title flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                  <div>
                    <span className="text-indigo-600 font-bold tracking-wider text-xs uppercase block mb-1">Circulation Metrics</span>
                    <h2 className="text-lg font-bold tracking-tight text-slate-900">Highest Borrow Frequency</h2>
                  </div>
                  <Link to="/staff" className="text-indigo-600 hover:text-indigo-700 font-semibold text-xs transition-colors">
                    Access Staff Terminal
                  </Link>
                </div>

                {topBooks.length ? (
                  <div className="admin-list flex flex-col divide-y divide-slate-100">
                    {topBooks.map((item, index) => (
                      <div key={item.bookId || item._id} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0 group">
                        <div className="flex items-center gap-4 min-w-0">
                          <span className="rank w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <b className="text-slate-800 font-semibold text-sm block truncate group-hover:text-indigo-600 transition-colors">
                              {item.title || item.book?.title || 'Untitled Book Asset'}
                            </b>
                            <small className="text-slate-400 font-medium text-xs block mt-0.5 truncate">
                              {item.author || item.book?.author || 'Library Collection'}
                            </small>
                          </div>
                        </div>
                        <strong className="text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg shrink-0 whitespace-nowrap">
                          {item.borrowCount || item.count || 0} checks
                        </strong>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState title="No metrics history built" copy="Transactional logs will trigger rank evaluations here." />
                )}
              </div>
            </section>

            {/* Quick Actions Shortcuts Console Panel */}
            <aside className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 flex flex-col gap-4 self-start">
              <div className="panel-title border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold tracking-tight text-slate-900">Operational Overrides</h2>
              </div>
              
              <div className="admin-actions flex flex-col gap-2.5">
                <Link to="/admin/users/new" className="flex items-center justify-between border border-slate-200 hover:border-indigo-500/40 hover:bg-slate-50 text-slate-700 hover:text-indigo-600 rounded-xl p-4 font-semibold text-sm transition-all group">
                  <span>Enroll Access Profiles</span>
                  <FiArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-600" />
                </Link>
                <Link to="/staff" className="flex items-center justify-between border border-slate-200 hover:border-indigo-500/40 hover:bg-slate-50 text-slate-700 hover:text-indigo-600 rounded-xl p-4 font-semibold text-sm transition-all group">
                  <span>Circulation Desk Management</span>
                  <FiArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-600" />
                </Link>
                <Link to="/catalogue" className="flex items-center justify-between border border-slate-200 hover:border-indigo-500/40 hover:bg-slate-50 text-slate-700 hover:text-indigo-600 rounded-xl p-4 font-semibold text-sm transition-all group">
                  <span>Audit Repository Catalogues</span>
                  <FiArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-600" />
                </Link>
                <Link to="/resources" className="flex items-center justify-between border border-slate-200 hover:border-indigo-500/40 hover:bg-slate-50 text-slate-700 hover:text-indigo-600 rounded-xl p-4 font-semibold text-sm transition-all group">
                  <span>Configure E-Media Portal</span>
                  <FiArrowRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-600" />
                </Link>
                
                <span className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 text-[11px] font-bold text-slate-400 border border-slate-200/50 mt-1 select-none">
                  <FiAlertCircle className="text-sm shrink-0 text-slate-400" /> 
                  <span>Data reports synchronized in real-time.</span>
                </span>
              </div>
            </aside>

          </div>
        </>
      )}
    </div>
  )
}