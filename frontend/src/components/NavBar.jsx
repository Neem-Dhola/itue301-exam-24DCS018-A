import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav className="site-nav">
      <div className="nav-inner">
        <Link className="brand" to="/" aria-label="SwiftParcel home">
          <span className="brand-mark" aria-hidden="true">SP</span>
          <span>SwiftParcel</span>
        </Link>
        <div className="nav-actions">
          {!token && <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end to="/">Login</NavLink>}
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/book">Book parcel</NavLink>
          <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/my-parcels">My parcels</NavLink>
          {role === 'agent' && <NavLink className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} to="/agent">Agent panel</NavLink>}
          {token && <button className="nav-logout" onClick={() => { logout(); navigate('/'); }}>Log out {customer?.name}</button>}
        </div>
      </div>
    </nav>
  );
}
