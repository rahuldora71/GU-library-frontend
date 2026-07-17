import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { FiArrowRight, FiKey, FiLock, FiMail, FiInfo } from 'react-icons/fi'
import { api } from '../../services/api'
import './auth.css'
import './extra.css'

const passwordRule = { 
  required: 'Secure password string generation required.', 
  minLength: { value: 8, message: 'Encryption credentials must reach 8 indices minimum.' }, 
  pattern: { 
    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/, 
    message: 'Mandates upper/lowercase combinations, numeric indices, and unique special elements.' 
  } 
}

export default function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const form = useForm()

  async function submit(values) {
    setBusy(true)
    setNotice('')
    try {
      if (step === 1) { 
        await api.post('/auth/forgot-password', { email: values.email })
        setEmail(values.email)
        setStep(2)
        setNotice('A 6-digit access OTP payload has been dispatched to your verified institutional inbox.') 
      }
      if (step === 2) { 
        await api.post('/auth/verify-reset-otp', { email, otp: values.otp })
        setStep(3)
        setNotice('OTP instance signature matched. Provision a secure replacement password.') 
      }
      if (step === 3) { 
        await api.post('/auth/reset-password', { email, otp: values.otp, newPassword: values.newPassword })
        setNotice('Credential parameters reset successfully. Re-routing to entry terminal...')
        setTimeout(() => navigate('/login'), 1200) 
      }
    } catch (error) {
      setNotice(error.response?.data?.message || 'Password recovery pipelines are missing configuration hooks on this deployment node. Contact your root system administrator.')
    } finally { 
      setBusy(false) 
    }
  }

  const titles = [
    ['Forgot Password?', 'Provide your registered address to trigger a security token verification sweep.'], 
    ['Verify OTP Token', `Enter the 6-digit transaction token dispatched to ${email}.`], 
    ['Update Workspace Password', 'Establish custom access keys conforming to system encryption standards.']
  ]

  return (
    <main className="login-page min-h-screen grid grid-cols-1 lg:grid-cols-12 antialiased text-slate-900 bg-slate-50/30">
      
      {/* Decorative Interactive Brand Sidebar Block */}
      <section className="login-aside lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.12),transparent_50%)] pointer-events-none" />
        
        <div className="login-brand flex items-center gap-3 relative z-10">
          <span className="w-10 h-10 bg-amber-500 text-slate-950 font-bold rounded-xl flex items-center justify-center text-xl shadow-lg shadow-amber-500/15">
            <FiLock />
          </span>
          <div>
            <b className="text-xl tracking-tight block text-white">Library<span className="text-amber-400">OS</span></b>
            <small className="block text-[9px] font-bold tracking-[0.2em] text-slate-500 uppercase mt-0.5">Geeta University</small>
          </div>
        </div>

        <div className="my-12 lg:my-auto relative z-10 max-w-sm">
          <span className="text-amber-400 font-bold tracking-wider text-xs uppercase block mb-2">Account Recovery</span>
          <h1 className="text-3xl sm:text-4xl font-black text-white leading-tight tracking-tight mb-4">
            Reset Your <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200 font-serif italic font-normal">Workspace Password.</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium leading-relaxed">
            Verify possession of the mapped security mailbox parameters using a dual-factor temporary generation pin before database update commits.
          </p>
        </div>

        <p className="text-slate-600 text-[10px] font-semibold tracking-wide relative z-10 hidden lg:block">
          © 2026 Geeta University Central Library Core Terminal
        </p>
      </section>

      {/* Dynamic Authorization Matrix Segment */}
      <section className="login-content lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <form className="login-card bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-10 w-full max-w-md shadow-xl shadow-slate-200/40 flex flex-col gap-5" onSubmit={form.handleSubmit(submit)}>
          
          {/* Active Step Indicator Banner UI */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-1">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">{titles[step - 1][0]}</h2>
              <p className="text-slate-500 text-xs font-medium leading-normal">{titles[step - 1][1]}</p>
            </div>
            <span className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-600 flex items-center justify-center text-lg shrink-0 ml-4 shadow-inner">
              {step === 2 ? <FiKey className="text-indigo-500" /> : <FiLock className="text-amber-500" />}
            </span>
          </div>

          {/* Conditional Input Steps Workspace Renderers */}
          {step === 1 && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Registered Institutional Email</label>
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                <FiMail className="text-slate-400 text-lg shrink-0" />
                <input 
                  type="email" 
                  autoComplete="email" 
                  {...form.register('email', { required: 'Email structure path statement required.' })} 
                  placeholder="name@geetauniversity.edu.in" 
                  className="w-full bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400 text-slate-800"
                />
              </div>
              {form.formState.errors.email && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{form.formState.errors.email.message}</small>}
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Enter Received Pin (OTP)</label>
              <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                <FiKey className="text-slate-400 text-lg shrink-0" />
                <input 
                  inputMode="numeric" 
                  maxLength="6" 
                  {...form.register('otp', { 
                    required: 'Enter the 6-digit token sequence.', 
                    pattern: { value: /^\d{6}$/, message: 'Numeric vectors must fulfill 6 full indices.' } 
                  })} 
                  placeholder="000000" 
                  className="w-full bg-transparent border-none outline-none text-sm font-bold tracking-[0.2em] text-center placeholder:text-slate-300 text-indigo-600"
                />
              </div>
              {form.formState.errors.otp && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{form.formState.errors.otp.message}</small>}
            </div>
          )}

          {step === 3 && (
            <>
              {/* Maintain OTP hidden binding configuration fields securely */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-650">Active Verification OTP Confirmation</label>
                <div className="flex items-center gap-3 bg-slate-100/70 border border-slate-200 rounded-xl px-4 py-2.5 opacity-60">
                  <FiKey className="text-slate-400 text-lg shrink-0" />
                  <input 
                    inputMode="numeric" 
                    maxLength="6" 
                    {...form.register('otp', { required: true, pattern: /^\d{6}$/ })} 
                    placeholder="000000" 
                    className="w-full bg-transparent border-none outline-none text-sm font-semibold text-slate-500 outline-none pointer-events-none tracking-widest text-center"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">New Encrypted Phrase / Password</label>
                <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
                  <FiLock className="text-slate-400 text-lg shrink-0" />
                  <input 
                    type="password" 
                    autoComplete="new-password" 
                    {...form.register('newPassword', passwordRule)} 
                    placeholder="Establish replacement cipher key" 
                    className="w-full bg-transparent border-none outline-none text-sm font-medium placeholder:text-slate-400 text-slate-800"
                  />
                </div>
                {form.formState.errors.newPassword && <small className="text-rose-600 text-[11px] font-medium leading-tight px-0.5 mt-0.5">{form.formState.errors.newPassword.message}</small>}
              </div>
            </>
          )}

          {/* Operational Notification Blocks */}
          {notice && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold flex items-start gap-2.5 leading-relaxed animate-fade-in">
              <FiInfo className="text-indigo-500 text-sm mt-0.5 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {/* Core Action Trigger Button */}
          <button 
            className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-sm transition-all mt-2 group" 
            disabled={busy}
          >
            <span>{busy ? 'Processing Transactions…' : step === 1 ? 'Dispatch Verification OTP' : step === 2 ? 'Validate Security Pin' : 'Commit Password Update'}</span>
            {!busy && <FiArrowRight className="text-base group-hover:translate-x-0.5 transition-transform" />}
          </button>

          {/* Routing Controls Toggle Switches */}
          <p className="text-center mt-3 border-t border-slate-100 pt-4">
            <Link to="/login" className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors">
              Return to login terminal
            </Link>
          </p>
        </form>
      </section>
    </main>
  )
}