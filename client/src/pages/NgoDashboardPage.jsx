import { useEffect, useState } from 'react';
import { acceptPickup, getSurplusList } from '../api';
import DonationCard from '../components/DonationCard';

function NgoDashboardPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadListings = async () => {
      try {
        const data = await getSurplusList();
        setListings(data);
      } finally {
        setLoading(false);
      }
    };

    loadListings();
  }, []);

  const handleAccept = async (id) => {
    try {
      await acceptPickup(id, 'Hope Relief NGO');
      setListings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: 'Pickup Accepted', acceptedBy: 'Hope Relief NGO' } : item))
      );
    } catch {
      // Keep the demo flow simple; errors can be surfaced here in a future iteration.
    }
  };

  if (loading) {
    return <p className="loading-state">Loading NGO panel...</p>;
  }

  return (
    <section className="page-wrap">
      <div className="page-header">
        <h1>NGO Dashboard</h1>
        <p>View available donations nearby and confirm pickups.</p>
      </div>

      <div className="donation-grid">
        {listings.length ? (
          listings.map((donation) => (
            <DonationCard key={donation.id} donation={donation} onAccept={handleAccept} />
          ))
        ) : (
          <article className="panel-card">
            <p>No surplus food listings available right now.</p>
          </article>
        )}
      </div>
    </section>
  );
}

export default NgoDashboardPage;
