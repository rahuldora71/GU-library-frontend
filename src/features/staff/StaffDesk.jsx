/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { FiBookOpen, FiCheckCircle, FiClock, FiDollarSign, FiPlus, FiRefreshCcw, FiUsers } from 'react-icons/fi'
import { api, unwrap } from '../../services/api'
import { EmptyState, LoadingState, PageHeader, StatCard } from '../../components/ui'
import BookEditor from './BookEditor'
import './staff.css'

const tabs = ['Overview', 'Issue book', 'Return book', 'Circulation', 'Books', 'Reservations', 'Fines']

const label = (value) => {
  if (!value) return '—'
  if (typeof value === 'string') return value
  return value.fullName || value.title || value.userId || value.bookId || '—'
}

const date = (value) => value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

export default function StaffDesk() {
  const user = useSelector((state) => state.auth.user)
  const [tab, setTab] = useState('Overview')
  const [data, setData] = useState({ summary: null, issues: [], reservations: [], fines: [], books: [] })
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  async function load() {
    setLoading(true)
    try {
      const [summary, issues, reservations, fines, books] = await Promise.all([
        api.get('/reports/summary'), api.get('/issues'), api.get('/reservations'), api.get('/fines'), api.get('/books?limit=50'),
      ])
      setData({ summary: unwrap(summary), issues: unwrap(issues) || [], reservations: unwrap(reservations) || [], fines: unwrap(fines) || [], books: unwrap(books) || [] })
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to load librarian data.')
    } finally { setLoading(false) }
  }

  useEffect(() => { if (user) load() }, [user])
  if (!user) return <Navigate to="/login" replace />
  if (!['ADMIN', 'LIBRARIAN'].includes(user.role)) return <Navigate to="/dashboard" replace />
  if (loading) return <LoadingState />

  return (
    <div className="page-shell staff-portal max-w-7xl mx-auto px-4 sm:px-6 py-8 antialiased text-slate-900 bg-slate-50/50 min-h-screen">
      <PageHeader eyebrow="DESK MANAGEMENT" title="Librarian Operations Hub">
        <button className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm px-4 py-2 rounded-xl shadow-sm transition-all" onClick={load}>
          <FiRefreshCcw className="text-sm" /> Refresh Panel
        </button>
      </PageHeader>
      
      <nav className="staff-tabs flex gap-2 border-b border-slate-200/80 mb-8 overflow-x-auto scrollbar-none items-center">
        {tabs.map((item) => (
          <button 
            className={`pb-3.5 px-4 font-semibold text-sm border-b-2 transition-all whitespace-nowrap outline-none focus:outline-none ${
              tab === item 
                ? 'border-indigo-600 text-indigo-600' 
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
            }`} 
            key={item} 
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </nav>

      {message && (
        <div className="staff-message my-4 p-4 rounded-xl bg-indigo-50 border border-indigo-150 text-indigo-900 text-sm font-medium flex items-center justify-between shadow-sm animate-fade-in">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-indigo-600 hover:text-indigo-900 font-bold ml-3">Dismiss</button>
        </div>
      )}

      <div className="bg-transparent">
        {tab === 'Overview' && <Overview data={data} setTab={setTab} />}
        {tab === 'Issue book' && <IssueForm onDone={load} />}
        {tab === 'Return book' && <ReturnForm issues={data.issues} onDone={load} />}
        {tab === 'Circulation' && <Circulation data={data} />}
        {tab === 'Books' && (
          <div className="staff-books flex flex-col gap-8">
            <BookEditor onDone={load} /> 
            <List title="Catalogue Inventory" rows={data.books} cols={['title', 'author', 'availableCopies']} />
          </div>
        )}
        {tab === 'Reservations' && <ReservationTable rows={data.reservations} onDone={load} />}
        {tab === 'Fines' && <Fines fines={data.fines} onDone={load} />}
      </div>
    </div>
  )
}

function Overview({ data, setTab }) {
  const summary = data.summary || {}
  return (
    <>
      <div className="stat-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={FiBookOpen} label="Total Inventory Titles" value={summary.totalBooks || 0} detail={`${summary.availableCopies || 0} copies ready`} tone="purple" />
        <StatCard icon={FiUsers} label="Active Users Logged" value={summary.totalMembers || 0} detail="Registered profiles" tone="blue" />
        <StatCard icon={FiClock} label="Active Checkouts" value={summary.activeIssues || 0} detail={`${summary.pendingReservations || 0} active holds`} tone="orange" />
        <StatCard icon={FiDollarSign} label="Outstanding Fines" value={`₹${summary.unpaidFineAmount || 0}`} detail={`${summary.unpaidFineCount || 0} accounts fine pending`} tone="green" />
      </div>
      
      <div className="staff-quick grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Issue a Book', FiBookOpen, 'Issue book', 'hover:border-purple-200 hover:shadow-purple-50/50'], 
          ['Process Return', FiCheckCircle, 'Return book', 'hover:border-blue-200 hover:shadow-blue-50/50'], 
          ['Add Title Asset', FiPlus, 'Books', 'hover:border-emerald-200 hover:shadow-emerald-50/50'], 
          ['Evaluate Fines', FiDollarSign, 'Fines', 'hover:border-amber-200 hover:shadow-amber-50/50']
        ].map(([name, Icon, target, hoverStyle]) => (
          <button 
            key={name} 
            onClick={() => setTab(target)} 
            className={`flex flex-col items-center justify-center p-6 min-h-[120px] bg-white border border-slate-200/80 rounded-2xl transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 group ${hoverStyle}`}
          >
            <Icon className="text-2xl text-slate-400 group-hover:text-indigo-600 transition-colors mb-3" />
            <span className="text-slate-800 font-semibold text-sm">{name}</span>
          </button>
        ))}
      </div>
    </>
  )
}

function IssueForm({ onDone }) {
  const { register, handleSubmit, reset } = useForm()
  const [result, setResult] = useState('')
  
  async function submit(values) { 
    try { 
      await api.post('/issues', values)
      setResult('Book checkout processing successful.')
      reset()
      onDone() 
    } catch (error) { 
      setResult(error.response?.data?.message || 'Unable to issue this book asset.') 
    } 
  }
  
  return (
    <section className="staff-form bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto shadow-sm">
      <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-2">Issue Catalog Asset</h2>
      <p className="text-slate-500 text-sm font-medium mb-6">Provision active checkout logs matching standard registered identifiers.</p>
      
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Member Security token / ID</label>
          <input {...register('memberId', { required: true })} placeholder="Paste member UUID identifier token" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Book Reference / ISBN ID</label>
          <input {...register('bookId', { required: true })} placeholder="Paste asset structural book UUID token" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-all self-start mt-2">
          Authorize Checkout
        </button>
      </form>
      {result && <p className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold">{result}</p>}
    </section>
  )
}

function ReturnForm({ issues, onDone }) {
  const { register, handleSubmit } = useForm({ defaultValues: { condition: 'GOOD' } })
  const [result, setResult] = useState('')
  
  async function submit(values) { 
    try { 
      await api.patch(`/issues/${values.issueId}/return`, { condition: values.condition, remarks: values.remarks })
      setResult('Asset processed for repository integration.')
      onDone() 
    } catch (error) { 
      setResult(error.response?.data?.message || 'Unable to log item updates.') 
    } 
  }
  
  const activeIssues = issues.filter((issue) => !issue.returnedAt)
  
  return (
    <section className="staff-form bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-2xl mx-auto shadow-sm">
      <h2 className="text-xl font-bold text-slate-900 tracking-tight mb-6">Log Returned Material</h2>
      
      <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Select Active Circulation Entry</label>
          <select {...register('issueId', { required: true })} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700">
            <option value="">Choose matching parameter entry</option>
            {activeIssues.map((issue) => (
              <option key={issue.issueId} value={issue.issueId}>
                {label(issue.book || issue.bookId)} (Issued to: {label(issue.member || issue.memberId)})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Item Structural Condition Assessment</label>
          <select {...register('condition')} className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700">
            <option>GOOD</option>
            <option>DAMAGED</option>
            <option>LOST</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Remarks & Condition Notes</label>
          <textarea {...register('remarks')} placeholder="Provide processing description notes if necessary..." className="w-full min-h-[90px] bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
        </div>
        <button className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-all self-start mt-2">
          Confirm Processing Return
        </button>
      </form>
      {result && <p className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold">{result}</p>}
    </section>
  )
}

function Circulation({ data }) {
  return (
    <section className="staff-table bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">Live Circulation Archive</h2>
      <p className="text-slate-500 text-xs font-medium mb-6">Comprehensive matrix tracking issue intervals, return schedules, status values, and overdue accounts.</p>
      
      {data.issues.length ? (
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/60 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <th className="p-4">Borrowing Member</th>
                <th className="p-4">Material Asset</th>
                <th className="p-4">Issued On</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Returned Date</th>
                <th className="p-4">State</th>
                <th className="p-4 text-right">Fines Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {data.issues.map((issue) => (
                <tr key={issue.issueId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 max-w-[180px] truncate text-slate-900 font-semibold">{label(issue.member || issue.memberId)}</td>
                  <td className="p-4 max-w-[200px] truncate">{label(issue.book || issue.bookId)}</td>
                  <td className="p-4 text-slate-500">{date(issue.issuedAt)}</td>
                  <td className="p-4 text-slate-500">{date(issue.dueDate)}</td>
                  <td className="p-4 text-slate-500">{date(issue.returnedAt)}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded-md ${
                      issue.returnedAt 
                        ? 'bg-slate-100 text-slate-700 border-slate-200' 
                        : issue.status === 'OVERDUE' 
                          ? 'bg-rose-50 text-rose-700 border-rose-200/50' 
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200/50'
                    }`}>
                      {issue.returnedAt ? 'Archived' : issue.status}
                    </span>
                  </td>
                  <td className="p-4 text-right font-bold text-slate-900">₹{issue.fineAmount || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="No active circulation records" copy="Material distributions will generate data logs here." />}
    </section>
  )
}

function ReservationTable({ rows, onDone }) {
  const [message, setMessage] = useState('')
  
  async function approve(row) { 
    const memberId = row.member?.userId || row.memberId?.userId || row.memberId
    const bookId = row.book?.bookId || row.bookId?.bookId || row.bookId
    try { 
      await api.post('/issues', { memberId, bookId })
      await api.patch(`/reservations/${row.reservationId}/status`, { status: 'FULFILLED' })
      setMessage('Reservation validated. Inventory allocation authorized.')
      onDone() 
    } catch (error) { 
      setMessage(error.response?.data?.message || 'Verification parameter issue processing this asset.') 
    } 
  }
  
  return (
    <section className="staff-table bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">Queue & Reservations Queue</h2>
      <p className="text-slate-500 text-xs font-medium mb-6">Authorize verification holds to provision pending material assignments automatically.</p>
      
      {message && (
        <div className="p-3 mb-4 rounded-xl bg-indigo-50 border border-indigo-150 text-indigo-800 text-xs font-medium">
          {message}
        </div>
      )}
      
      {rows.length ? (
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/60 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <th className="p-4">Requesting Member</th>
                <th className="p-4">Material Asset</th>
                <th className="p-4">Placed Stamp</th>
                <th className="p-4">Queue State</th>
                <th className="p-4 text-right">Operational Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {rows.map((row) => (
                <tr key={row.reservationId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 text-slate-900 font-semibold">{label(row.member || row.memberId)}</td>
                  <td className="p-4">{label(row.book || row.bookId)}</td>
                  <td className="p-4 text-slate-500">{date(row.reservedAt || row.createdAt)}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded-md ${
                      row.status === 'FULFILLED' 
                        ? 'bg-slate-100 text-slate-600' 
                        : ['PENDING', 'READY_FOR_PICKUP'].includes(row.status)
                          ? 'bg-amber-50 text-amber-700 border-amber-200/40'
                          : 'bg-slate-50 text-slate-400'
                    }`}>
                      {row.status.replaceAll('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {['PENDING', 'READY_FOR_PICKUP'].includes(row.status) ? (
                      <button onClick={() => approve(row)} className="text-indigo-600 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 font-bold text-xs px-3 py-1.5 rounded-xl transition-all shadow-sm">
                        Approve & Provision
                      </button>
                    ) : <span className="text-slate-400 text-xs">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="Hold queue currently empty" copy="No student reservations matched storage allocations." />}
    </section>
  )
}

function Fines({ fines, onDone }) {
  const { register, handleSubmit, reset } = useForm({ defaultValues: { paymentMethod: 'CASH' } })
  const [message, setMessage] = useState('')
  const [payment, setPayment] = useState({ fineId: '', paymentMethod: 'CASH', transactionId: '' })
  
  async function createFine({ issueId }) { 
    try { 
      await api.post('/fines', { issueId })
      setMessage('Fine balance statement appended successfully.')
      reset()
      onDone() 
    } catch (error) { 
      setMessage(error.response?.data?.message || 'Condition metrics reject statement creation.') 
    } 
  }
  
  async function pay() { 
    try { 
      await api.patch(`/fines/${payment.fineId}/pay`, { paymentMethod: payment.paymentMethod, transactionId: payment.transactionId })
      setMessage('Account balances balanced and saved.')
      setPayment({ fineId: '', paymentMethod: 'CASH', transactionId: '' })
      onDone() 
    } catch (error) { 
      setMessage(error.response?.data?.message || 'Structural ledger statement logging rejection.') 
    } 
  }
  
  return (
    <section className="staff-table bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-2">Fines Ledger Administration</h2>
      <p className="text-slate-500 text-xs font-medium mb-6">Create outstanding assessment structures manually or record direct balance clearings.</p>
      
      <form className="fine-create-form flex gap-3 max-w-xl mb-6 items-center" onSubmit={handleSubmit(createFine)}>
        <input {...register('issueId', { required: true })} placeholder="Paste target circulation issue UUID" className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
        <button type="submit" className="bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-all shadow-sm whitespace-nowrap">
          Create Entry
        </button>
      </form>
      
      {message && (
        <div className="p-3 mb-4 rounded-xl bg-indigo-50 border border-indigo-150 text-indigo-800 text-xs font-medium">
          {message}
        </div>
      )}
      
      {fines.length ? (
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/60 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <th className="p-4">Account Profile</th>
                <th className="p-4">Transaction Reference</th>
                <th className="p-4">Days Overdue</th>
                <th className="p-4">Statement Sum</th>
                <th className="p-4">Settlement Metadata</th>
                <th className="p-4">Ledger State</th>
                <th className="p-4 text-right">Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {fines.map((fine) => (
                <tr key={fine.fineId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4 text-slate-900 font-semibold">{label(fine.member || fine.memberId)}</td>
                  <td className="p-4 max-w-[140px] truncate text-slate-400 font-mono text-xs">{label(fine.issue || fine.issueId)}</td>
                  <td className="p-4 text-slate-500">{fine.daysOverdue || 0} day(s)</td>
                  <td className="p-4 font-bold text-slate-900">₹{fine.amount || 0}</td>
                  <td className="p-4 text-xs text-slate-500">{fine.paid ? `${fine.paymentMethod || 'DIGITAL'} · ${date(fine.paidAt)}` : <span className="text-slate-300">—</span>}</td>
                  <td className="p-4">
                    <span className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded-md ${
                      fine.paid 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50' 
                        : 'bg-rose-50 text-rose-700 border-rose-200/50'
                    }`}>
                      {fine.paid ? 'Settled' : 'Pending Fine'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {fine.paid ? (
                      <span className="text-slate-300 text-xs">—</span>
                    ) : payment.fineId === fine.fineId ? (
                      <div className="inline-flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl shadow-inner max-w-sm text-left">
                        <select value={payment.paymentMethod} onChange={(event) => setPayment({ ...payment, paymentMethod: event.target.value })} className="bg-white border border-slate-250 rounded-lg p-1.5 text-xs font-semibold outline-none focus:border-indigo-500">
                          <option>CASH</option>
                          <option>UPI</option>
                          <option>CARD</option>
                          <option>ONLINE</option>
                        </select>
                        <input value={payment.transactionId} maxLength="100" onChange={(event) => setPayment({ ...payment, transactionId: event.target.value })} placeholder="Reference ID Token" className="bg-white border border-slate-250 rounded-lg p-1.5 text-xs outline-none focus:border-indigo-500 max-w-[120px]" />
                        <div className="flex gap-1 justify-end mt-1 sm:mt-0">
                          <button type="button" onClick={pay} className="bg-indigo-600 text-white font-bold text-[11px] px-2.5 py-1.5 rounded-lg shadow-sm">Confirm</button>
                          <button type="button" onClick={() => setPayment({ fineId: '', paymentMethod: 'CASH', transactionId: '' })} className="bg-white text-slate-600 border border-slate-200 font-bold text-[11px] px-2.5 py-1.5 rounded-lg shadow-sm">Void</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => setPayment({ fineId: fine.fineId, paymentMethod: 'CASH', transactionId: '' })} className="text-indigo-600 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 font-bold text-xs px-4 py-1.5 rounded-xl transition-all shadow-sm">
                        Collect
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="Clear processing logs" copy="No student accounts hold current outstanding financial issues." />}
    </section>
  )
}

function List({ title, rows, cols }) {
  return (
    <section className="staff-table bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-6">{title}</h2>
      {rows.length ? (
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/60 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                {cols.map((column) => <th key={column} className="p-4">{column}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {rows.slice(0, 12).map((row, index) => (
                <tr key={row._id || index} className="hover:bg-slate-50/70 transition-colors">
                  {cols.map((column) => (
                    <td key={column} className="p-4 max-w-[280px] truncate">
                      {column === 'availableCopies' ? (
                        <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-xs">{String(row[column] ?? '0')}</span>
                      ) : String(row[column] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title={`No dynamic ${title.toLowerCase()} logged`} copy="No catalog inventory items available right now." />}
    </section>
  )
}
