import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weight, setWeight] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');

  // derived during render, not stored in state
  const estimate = Number(weight) > 0
    ? Math.round((50 + 20 * Number(weight)) * (serviceType === 'express' ? 1.5 : 1))
    : '';

  useEffect(() => {
    api('/hubs')
      .then((data) => setHubs(data.hubs))
      .catch(() => setMessage('Unable to load hubs.'))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const body = { originHubId, destinationCity, weightKg: Number(weight), serviceType };
      const { parcel } = await api('/parcels', { method: 'POST', token, body });
      setMessage(`Parcel booked. Tracking ID: ${parcel.trackingId}`);
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); return; }
      setMessage(err.message);
    }
  };

  if (loading) return <p className="state-message" role="status">Loading hubs…</p>;
  return (
    <form className="parcel-form" onSubmit={submit}>
      <h1>Book a parcel</h1>
      <label>Origin hub
        <select required value={originHubId} onChange={(e) => setOriginHubId(e.target.value)}>
          <option value="">Select a hub</option>
          {hubs.map((h) => (
            <option key={h._id} value={h._id} disabled={!h.isOperational}>
              {h.name}, {h.city}{!h.isOperational && ' (closed)'}
            </option>
          ))}
        </select>
      </label>
      <label>Destination city
        <input required value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} />
      </label>
      <label>Weight (kg)
        <input type="number" required min="0.1" max="30" step="any" value={weight}
          onChange={(e) => setWeight(e.target.value)} />
      </label>
      <label>Service type
        <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
          <option value="standard">standard</option>
          <option value="express">express</option>
        </select>
      </label>
      <p className="estimate-box"><span>Estimated charge: ₹</span><span className="estimate-value">{estimate}</span></p>
      <button className="button-primary">Book parcel</button>
      {message && <p className={message.startsWith('Parcel booked.') ? 'notice' : 'state-error'} role="status">{message}</p>}
    </form>
  );
}
