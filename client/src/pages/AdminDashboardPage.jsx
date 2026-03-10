import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminActivity, getAdminUsers, getDashboardSummary } from '../api';
import MetricCard from '../components/MetricCard';

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [totals, setTotals] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [summaryResponse, usersResponse, activityResponse] = await Promise.all([
          getDashboardSummary(),
          getAdminUsers(),
          getAdminActivity()
        ]);

        setSummary(summaryResponse);
        setUsers(usersResponse.data);
        setActivity(activityResponse.activity);
        setTotals(activityResponse.totals);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) {
    return <p className="loading-state">Loading admin dashboard...</p>;
  }

  return (
    <section className="page-wrap">
      <div className="page-header page-header-row">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage users, monitor food donation workflows, and review analytics.</p>
        </div>
        <button className="primary-btn" onClick={() => navigate('/reports')}>
          Open Analytics Reports
        </button>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Total Users" value={summary.totalUsers} accent="teal" />
        <MetricCard label="Hotels" value={summary.hotels} accent="amber" />
        <MetricCard label="NGOs" value={summary.ngos} accent="blue" />
        <MetricCard label="Active Uploads" value={summary.activeUploads} accent="teal" />
        <MetricCard label="Total Pickups" value={summary.totalPickups} accent="amber" />
        <MetricCard label="Reports Generated" value={totals.reportsGenerated} accent="blue" />
      </div>

      <div className="two-column-grid">
        <article className="panel-card">
          <h2>Registered Users</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="panel-card">
          <h2>System Activity</h2>
          <ul className="activity-list">
            {activity.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.action}</strong>
                <span>{entry.actorRole}</span>
                <small>{new Date(entry.at).toLocaleString()}</small>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}

export default AdminDashboardPage;
