// import { lazy, Suspense } from 'react'
// import { Navigate, Route, Routes } from 'react-router-dom'
// import DashboardLayout from '../layouts/DashboardLayout'
// import ProtectedRoute from '../routes/ProtectedRoute'
// import RoleRoute from '../routes/RoleRoute'
// import { ROUTES } from '../routes/routeConstants'
// import { PageSkeleton } from '../components/ui'

// const Login = lazy(() => import('../features/auth/Login'))
// const Signup = lazy(() => import('../features/auth/Signup'))
// const Forgot = lazy(() => import('../features/auth/ForgotPassword'))
// const Dashboard = lazy(() => import('../features/dashboard/RoleDashboard'))
// const Catalogue = lazy(() => import('../features/catalogue/Catalogue'))
// const Resources = lazy(() => import('../features/resources/Resources'))
// const MyLibrary = lazy(() => import('../features/library/MyLibrary'))
// const Staff = lazy(() => import('../features/staff/StaffDesk'))
// const Admin = lazy(() => import('../features/admin/AdminDashboard'))
// const AddUser = lazy(() => import('../features/admin/AddUser'))
// const Landing = lazy(() => import('../features/public/LandingPage'))

// export function AppRoutes() {
//   return <Suspense fallback={<PageSkeleton />}><Routes>
//     <Route path={ROUTES.LANDING} element={<Landing />} />
//     <Route path={ROUTES.LOGIN} element={<Login />} />
//     <Route path={ROUTES.REGISTER} element={<Signup />} />
//     <Route path={ROUTES.FORGOT_PASSWORD} element={<Forgot />} />
//     <Route path="/*" element={<ProtectedRoute><DashboardLayout><Routes>
//       <Route path="dashboard" element={<Dashboard />} />
//       <Route path="catalogue" element={<Catalogue />} />
//       <Route path="resources" element={<Resources />} />
//       <Route path="my-library" element={<MyLibrary />} />
//       <Route path="staff" element={<RoleRoute roles={['ADMIN', 'LIBRARIAN']}><Staff /></RoleRoute>} />
//       <Route path="admin" element={<RoleRoute roles={['ADMIN']}><Admin /></RoleRoute>} />
//       <Route path="admin/users/new" element={<RoleRoute roles={['ADMIN', 'LIBRARIAN']}><AddUser /></RoleRoute>} />
//       <Route path="staff/users/new" element={<RoleRoute roles={['ADMIN', 'LIBRARIAN']}><AddUser /></RoleRoute>} />
//       <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
//     </Routes></DashboardLayout></ProtectedRoute>} />
//   </Routes></Suspense>
// }

// Write again the above code  in structured way 

import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from '../routes/ProtectedRoute';
import RoleRoute from '../routes/RoleRoute';
import { ROUTES } from '../routes/routeConstants';
import { PageSkeleton } from '../components/ui';

const Login = lazy(() => import('../features/auth/Login'));
const Signup = lazy(() => import('../features/auth/Signup'));
const Forgot = lazy(() => import('../features/auth/ForgotPassword'));
const Dashboard = lazy(() => import('../features/dashboard/RoleDashboard'));
const Catalogue = lazy(() => import('../features/catalogue/Catalogue'));
const Resources = lazy(() => import('../features/resources/Resources'));
const MyLibrary = lazy(() => import('../features/library/MyLibrary'));
const Staff = lazy(() => import('../features/staff/StaffDesk'));
const Admin = lazy(() => import('../features/admin/AdminDashboard'));
const AddUser = lazy(() => import('../features/admin/AddUser'));
const Landing = lazy(() => import('../features/public/LandingPage'));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route path={ROUTES.LANDING} element={<Landing />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Signup />} />
        <Route path={ROUTES.FORGOT_PASSWORD} element={<Forgot />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <Routes>
                  <Route path="dashboard" element={<Dashboard />} />
                  <Route path="catalogue" element={<Catalogue />} />
                  <Route path="resources" element={<Resources />} />
                  <Route path="my-library" element={<MyLibrary />} />
                  <Route
                    path="staff"
                    element={
                      <RoleRoute roles={['ADMIN', 'LIBRARIAN']}>
                        <Staff />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="admin"
                    element={
                      <RoleRoute roles={['ADMIN']}>
                        <Admin />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="admin/users/new"
                    element={
                      <RoleRoute roles={['ADMIN', 'LIBRARIAN']}>
                        <AddUser />
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="staff/users/new"
                    element={
                      <RoleRoute roles={['ADMIN', 'LIBRARIAN']}>
                        <AddUser />
                      </RoleRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
                </Routes>
              </DashboardLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </Suspense>
  );
}   