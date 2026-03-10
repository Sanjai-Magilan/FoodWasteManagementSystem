import { NavLink } from 'react-router-dom';
import { ChartNoAxesCombined } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', path: '/' },
  { label: 'Waste Analytics', path: '/waste-analytics' },
  { label: 'Upload Surplus', path: '/upload-surplus' },
  { label: 'NGO Panel', path: '/ngo-panel' }
];

function Navbar() {
  return (
    <header className="topbar">
      <div className="brand-wrap">
        <ChartNoAxesCombined size={20} />
        <span>Smart Food Waste Management</span>
      </div>
      <nav className="nav-links">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;
