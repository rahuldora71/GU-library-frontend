import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiBookOpen, FiLock, FiMail, FiUser, FiInfo } from 'react-icons/fi'
import { register as registerAccount } from './authSlice'
import './auth.css'
import './extra.css'

export default function Signup() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, status, error } = useSelector(s => s.auth)
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { role: 'STUDENT' } })

  if (user) return <Navigate to="/dashboard" replace />

  async function submit(values) {
    const result = await dispatch(registerAccount({ ...values, role: 'STUDENT' }))
    if (registerAccount.fulfilled.match(result)) navigate('/dashboard')
  }

  return (
    <main className="login-page min-h-screen grid grid-cols-1 lg:grid-cols-12 antialiased text-slate-900 bg-slate-50/30">
      {/* Decorative Interactive Brand Sidebar Block */}
      <section className="login-aside lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.12),transparent_50%)] pointer-events-none" />
        
        <div className="login-brand flex items-center gap-3 relative z-10">
          <span className="w-10 h-10 bg-amber-500 text-slate-950 font-bold rounded-xl flex items-center justify-center text-xl shadow-lg shadow-amber-500/15">
            <FiBookOpen />
          </span>
          <div>
            <b className="text-xl tracking-tight block text-white">Library<span className="text-amber-400">OS</span></b>
            <small className="block text-[9px] font-bold tracking-[0.2em] text-slate-500 uppercase mt-0.5">Geeta University</small>
          </div>
        </div>

        <div className="my-12 lg:my-auto relative z-10 max-w-sm">
          <span className="text-amber-400 font-bold tracking-wider text-xs uppercase block mb-2">Workspace Registration</span>
          <h1 className="text-4xl font-black text-white leading-tight tracking-tight mb-4">
            Join your <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200 font-serif italic font-normal">learning space.</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium leading-relaxed">
            Create a student account context to evaluate physical titles, configure material reserves, and track historic loans.
          </p>
        </div>

        <div className="login-benefits flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-400 mt-auto relative z-10">
          <span className="flex items-center gap-1.5"><span className="text-amber-400">✓</span> Smart access</span>
          <span className="flex items-center gap-1.5"><span className="text-amber-400">✓</span> Reserve easily</span>
          <span className="flex items-center gap-1.5"><span className="text-amber-400">✓</span> Track activity</span>
        </div>
      </section>

      {/* Primary Signup Form Block */}
      <section className="login-content lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <form className="login-card bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 w-full max-w-md shadow-xl shadow-slate-200/40 flex flex-col gap-5" onSubmit={handleSubmit(submit)}>
          <div className="flex flex-col items-center text-center border-b border-slate-100 pb-5 mb-1">
            <span className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl mb-3 shadow-inner">
              <FiBookOpen />
            </span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">Create Account</h2>
            <p className="text-slate-500 text-xs font-medium">Initialize student credentials below to access resources</p>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Full Structural Name</label>
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-amber-500/20 focus-within:border-amber-500 transition-all">
              <FiUser className="text-slate-400 text-lg shrink-0" />
              <input 
                {...register('fullName', { required: 'Your legal name signature is required.', minLength: { value: 3, message: 'Identity parameters must span 3 characters minimum.' } })} 
                placeholder="e.g. Aditi Sharma" 
                className="w-full bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400 text-slate-800"
              />
            </div>
            {errors.fullName && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{errors.fullName.message}</small>}
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Institutional Email Address</label>
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-amber-500/20 focus-within:border-amber-500 transition-all">
              <FiMail className="text-slate-400 text-lg shrink-0" />
              <input 
                type="email" 
                {...register('email', { required: 'Email structure configuration path required.' })} 
                placeholder="name@geetauniversity.edu.in" 
                className="w-full bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400 text-slate-800"
              />
            </div>
            {errors.email && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{errors.email.message}</small>}
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Secure Account Password</label>
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-amber-500/20 focus-within:border-amber-500 transition-all">
              <FiLock className="text-slate-400 text-lg shrink-0" />
              <input 
                type="password" 
                {...register('password', { required: 'Security metrics call for password instantiation.', minLength: { value: 8, message: 'Encryption constraints require 8 characters minimum.' } })} 
                placeholder="Establish alphanumeric keys" 
                className="w-full bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400 text-slate-800"
              />
            </div>
            {errors.password && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{errors.password.message}</small>}
          </div>

          <input type="hidden" {...register('role')} value="STUDENT" />

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200/60 text-rose-800 text-xs font-semibold flex items-start gap-2.5 leading-relaxed animate-fade-in">
              <FiInfo className="text-rose-500 text-sm mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button 
            className="w-full inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-bold text-sm px-5 py-3 rounded-xl shadow-sm transition-all mt-2 group" 
            disabled={status === 'loading'}
          >
            <span>{status === 'loading' ? 'Provisioning Student Profile…' : 'Finalize Account Setup'}</span>
            {status !== 'loading' && <FiArrowRight className="text-base group-hover:translate-x-0.5 transition-transform" />}
          </button>

          <p className="text-center mt-3 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-amber-600 hover:text-amber-700 transition-colors">
              Login here
            </Link>
          </p>
        </form>
      </section>
    </main>
  )
}