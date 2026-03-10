import { useEffect, useState } from 'react';
import { getReport } from '../api';

function ReportsPage() {
  const [period, setPeriod] = useState('weekly');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = async (selectedPeriod) => {
    setLoading(true);
    try {
      const data = await getReport(selectedPeriod);
      setReport(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport(period);
  }, [period]);

  const downloadReport = async (format) => {
    const blob = await getReport(period, format);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${period}-report.${format}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (loading || !report) {
    return <p className="loading-state">Loading report...</p>;
  }

  return (
    <section className="page-wrap">
      <div className="page-header page-header-row">
        <div>
          <h1>Reports</h1>
          <p>Generate weekly and monthly donation analytics with export support.</p>
        </div>

        <div className="report-actions">
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <button className="secondary-btn" onClick={() => downloadReport('csv')}>
            Download CSV
          </button>
          <button className="primary-btn" onClick={() => downloadReport('pdf')}>
            Download PDF
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <article className="metric-card teal">
          <p className="metric-label">Total Food Donated</p>
          <h3>{report.totalFoodDonatedKg} kg</h3>
        </article>
        <article className="metric-card amber">
          <p className="metric-label">Total Food Collected</p>
          <h3>{report.totalFoodCollectedKg} kg</h3>
        </article>
        <article className="metric-card blue">
          <p className="metric-label">Pickups Completed</p>
          <h3>{report.pickupsCompleted}</h3>
        </article>
        <article className="metric-card teal">
          <p className="metric-label">Active NGOs</p>
          <h3>{report.activeNgos}</h3>
        </article>
      </div>

      <div className="two-column-grid">
        <article className="panel-card">
          <h2>Most Donated Food Items</h2>
          <ul className="simple-list">
            {report.mostDonatedFoodItems.map((item) => (
              <li key={item.itemName}>
                <span>{item.itemName}</span>
                <strong>{item.kg} kg</strong>
              </li>
            ))}
          </ul>
        </article>

        <article className="panel-card">
          <h2>Most Wasted Food Items</h2>
          <ul className="simple-list">
            {report.mostWastedFoodItems.map((item) => (
              <li key={item.itemName}>
                <span>{item.itemName}</span>
                <strong>{item.kg} kg</strong>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <article className="panel-card">
        <h2>Donation Trend</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Donated (kg)</th>
              </tr>
            </thead>
            <tbody>
              {report.donationTrend.map((point) => (
                <tr key={point.date}>
                  <td>{point.date}</td>
                  <td>{point.donatedKg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

export default ReportsPage;
