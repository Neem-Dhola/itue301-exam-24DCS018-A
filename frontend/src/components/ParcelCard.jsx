const COLORS = {
  booked: '#1d4ed8', 'in-transit': '#c2410c', 'out-for-delivery': '#7e22ce',
  delivered: '#15803d', cancelled: '#6b7280'
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="card">
      <header className="card-header">
        <code className="tracking-id">{trackingId}</code>
        <span className="pill" style={{ background: COLORS[status] }}>{status}</span>
      </header>
      <h3 className="destination">{destinationCity}</h3>
      <div className="parcel-details">
        <div className="detail-item">
          <span className="detail-label">Weight</span>
          <span className="detail-value">{weightKg} kg</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Service</span>
          <span className="detail-value">{serviceType}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Charge</span>
          <span className="detail-value charge">₹{charge}</span>
        </div>
      </div>
      {serviceType === 'express' && <span className="express">EXPRESS</span>}
      {status === 'booked' && <button className="button-cancel" onClick={() => onCancel(trackingId)}>Cancel</button>}
    </article>
  );
}
