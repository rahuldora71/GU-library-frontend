/* eslint-disable react-hooks/set-state-in-effect */

// Write again the above code  in structured way 

// import { useEffect, useState } from 'react';
// import { useSelector } from 'react-redux';
// import { Link, useLocation } from 'react-router-dom';
// import { FiBookOpen, FiBookmark, FiClock, FiDollarSign } from 'react-icons/fi';
// import { api, unwrap } from '../../services/api';
// import { EmptyState, LoadingState, PageHeader, StatCard } from '../../components/ui';
// import './my-library.css';

// const displayDate = (value) => value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
// const fineIssue = (fine) => fine.issue?.issueId || fine.issueId?.issueId || fine.issueId || '—';

// export default function MyLibrary() {
//   const user = useSelector((state) => state.auth.user);
//   const location = useLocation();
//   const [data, setData] = useState(null);
//   const [tab, setTab] = useState('Loans');
//   const [notice, setNotice] = useState('');

//   async function load() {
//     try {
//       const id = user?.userId;
//       if (!id) return;
//       const [issues, reservations, fines] = await Promise.all([
//         api.get(`/issues/member/${id}`),
//         api.get(`/reservations/member/${id}`),
//         api.get(`/fines/member/${id}`)
//       ]);
//       setData({
//         issues: unwrap(issues) || [],
//         reservations: unwrap(reservations) || [],
//         fines: unwrap(fines) || []
//       });
//     } catch (error) {
//       setNotice(error.response?.data?.message || 'Your library data could not be loaded.');
//     }
//   }

//   useEffect(() => { load(); }, [user?.userId]);
//   useEffect(() => { if (location.state?.tab) setTab(location.state.tab); }, [location.state?.tab]);

//   if (!data) return <LoadingState />;

//   const loans = data.issues.filter((issue) => !issue.returnedAt);
//   const history = data.issues.filter((issue) => issue.returnedAt);
//   const pending = data.reservations.filter((reservation) => !['CANCELLED', 'FULFILLED', 'EXPIRED'].includes(reservation.status));
//   const unpaid = data.fines.filter((fine) => !fine.paid);
//   const pendingTotal = unpaid.reduce((total, fine) => total + (Number(fine.amount) || 0), 0);
  
//   async function cancel(id) {
//     try {
//       await api.patch(`/reservations/${id}/cancel`);
//       setNotice('Reservation cancelled.');
//       load();
//     } catch (error) {
//       setNotice(error.response?.data?.message || 'Unable to cancel reservation.');
//     }
//   }

//   return (
//     <div className="page-shell student-library">
//       <PageHeader eyebrow="STUDENT ACCOUNT" title="My library">
//         <Link className="primary-btn" to="/catalogue">
//           <FiBookOpen /> Find books
//         </Link>
//       </PageHeader>
//       <div className="student-stats">
//         <StatCard icon={FiBookOpen} label="Currently borrowed" value={loans.length} detail="Active loans" />
//         <StatCard icon={FiBookmark} label="Reservations" value={pending.length} detail="Books in queue" tone="purple" />
//         <StatCard icon={FiClock} label="Reading history" value={history.length} detail="Returned books" tone="blue" />
//         <StatCard icon={FiDollarSign} label="Pending fine" value={`₹${pendingTotal}`} detail={`${unpaid.length} record(s)`} tone="orange" />
//       </div>
//       {notice && <
// p className="student-notice">{notice}</p>}
//       <div className="student-tabs">
//         {['Loans', 'Reservations', 'Book history', 'Fine history'].map((item) => (
//           <button className={tab === item ? 'active' : ''} key={item} onClick={() => setTab(item)}>
//             {item}
//           </button>
//         ))}
//       </div>
//       {tab === 'Loans' && <IssueList title="Current borrowed books" rows={loans} empty="You do not have any books currently borrowed." />}
//       {tab === 'Book history' && <IssueList title="Reading and borrowing history" rows={history} empty="Your returned books will appear here." returned />}
//       {tab === 'Reservations' && (
//         <section className="student-card">
//           <h2>My reservations</h2>
//           {pending.length ? pending.map((reservation) => (
//             <div className="student-row" key={reservation.reservationId}>
//               <div>
//                 <b>{reservation.book?.title || reservation.bookId?.title || 'Reserved book'}</b>
//                 <small>Reserved {displayDate(reservation.reservedAt)} · {reservation.status.replaceAll('_', ' ')}</small>
//               </div>
//               <button onClick={() => cancel(reservation.reservationId)}>Cancel reservation</button>
//             </div>
//           )) : <EmptyState title="No pending reservations" copy="Reserve an available book from the catalogue." />}
//         </section>
//       )}
//       {tab === 'Fine history' && <FineHistory fines={data.fines} />}
//     </div>
//   );
// }

// function FineHistory({ fines }) {
//   return (
//     <section className="student-card">
//       <h2>Fine history</h2>
//       {fines.length ? fines.map((fine) => (
//         <div className="student-row" key={fine.fineId}>
//           <div>
//             <b>Fine #{fine.fineId?.slice(0, 8) || '—'} · ₹{fine.amount || 0}</b>
//             <small>Issue {fineIssue(fine)} · {fine.daysOverdue || 0} overdue day(s)</small>
//             <small>{fine.paid ? `Paid ${displayDate(fine.paidAt)}${fine.paymentMethod ? ` via ${fine.paymentMethod}` : ''}` : `Pending since ${displayDate(fine.createdAt)}`}</small>
//           </div>
//           <strong className={fine.paid ? 'paid' : 'due'}>{fine.paid ?
//   'Paid' : 'Payment due'}</strong>  
//       </div>
//       )) : <EmptyState title="No fine history" copy="You have no fines on your account." />}
//     </section>
//   );
// }

// function IssueList({ title, rows, empty, returned }) {
//   return (
//     <section className="student-card">
//       <h2>{title}</h2>
//       {rows.length ? rows.map((issue) => (
//         <div className="student-row" key={issue.issueId}>
//           <div>
//             <b>{issue.book?.title || issue.bookId?.title || 'Library book'}</b>
//             <small>Issued {displayDate(issue.issuedAt)} · Due {displayDate(issue.dueDate)}</small>
//           </div>
//           <strong className={returned ? 'paid' : issue.status === 'OVERDUE' ? 'due' : 'good'}>
//             {returned ? `Returned ${displayDate(issue.returnedAt)}` : issue.status}
//           </strong>
//         </div>
//       )) : <EmptyState title="Nothing here yet" copy={empty} />}
//     </section>
//   );
// } 

import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { FiBookOpen, FiBookmark, FiClock, FiDollarSign } from 'react-icons/fi';
import { api, unwrap } from '../../services/api';
import { EmptyState, LoadingState, PageHeader, StatCard } from '../../components/ui';
import './my-library.css';

const displayDate = (value) => value ? new Date(value).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fineIssue = (fine) => fine.issue?.issueId || fine.issueId?.issueId || fine.issueId || '—';

export default function MyLibrary() {
  const user = useSelector((state) => state.auth.user);
  const location = useLocation();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('Loans');
  const [notice, setNotice] = useState('');

  async function load() {
    try {
      const id = user?.userId;
      if (!id) return;
      const [issues, reservations, fines] = await Promise.all([
        api.get(`/issues/member/${id}`),
        api.get(`/reservations/member/${id}`),
        api.get(`/fines/member/${id}`)
      ]);
      setData({
        issues: unwrap(issues) || [],
        reservations: unwrap(reservations) || [],
        fines: unwrap(fines) || []
      });
    } catch (error) {
      setNotice(error.response?.data?.message || 'Your library data could not be loaded.');
    }
  }

  useEffect(() => { load(); }, [user?.userId]);
  useEffect(() => { if (location.state?.tab) setTab(location.state.tab); }, [location.state?.tab]);

  if (!data) return <LoadingState />;

  const loans = data.issues.filter((issue) => !issue.returnedAt);
  const history = data.issues.filter((issue) => issue.returnedAt);
  const pending = data.reservations.filter((reservation) => !['CANCELLED', 'FULFILLED', 'EXPIRED'].includes(reservation.status));
  const unpaid = data.fines.filter((fine) => !fine.paid);
  const pendingTotal = unpaid.reduce((total, fine) => total + (Number(fine.amount) || 0), 0);
  
  async function cancel(id) {
    try {
      await api.patch(`/reservations/${id}/cancel`);
      setNotice('Reservation cancelled successfully.');
      load();
    } catch (error) {
      setNotice(error.response?.data?.message || 'Unable to cancel reservation.');
    }
  }

  return (
    <div className="page-shell student-library max-w-7xl mx-auto px-4 sm:px-6 py-8 antialiased text-slate-900 bg-slate-50/50 min-h-screen">
      <PageHeader eyebrow="STUDENT DASHBOARD" title="My Library Hub">
        <Link className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm hover:shadow transition-all" to="/catalogue">
          <FiBookOpen className="text-lg" /> Find Books
        </Link>
      </PageHeader>

      <div className="student-stats grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 my-8">
        <StatCard icon={FiBookOpen} label="Currently Borrowed" value={loans.length} detail="Active loans out" />
        <StatCard icon={FiBookmark} label="Reservations" value={pending.length} detail="Books holds queued" tone="purple" />
        <StatCard icon={FiClock} label="Reading History" value={history.length} detail="Total books returned" tone="blue" />
        <StatCard icon={FiDollarSign} label="Pending Balance" value={`₹${pendingTotal}`} detail={`${unpaid.length} fine statement(s)`} tone="orange" />
      </div>

      {notice && (
        <div className="student-notice my-4 p-4 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-sm font-medium flex items-center justify-between shadow-sm animate-fade-in">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-teal-600 hover:text-teal-900 ml-3 font-bold">Dismiss</button>
        </div>
      )}

      <div className="student-tabs flex gap-2 border-b border-slate-200 mb-8 overflow-x-auto scrollbar-none items-center">
        {['Loans', 'Reservations', 'Book history', 'Fine history'].map((item) => (
          <button 
            className={`pb-3.5 px-4 font-semibold text-sm border-b-2 transition-all whitespace-nowrap outline-none focus:outline-none ${
              tab === item 
                ? 'border-teal-600 text-teal-600' 
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
            }`} 
            key={item} 
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8">
        {tab === 'Loans' && <IssueList title="Active Material Loans" rows={loans} empty="You do not have any library items currently checked out." />}
        {tab === 'Book history' && <IssueList title="Historical Records" rows={history} empty="Your completed loans history will show up here." returned />}
        {tab === 'Reservations' && (
          <section>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-6">Active Hold & Reservations</h2>
            {pending.length ? (
              <div className="divide-y divide-slate-100">
                {pending.map((reservation) => (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0" key={reservation.reservationId}>
                    <div>
                      <b className="text-slate-800 font-semibold text-base block">{reservation.book?.title || reservation.bookId?.title || 'Reserved Material'}</b>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500 font-medium">
                        <span>Requested on {displayDate(reservation.reservedAt)}</span>
                        <span className="text-slate-300">•</span>
                        <span className="uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200/50">
                          {reservation.status.replaceAll('_', ' ')}
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => cancel(reservation.reservationId)}
                      className="text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 font-semibold text-xs px-4 py-2 rounded-xl transition-all self-start sm:self-auto shadow-sm"
                    >
                      Cancel Hold
                    </button>
                  </div>
                ))}
              </div>
            ) : <EmptyState title="No active reservations" copy="Browse our physical titles online to place a structural hold." />}
          </section>
        )}
        {tab === 'Fine history' && <FineHistory fines={data.fines} />}
      </div>
    </div>
  );
}

function FineHistory({ fines }) {
  return (
    <section>
      <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-6">Fee & Fine Statements</h2>
      {fines.length ? (
        <div className="divide-y divide-slate-100">
          {fines.map((fine) => (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0" key={fine.fineId}>
              <div>
                <b className="text-slate-800 font-semibold text-base block">Fine Record #{fine.fineId?.slice(0, 8) || '—'} · <span className="text-slate-900 font-bold">₹{fine.amount || 0}</span></b>
                <div className="flex flex-col gap-0.5 mt-1.5 text-xs text-slate-500 font-medium">
                  <span>Linked Transact ID: {fineIssue(fine)} · {fine.daysOverdue || 0} overdue day(s)</span>
                  <span className={fine.paid ? 'text-teal-600 font-semibold' : 'text-slate-400'}>
                    {fine.paid ? `Settled on ${displayDate(fine.paidAt)}${fine.paymentMethod ? ` via ${fine.paymentMethod}` : ''}` : `Accumulated on ${displayDate(fine.createdAt)}`}
                  </span>
                </div>
              </div>
              <strong className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider self-start sm:self-auto border ${
                fine.paid 
                  ? 'bg-teal-50 text-teal-700 border-teal-200/50' 
                  : 'bg-rose-50 text-rose-700 border-rose-200/50'
              }`}>
                {fine.paid ? 'Settled' : 'Payment Due'}
              </strong>  
            </div>
          ))}
        </div>
      ) : <EmptyState title="Balanced account" copy="You have zero structural outstanding balances on record." />}
    </section>
  );
}

function IssueList({ title, rows, empty, returned }) {
  return (
    <section>
      <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-6">{title}</h2>
      {rows.length ? (
        <div className="divide-y divide-slate-100">
          {rows.map((issue) => (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 first:pt-0 last:pb-0" key={issue.issueId}>
              <div>
                <b className="text-slate-800 font-semibold text-base block">{issue.book?.title || issue.bookId?.title || 'Library Asset'}</b>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500 font-medium">
                  <span>Picked Up: {displayDate(issue.issuedAt)}</span>
                  <span className="text-slate-300">•</span>
                  <span className={issue.status === 'OVERDUE' && !returned ? 'text-rose-600 font-semibold' : ''}>
                    Return Terms: {displayDate(issue.dueDate)}
                  </span>
                </div>
              </div>
              <strong className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider self-start sm:self-auto border ${
                returned 
                  ? 'bg-slate-100 text-slate-700 border-slate-200/60' 
                  : issue.status === 'OVERDUE' 
                    ? 'bg-rose-50 text-rose-700 border-rose-200/50 animate-pulse' 
                    : 'bg-teal-50 text-teal-700 border-teal-200/50'
              }`}>
                {returned ? `Returned ${displayDate(issue.returnedAt)}` : issue.status}
              </strong>
            </div>
          ))}
        </div>
      ) : <EmptyState title="No assets logged" copy={empty} />}
    </section>
  );
}