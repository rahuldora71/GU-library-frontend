import { useSelector } from 'react-redux'
import { Navigate, useLocation } from 'react-router-dom'
import { ROUTES } from './routeConstants'
import { FiLoader } from 'react-icons/fi'

export default function ProtectedRoute({ children }) {
  const { user, checked } = useSelector((s) => s.auth)
  const location = useLocation()

  if (!checked) {
    return (
      <div className="flex items-center justify-center gap-3 font-semibold text-sm text-slate-500 py-20 min-h-screen bg-slate-50/50">
        <FiLoader className="animate-spin text-lg text-indigo-500" /> 
        Checking secure session context…
      </div>
    )
  }

  return user ? (
    children
  ) : (
    <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  )
}