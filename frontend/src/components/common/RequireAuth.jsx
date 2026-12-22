import { Navigate, useLocation } from 'react-router-dom';
import { getUser, isAdmin } from '../../utils/auth';

// Guards a page: signed-out visitors go to the login page (and come back afterwards),
// and students who open an admin page are sent to their dashboard. The backend checks
// every request as well, so this only decides which screens people see.
const RequireAuth = ({ children, role }) => {
  const location = useLocation();
  const user = getUser();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (role === 'admin' && !isAdmin(user)) return <Navigate to="/dashboard" replace />;
  if (role === 'student' && isAdmin(user)) return <Navigate to="/admin/dashboard" replace />;
  return children;
};

export default RequireAuth;
