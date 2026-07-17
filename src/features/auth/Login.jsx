import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, useNavigate, Link } from 'react-router-dom'
import { FiArrowRight, FiBookOpen, FiLock, FiMail, FiInfo } from 'react-icons/fi'
import { login } from './authSlice'
import './auth.css'
import './extra.css'

export default function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, status, error } = useSelector(s => s.auth)
  const { register, handleSubmit, formState: { errors } } = useForm()

  if (user) return <Navigate to="/dashboard" replace />

  async function submit(values) {
    const result = await dispatch(login(values))
    if (login.fulfilled.match(result)) navigate('/dashboard')
  }

  return (
    <main className="login-page min-h-screen grid grid-cols-1 lg:grid-cols-12 antialiased text-slate-900 bg-slate-50/30">
      {/* Decorative Interactive Brand Sidebar Block */}
      <section className="login-aside lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(20,184,166,0.12),transparent_50%)] pointer-events-none" />
        
        <div className="login-brand flex items-center gap-3 relative z-10">
          <span className="w-10 h-10 bg-teal-500 text-slate-950 font-bold rounded-xl flex items-center justify-center text-xl shadow-lg shadow-teal-500/15">
            <FiBookOpen />
          </span>
          <div>
            <b className="text-xl tracking-tight block text-white">Library<span className="text-teal-400">OS</span></b>
            <small className="block text-[9px] font-bold tracking-[0.2em] text-slate-500 uppercase mt-0.5">Geeta University</small>
          </div>
        </div>

        <div className="my-12 lg:my-auto relative z-10 max-w-sm">
          <span className="text-teal-400 font-bold tracking-wider text-xs uppercase block mb-2">Central Library Desk</span>
          <h1 className="text-4xl font-black text-white leading-tight tracking-tight mb-4">
            Discover. Learn. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-teal-200 font-serif italic font-normal">Succeed.</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium leading-relaxed">
            Search collections, reserve assets, and track checkout intervals dynamically. Your smart campus portal interface is active.
          </p>
        </div>

        <div className="login-benefits flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-400 mt-auto relative z-10">
          <span className="flex items-center gap-1.5"><span className="text-teal-400">✓</span> Explore books</span>
          <span className="flex items-center gap-1.5"><span className="text-teal-400">✓</span> Reserve easily</span>
          <span className="flex items-center gap-1.5"><span className="text-teal-400">✓</span> Track activity</span>
        </div>
      </section>

      {/* Primary Authentication Container */}
      <section className="login-content lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <form className="login-card bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 w-full max-w-md shadow-xl shadow-slate-200/40 flex flex-col gap-5" onSubmit={handleSubmit(submit)}>
          <div className="flex flex-col items-center text-center border-b border-slate-100 pb-5 mb-1">
            <span className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center text-xl mb-3 shadow-inner">
              <FiBookOpen />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">Welcome Back</h2>
            <p className="text-slate-500 text-xs font-medium">Access your global LibraryOS account environment</p>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Institutional Email</label>
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-teal-500/20 focus-within:border-teal-500 transition-all">
              <FiMail className="text-slate-400 text-lg shrink-0" />
              <input 
                type="email" 
                autoComplete="email" 
                {...register('email', { required: 'Email path mapping required.' })} 
                placeholder="name@geetauniversity.edu.in" 
                className="w-full bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400 text-slate-800"
              />
            </div>
            {errors.email && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{errors.email.message}</small>}
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Security Password</label>
              <Link to="/forgot-password" replace className="text-xs font-semibold text-teal-600 hover:text-teal-700 transition-colors">Forgot?</Link>
            </div>
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-teal-500/20 focus-within:border-teal-500 transition-all">
              <FiLock className="text-slate-400 text-lg shrink-0" />
              <input 
                type="password" 
                autoComplete="current-password" 
                {...register('password', { required: 'Account security verification requires password.' })} 
                placeholder="••••••••" 
                className="w-full bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400 text-slate-800"
              />
            </div>
            {errors.password && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{errors.password.message}</small>}
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200/60 text-rose-800 text-xs font-semibold flex items-start gap-2.5 leading-relaxed animate-fade-in">
              <FiInfo className="text-rose-500 text-sm mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button 
            className="w-full inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-sm transition-all mt-2 group" 
            disabled={status === 'loading'}
          >
            <span>{status === 'loading' ? 'Authenticating Profiles…' : 'Access Dashboard'}</span>
            {status !== 'loading' && <FiArrowRight className="text-base group-hover:translate-x-0.5 transition-transform" />}
          </button>

          <button 
            type="button" 
            className="w-full text-center bg-slate-50 hover:bg-slate-100/80 border border-slate-200 text-slate-700 font-bold text-xs py-2.5 rounded-xl transition-all shadow-sm"
            onClick={() => navigate('/catalogue')}
          >
            Explore as Guest Reader
          </button>

          <p className="text-center mt-3 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
            New here?{' '}
            <Link to="/signup" className="font-bold text-teal-600 hover:text-teal-700 transition-colors">
              Create an account
            </Link>
          </p>
        </form>
      </section>
    </main>
  )
}