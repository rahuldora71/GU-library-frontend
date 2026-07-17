import { motion } from 'framer-motion';
import { FiInbox, FiLoader } from 'react-icons/fi';

export function PageSkeleton() {
  return (
    <div className="page-shell max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-pulse space-y-6">
      <div className="h-8 bg-slate-200 rounded-xl w-1/4 mb-8" />
      <div className="stat-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((x) => (
          <div className="h-24 bg-slate-200 rounded-2xl" key={x} />
        ))}
      </div>
      <div className="h-64 bg-slate-200 rounded-2xl w-full" />
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', copy = 'Content will appear here when it becomes available.', action }) {
  return (
    <div className="empty-state flex flex-col items-center justify-center text-center p-8 border border-dashed border-slate-200 bg-slate-50/50 rounded-2xl my-6">
      <span className="w-12 h-12 bg-slate-100 text-slate-400 rounded-xl flex items-center justify-center text-2xl mb-4 shadow-inner">
        <FiInbox />
      </span>
      <h3 className="text-slate-800 font-bold text-base tracking-tight mb-1">{title}</h3>
      <p className="text-slate-400 font-medium text-xs max-w-sm leading-relaxed mb-4">{copy}</p>
      {action}
    </div>
  );
}

export function LoadingState() {
  return (
    <div className="loading flex items-center justify-center gap-3 font-semibold text-sm text-slate-500 py-20 bg-transparent w-full text-center">
      <FiLoader className="animate-spin text-lg text-indigo-500" /> Loading library database schemas...
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, detail, tone = 'orange' }) {
  const toneClasses = {
    purple: 'bg-purple-50 text-purple-600',
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-700',
    orange: 'bg-amber-50 text-amber-600',
  };

  return (
    <motion.article 
      initial={{ opacity: 0, y: 8 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ cubicBezier: [0.16, 1, 0.3, 1], duration: 0.4 }}
      className="stat-card bg-white border border-slate-200/60 p-6 rounded-2xl flex items-center gap-5 shadow-sm hover:shadow-md transition-all"
    >
      <span className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-xl font-bold ${toneClasses[tone] || toneClasses.orange}`}>
        <Icon />
      </span>
      <div>
        <p className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider block mb-1 leading-none">{label}</p>
        <strong className="text-2xl font-black text-slate-900 tracking-tight block leading-none mb-1.5">{value}</strong>
        <small className="text-slate-500 font-medium text-xs block leading-none">{detail}</small>
      </div>
    </motion.article>
  );
}

export function BookCard({ book, onSelect, onReserve }) {
  const image = book.coverImage?.url || `https://placehold.co/480x640/0f172a/f59e0b?text=${encodeURIComponent(book.title || 'GU Library')}`;
  
  return (
    <motion.article 
      whileHover={{ y: -4 }} 
      transition={{ duration: 0.2 }}
      className="book-card bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col h-full group"
    >
      <button className="book-cover w-full aspect-[3/4] overflow-hidden relative border-b border-slate-100 bg-slate-100 text-left outline-none block" onClick={() => onSelect?.(book)}>
        <img src={image} alt={`Cover photo graphic of ${book.title}`} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300" />
        <span className={`absolute bottom-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 border rounded shadow-md backdrop-blur-md ${
          book.availableCopies > 0 
            ? 'bg-emerald-50/90 text-emerald-700 border-emerald-200/40' 
            : 'bg-rose-50/90 text-rose-700 border-rose-200/40'
        }`}>
          {book.availableCopies > 0 ? `${book.availableCopies} available` : 'On Hold / Loan'}
        </span>
      </button>
      
      <div className="book-info p-4 flex flex-col flex-1 min-w-0">
        <span className="text-[9px] font-bold uppercase tracking-wider text-amber-600 bg-amber-50 border border-amber-100/40 rounded px-1.5 py-0.5 self-start mb-2.5">
          {book.subject || 'General'}
        </span>
        <h3 className="text-slate-900 font-bold text-sm tracking-tight mb-1 line-clamp-1 group-hover:text-indigo-600 transition-colors">
          {book.title}
        </h3>
        <p className="text-slate-500 text-xs font-medium mb-4 line-clamp-1">{book.author}</p>
        
        <div className="book-actions flex gap-2 mt-auto pt-2 border-t border-slate-50">
          <button className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/60 font-bold text-xs py-2 rounded-xl transition-colors" onClick={() => onSelect?.(book)}>
            Details
          </button>
          {onReserve && (
            <button 
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white disabled:bg-slate-100 disabled:text-slate-400 disabled:border-transparent border border-transparent font-bold text-xs py-2 rounded-xl shadow-sm transition-all" 
              onClick={() => onReserve(book)} 
              disabled={!book.availableCopies}
            >
              Reserve Hold
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function PageHeader({ eyebrow, title, children }) {
  return (
    <header className="page-header flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4 mb-6">
      <div>
        <span className="eyebrow text-amber-600 text-xs font-bold tracking-widest block uppercase mb-1">{eyebrow}</span>
        <h1 className="page-title text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">{title}</h1>
      </div>
      {children}
    </header>
  );
}