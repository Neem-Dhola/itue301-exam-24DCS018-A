import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard.jsx';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUSES = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [cancelError, setCancelError] = useState('');

  const expired = () => { logout(); navigate('/'); };

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api('/parcels/my', { token });
        setParcels(data.parcels);
      } catch (err) {
        if (err.status === 401) expired();
        else setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  const cancel = async (trackingId) => {
    setCancelError('');
    const { _id } = parcels.find((p) => p.trackingId === trackingId);
    try {
      const { parcel } = await api(`/parcels/${_id}/cancel`, { method: 'PATCH', token });
      setParcels((list) => list.map((p) => (p._id === parcel._id ? parcel : p)));
    } catch (err) {
      if (err.status === 401) expired();
      else setCancelError(err.message);
    }
  };

  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return <p className="state-message" role="status">Loading your parcels…</p>;
  if (error) return <p className="state-error" role="alert">{error}</p>;
  return (
    <section>
      <div className="heading-row">
        <h1>My parcels</h1>
        <label>Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      {cancelError && <p className="state-error" role="alert">{cancelError}</p>}
      {visible.length === 0 && <p className="state-message">No parcels to show.</p>}
      <div className="parcel-grid">
        {visible.map((p) => <ParcelCard key={p._id} {...p} onCancel={cancel} />)}
      </div>
    </section>
  );
}
