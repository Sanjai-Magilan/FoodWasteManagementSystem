import { useEffect, useMemo, useState } from 'react';
import { getDashboardSummary, getFoodList, getPickupHistory, requestPickup } from '../api';
import MetricCard from '../components/MetricCard';

function NgoDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [listings, setListings] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const [summaryResponse, foodResponse, historyResponse] = await Promise.all([
      getDashboardSummary(),
      getFoodList(),
      getPickupHistory()
    ]);

    setSummary(summaryResponse);
    setListings(foodResponse.data);
    setHistory(historyResponse.data);
  };

  useEffect(() => {
    const run = async () => {
      try {
        await loadData();
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  const openDonations = useMemo(
    () => listings.filter((entry) => entry.status !== 'Pickup Completed'),
    [listings]
  );

  const handlePickup = async (supplierId) => {
    try {
      await requestPickup(supplierId);
      await loadData();
    } catch {
      // Keep demo concise: ignored error can be surfaced later.
    }
  };

  if (loading) {
    return <p className="loading-state">Loading NGO dashboard...</p>;
  }

  return (
    <section className="page-wrap">
      <div className="page-header">
        <h1>NGO Dashboard</h1>
        <p>View available food donations, accept pickups, and track collection history.</p>
      </div>

      <div className="metrics-grid">
        <MetricCard label="Available Uploads" value={summary.availableFoodUploads} accent="teal" />
        <MetricCard label="Pickups Completed" value={summary.pickupsCompleted} accent="amber" />
        <MetricCard label="Total Collected" value={summary.totalCollectedKg} unit="kg" accent="blue" />
      </div>

      <article className="panel-card">
        <h2>Available Food Donations</h2>
        <div className="donation-grid">
          {openDonations.length ? (
            openDonations.map((entry) => (
              <article className="donation-card" key={entry.id}>
                <div className="donation-head">
                  <h3>{entry.supplierName}</h3>
                  <span className="status-pill open">{entry.status}</span>
                </div>
                <p>Location: {entry.pickupLocation}</p>
                <p>Items: {entry.items.map((item) => item.itemName).join(', ')}</p>
                <p>Quantity: {entry.totalQuantityKg} kg</p>
                <button onClick={() => handlePickup(entry.id)}>Accept Pickup</button>
              </article>
            ))
          ) : (
            <p>No open donations right now.</p>
          )}
        </div>
      </article>

      <article className="panel-card">
        <h2>Collection History</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Supplier</th>
                <th>Location</th>
                <th>Status</th>
                <th>Collected (kg)</th>
                <th>Pickup Time</th>
              </tr>
            </thead>
            <tbody>
              {history.map((pickup) => (
                <tr key={pickup.id}>
                  <td>{pickup.supplierName}</td>
                  <td>{pickup.pickupLocation}</td>
                  <td>{pickup.status}</td>
                  <td>{pickup.collectedKg}</td>
                  <td>{new Date(pickup.pickupTime).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

export default NgoDashboardPage;
