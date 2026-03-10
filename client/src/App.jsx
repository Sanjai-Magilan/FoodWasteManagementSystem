import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import AdminDashboardPage from './pages/AdminDashboardPage';
import FoodUploadPage from './pages/FoodUploadPage';
import HotelDashboardPage from './pages/HotelDashboardPage';
import NgoDashboardPage from './pages/NgoDashboardPage';
import ReportsPage from './pages/ReportsPage';
import RoleLoginPage from './pages/RoleLoginPage';

function RootRedirect() {
  const { isAuthenticated, user, getDefaultPath } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login/hotel" replace />;
  }

  return <Navigate to={getDefaultPath(user.role)} replace />;
}

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-layout">
        <Routes>
          <Route path="/" element={<RootRedirect />} />

          <Route path="/login/hotel" element={<RoleLoginPage role="hotel" />} />
          <Route path="/login/ngo" element={<RoleLoginPage role="ngo" />} />
          <Route path="/login/admin" element={<RoleLoginPage role="admin" />} />

          <Route
            path="/hotel/dashboard"
            element={
              <ProtectedRoute allowedRoles={['hotel']}>
                <HotelDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hotel/upload"
            element={
              <ProtectedRoute allowedRoles={['hotel', 'admin']}>
                <FoodUploadPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ngo/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ngo']}>
                <NgoDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute allowedRoles={['hotel', 'ngo', 'admin']}>
                <ReportsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
