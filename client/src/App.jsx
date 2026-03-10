import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import RestaurantDashboard from './pages/RestaurantDashboard';
import WasteAnalyticsPage from './pages/WasteAnalyticsPage';
import SurplusUploadPage from './pages/SurplusUploadPage';
import NgoDashboardPage from './pages/NgoDashboardPage';

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-layout">
        <Routes>
          <Route path="/" element={<RestaurantDashboard />} />
          <Route path="/waste-analytics" element={<WasteAnalyticsPage />} />
          <Route path="/upload-surplus" element={<SurplusUploadPage />} />
          <Route path="/ngo-panel" element={<NgoDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
