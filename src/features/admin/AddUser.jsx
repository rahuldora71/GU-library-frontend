import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiArrowLeft, FiUserPlus, FiInfo } from 'react-icons/fi'
import { api } from '../../services/api'
import { PageHeader } from '../../components/ui'
import './admin.css'

export default function AddUser() {
  const user = useSelector((state) => state.auth.user)
  const canManageRoles = user?.role === 'ADMIN'
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: { role: 'STUDENT' } })
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!user) return <Navigate to="/login" replace />
  if (!['ADMIN', 'LIBRARIAN'].includes(user.role)) return <Navigate to="/dashboard" replace />

  async function submit(values) {
    setSubmitting(true)
    setNotice('')
    try {
      const payload = { ...values, role: canManageRoles ? values.role : 'STUDENT' }
      await api.post('/auth/register', payload)
      setNotice(`Account architecture provisioned successfully for ${values.fullName} (${payload.role.toLowerCase()}).`)
      reset({ role: 'STUDENT' })
    } catch (error) {
      setNotice(error.response?.data?.message || 'The structural ledger rejected this credential enrollment request.')
    } finally { setSubmitting(false) }
  }

  const backTo = canManageRoles ? '/admin' : '/staff'
  const title = canManageRoles ? 'Provision System Access Account' : 'Register Student Workspace'

  return (
    <div className="page-shell admin-add-user max-w-7xl mx-auto px-4 sm:px-6 py-8 antialiased text-slate-900 bg-slate-50/50 min-h-screen">
      <PageHeader 
        eyebrow={canManageRoles ? 'SYSTEM SECURITY DESK' : 'LIBRARY OPERATIONS'} 
        title={title}
      >
        <Link 
          className="inline-flex items-center gap-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all" 
          to={backTo}
        >
          <FiArrowLeft className="text-sm" /> Back to {canManageRoles ? 'Admin Desk' : 'Staff Center'}
        </Link>
      </PageHeader>

      <section className="admin-user-card bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8 max-w-3xl mx-auto mt-6">
        <div className="flex items-start gap-4 border-b border-slate-100 pb-5 mb-6">
          <span className="admin-user-icon w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 text-xl shadow-inner">
            <FiUserPlus />
          </span>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">
              {canManageRoles ? 'Create Identity Matrix Profile' : 'Enroll Student Catalogue Identity'}
            </h2>
            <p className="text-slate-500 text-xs font-medium leading-relaxed">
              {canManageRoles 
                ? 'Provision unique access profiles mapping directly into authorized system scopes.' 
                : 'Initialize an authorized student database entry to permit asset hold queue interactions.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(submit)} className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Full Structural Name</label>
            <input 
              {...register('fullName', { 
                required: 'Profile signature identity requires legal name input.', 
                minLength: { value: 3, message: 'Alphanumeric structural values must reach 3 indices minimum.' } 
              })} 
              placeholder="e.g. Aditi Sharma" 
              className={`w-full bg-slate-50 border rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                errors.fullName ? 'border-rose-200 bg-rose-50/15 focus:border-rose-500 focus:ring-rose-500/10' : 'border-slate-200'
              }`}
            />
            {errors.fullName && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{errors.fullName.message}</small>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Institutional Email Address</label>
            <input 
              type="email" 
              {...register('email', { required: 'Institutional address mapping required.' })} 
              placeholder="name@geetauniversity.edu.in" 
              className={`w-full bg-slate-50 border rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                errors.email ? 'border-rose-200 bg-rose-50/15 focus:border-rose-500 focus:ring-rose-500/10' : 'border-slate-200'
              }`}
            />
            {errors.email && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{errors.email.message}</small>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Temporary Token / Password</label>
            <input 
              type="password" 
              {...register('password', { 
                required: 'System initializes only via valid temporary baseline phrase.', 
                minLength: { value: 8, message: 'Key metrics security protocols require 8 characters minimum.' } 
              })} 
              placeholder="Minimum 8 characters" 
              className={`w-full bg-slate-50 border rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                errors.password ? 'border-rose-200 bg-rose-50/15 focus:border-rose-500 focus:ring-rose-500/10' : 'border-slate-200'
              }`}
            />
            {errors.password && <small className="text-rose-600 text-[11px] font-medium leading-none px-0.5 mt-0.5">{errors.password.message}</small>}
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Access Scope / Role Assignment</label>
            {canManageRoles ? (
              <select {...register('role')} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700">
                <option value="STUDENT">Student (Standard User)</option>
                <option value="LIBRARIAN">Librarian (Desk Staff)</option>
                <option value="ADMIN">Administrator (Full Root Scope)</option>
              </select>
            ) : (
              <input 
                value="Student Account (Desk Restricted Bound)" 
                disabled 
                className="w-full bg-slate-100 border border-slate-200 text-slate-400 font-semibold rounded-xl px-3 py-2.5 text-sm cursor-not-allowed"
              />
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 sm:col-span-2 mt-2">
            <button 
              className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-all w-full sm:w-auto shrink-0" 
              disabled={submitting}
            >
              <FiUserPlus className="text-base" />
              {submitting ? 'Authorizing Enrollment...' : canManageRoles ? 'Commit System Profile' : 'Finalize Student Sign-up'}
            </button>
            
            {notice && (
              <p className="p-3 text-xs font-semibold rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex-1 text-center sm:text-left flex items-start gap-2">
                <FiInfo className="text-indigo-500 text-sm mt-0.5 shrink-0" />
                <span>{notice}</span>
              </p>
            )}
          </div>
        </form>
        
        <p className="admin-user-note border-t border-slate-100 mt-6 pt-4 text-xs font-medium text-slate-400">
          The created entity can authentic via their verified system email handle combined with the mapped structural temporary phase.
        </p>
      </section>
    </div>
  )
}