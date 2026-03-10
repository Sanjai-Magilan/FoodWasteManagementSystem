import { Clock3, MapPin, Package2, Store } from 'lucide-react';

function DonationCard({ donation, onAccept }) {
  const accepted = donation.status === 'Pickup Accepted';

  return (
    <article className="donation-card">
      <div className="donation-head">
        <h3>{donation.restaurantName}</h3>
        <span className={`status-pill ${accepted ? 'accepted' : 'open'}`}>{donation.status}</span>
      </div>

      <p>
        <Store size={16} /> {donation.foodType}
      </p>
      <p>
        <Package2 size={16} /> {donation.quantity} meal packs
      </p>
      <p>
        <Clock3 size={16} /> Pickup by {donation.pickupDeadline}
      </p>
      <p>
        <MapPin size={16} /> {donation.location} ({donation.distanceKm} km)
      </p>

      <button onClick={() => onAccept(donation.id)} disabled={accepted}>
        {accepted ? 'Pickup Accepted' : 'Accept Pickup'}
      </button>
    </article>
  );
}

export default DonationCard;
