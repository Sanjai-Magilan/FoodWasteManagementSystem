import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardSummary, getFoodList } from '../api';
import MetricCard from '../components/MetricCard';

function HotelDashboardPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [uploads, setUploads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryResponse, listResponse] = await Promise.all([getDashboardSummary(), getFoodList()]);
        setSummary(summaryResponse);
        setUploads(listResponse.data);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return <p className="loading-state">Loading hotel dashboard...</p>;
  }

  return (
    <section className="page-wrap">
      <div className="page-header page-header-row">
        <div>
          <h1>Hotel Dashboard</h1>
          <p>Upload surplus food, manage supplier entries, and track donations.</p>
        </div>
        <div className="header-actions">
          <button className="primary-btn" onClick={() => navigate('/hotel/upload')}>
            Upload Surplus Food
          </button>
          <button className="secondary-btn" onClick={() => navigate('/reports')}>
            View Reports
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Total Uploads" value={summary.totalUploads} accent="teal" />
        <MetricCard label="Active Uploads" value={summary.availableUploads} accent="amber" />
        <MetricCard label="Pickups Completed" value={summary.pickupsCompleted} accent="blue" />
        <MetricCard label="Total Donated" value={summary.totalDonatedKg} unit="kg" accent="teal" />
      </div>

      <article className="panel-card">
        <h2>Recent Supplier Uploads</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Location</th>
                <th>Items</th>
                <th>Total Qty (kg)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {uploads.slice(0, 8).map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.supplierName}</td>
                  <td>{entry.pickupLocation}</td>
                  <td>{entry.items.length}</td>
                  <td>{entry.totalQuantityKg}</td>
                  <td>{entry.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

export default HotelDashboardPage;
