import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user, getDefaultPath } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login/hotel" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultPath(user.role)} replace />;
  }

  return children;
}

export default ProtectedRoute;
