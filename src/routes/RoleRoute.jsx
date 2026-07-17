import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { ROUTES } from './routeConstants'

export default function RoleRoute({ roles, children }) {
  const user = useSelector((s) => s.auth.user)
  
  return roles.includes(user?.role) ? (
    children
  ) : (
    <Navigate to={ROUTES.HOME} replace />
  )
}