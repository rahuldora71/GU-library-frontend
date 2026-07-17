import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell'
import { PageSkeleton } from './components/ui'
import ProtectedRoute from './routes/ProtectedRoute'
import RoleRoute from './routes/RoleRoute'
import { ROUTES } from './routes/routeConstants'
import './App.css'

// Lazy loaded page feature layers
const Login = lazy(() => import('./features/auth/Login'))
const Signup = lazy(() => import('./features/auth/Signup'))
const ForgotPassword = lazy(() => import('./features/auth/ForgotPassword'))
const AdminDashboard = lazy(() => import('./features/admin/AdminDashboard'))
const Dashboard = lazy(() => import('./features/dashboard/Dashboard'))
const Catalogue = lazy(() => import('./features/catalogue/Catalogue'))
const Resources = lazy(() => import('./features/resources/Resources'))
const MyLibrary = lazy(() => import('./features/library/MyLibrary'))
const StaffDesk = lazy(() => import('./features/staff/StaffDesk'))

export default function App() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        {/* Public Authentication Channels */}
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Signup />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />

        {/* Core Layout Core Console Shell Workspace */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppShell>
                <Routes>
                  <Route path={ROUTES.HOME} element={<Dashboard />} />
                  <Route path={ROUTES.CATALOGUE} element={<Catalogue />} />
                  <Route path={ROUTES.RESOURCES} element={<Resources />} />
                  <Route path={ROUTES.MY_LIBRARY} element={<MyLibrary />} />

                  {/* Desk Clearance Operational Channels */}
                  <Route
                    path={ROUTES.LIBRARIAN}
                    element={
                      <RoleRoute roles={['ADMIN', 'LIBRARIAN']}>
                        <StaffDesk />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path={ROUTES.ADMIN}
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <AdminDashboard />
                      </RoleRoute>
                    }
                  />

                  {/* Operational Dynamic Route Wildcard Overrides */}
                  <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
                </Routes>
              </AppShell>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  )
}