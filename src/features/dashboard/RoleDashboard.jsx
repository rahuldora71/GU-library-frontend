import { useSelector } from 'react-redux';
import StudentDashboard from './Dashboard';
import AdminDashboard from '../admin/AdminDashboard';
import LibrarianDashboard from '../staff/LibrarianDashboard';

export default function RoleDashboard() {
  const role = useSelector((state) => state.auth.user?.role);

  if (role === 'ADMIN') {
    return <AdminDashboard />;
  }

  if (role === 'LIBRARIAN') {
    return <LibrarianDashboard />;
  }

  return <StudentDashboard />;
}