import { NavLink } from 'react-router-dom';
import { ChartNoAxesCombined } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const roleNav = {
  hotel: [
    { label: 'Dashboard', path: '/hotel/dashboard' },
    { label: 'Upload Food', path: '/hotel/upload' },
    { label: 'Reports', path: '/reports' }
  ],
  ngo: [
    { label: 'Dashboard', path: '/ngo/dashboard' },
    { label: 'Reports', path: '/reports' }
  ],
  admin: [
    { label: 'Dashboard', path: '/admin/dashboard' },
    { label: 'Reports', path: '/reports' }
  ]
};

function Navbar() {
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  const items = roleNav[user.role] || [];

  return (
    <header className="topbar">
      <div className="brand-wrap">
        <ChartNoAxesCombined size={20} />
        <span>Food Waste Redistribution Platform</span>
      </div>

      <nav className="nav-links">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="auth-user">
        <span className="role-badge">{user.role}</span>
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
